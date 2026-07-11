import React, { useState, useEffect } from 'react'
import PhotoUpload from './components/PhotoUpload.jsx'
import PhotoGrid from './components/PhotoGrid.jsx'
import MoodSelector from './components/MoodSelector.jsx'
import MusicSelector from './components/MusicSelector.jsx'
import VideoRenderer from './components/VideoRenderer.jsx'
import { assignCaptionsToPhotos } from './lib/captions.js'
import VoiceRecorder from './components/VoiceRecorder'
import { generateStory } from './lib/generateStory.js'

export default function App() {
  const [photos, setPhotos] = useState([])
  const [relation, setRelation] = useState('bestie')
  const [mood, setMood] = useState('nostalgic')
  const [occasion, setOccasion] = useState('just because')
  const [musicFile, setMusicFile] = useState(null)
  const [musicStyle, setMusicStyle] = useState(null)
  const [musicTrim, setMusicTrim] = useState(null)
  const [voiceBlob, setVoiceBlob] = useState(null)
  const [isGeneratingStory, setIsGeneratingStory] = useState(false)
  const [storyResult, setStoryResult] = useState(null) // { title, captions, ending }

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

  async function handleGenerateStory() {
    if (!voiceBlob || photos.length === 0) return

    try {
      setIsGeneratingStory(true)

      const result = await generateStory({
        audioBlob: voiceBlob,
        relation,
        mood,
        occasion,
        photoCount: photos.length,
      })

      console.log('Story result:', result)
      setStoryResult(result)

      // Assign captions back onto photos
      setPhotos((prev) =>
        prev.map((photo, i) => ({
          ...photo,
          caption: result.captions?.[i] ?? photo.caption,
        }))
      )
    } catch (err) {
      console.error('generateStory failed:', err)
      alert('Could not generate story: ' + err.message)
    } finally {
      setIsGeneratingStory(false)
    }
  }

  useEffect(() => {
    if (photos.length === 0) return
    setPhotos((prev) =>
      assignCaptionsToPhotos(prev.map((p) => ({ ...p, caption: '' })), relation, mood)
    )
  }, [relation, mood])

  const hasPhotos = photos.length > 0

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(ellipse at 15% 20%, rgba(200,144,106,0.10) 0%, transparent 50%),' +
          'radial-gradient(ellipse at 85% 80%, rgba(160,112,96,0.08) 0%, transparent 50%),' +
          '#0a0806',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '2.5rem 2rem',
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          gap: '1.5rem',
          alignItems: 'start',
          minHeight: '100vh',
        }}
        className="layout-grid"
      >
        {/* ── LEFT COLUMN: header + photos ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <header style={{ paddingBottom: '0.25rem' }}>
            <p
              style={{
                fontSize: '0.62rem',
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                color: 'rgba(200,144,106,0.6)',
                marginBottom: '0.6rem',
                fontFamily: 'Inter, system-ui',
              }}
            >
              memory reel • Beta
            </p>
            <h1
              className="font-display"
              style={{
                fontStyle: 'italic',
                fontSize: 'clamp(1.9rem, 3vw, 2.6rem)',
                lineHeight: 1.18,
                color: '#f0e2d0',
                letterSpacing: '-0.01em',
                margin: 0,
              }}
            >
              Your moments,<br />beautifully remembered.
            </h1>
            <p
              style={{
                marginTop: '0.6rem',
                fontSize: '0.75rem',
                color: 'rgba(240,226,208,0.32)',
                letterSpacing: '0.03em',
                fontFamily: 'Inter, system-ui',
              }}
            >
              Upload · arrange · score · export — all in your browser
            </p>
          </header>

          <Card step="01" label="Photos">
            <PhotoUpload onAdd={handleAddPhotos} />
            {hasPhotos && (
              <p
                style={{
                  fontSize: '0.68rem',
                  color: 'rgba(240,226,208,0.28)',
                  letterSpacing: '0.05em',
                  marginTop: '0.5rem',
                  marginBottom: 0,
                }}
              >
                {photos.length} photo{photos.length !== 1 ? 's' : ''} — drag to reorder
              </p>
            )}
            <PhotoGrid photos={photos} setPhotos={setPhotos} />
          </Card>

          <p
            style={{
              textAlign: 'center',
              fontSize: '0.62rem',
              color: 'rgba(240,226,208,0.14)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              paddingTop: '0.5rem',
            }}
          >
            Stays in your browser · Never uploaded
          </p>
        </div>

        {/* ── RIGHT COLUMN: controls + render ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '0.25rem' }}>
          {hasPhotos ? (
            <>
              <Card step="02" label="The Feeling">
                <MoodSelector
                  relation={relation}
                  mood={mood}
                  occasion={occasion}
                  onChange={handleMoodChange}
                />
              </Card>

              {/* ── Step 03: Tell The Story ── */}
              <Card step="03" label="Tell The Story">
                <VoiceRecorder onRecordingDone={setVoiceBlob} />

                {voiceBlob && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <p style={{
                      fontSize: '0.72rem',
                      color: 'rgba(200,144,106,0.7)',
                      marginBottom: '0.5rem',
                      letterSpacing: '0.03em',
                    }}>
                      Recording captured ✓
                    </p>
                    <audio
                      controls
                      src={URL.createObjectURL(voiceBlob)}
                      style={{ width: '100%', marginBottom: '0.75rem' }}
                    />

                    {/* Story result preview */}
                    {storyResult && (
                      <div style={{
                        background: 'rgba(200,144,106,0.06)',
                        border: '1px solid rgba(200,144,106,0.15)',
                        borderRadius: '0.6rem',
                        padding: '0.85rem 1rem',
                        marginBottom: '0.75rem',
                      }}>
                        {storyResult.title && (
                          <p style={{
                            fontSize: '0.8rem',
                            color: 'rgba(200,144,106,0.9)',
                            fontStyle: 'italic',
                            marginBottom: '0.4rem',
                          }}>
                            {storyResult.title}
                          </p>
                        )}
                        <p style={{
                          fontSize: '0.7rem',
                          color: 'rgba(240,226,208,0.5)',
                          lineHeight: 1.5,
                          margin: 0,
                        }}>
                          {storyResult.captions?.length} captions added to your photos ✓
                        </p>
                        {storyResult.ending && (
                          <p style={{
                            fontSize: '0.7rem',
                            color: 'rgba(240,226,208,0.4)',
                            fontStyle: 'italic',
                            marginTop: '0.4rem',
                            marginBottom: 0,
                          }}>
                            "{storyResult.ending}"
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      onClick={handleGenerateStory}
                      disabled={isGeneratingStory}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.7rem',
                        border: '1px solid rgba(200,144,106,0.35)',
                        background: isGeneratingStory
                          ? 'rgba(200,144,106,0.06)'
                          : 'rgba(200,144,106,0.14)',
                        color: isGeneratingStory
                          ? 'rgba(240,226,208,0.3)'
                          : '#f0e2d0',
                        cursor: isGeneratingStory ? 'not-allowed' : 'pointer',
                        fontSize: '0.78rem',
                        letterSpacing: '0.04em',
                        transition: 'all 0.2s',
                      }}
                    >
                      {isGeneratingStory
                        ? 'Generating captions…'
                        : storyResult
                          ? 'Regenerate captions'
                          : 'Generate memory story →'}
                    </button>
                  </div>
                )}
              </Card>

              {/* ── Step 04: Soundtrack ── */}
              <Card step="04" label="Soundtrack">
                <MusicSelector
                  musicFile={musicFile}
                  musicStyle={musicStyle}
                  onMusicFile={setMusicFile}
                  onMusicStyle={setMusicStyle}
                  onMusicTrim={setMusicTrim}
                />
              </Card>

              {/* ── Step 05: Create ── */}
              <Card step="05" label="Create">
                <VideoRenderer
                  photos={photos}
                  musicFile={musicFile}
                  musicStyle={musicStyle}
                  musicTrim={musicTrim}
                  voiceBlob={voiceBlob}
                />
              </Card>
            </>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                paddingTop: '6rem',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '2rem', opacity: 0.12 }}>◈</div>
              <p
                style={{
                  fontSize: '0.78rem',
                  color: 'rgba(240,226,208,0.18)',
                  letterSpacing: '0.04em',
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontStyle: 'italic',
                }}
              >
                Upload your photos to begin
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

function Card({ step, label, children }) {
  return (
    <div
      style={{
        background: 'rgba(255,248,240,0.025)',
        border: '1px solid rgba(200,144,106,0.13)',
        borderRadius: '1.1rem',
        padding: '1.25rem 1.35rem',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '0.5rem',
          marginBottom: '1rem',
        }}
      >
        <span
          className="font-display"
          style={{
            fontStyle: 'italic',
            color: 'rgba(200,144,106,0.45)',
            fontSize: '0.65rem',
            letterSpacing: '0.06em',
          }}
        >
          {step}
        </span>
        <span
          style={{
            color: 'rgba(240,226,208,0.45)',
            fontSize: '0.62rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            fontWeight: 400,
          }}
        >
          {label}
        </span>
      </div>
      {children}
    </div>
  )
}
