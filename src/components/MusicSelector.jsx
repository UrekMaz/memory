import React from 'react'

const PRESETS = [
  { label: 'Soft Piano', url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Kevin_MacLeod/Healing/Kevin_MacLeod_-_Relaxing_Piano_Music.mp3' },
  { label: 'Upbeat Acoustic', url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Kai_Engel/Satin/Kai_Engel_-_07_-_Interlude.mp3' },
]

export default function MusicSelector({ musicFile, presetUrl, onMusicFile, onPresetUrl }) {
  const active = musicFile ? 'upload' : presetUrl ? 'preset' : null

  return (
    <div className="space-y-3">
      <p className="text-xs text-white/40 uppercase tracking-widest">Music</p>
      <div className="flex flex-wrap gap-2">
        <label className={`px-3 py-1.5 rounded-full text-sm border cursor-pointer transition-all ${
          active === 'upload'
            ? 'border-purple-400 bg-purple-500/20 text-purple-200'
            : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white/80'
        }`}>
          {musicFile ? `🎵 ${musicFile.name.slice(0, 20)}` : '⬆️ Upload MP3'}
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              onMusicFile(e.target.files[0] || null)
              onPresetUrl(null)
            }}
          />
        </label>
        {PRESETS.map((p) => (
          <button
            key={p.url}
            onClick={() => { onPresetUrl(p.url); onMusicFile(null) }}
            className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
              active === 'preset' && presetUrl === p.url
                ? 'border-purple-400 bg-purple-500/20 text-purple-200'
                : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white/80'
            }`}
          >
            🎵 {p.label}
          </button>
        ))}
        {active && (
          <button
            onClick={() => { onMusicFile(null); onPresetUrl(null) }}
            className="px-3 py-1.5 rounded-full text-sm border border-white/10 text-white/30 hover:text-white/60 transition-all"
          >
            No music
          </button>
        )}
      </div>
    </div>
  )
}
