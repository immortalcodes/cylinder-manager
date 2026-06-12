import { useRef, useState, type TouchEvent } from 'react'
import type { Cylinder } from '../types'
import { SearchBar } from './SearchBar'
import { CylinderCard } from './CylinderCard'
import { ConfirmDialog } from './ConfirmDialog'

const PULL_THRESHOLD = 70

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl bg-gray-100 p-4">
      <div className="h-5 w-1/2 rounded bg-gray-200" />
      <div className="mt-2 h-4 w-1/3 rounded bg-gray-200" />
      <div className="mt-3 h-3 w-2/3 rounded bg-gray-200" />
    </div>
  )
}

interface CylinderListProps {
  cylinders: Cylinder[]
  totalCount: number
  searchQuery: string
  onSearchChange: (query: string) => void
  loading: boolean
  error: string | null
  isOffline: boolean
  isFromCache: boolean
  onRefresh: () => Promise<void>
  onEdit: (cylinder: Cylinder) => void
  onDelete: (id: string) => Promise<void>
  autoFocusSearch?: boolean
}

export function CylinderList({
  cylinders,
  totalCount,
  searchQuery,
  onSearchChange,
  loading,
  error,
  isOffline,
  isFromCache,
  onRefresh,
  onEdit,
  onDelete,
  autoFocusSearch,
}: CylinderListProps) {
  const [pendingDelete, setPendingDelete] = useState<Cylinder | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const pullStart = useRef<number | null>(null)
  const [pullDistance, setPullDistance] = useState(0)

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (containerRef.current && containerRef.current.scrollTop === 0) {
      pullStart.current = e.touches[0].clientY
    }
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (pullStart.current === null) return
    const delta = e.touches[0].clientY - pullStart.current
    if (delta > 0) {
      setPullDistance(Math.min(delta, 100))
    }
  }

  const handleTouchEnd = async () => {
    if (pullDistance > PULL_THRESHOLD) {
      setRefreshing(true)
      await onRefresh()
      setRefreshing(false)
    }
    setPullDistance(0)
    pullStart.current = null
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    const target = pendingDelete
    setPendingDelete(null)
    try {
      await onDelete(target.id)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete cylinder')
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <SearchBar
        value={searchQuery}
        onChange={onSearchChange}
        resultCount={cylinders.length}
        autoFocus={autoFocusSearch}
      />

      {isOffline && (
        <div className="mx-4 mb-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Offline — showing last synced data
        </div>
      )}
      {!isOffline && isFromCache && error && (
        <div className="mx-4 mb-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Couldn&apos;t refresh — showing last synced data
        </div>
      )}
      {deleteError && (
        <div className="mx-4 mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {deleteError}
        </div>
      )}

      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="flex-1 overflow-y-auto px-4 pb-4"
      >
        {(refreshing || pullDistance > 0) && (
          <div className="flex justify-center py-2 text-sm text-gray-400">
            {refreshing
              ? 'Refreshing…'
              : pullDistance > PULL_THRESHOLD
                ? 'Release to refresh'
                : 'Pull to refresh'}
          </div>
        )}

        {loading && totalCount === 0 ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : totalCount === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-16 text-center text-gray-400">
            <p>No cylinders yet. Tap + to add one.</p>
          </div>
        ) : cylinders.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-16 text-center text-gray-400">
            <p>No cylinders match your search.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {cylinders.map((cylinder) => (
              <CylinderCard
                key={cylinder.id}
                cylinder={cylinder}
                onTap={() => onEdit(cylinder)}
                onDelete={() => setPendingDelete(cylinder)}
              />
            ))}
          </div>
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title={`Delete ${pendingDelete.brand}?`}
          message={`Delete ${pendingDelete.brand} (${pendingDelete.company})? This cannot be undone.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  )
}
