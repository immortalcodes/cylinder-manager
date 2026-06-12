import { useCallback, useEffect, useMemo, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useSheets } from './useSheets'
import { getCachedCylinders, setCachedCylinders } from '../lib/cache'
import type { Cylinder, CylinderInput } from '../types'

/** Local list state, search filtering, offline cache, and CRUD operations against Google Sheets. */
export function useCylinders() {
  const { fetchAll, addCylinder, editCylinder, removeCylinder } = useSheets()
  const [cylinders, setCylinders] = useState<Cylinder[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const [isFromCache, setIsFromCache] = useState(false)

  useEffect(() => {
    const goOnline = () => setIsOffline(false)
    const goOffline = () => setIsOffline(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!navigator.onLine) {
      const cached = await getCachedCylinders()
      setCylinders(cached ?? [])
      setIsFromCache(true)
      setLoading(false)
      return
    }

    try {
      const data = await fetchAll()
      setCylinders(data)
      setIsFromCache(false)
      await setCachedCylinders(data)
    } catch (err) {
      const cached = await getCachedCylinders()
      if (cached) {
        setCylinders(cached)
        setIsFromCache(true)
      }
      setError(err instanceof Error ? err.message : 'Failed to load cylinders')
    } finally {
      setLoading(false)
    }
  }, [fetchAll])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load on mount/auth-change
    refresh()
  }, [refresh])

  const filteredCylinders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return cylinders
    return cylinders.filter(
      (c) =>
        c.brand.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.warehouse.toLowerCase().includes(q)
    )
  }, [cylinders, searchQuery])

  const add = useCallback(
    async (input: CylinderInput) => {
      const cylinder: Cylinder = {
        ...input,
        id: uuidv4(),
        created_at: new Date().toISOString(),
      }
      setCylinders((prev) => [...prev, cylinder])
      try {
        await addCylinder(cylinder)
        await setCachedCylinders([...cylinders, cylinder])
      } catch (err) {
        setCylinders((prev) => prev.filter((c) => c.id !== cylinder.id))
        throw err
      }
    },
    [addCylinder, cylinders]
  )

  const update = useCallback(
    async (id: string, input: CylinderInput) => {
      const previous = cylinders.find((c) => c.id === id)
      if (!previous) throw new Error('Cylinder not found')
      const updated: Cylinder = { ...previous, ...input }
      setCylinders((prev) => prev.map((c) => (c.id === id ? updated : c)))
      try {
        await editCylinder(updated)
        await setCachedCylinders(cylinders.map((c) => (c.id === id ? updated : c)))
      } catch (err) {
        setCylinders((prev) => prev.map((c) => (c.id === id ? previous : c)))
        throw err
      }
    },
    [cylinders, editCylinder]
  )

  const remove = useCallback(
    async (id: string) => {
      const previous = cylinders
      setCylinders((prev) => prev.filter((c) => c.id !== id))
      try {
        await removeCylinder(id)
        await setCachedCylinders(previous.filter((c) => c.id !== id))
      } catch (err) {
        setCylinders(previous)
        throw err
      }
    },
    [cylinders, removeCylinder]
  )

  return {
    cylinders: filteredCylinders,
    totalCount: cylinders.length,
    searchQuery,
    setSearchQuery,
    loading,
    error,
    isOffline,
    isFromCache,
    refresh,
    add,
    update,
    remove,
    getById: (id: string) => cylinders.find((c) => c.id === id),
  }
}
