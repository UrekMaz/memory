import React, { useCallback, useState } from 'react'

export default function PhotoUpload({ onAdd }) {
  const [dragging, setDragging] = useState(false)

  const handleFiles = useCallback((files) => {
    const imgs = Array.from(files).filter((f) => f.type.startsWith('image/'))
    const newPhotos = imgs.map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file),
      caption: '',
    }))
    onAdd(newPhotos)
  }, [onAdd])

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  return (
    <label
      onDrop={onDrop}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      style={{
        display: 'block',
        border: `1.5px dashed ${dragging ? 'rgba(200,144,106,0.7)' : 'rgba(200,144,106,0.25)'}`,
        borderRadius: '1rem',
        padding: '2.2rem 1.5rem',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragging ? 'rgba(200,144,106,0.05)' : 'transparent',
        transition: 'all 0.2s ease',
      }}
    >
      <input
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div style={{ fontSize: '1.8rem', marginBottom: '0.6rem', opacity: 0.7 }}>◈</div>
      <p style={{ color: 'rgba(240,226,208,0.65)', fontSize: '0.82rem', marginBottom: '0.25rem' }}>
        Drop your photos here, or <span style={{ color: '#c8906a', textDecoration: 'underline', textUnderlineOffset: '3px' }}>browse</span>
      </p>
      <p style={{ color: 'rgba(240,226,208,0.28)', fontSize: '0.72rem', letterSpacing: '0.04em' }}>
        JPEG · PNG · WEBP
      </p>
    </label>
  )
}
