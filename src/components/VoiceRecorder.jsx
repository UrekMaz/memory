import { useRef, useState } from 'react'

export default function VoiceRecorder({ onRecordingDone }) {
  const [recording, setRecording] = useState(false)

  const mediaRef = useRef(null)
  const chunksRef = useRef([])

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    })

    chunksRef.current = []

    mediaRef.current = new MediaRecorder(stream)

    mediaRef.current.ondataavailable = (e) => {
      chunksRef.current.push(e.data)
    }

    mediaRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: 'audio/webm',
      })

      onRecordingDone(blob)
    }

    mediaRef.current.start()
    setRecording(true)
  }

  function stopRecording() {
    mediaRef.current?.stop()
    setRecording(false)
  }

  return (
    <button
      onClick={recording ? stopRecording : startRecording}
      style={{
        width: '100%',
        padding: '0.8rem',
        borderRadius: '0.7rem',
        border: '1px solid rgba(200,144,106,.2)',
        background: recording
          ? 'rgba(200,144,106,.12)'
          : 'transparent',
        color: '#f0e2d0',
        cursor: 'pointer',
      }}
    >
      {recording
        ? 'Stop Recording'
        : 'Tell us about this memory'}
    </button>
  )
}