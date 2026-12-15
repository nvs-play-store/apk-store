import { openDB, type IDBPDatabase } from 'idb'

export interface PendingRequest {
  id?: number
  url: string
  method: string
  body?: unknown
  headers?: Record<string, string>
  timestamp: number
}

const DB_NAME = 'offline-requests'
const STORE_NAME = 'pending-requests'

let dbPromise: Promise<IDBPDatabase> | null = null

function getDb(): Promise<IDBPDatabase> | null {
  if (!import.meta.client) return null
  dbPromise ??= openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true })
    },
  })
  return dbPromise
}

/** Met une requête mutante en file d'attente IndexedDB pour rejeu ultérieur. */
export async function saveRequestForSync(
  request: Omit<PendingRequest, 'id' | 'timestamp'>,
): Promise<void> {
  const db = await getDb()
  if (db) {
    await db.add(STORE_NAME, { ...request, timestamp: Date.now() })
  }
}

async function getPendingRequests(): Promise<PendingRequest[]> {
  const db = await getDb()
  return db ? await db.getAll(STORE_NAME) : []
}

async function deletePendingRequest(id: number): Promise<void> {
  const db = await getDb()
  if (db) {
    await db.delete(STORE_NAME, id)
  }
}

/** Rejoue les requêtes en attente dès que la connexion est revenue. */
export async function syncPendingRequests(): Promise<void> {
  if (!navigator.onLine) return
  const pending = await getPendingRequests()
  for (const request of pending) {
    try {
      await $fetch(request.url, {
        method: request.method as 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        body: request.body as Record<string, unknown> | undefined,
        headers: request.headers,
      })
      if (request.id !== undefined) {
        await deletePendingRequest(request.id)
      }
      console.log(`Synchronized request to ${request.url}`)
    } catch (err) {
      console.error(`Failed to sync request to ${request.url}`, err)
    }
  }
}

export default defineNuxtPlugin(() => {
  if (!import.meta.client) return
  window.addEventListener('online', () => {
    syncPendingRequests()
  })
  if (navigator.onLine) {
    syncPendingRequests()
  }
})
