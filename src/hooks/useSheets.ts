import { useCallback } from 'react'
import { useAuth } from '../lib/auth'
import * as sheetsApi from '../lib/sheetsApi'
import type { Cylinder } from '../types'

const SPREADSHEET_ID = import.meta.env.VITE_SPREADSHEET_ID

// Cached for the lifetime of the page; the sheet's structure doesn't change at runtime.
let cachedSheetId: number | null = null

/** Thin wrapper around sheetsApi that supplies the spreadsheet id and current auth token. */
export function useSheets() {
  const { token } = useAuth()

  const fetchAll = useCallback(async (): Promise<Cylinder[]> => {
    if (!token) throw new Error('Not authenticated')
    return sheetsApi.fetchAll(SPREADSHEET_ID, token)
  }, [token])

  const addCylinder = useCallback(
    async (cylinder: Cylinder): Promise<void> => {
      if (!token) throw new Error('Not authenticated')
      await sheetsApi.appendRow(SPREADSHEET_ID, token, cylinder)
    },
    [token]
  )

  const editCylinder = useCallback(
    async (cylinder: Cylinder): Promise<void> => {
      if (!token) throw new Error('Not authenticated')
      await sheetsApi.updateRow(SPREADSHEET_ID, token, cylinder)
    },
    [token]
  )

  const removeCylinder = useCallback(
    async (id: string): Promise<void> => {
      if (!token) throw new Error('Not authenticated')
      if (cachedSheetId === null) {
        cachedSheetId = await sheetsApi.getSheetId(SPREADSHEET_ID, token)
      }
      await sheetsApi.deleteRow(SPREADSHEET_ID, token, cachedSheetId, id)
    },
    [token]
  )

  return { fetchAll, addCylinder, editCylinder, removeCylinder }
}
