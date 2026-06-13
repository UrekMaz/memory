import React, { useState, useEffect } from 'react'
import PhotoUpload from './components/PhotoUpload.jsx'
import PhotoGrid from './components/PhotoGrid.jsx'
import MoodSelector from './components/MoodSelector.jsx'
import MusicSelector from './components/MusicSelector.jsx'
import VideoRenderer from './components/VideoRenderer.jsx'
import { assignCaptionsToPhotos } from './lib/captions.js'

export default function App() {
  const [photos, setPhotos] = useState([])
  const [relation, setRelation] = useState('bestie')
  const [mood, setMood] = useState('nostalgic')
  const [occasion, setOccasion] = useState('just because')
  const [musicFile, setMusicFile] = useState(null)
  const [musicStyle, setMusicStyle] = useState(null)

  const handleMoodChange = (patch) => {
    if (patch.relation) setRelation(patch.relation)
    if (patch.mood) setMood(patch.mood)
    if (patch.occasion) setOccasion(patch.occasion)
  }

  const handleAddPhotos = (newPhotos) => {
    setPhotos((prev) => {
      const combined = [...prev, ...newPhotos]
      return assignCaptionsToPhotos(combined, relation, mood)
    })
  }

  // Re-assign captions when mood/relation changes (only for photos without custom captions)
  useEffect(() => {
    if (photos.length === 0) return
    setPhotos((prev) => assignCaptionsToPhotos(prev.map((p) => ({ ...p, caption: '' })), relation, mood))
  }, [relation, mood])

  const step = photos.length === 0 ? 1 : 2

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f0f1a] to-[#0f0f0f]">
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">

        {/* Header */}
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-white">Memory Reel</h1>
          <p className="text-white/40 text-sm">Turn your photos into a cinematic video — stays in your browser</p>
        </div>

        {/* Step 1: Upload */}
        <Section label="1 — Photos">
          <PhotoUpload onAdd={handleAddPhotos} />
          {photos.length > 0 && (
            <p className="text-xs text-white/30 mt-2">{photos.length} photo{photos.length !== 1 ? 's' : ''} — drag to reorder</p>
          )}
          <PhotoGrid photos={photos} setPhotos={setPhotos} />
        </Section>

        {/* Step 2: Mood */}
        {step >= 2 && (
          <Section label="2 — Vibe">
            <MoodSelector
              relation={relation}
              mood={mood}
              occasion={occasion}
              onChange={handleMoodChange}
            />
          </Section>
        )}

        {/* Step 3: Music */}
        {step >= 2 && (
          <Section label="3 — Music">
            <MusicSelector
              musicFile={musicFile}
              musicStyle={musicStyle}
              onMusicFile={setMusicFile}
              onMusicStyle={setMusicStyle}
            />
          </Section>
        )}

        {/* Step 4: Render */}
        {step >= 2 && (
          <Section label="4 — Create">
            <VideoRenderer
              photos={photos}
              musicFile={musicFile}
              musicStyle={musicStyle}
            />
          </Section>
        )}

      </div>
    </div>
  )
}

function Section({ label, children }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-white/30 uppercase tracking-widest font-medium">{label}</p>
      {children}
    </div>
  )
}
