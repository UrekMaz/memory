import React, { useState } from 'react'
import { renderVideo } from '../lib/ffmpegRender.js'

const STAGE_LABELS = {
  preparing: 'Preparing photos…',
  encoding: 'Encoding video…',
  done: 'Done!',
}

export default function VideoRenderer({ photos, musicFile, presetUrl }) {
  const [status, setStatus] = useState(null) // null | 'loading' | 'rendering' | 'done' | 'error'
  const [progress, setProgress] = useState({ stage: '', percent: 0 })
  const [videoUrl, setVideoUrl] = useState(null)
  const [error, setError] = useState(null)

  const canRender = photos.length >= 1

  const handleRender = async () => {
    if (!canRender) return
    setStatus('rendering')
    setError(null)
    setVideoUrl(null)

    try {
      let audioSource = musicFile
      if (!audioSource && presetUrl) {
        setProgress({ stage: 'preparing', percent: 0 })
        try {
          const res = await fetch(presetUrl, { mode: 'cors' })
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          audioSource = await res.blob()
        } catch (e) {
          console.warn('Preset music fetch failed, rendering without audio:', e)
          audioSource = null
        }
      }

      const url = await renderVideo({
        photos,
        musicFile: audioSource,
        duration: photos.length * 4,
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
    <div className="space-y-4">
      {status === null && (
        <button
          onClick={handleRender}
          disabled={!canRender}
          className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all"
        >
          Create Memory Reel ✨
        </button>
      )}

      {status === 'rendering' && (
        <div className="space-y-2">
          <p className="text-sm text-white/60 text-center">{STAGE_LABELS[progress.stage] || 'Working…'}</p>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <p className="text-xs text-white/30 text-center">
            This runs in your browser — may take 1–3 min depending on photo count.
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="text-red-400 text-sm text-center space-y-2">
          <p>Something went wrong: {error}</p>
          <button onClick={() => setStatus(null)} className="underline text-white/50 hover:text-white">
            Try again
          </button>
        </div>
      )}

      {status === 'done' && videoUrl && (
        <div className="space-y-3">
          <video
            src={videoUrl}
            controls
            className="w-full rounded-xl"
          />
          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold transition-all"
            >
              Download .mp4
            </button>
            <button
              onClick={handleShare}
              className="flex-1 py-2.5 rounded-xl border border-white/20 hover:border-white/40 text-white/70 hover:text-white text-sm transition-all"
            >
              Share
            </button>
            <button
              onClick={() => { setStatus(null); setVideoUrl(null) }}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-white/30 hover:text-white/60 text-sm transition-all"
            >
              Re-render
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
