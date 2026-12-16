export interface AuthSession {
  userId: number
  accessToken: string
  refreshToken?: string
  expiresAtMs: number
  scope?: string
}

interface TokenResponse {
  access_token: string
  refresh_token?: string
  expires_in: number
  scope?: string
}

export interface RegisterParams {
  email: string
  firstName: string
  lastName: string
  password: string
}

export interface LoginParams {
  email: string
  password: string
}

const STORAGE_KEY = 'apk_store_session_v1'

function nowMs(): number {
  return Date.now()
}

function readSession(): AuthSession | null {
  if (!import.meta.client) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthSession
    if (!parsed?.accessToken || !parsed.expiresAtMs) return null
    return parsed
  } catch {
    return null
  }
}

function writeSession(session: AuthSession | null): void {
  if (!import.meta.client) return
  if (!session) {
    localStorage.removeItem(STORAGE_KEY)
    return
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function useAuth() {
  const session = useState<AuthSession | null>('auth.session', () => readSession())

  if (import.meta.client) {
    if (!session.value) {
      const stored = readSession()
      if (stored) session.value = stored
    }
    watch(session, value => writeSession(value), { deep: true })
  }

  const isAuthenticated = computed(() => {
    const s = session.value
    return !!s?.accessToken && (!!s.refreshToken || s.expiresAtMs > nowMs())
  })

  function setSessionFromTokenResponse(res: TokenResponse): void {
    const parts = res.access_token.split('.')
    let userId = 0
    if (parts.length === 3) {
      try {
        const payload = JSON.parse(atob(parts[1]!))
        userId = Number(payload.sub)
      } catch (e) {
        console.error('Failed to decode token payload', e)
      }
    }
    session.value = {
      userId,
      accessToken: res.access_token,
      refreshToken: res.refresh_token ?? session.value?.refreshToken,
      expiresAtMs: nowMs() + res.expires_in * 1000,
      scope: res.scope,
    }
  }

  async function register(params: RegisterParams) {
    return await $fetch('/api/auth/register', {
      method: 'POST',
      body: params,
    })
  }

  async function login(params: LoginParams): Promise<void> {
    const res = await $fetch<TokenResponse>('/api/oauth/token', {
      method: 'POST',
      body: {
        grant_type: 'password',
        client_id: 'web',
        // POC: tu peux créer un vrai client oauth_client plus tard
        username: params.email,
        password: params.password,
        scope: 'public:read org:read notifications:read',
      },
    })
    setSessionFromTokenResponse(res)
  }

  let isRefreshing = false
  let refreshPromise: Promise<void> | null = null

  async function refreshToken(): Promise<void> {
    if (isRefreshing) return refreshPromise ?? undefined
    const rt = session.value?.refreshToken
    if (!rt) {
      session.value = null
      return
    }
    isRefreshing = true
    refreshPromise = (async () => {
      try {
        const res = await $fetch<TokenResponse>('/api/oauth/token', {
          method: 'POST',
          body: {
            grant_type: 'refresh_token',
            client_id: 'web',
            refresh_token: rt,
          },
        })
        setSessionFromTokenResponse(res)
      } catch (e) {
        console.error('Failed to refresh token', e)
        // Ne déconnecter que si le serveur rejette définitivement le
        // refresh token (400/401). Un redémarrage serveur (502, réseau)
        // est transitoire : la session doit survivre.
        const status = (e as { statusCode?: number, status?: number })?.statusCode
          ?? (e as { status?: number })?.status
        if (status === 400 || status === 401) session.value = null
        throw e
      } finally {
        isRefreshing = false
        refreshPromise = null
      }
    })()
    return refreshPromise
  }

  async function logout(): Promise<void> {
    const rt = session.value?.refreshToken
    session.value = null
    if (rt) {
      try {
        await $fetch('/api/oauth/revoke', {
          method: 'POST',
          body: { token: rt, token_type_hint: 'refresh_token' },
        })
      } catch {
        // Révocation best-effort : la session locale est déjà effacée.
      }
    }
  }

  function getAccessToken(): string | null {
    if (!session.value && import.meta.client) {
      // La session peut avoir été écrite par le login sans que l'état
      // partagé de cette instance l'ait encore : relire le localStorage.
      const stored = readSession()
      if (stored) session.value = stored
    }
    if (!session.value) return null
    const buffer = 30 * 1000
    if (session.value.expiresAtMs - buffer <= nowMs()) return null
    return session.value.accessToken
  }

  async function ensureAccessToken(): Promise<string | null> {
    const current = getAccessToken()
    if (current) return current
    if (session.value?.refreshToken) {
      try { await refreshToken() } catch { return null }
      return getAccessToken()
    }
    return null
  }

  return {
    session,
    ensureAccessToken,
    isAuthenticated,
    register,
    login,
    refreshToken,
    logout,
    getAccessToken,
  }
}
