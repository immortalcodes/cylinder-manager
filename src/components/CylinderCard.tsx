import { useRef, useState, type TouchEvent } from 'react'
import type { Cylinder } from '../types'

interface CylinderCardProps {
  cylinder: Cylinder
  onTap: () => void
  onDelete: () => void
}

const SWIPE_THRESHOLD = 40
const LONG_PRESS_MS = 500

export function CylinderCard({ cylinder, onTap, onDelete }: CylinderCardProps) {
  const [revealed, setRevealed] = useState(false)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    touchStart.current = { x: touch.clientX, y: touch.clientY }
    longPressTimer.current = setTimeout(() => setRevealed(true), LONG_PRESS_MS)
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!touchStart.current) return
    const touch = e.touches[0]
    const deltaX = touch.clientX - touchStart.current.x
    const deltaY = touch.clientY - touchStart.current.y
    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
      clearLongPress()
    }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    clearLongPress()
    if (!touchStart.current) return
    const touch = e.changedTouches[0]
    const deltaX = touch.clientX - touchStart.current.x
    const deltaY = touch.clientY - touchStart.current.y
    touchStart.current = null

    if (Math.abs(deltaX) > SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY)) {
      setRevealed(deltaX < 0)
    }
  }

  const handleClick = () => {
    if (revealed) {
      setRevealed(false)
      return
    }
    onTap()
  }

  return (
    <div className="relative overflow-hidden rounded-xl">
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${cylinder.brand}`}
        className="absolute inset-y-0 right-0 flex w-22 items-center justify-center bg-red-600 font-medium text-white"
      >
        Delete
      </button>
      <div
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative flex flex-col gap-1 rounded-xl bg-gray-100 p-4 transition-transform duration-150 ${
          revealed ? '-translate-x-22' : 'translate-x-0'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="text-lg font-semibold text-gray-900">{cylinder.brand}</span>
          <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            {cylinder.warehouse}
          </span>
        </div>
        <p className="text-sm text-gray-500">{cylinder.company}</p>
        <p className="text-sm text-gray-400">
          {cylinder.height} × {cylinder.circumference} mm · {cylinder.pieces} pcs
        </p>
      </div>
    </div>
  )
}
