import React from 'react'
import { RELATIONS, MOODS, OCCASIONS } from '../lib/captions.js'

const RELATION_LABELS = {
  bestie: 'Best Friend',
  partner: 'Partner',
  family: 'Family',
  self: 'For Myself',
}

const MOOD_LABELS = {
  nostalgic: 'Nostalgic',
  fun: 'Joyful',
  emotional: 'Emotional',
  celebratory: 'Celebratory',
}

const OCCASION_LABELS = {
  birthday: 'Birthday',
  anniversary: 'Anniversary',
  graduation: 'Graduation',
  'just because': 'Just Because',
  trip: 'A Trip',
}

function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '0.35rem 0.9rem',
        borderRadius: '999px',
        fontSize: '0.75rem',
        fontWeight: 400,
        letterSpacing: '0.03em',
        cursor: 'pointer',
        border: active ? '1px solid rgba(200,144,106,0.6)' : '1px solid rgba(240,226,208,0.12)',
        background: active ? 'rgba(200,144,106,0.15)' : 'transparent',
        color: active ? '#d4a882' : 'rgba(240,226,208,0.45)',
        transition: 'all 0.18s ease',
      }}
      onMouseOver={e => { if (!active) { e.currentTarget.style.borderColor = 'rgba(240,226,208,0.28)'; e.currentTarget.style.color = 'rgba(240,226,208,0.75)' }}}
      onMouseOut={e => { if (!active) { e.currentTarget.style.borderColor = 'rgba(240,226,208,0.12)'; e.currentTarget.style.color = 'rgba(240,226,208,0.45)' }}}
    >
      {label}
    </button>
  )
}

function Group({ label, children }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <p style={{ fontSize: '0.62rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(240,226,208,0.28)', marginBottom: '0.55rem', fontWeight: 400 }}>
        {label}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {children}
      </div>
    </div>
  )
}

export default function MoodSelector({ relation, mood, occasion, onChange }) {
  return (
    <div>
      <Group label="For">
        {RELATIONS.map((r) => (
          <Chip key={r} label={RELATION_LABELS[r]} active={relation === r} onClick={() => onChange({ relation: r })} />
        ))}
      </Group>
      <Group label="Feeling">
        {MOODS.map((m) => (
          <Chip key={m} label={MOOD_LABELS[m]} active={mood === m} onClick={() => onChange({ mood: m })} />
        ))}
      </Group>
      <Group label="Occasion">
        {OCCASIONS.map((o) => (
          <Chip key={o} label={OCCASION_LABELS[o]} active={occasion === o} onClick={() => onChange({ occasion: o })} />
        ))}
      </Group>
    </div>
  )
}
