import { useAdminAuth } from './useAdminAuth'

export interface AdminApp {
  id: number
  name: string
  slug: string
  platform?: string
  isPublic?: boolean
  logoImageId?: number | null
  createdAt?: string
  [key: string]: unknown
}

export function useApps() {
  const { getAccessToken } = useAuth()
  const apps = useState<AdminApp[]>('apps_list', () => [])
  const loading = useState('apps_loading', () => false)
  const error = useState<string | null>('apps_error', () => null)

  const fetchApps = async (): Promise<void> => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<AdminApp[]>('/api/projects', {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          'X-Apk-Store-Admin': 'true',
        },
      })
      apps.value = response || []
    } catch (err) {
      console.error('Fetch apps failed:', err)
      error.value = 'Impossible de charger les applications.'
    } finally {
      loading.value = false
    }
  }

  return { apps, loading, error, fetchApps }
}
