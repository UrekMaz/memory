// Generates ambient background music using the Web Audio API (OfflineAudioContext).
// Returns a WAV Blob — no network requests, works fully offline.

function audioBufferToWav(buffer) {
  const numCh = buffer.numberOfChannels
  const sr = buffer.sampleRate
  const blockAlign = numCh * 2  // 16-bit
  const dataLen = buffer.length * blockAlign
  const ab = new ArrayBuffer(44 + dataLen)
  const dv = new DataView(ab)
  const str = (off, s) => [...s].forEach((c, i) => dv.setUint8(off + i, c.charCodeAt(0)))
  str(0, 'RIFF'); dv.setUint32(4, 36 + dataLen, true); str(8, 'WAVE')
  str(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true)
  dv.setUint16(22, numCh, true); dv.setUint32(24, sr, true)
  dv.setUint32(28, sr * blockAlign, true); dv.setUint16(32, blockAlign, true)
  dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, dataLen, true)
  let off = 44
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]))
      dv.setInt16(off, s < 0 ? s * 32768 : s * 32767, true)
      off += 2
    }
  }
  return ab
}

// Schedules a single note into the OfflineAudioContext.
function scheduleNote(ctx, freq, startT, dur, volume, type = 'sine', pan = 0) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const panner = ctx.createStereoPanner()
  osc.connect(gain); gain.connect(panner); panner.connect(ctx.destination)
  osc.type = type
  osc.frequency.value = freq
  panner.pan.value = pan
  // Piano-like envelope: fast attack, long exponential decay
  gain.gain.setValueAtTime(0, startT)
  gain.gain.linearRampToValueAtTime(volume, startT + 0.015)
  gain.gain.exponentialRampToValueAtTime(volume * 0.6, startT + 0.08)
  gain.gain.exponentialRampToValueAtTime(volume * 0.15, startT + dur * 0.7)
  gain.gain.exponentialRampToValueAtTime(0.0001, startT + dur)
  osc.start(startT)
  osc.stop(startT + dur + 0.02)
}

// Adds harmonic overtones for a richer, piano-like timbre.
function scheduleRichNote(ctx, freq, t, dur, vol, pan = 0) {
  scheduleNote(ctx, freq, t, dur, vol, 'sine', pan)
  scheduleNote(ctx, freq * 2, t, dur * 0.6, vol * 0.3, 'sine', pan)
  scheduleNote(ctx, freq * 3, t, dur * 0.4, vol * 0.1, 'sine', pan)
}

// ─── SOFT PIANO ─────────────────────────────────────────────────────────────
// C minor chord progression (Cm → Ab → Eb → Bb), slow arpeggios, ~60 BPM
function buildSoftPiano(ctx, totalSeconds) {
  // Each chord note in root, third, fifth order
  const chords = [
    [[261.63, -0.1], [311.13, 0], [392.00, 0.1]],   // Cm
    [[207.65, -0.1], [261.63, 0], [311.13, 0.1]],   // Ab
    [[155.56, -0.1], [196.00, 0], [233.08, 0.1]],   // Eb
    [[174.61, -0.1], [220.00, 0], [261.63, 0.1]],   // Bb
  ]
  const barLen = 4.0   // seconds per chord
  const noteSep = 1.1  // time between arpeggio notes

  for (let bar = 0; bar * barLen < totalSeconds; bar++) {
    const chord = chords[bar % chords.length]
    chord.forEach(([freq, pan], noteI) => {
      const t = bar * barLen + noteI * noteSep
      if (t + 0.05 >= totalSeconds) return
      const dur = Math.min(2.8, totalSeconds - t - 0.05)
      scheduleRichNote(ctx, freq, t, dur, 0.07, pan)
      // Add a soft octave above at low volume for shimmer
      scheduleNote(ctx, freq * 2, t + 0.02, dur * 0.6, 0.025, 'sine', -pan)
    })
  }
}

// ─── UPBEAT ACOUSTIC ────────────────────────────────────────────────────────
// G major progression (G → C → D → Em), strummed chords, ~90 BPM
function buildUpbeat(ctx, totalSeconds) {
  const chords = [
    [[196.00, -0.1], [246.94, 0], [293.66, 0.15]],  // G
    [[130.81, -0.15],[164.81, 0], [196.00, 0.1]],   // C
    [[146.83, -0.1], [184.99, 0], [220.00, 0.1]],   // D
    [[164.81, -0.1], [196.00, 0], [246.94, 0.1]],   // Em
  ]
  const barLen = 2.5   // faster pace
  const noteSep = 0.55 // quicker strum

  for (let bar = 0; bar * barLen < totalSeconds; bar++) {
    const chord = chords[bar % chords.length]
    // Downstroke at bar start
    chord.forEach(([freq, pan], noteI) => {
      const t = bar * barLen + noteI * noteSep
      if (t + 0.05 >= totalSeconds) return
      const dur = Math.min(1.4, totalSeconds - t - 0.05)
      scheduleNote(ctx, freq, t, dur, 0.08, 'triangle', pan)
      scheduleNote(ctx, freq * 2, t, dur * 0.5, 0.035, 'triangle', -pan)
    })
    // Light upstroke offbeat
    chord.forEach(([freq, pan], noteI) => {
      const t = bar * barLen + 1.3 + noteI * noteSep * 0.5
      if (t + 0.05 >= totalSeconds) return
      const dur = Math.min(0.8, totalSeconds - t - 0.05)
      scheduleNote(ctx, freq * 2, t, dur, 0.035, 'triangle', pan * 0.5)
    })
  }
}

/**
 * Generates background music as a WAV Blob.
 * @param {number} totalSeconds  - Total duration in seconds
 * @param {'soft'|'upbeat'} style
 * @returns {Promise<Blob>}
 */
export async function generateMusic(totalSeconds, style = 'soft') {
  const sr = 44100
  const len = Math.ceil(sr * totalSeconds)
  const ctx = new OfflineAudioContext(2, len, sr)

  if (style === 'soft') buildSoftPiano(ctx, totalSeconds)
  else buildUpbeat(ctx, totalSeconds)

  const buf = await ctx.startRendering()
  return new Blob([audioBufferToWav(buf)], { type: 'audio/wav' })
}
