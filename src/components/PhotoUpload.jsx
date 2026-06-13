import React, { useCallback } from 'react'

export default function PhotoUpload({ onAdd }) {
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
    handleFiles(e.dataTransfer.files)
  }

  return (
    <label
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
      className="block border-2 border-dashed border-white/20 rounded-2xl p-10 text-center cursor-pointer hover:border-purple-400 hover:bg-white/5 transition-all"
    >
      <input
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="text-4xl mb-3">📸</div>
      <p className="text-white/70 text-sm">Drop photos here or click to upload</p>
      <p className="text-white/40 text-xs mt-1">JPEG, PNG, WEBP — stays in your browser</p>
    </label>
  )
}
