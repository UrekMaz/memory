import React from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function SortablePhoto({ photo, onRemove, onCaptionChange }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: photo.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative group rounded-xl overflow-hidden bg-white/5"
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
        <img
          src={photo.url}
          alt=""
          className="w-full h-36 object-cover"
          draggable={false}
        />
      </div>
      <button
        onClick={() => onRemove(photo.id)}
        className="absolute top-1 right-1 bg-black/60 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
      >
        ×
      </button>
      <input
        type="text"
        value={photo.caption}
        onChange={(e) => onCaptionChange(photo.id, e.target.value)}
        placeholder="Caption…"
        className="w-full bg-black/60 text-white text-xs px-2 py-1 outline-none placeholder-white/30 focus:bg-black/80"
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

  const removePhoto = (id) => setPhotos((prev) => prev.filter((p) => p.id !== id))

  const updateCaption = (id, caption) =>
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, caption } : p)))

  if (photos.length === 0) return null

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={photos.map((p) => p.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {photos.map((photo) => (
            <SortablePhoto
              key={photo.id}
              photo={photo}
              onRemove={removePhoto}
              onCaptionChange={updateCaption}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
