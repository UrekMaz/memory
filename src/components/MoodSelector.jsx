import React from 'react'
import { RELATIONS, MOODS, OCCASIONS } from '../lib/captions.js'

const RELATION_LABELS = {
  bestie: '👯 Best Friend',
  partner: '💕 Partner',
  family: '👨‍👩‍👧 Family',
  self: '✨ Self',
}

const MOOD_LABELS = {
  nostalgic: '🌙 Nostalgic',
  fun: '🎉 Fun',
  emotional: '💧 Emotional',
  celebratory: '🥂 Celebratory',
}

const OCCASION_LABELS = {
  birthday: '🎂 Birthday',
  anniversary: '💍 Anniversary',
  graduation: '🎓 Graduation',
  'just because': '💌 Just Because',
  trip: '✈️ Trip',
}

function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
        active
          ? 'border-purple-400 bg-purple-500/20 text-purple-200'
          : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white/80'
      }`}
    >
      {label}
    </button>
  )
}

export default function MoodSelector({ relation, mood, occasion, onChange }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Who's this for?</p>
        <div className="flex flex-wrap gap-2">
          {RELATIONS.map((r) => (
            <Chip key={r} label={RELATION_LABELS[r]} active={relation === r} onClick={() => onChange({ relation: r })} />
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Mood</p>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <Chip key={m} label={MOOD_LABELS[m]} active={mood === m} onClick={() => onChange({ mood: m })} />
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Occasion</p>
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((o) => (
            <Chip key={o} label={OCCASION_LABELS[o]} active={occasion === o} onClick={() => onChange({ occasion: o })} />
          ))}
        </div>
      </div>
    </div>
  )
}
