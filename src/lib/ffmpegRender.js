import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile, toBlobURL } from '@ffmpeg/util'

let ffmpeg = null

async function loadFFmpeg(onProgress) {
  if (ffmpeg) return ffmpeg
  ffmpeg = new FFmpeg()
  ffmpeg.on('progress', ({ progress }) => onProgress?.(Math.round(progress * 100)))
  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm'
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  })
  return ffmpeg
}

// Render caption text onto a canvas and return its bytes as a PNG ArrayBuffer.
// Avoids drawtext which requires fonts inside the WASM FS.
async function makeCaptionBar(text, width = 1280, height = 80) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'rgba(0,0,0,0.55)'
  ctx.fillRect(0, 0, width, height)
  ctx.font = 'bold 26px system-ui, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'black'
  ctx.shadowBlur = 5
  ctx.fillStyle = 'white'
  ctx.fillText(text, width / 2, height / 2)
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => blob ? blob.arrayBuffer().then(resolve).catch(reject) : reject(new Error('Canvas toBlob failed')),
      'image/png'
    )
  })
}

export async function renderVideo({ photos, musicFile, duration, secPerPhoto: secPerPhotoOverride, audioTrim, onProgress }) {
  const ff = await loadFFmpeg((p) => onProgress?.({ stage: 'encoding', percent: p }))

  onProgress?.({ stage: 'preparing', percent: 0 })

  const N = photos.length
  const secPerPhoto = secPerPhotoOverride ?? Math.max(3, Math.floor(duration / N))

  // Write photo frames
  for (let i = 0; i < N; i++) {
    const blob = await fetch(photos[i].url).then(r => r.blob())
    await ff.writeFile(`photo${String(i).padStart(3, '0')}.jpg`, new Uint8Array(await blob.arrayBuffer()))
    onProgress?.({ stage: 'preparing', percent: Math.round(((i + 1) / N) * 25) })
  }

  // Write canvas-rendered caption bars
  for (let i = 0; i < N; i++) {
    const buf = await makeCaptionBar(photos[i].caption || '')
    await ff.writeFile(`cap${String(i).padStart(3, '0')}.png`, new Uint8Array(buf))
    onProgress?.({ stage: 'preparing', percent: Math.round(25 + ((i + 1) / N) * 25) })
  }

  // Input layout:
  //   0..N-1      photo images   (-loop 1 -t secPerPhoto)
  //   N..2N-1     caption bars   (-loop 1 -t secPerPhoto)
  //   2N          music (if any)
  const inputArgs = [
    ...photos.flatMap((_, i) => ['-loop', '1', '-t', String(secPerPhoto), '-i', `photo${String(i).padStart(3, '0')}.jpg`]),
    ...photos.flatMap((_, i) => ['-loop', '1', '-t', String(secPerPhoto), '-i', `cap${String(i).padStart(3, '0')}.png`]),
  ]

  // Per-photo filter: scale to 1280×720, overlay caption bar.
  // zoompan removed — it produces fractional-pixel jitter in FFmpeg WASM (visible shaking).
  // The xfade transitions below provide all the visual motion between photos.
  const vfParts = photos.map((_, i) =>
    `[${i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1[scaled${i}];` +
    `[scaled${i}][${N + i}:v]overlay=0:main_h-overlay_h[v${i}]`
  )

  // Cycle through a variety of xfade transitions across photo pairs
  const TRANSITIONS = [
    'fade', 'wipeleft', 'wiperight', 'wipeup', 'wipedown',
    'slideleft', 'slideright', 'fadeblack', 'fadewhite', 'dissolve',
  ]
  const transition = k => TRANSITIONS[k % TRANSITIONS.length]

  // xfade chain — 1s transitions so they're clearly visible
  // offset = (k+1)*(secPerPhoto - TRANS_DUR) accounts for the accumulated overlap at each step
  const TRANS_DUR = 1.0
  let filterComplex = vfParts.join('; ')
  if (N === 1) {
    filterComplex += '; [v0]null[vout]'
  } else {
    const xOff = k => ((k + 1) * (secPerPhoto - TRANS_DUR)).toFixed(3)
    filterComplex += `; [v0][v1]xfade=transition=${transition(0)}:duration=${TRANS_DUR}:offset=${xOff(0)}[x0]`
    for (let k = 1; k < N - 1; k++) {
      filterComplex += `; [x${k - 1}][v${k + 1}]xfade=transition=${transition(k)}:duration=${TRANS_DUR}:offset=${xOff(k)}[x${k}]`
    }
    filterComplex += `; [x${N - 2}]null[vout]`
  }

  onProgress?.({ stage: 'encoding', percent: 0 })

  const totalDuration = N * secPerPhoto
  const musicIdx = 2 * N

  if (musicFile) {
    const musicArr = await fetchFile(musicFile)
    const musicExt = musicFile.type?.includes('wav') ? 'wav' : 'mp3'
    const musicName = `music.${musicExt}`
    await ff.writeFile(musicName, musicArr)

    let audioMap = `${musicIdx}:a`
    if (audioTrim) {
      filterComplex +=
        `; [${musicIdx}:a]atrim=start=${audioTrim.start.toFixed(3)}:end=${audioTrim.end.toFixed(3)},asetpts=PTS-STARTPTS[atrimmed]`
      audioMap = '[atrimmed]'
    }

    await ff.exec([
      ...inputArgs, '-i', musicName,
      '-filter_complex', filterComplex,
      '-map', '[vout]', '-map', audioMap,
      '-c:v', 'libx264', '-c:a', 'aac',
      '-shortest', '-t', String(totalDuration),
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      'output.mp4',
    ])
  } else {
    await ff.exec([
      ...inputArgs,
      '-filter_complex', filterComplex,
      '-map', '[vout]',
      '-c:v', 'libx264', '-t', String(totalDuration),
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      'output.mp4',
    ])
  }

  const data = await ff.readFile('output.mp4')
  onProgress?.({ stage: 'done', percent: 100 })
  return URL.createObjectURL(new Blob([data.buffer], { type: 'video/mp4' }))
}
