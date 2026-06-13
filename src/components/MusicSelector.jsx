import React, { useState, useEffect, useRef, useMemo } from 'react'

const PRESETS = [
  { label: 'Soft Piano', style: 'soft', desc: 'C minor arpeggios, slow & tender' },
  { label: 'Upbeat Acoustic', style: 'upbeat', desc: 'G major, bright & warm' },
]

const WAVEFORM_BARS = 80

function formatTime(s) {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

function TrimEditor({ musicFile, onTrimChange }) {
  const [audioDuration, setAudioDuration] = useState(0)
  const [trimStart, setTrimStart] = useState(0)
  const [trimEnd, setTrimEnd] = useState(0)
  const [waveform, setWaveform] = useState([])
  const [previewing, setPreviewing] = useState(false)
  const audioRef = useRef(null)
  const previewTimer = useRef(null)

  const audioUrl = useMemo(() => (musicFile ? URL.createObjectURL(musicFile) : null), [musicFile])
  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl) }, [audioUrl])

  // Decode audio: get duration + waveform bars
  useEffect(() => {
    if (!musicFile) return
    let cancelled = false
    musicFile.arrayBuffer().then((buf) => {
      const ctx = new AudioContext()
      ctx.decodeAudioData(buf, (decoded) => {
        if (cancelled) return
        const dur = decoded.duration
        setAudioDuration(dur)
        setTrimStart(0)
        setTrimEnd(dur)
        onTrimChange({ start: 0, end: dur })

        const data = decoded.getChannelData(0)
        const step = Math.floor(data.length / WAVEFORM_BARS)
        const bars = []
        for (let i = 0; i < WAVEFORM_BARS; i++) {
          let peak = 0
          for (let j = 0; j < step; j++) peak = Math.max(peak, Math.abs(data[i * step + j] || 0))
          bars.push(peak)
        }
        const max = Math.max(...bars, 0.001)
        setWaveform(bars.map((b) => b / max))
        ctx.close()
      })
    })
    return () => { cancelled = true }
  }, [musicFile])

  const applyTrim = (start, end) => {
    setTrimStart(start)
    setTrimEnd(end)
    onTrimChange({ start, end })
  }

  const stopPreview = () => {
    clearTimeout(previewTimer.current)
    audioRef.current?.pause()
    setPreviewing(false)
  }

  const playPreview = () => {
    if (!audioRef.current || !audioUrl) return
    if (previewing) { stopPreview(); return }
    audioRef.current.src = audioUrl
    audioRef.current.currentTime = trimStart
    audioRef.current.play()
    setPreviewing(true)
    previewTimer.current = setTimeout(stopPreview, (trimEnd - trimStart) * 1000)
  }

  if (audioDuration === 0) return null

  const selLeft = (trimStart / audioDuration) * 100
  const selWidth = ((trimEnd - trimStart) / audioDuration) * 100

  return (
    <div
      style={{
        marginTop: '0.85rem',
        padding: '0.85rem',
        borderRadius: '0.75rem',
        background: 'rgba(200,144,106,0.04)',
        border: '1px solid rgba(200,144,106,0.12)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem',
      }}
    >
      {/* Waveform */}
      <div style={{ position: 'relative', height: '44px' }}>
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${WAVEFORM_BARS} 1`}
          preserveAspectRatio="none"
          style={{ display: 'block' }}
        >
          {waveform.map((h, i) => {
            const pct = i / WAVEFORM_BARS
            const inSel = pct >= trimStart / audioDuration && pct <= trimEnd / audioDuration
            return (
              <rect
                key={i}
                x={i + 0.1}
                y={(1 - h) / 2}
                width={0.8}
                height={Math.max(h, 0.05)}
                fill={inSel ? 'rgba(200,144,106,0.75)' : 'rgba(240,226,208,0.15)'}
              />
            )
          })}
        </svg>
        {/* Selection border lines */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${selLeft}%`,
            width: `${selWidth}%`,
            borderLeft: '1.5px solid rgba(200,144,106,0.7)',
            borderRight: '1.5px solid rgba(200,144,106,0.7)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Start slider */}
      <SliderRow
        label="Start"
        value={trimStart}
        display={formatTime(trimStart)}
        min={0}
        max={audioDuration}
        onChange={(v) => applyTrim(Math.min(v, trimEnd - 0.5), trimEnd)}
      />

      {/* End slider */}
      <SliderRow
        label="End"
        value={trimEnd}
        display={formatTime(trimEnd)}
        min={0}
        max={audioDuration}
        onChange={(v) => applyTrim(trimStart, Math.max(v, trimStart + 0.5))}
      />

      {/* Summary + preview */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '0.1rem',
        }}
      >
        <span
          style={{
            fontSize: '0.67rem',
            color: 'rgba(240,226,208,0.3)',
            letterSpacing: '0.04em',
          }}
        >
          {formatTime(trimEnd - trimStart)} selected · full track {formatTime(audioDuration)}
        </span>
        <button
          onClick={playPreview}
          style={{
            background: previewing ? 'rgba(200,144,106,0.15)' : 'transparent',
            border: '1px solid rgba(200,144,106,0.35)',
            borderRadius: '999px',
            padding: '0.25rem 0.75rem',
            fontSize: '0.68rem',
            color: 'rgba(212,168,130,0.8)',
            cursor: 'pointer',
            letterSpacing: '0.04em',
            transition: 'all 0.18s',
          }}
        >
          {previewing ? '■ Stop' : '▶ Preview'}
        </button>
      </div>

      <audio ref={audioRef} style={{ display: 'none' }} />
    </div>
  )
}

function SliderRow({ label, value, display, min, max, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span
          style={{
            fontSize: '0.6rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(240,226,208,0.28)',
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: '0.72rem',
            color: '#d4a882',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={0.1}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', accentColor: '#c8906a', cursor: 'pointer' }}
      />
    </div>
  )
}

export default function MusicSelector({ musicFile, musicStyle, onMusicFile, onMusicStyle, onMusicTrim }) {
  const active = musicFile ? 'upload' : musicStyle ? 'preset' : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
      {/* Upload */}
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          borderRadius: '0.75rem',
          border:
            active === 'upload'
              ? '1px solid rgba(200,144,106,0.55)'
              : '1px solid rgba(240,226,208,0.1)',
          background: active === 'upload' ? 'rgba(200,144,106,0.08)' : 'transparent',
          cursor: 'pointer',
          transition: 'all 0.18s',
        }}
      >
        <input
          type="file"
          accept="audio/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            onMusicFile(e.target.files[0] || null)
            onMusicStyle(null)
            onMusicTrim(null)
          }}
        />
        <span style={{ fontSize: '1rem', opacity: 0.7 }}>♪</span>
        <div>
          <p
            style={{
              fontSize: '0.78rem',
              color: active === 'upload' ? '#d4a882' : 'rgba(240,226,208,0.6)',
              margin: 0,
              fontWeight: 400,
            }}
          >
            {musicFile ? musicFile.name.slice(0, 30) : 'Upload your own music'}
          </p>
          <p
            style={{
              fontSize: '0.67rem',
              color: 'rgba(240,226,208,0.28)',
              margin: 0,
              marginTop: '0.1rem',
            }}
          >
            MP3 · WAV · AAC — beat-synced automatically
          </p>
        </div>
      </label>

      {/* Trim editor — only for uploaded files */}
      {musicFile && (
        <TrimEditor musicFile={musicFile} onTrimChange={onMusicTrim} />
      )}

      {/* Presets */}
      {PRESETS.map((p) => (
        <button
          key={p.style}
          onClick={() => {
            onMusicStyle(p.style)
            onMusicFile(null)
            onMusicTrim(null)
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '0.75rem',
            border:
              active === 'preset' && musicStyle === p.style
                ? '1px solid rgba(200,144,106,0.55)'
                : '1px solid rgba(240,226,208,0.1)',
            background:
              active === 'preset' && musicStyle === p.style
                ? 'rgba(200,144,106,0.08)'
                : 'transparent',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all 0.18s',
          }}
        >
          <span style={{ fontSize: '1rem', opacity: 0.7 }}>♩</span>
          <div>
            <p
              style={{
                fontSize: '0.78rem',
                color:
                  active === 'preset' && musicStyle === p.style
                    ? '#d4a882'
                    : 'rgba(240,226,208,0.6)',
                margin: 0,
                fontWeight: 400,
              }}
            >
              {p.label}
            </p>
            <p
              style={{
                fontSize: '0.67rem',
                color: 'rgba(240,226,208,0.28)',
                margin: 0,
                marginTop: '0.1rem',
              }}
            >
              {p.desc}
            </p>
          </div>
        </button>
      ))}

      {active && (
        <button
          onClick={() => {
            onMusicFile(null)
            onMusicStyle(null)
            onMusicTrim(null)
          }}
          style={{
            alignSelf: 'flex-start',
            fontSize: '0.68rem',
            color: 'rgba(240,226,208,0.28)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            letterSpacing: '0.06em',
            padding: '0.1rem 0',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          Remove music
        </button>
      )}
    </div>
  )
}
