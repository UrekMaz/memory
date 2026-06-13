import React, { useState } from 'react'
import { renderVideo } from '../lib/ffmpegRender.js'

const STAGE_LABELS = {
  preparing: 'Preparing photos…',
  generating: 'Generating music…',
  analyzing: 'Syncing to the beat…',
  encoding: 'Encoding video…',
  done: 'Done!',
}

export default function VideoRenderer({ photos, musicFile, musicStyle, musicTrim }) {
  const [status, setStatus] = useState(null)
  const [progress, setProgress] = useState({ stage: '', percent: 0 })
  const [videoUrl, setVideoUrl] = useState(null)
  const [error, setError] = useState(null)
  const [bpmInfo, setBpmInfo] = useState(null)

  const canRender = photos.length >= 1

  const handleRender = async () => {
    if (!canRender) return
    setStatus('rendering')
    setError(null)
    setVideoUrl(null)
    setBpmInfo(null)

    try {
      let audioSource = musicFile

      // Generate music if a preset style is selected
      if (!audioSource && musicStyle) {
        setProgress({ stage: 'generating', percent: 0 })
        const { generateMusic } = await import('../lib/musicGen.js')
        audioSource = await generateMusic(photos.length * 4 + 10, musicStyle)
      }

      // Analyze audio to sync photo timing to the beat
      let secPerPhoto
      if (audioSource) {
        setProgress({ stage: 'analyzing', percent: 0 })
        try {
          const { analyzeAudioTiming } = await import('../lib/beatSync.js')
          const result = await analyzeAudioTiming(audioSource)
          secPerPhoto = result.secPerPhoto
          setBpmInfo(result.bpm)
        } catch {
          // Fall back to default timing if analysis fails
        }
      }

      const url = await renderVideo({
        photos,
        musicFile: audioSource,
        duration: photos.length * 4,
        secPerPhoto,
        audioTrim: musicFile ? musicTrim : null,
        onProgress: (p) => setProgress(p),
      })
      setVideoUrl(url)
      setStatus('done')
    } catch (err) {
      console.error(err)
      const msg = err.message || 'Render failed'
      const isFetchErr = msg === 'Failed to fetch' || msg.includes('NetworkError')
      setError(
        isFetchErr
          ? 'Could not load the video encoder. Check your internet connection and try again.'
          : msg
      )
      setStatus('error')
    }
  }

  const handleDownload = () => {
    const a = document.createElement('a')
    a.href = videoUrl
    a.download = 'memory-reel.mp4'
    a.click()
  }

  const handleShare = async () => {
    if (navigator.share && navigator.canShare?.({ url: videoUrl })) {
      await navigator.share({ title: 'My Memory Reel', url: videoUrl })
    } else {
      handleDownload()
    }
  }

  return (
    <div>
      {status === null && (
        <button
          onClick={handleRender}
          disabled={!canRender}
          style={{
            width: '100%',
            padding: '0.9rem',
            borderRadius: '0.75rem',
            border: 'none',
            background: canRender
              ? 'linear-gradient(135deg, #c8906a 0%, #a07070 100%)'
              : 'rgba(240,226,208,0.08)',
            color: canRender ? '#0a0806' : 'rgba(240,226,208,0.25)',
            fontSize: '0.82rem',
            fontWeight: 500,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            cursor: canRender ? 'pointer' : 'not-allowed',
            transition: 'opacity 0.18s',
            fontFamily: 'Inter, system-ui',
          }}
          onMouseOver={e => { if (canRender) e.currentTarget.style.opacity = '0.88' }}
          onMouseOut={e => { if (canRender) e.currentTarget.style.opacity = '1' }}
        >
          Create Memory Reel
        </button>
      )}

      {status === 'rendering' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <p style={{ fontSize: '0.78rem', color: 'rgba(240,226,208,0.55)', margin: 0 }}>
              {STAGE_LABELS[progress.stage] || 'Working…'}
            </p>
            <span style={{ fontSize: '0.68rem', color: 'rgba(200,144,106,0.6)', fontVariantNumeric: 'tabular-nums' }}>
              {progress.percent}%
            </span>
          </div>
          <div style={{ height: '2px', background: 'rgba(240,226,208,0.08)', borderRadius: '999px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progress.percent}%`,
                background: 'linear-gradient(90deg, #c8906a, #a07070)',
                borderRadius: '999px',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
          <p style={{ fontSize: '0.67rem', color: 'rgba(240,226,208,0.22)', textAlign: 'center', margin: 0, letterSpacing: '0.04em' }}>
            Running in your browser — this may take a minute
          </p>
        </div>
      )}

      {status === 'error' && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <p style={{ fontSize: '0.78rem', color: 'rgba(220,120,100,0.85)', margin: 0 }}>
            {error}
          </p>
          <button
            onClick={() => setStatus(null)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'rgba(240,226,208,0.35)', fontSize: '0.72rem',
              textDecoration: 'underline', textUnderlineOffset: '3px',
            }}
          >
            Try again
          </button>
        </div>
      )}

      {status === 'done' && videoUrl && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ borderRadius: '0.75rem', overflow: 'hidden', border: '1px solid rgba(200,144,106,0.18)' }}>
            <video src={videoUrl} controls style={{ width: '100%', display: 'block' }} />
          </div>
          {bpmInfo && (
            <p style={{ fontSize: '0.67rem', color: 'rgba(200,144,106,0.45)', textAlign: 'center', margin: 0, letterSpacing: '0.06em' }}>
              SYNCED TO ~{bpmInfo} BPM
            </p>
          )}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={handleDownload}
              style={{
                flex: 1, padding: '0.65rem',
                borderRadius: '0.65rem',
                border: 'none',
                background: 'linear-gradient(135deg, #c8906a, #a07070)',
                color: '#0a0806',
                fontSize: '0.75rem', fontWeight: 500,
                letterSpacing: '0.05em', textTransform: 'uppercase',
                cursor: 'pointer', fontFamily: 'Inter, system-ui',
              }}
            >
              Download
            </button>
            <button
              onClick={handleShare}
              style={{
                flex: 1, padding: '0.65rem',
                borderRadius: '0.65rem',
                border: '1px solid rgba(200,144,106,0.3)',
                background: 'transparent',
                color: 'rgba(212,168,130,0.8)',
                fontSize: '0.75rem', fontWeight: 400,
                letterSpacing: '0.05em', textTransform: 'uppercase',
                cursor: 'pointer', fontFamily: 'Inter, system-ui',
              }}
            >
              Share
            </button>
            <button
              onClick={() => { setStatus(null); setVideoUrl(null); setBpmInfo(null) }}
              style={{
                padding: '0.65rem 0.9rem',
                borderRadius: '0.65rem',
                border: '1px solid rgba(240,226,208,0.08)',
                background: 'transparent',
                color: 'rgba(240,226,208,0.25)',
                fontSize: '0.75rem', cursor: 'pointer',
                fontFamily: 'Inter, system-ui',
              }}
            >
              ↺
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
