import { saveRequestForSync } from './offline-sync'

interface FetchOptions {
  method?: string
  body?: unknown
  headers?: Record<string, string>
  [key: string]: unknown
}

interface FetchError {
  statusCode?: number
  [key: string]: unknown
}

/**
 * Enveloppe le $fetch global :
 * - ajoute le Bearer token de la session quand il existe ;
 * - sur 401, tente un refresh puis rejoue la requête une fois ;
 * - hors ligne, met les requêtes mutantes en file IndexedDB (voir
 *   offline-sync.ts) et renvoie { _offline: true } à l'appelant.
 */
export default defineNuxtPlugin(() => {
  const auth = useAuth()
  const original = globalThis.$fetch as (
    request: string,
    opts?: FetchOptions,
  ) => Promise<unknown>

  globalThis.$fetch = (async (request: string, opts: FetchOptions = {}) => {
    const token = auth.getAccessToken()
    if (token) {
      opts.headers = {
        ...opts.headers ?? {},
        authorization: `Bearer ${token}`,
      }
    }

    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE']
      .includes(opts.method?.toUpperCase() || 'GET')

    try {
      return await original(request, opts)
    } catch (err) {
      const fetchError = err as FetchError
      if (fetchError.statusCode === 401 && auth.session.value?.refreshToken) {
        try {
          await auth.refreshToken()
          const newToken = auth.getAccessToken()
          if (newToken) {
            opts.headers = {
              ...opts.headers ?? {},
              authorization: `Bearer ${newToken}`,
            }
            return await original(request, opts)
          }
        } catch (refreshErr) {
          // Échec transitoire (redémarrage serveur, 502, réseau) :
          // ne pas déconnecter, la session reste valable.
          // refreshToken() n'efface la session que sur rejet 400/401.
          console.error('Refresh failed', refreshErr)
          throw err
        }
      }

      if (import.meta.client && !navigator.onLine && isMutating) {
        console.warn('Offline detected, saving request for later sync')
        await saveRequestForSync({
          url: request.toString(),
          method: opts.method || 'POST',
          body: opts.body,
          headers: opts.headers,
        })
        return { _offline: true }
      }

      throw err
    }
  }) as typeof globalThis.$fetch
})
