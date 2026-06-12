import { get, set } from 'idb-keyval'
import type { Cylinder } from '../types'

const CACHE_KEY = 'cylinders-cache'

/** Last successfully fetched cylinder list, used to render the app offline. */
export async function getCachedCylinders(): Promise<Cylinder[] | undefined> {
  return get<Cylinder[]>(CACHE_KEY)
}

export async function setCachedCylinders(cylinders: Cylinder[]): Promise<void> {
  await set(CACHE_KEY, cylinders)
}
