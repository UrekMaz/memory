import React from 'react'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import {
  SortableContext, rectSortingStrategy, useSortable, arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function SortablePhoto({ photo, onRemove, onCaptionChange }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: photo.id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.45 : 1,
        borderRadius: '0.75rem',
        overflow: 'hidden',
        border: '1px solid rgba(200,144,106,0.12)',
        background: 'rgba(255,248,240,0.03)',
        position: 'relative',
      }}
      className="group"
    >
      <div {...attributes} {...listeners} style={{ cursor: 'grab' }}>
        <img
          src={photo.url}
          alt=""
          style={{ width: '100%', height: '9rem', objectFit: 'cover', display: 'block' }}
          draggable={false}
        />
      </div>

      {/* Remove button */}
      <button
        onClick={() => onRemove(photo.id)}
        style={{
          position: 'absolute',
          top: '0.4rem',
          right: '0.4rem',
          width: '1.4rem',
          height: '1.4rem',
          borderRadius: '50%',
          background: 'rgba(10,8,6,0.75)',
          border: '1px solid rgba(200,144,106,0.3)',
          color: 'rgba(240,226,208,0.7)',
          fontSize: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          opacity: 0,
          transition: 'opacity 0.15s',
        }}
        className="group-hover:!opacity-100"
        onMouseOver={e => e.currentTarget.style.opacity = 1}
        onMouseOut={e => e.currentTarget.style.opacity = 0}
      >
        ×
      </button>

      <input
        type="text"
        value={photo.caption}
        onChange={(e) => onCaptionChange(photo.id, e.target.value)}
        placeholder="Caption…"
        style={{
          width: '100%',
          background: 'rgba(10,8,6,0.6)',
          color: 'rgba(240,226,208,0.75)',
          fontSize: '0.7rem',
          fontFamily: "'Playfair Display', Georgia, serif",
          fontStyle: 'italic',
          padding: '0.35rem 0.55rem',
          outline: 'none',
          border: 'none',
          letterSpacing: '0.01em',
        }}
      />
    </div>
  )
}

export default function PhotoGrid({ photos, setPhotos }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const handleDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) {
      setPhotos((prev) => {
        const oldIdx = prev.findIndex((p) => p.id === active.id)
        const newIdx = prev.findIndex((p) => p.id === over.id)
        return arrayMove(prev, oldIdx, newIdx)
      })
    }
  }

  if (photos.length === 0) return null

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={photos.map((p) => p.id)} strategy={rectSortingStrategy}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', marginTop: '0.9rem' }}>
          {photos.map((photo) => (
            <SortablePhoto
              key={photo.id}
              photo={photo}
              onRemove={(id) => setPhotos((prev) => prev.filter((p) => p.id !== id))}
              onCaptionChange={(id, caption) =>
                setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, caption } : p)))
              }
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
