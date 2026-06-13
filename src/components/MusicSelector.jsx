import React from 'react'

const PRESETS = [
  { label: 'Soft Piano', style: 'soft', desc: 'C minor arpeggios, slow & tender' },
  { label: 'Upbeat Acoustic', style: 'upbeat', desc: 'G major, bright & warm' },
]

export default function MusicSelector({ musicFile, musicStyle, onMusicFile, onMusicStyle }) {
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
          border: active === 'upload'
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
          }}
        />
        <span style={{ fontSize: '1rem', opacity: 0.7 }}>♪</span>
        <div>
          <p style={{ fontSize: '0.78rem', color: active === 'upload' ? '#d4a882' : 'rgba(240,226,208,0.6)', margin: 0, fontWeight: 400 }}>
            {musicFile ? musicFile.name.slice(0, 30) : 'Upload your own music'}
          </p>
          <p style={{ fontSize: '0.67rem', color: 'rgba(240,226,208,0.28)', margin: 0, marginTop: '0.1rem' }}>
            MP3 · WAV · AAC — beat-synced automatically
          </p>
        </div>
      </label>

      {/* Presets */}
      {PRESETS.map((p) => (
        <button
          key={p.style}
          onClick={() => { onMusicStyle(p.style); onMusicFile(null) }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '0.75rem',
            border: active === 'preset' && musicStyle === p.style
              ? '1px solid rgba(200,144,106,0.55)'
              : '1px solid rgba(240,226,208,0.1)',
            background: active === 'preset' && musicStyle === p.style
              ? 'rgba(200,144,106,0.08)'
              : 'transparent',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all 0.18s',
          }}
        >
          <span style={{ fontSize: '1rem', opacity: 0.7 }}>♩</span>
          <div>
            <p style={{
              fontSize: '0.78rem',
              color: active === 'preset' && musicStyle === p.style ? '#d4a882' : 'rgba(240,226,208,0.6)',
              margin: 0, fontWeight: 400,
            }}>
              {p.label}
            </p>
            <p style={{ fontSize: '0.67rem', color: 'rgba(240,226,208,0.28)', margin: 0, marginTop: '0.1rem' }}>
              {p.desc}
            </p>
          </div>
        </button>
      ))}

      {active && (
        <button
          onClick={() => { onMusicFile(null); onMusicStyle(null) }}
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
