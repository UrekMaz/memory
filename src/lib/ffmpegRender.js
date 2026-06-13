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

export async function renderVideo({ photos, musicFile, duration, onProgress }) {
  const ff = await loadFFmpeg((p) => onProgress?.({ stage: 'encoding', percent: p }))

  onProgress?.({ stage: 'preparing', percent: 0 })

  // Write each photo as a frame file
  for (let i = 0; i < photos.length; i++) {
    const blob = await fetch(photos[i].url).then((r) => r.blob())
    const arr = await blob.arrayBuffer()
    await ff.writeFile(`photo${String(i).padStart(3, '0')}.jpg`, new Uint8Array(arr))
    onProgress?.({ stage: 'preparing', percent: Math.round(((i + 1) / photos.length) * 30) })
  }

  // Build per-photo caption overlay list for drawtext filter
  const secPerPhoto = Math.max(2, Math.floor(duration / photos.length))

  // Build a complex filter: concat photos with crossfade, drawtext captions
  const inputs = photos.map((_, i) => `-loop 1 -t ${secPerPhoto} -i photo${String(i).padStart(3, '0')}.jpg`).join(' ')

  // Simple Ken Burns zoom + crossfade using concat
  const vfParts = photos.map((p, i) => {
    const safeCaption = (p.caption || '').replace(/'/g, '').replace(/:/g, '\\:').replace(/,/g, '\\,')
    return `[${i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,` +
      `zoompan=z='min(zoom+0.0015,1.5)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${secPerPhoto * 25}:s=1280x720,` +
      `drawtext=text='${safeCaption}':fontsize=32:fontcolor=white:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=h-80:` +
      `enable='between(t,${i * secPerPhoto},${(i + 1) * secPerPhoto})'[v${i}]`
  })

  // xfade chain
  let filterComplex = vfParts.join('; ')
  if (photos.length === 1) {
    filterComplex += `; [v0]null[vout]`
  } else {
    filterComplex += `; [v0][v1]xfade=transition=fade:duration=0.5:offset=${secPerPhoto - 0.5}[x0]`
    for (let i = 1; i < photos.length - 1; i++) {
      filterComplex += `; [x${i - 1}][v${i + 1}]xfade=transition=fade:duration=0.5:offset=${(i + 1) * secPerPhoto - 0.5}[x${i}]`
    }
    filterComplex += `; [x${photos.length - 2}]null[vout]`
  }

  const inputArgs = photos.flatMap((_, i) => [
    '-loop', '1', '-t', String(secPerPhoto), '-i', `photo${String(i).padStart(3, '0')}.jpg`
  ])

  const totalDuration = secPerPhoto * photos.length

  onProgress?.({ stage: 'encoding', percent: 0 })

  if (musicFile) {
    const musicArr = await fetchFile(musicFile)
    await ff.writeFile('music.mp3', musicArr)

    await ff.exec([
      ...inputArgs,
      '-i', 'music.mp3',
      '-filter_complex', filterComplex,
      '-map', '[vout]',
      '-map', `${photos.length}:a`,
      '-c:v', 'libx264',
      '-c:a', 'aac',
      '-shortest',
      '-t', String(totalDuration),
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      'output.mp4',
    ])
  } else {
    await ff.exec([
      ...inputArgs,
      '-filter_complex', filterComplex,
      '-map', '[vout]',
      '-c:v', 'libx264',
      '-t', String(totalDuration),
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      'output.mp4',
    ])
  }

  const data = await ff.readFile('output.mp4')
  onProgress?.({ stage: 'done', percent: 100 })

  return URL.createObjectURL(new Blob([data.buffer], { type: 'video/mp4' }))
}
