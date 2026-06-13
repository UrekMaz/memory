/**
 * Analyzes an audio Blob to estimate BPM and return a musically-aligned
 * secPerPhoto value so photo transitions land on bar boundaries.
 */
export async function analyzeAudioTiming(audioBlob) {
  const arrayBuffer = await audioBlob.arrayBuffer()
  const ac = new AudioContext()
  let buffer
  try {
    buffer = await ac.decodeAudioData(arrayBuffer)
  } finally {
    await ac.close()
  }

  const duration = buffer.duration
  const sr = buffer.sampleRate
  const data = buffer.getChannelData(0)

  // Compute RMS energy in 50 ms windows
  const hopSec = 0.05
  const hop = Math.floor(sr * hopSec)
  const frames = Math.floor(data.length / hop)
  const energy = new Float32Array(frames)
  for (let f = 0; f < frames; f++) {
    let sum = 0
    const end = Math.min((f + 1) * hop, data.length)
    for (let i = f * hop; i < end; i++) sum += data[i] * data[i]
    energy[f] = Math.sqrt(sum / (end - f * hop))
  }

  // Find onset peaks: local max above 1.4× mean, spaced ≥ 250 ms apart
  const mean = energy.reduce((a, b) => a + b, 0) / frames
  const minGap = Math.ceil(0.25 / hopSec)
  const onsets = []
  for (let f = 1; f < frames - 1; f++) {
    if (
      energy[f] > mean * 1.4 &&
      energy[f] >= energy[f - 1] &&
      energy[f] >= energy[f + 1] &&
      (onsets.length === 0 || f - onsets[onsets.length - 1] >= minGap)
    ) {
      onsets.push(f)
    }
  }

  let bpm = 120
  if (onsets.length >= 4) {
    const iois = []
    for (let i = 1; i < onsets.length; i++)
      iois.push((onsets[i] - onsets[i - 1]) * hopSec)
    iois.sort((a, b) => a - b)
    const median = iois[Math.floor(iois.length / 2)]
    let est = 60 / median
    // Fold into 70–180 BPM
    while (est < 70) est *= 2
    while (est > 180) est /= 2
    bpm = Math.round(est)
  }

  // Bar duration at detected tempo (4/4 time)
  const beatDur = 60 / bpm
  const barDur = beatDur * 4

  // Target ~4 s per photo: find closest integer multiple of barDur in [3, 8]
  let secPerPhoto = barDur
  if (secPerPhoto < 3) secPerPhoto = barDur * Math.ceil(3 / barDur)
  if (secPerPhoto > 8) secPerPhoto = barDur

  secPerPhoto = Math.max(3, Math.min(8, Math.round(secPerPhoto * 10) / 10))

  return { duration, bpm, secPerPhoto }
}
