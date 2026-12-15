import { useAdminAuth } from './useAdminAuth'

export interface AdminOrganisation {
  id: number
  name: string
  slug: string
  role?: string
  [key: string]: unknown
}

export function useOrganisations() {
  const { getAccessToken } = useAuth()
  const organisations = useState<AdminOrganisation[]>('organisations_all', () => [])
  const loading = useState('organisations_loading', () => false)
  const error = useState<string | null>('organisations_error', () => null)

  const fetchOrganisations = async (): Promise<AdminOrganisation[]> => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<AdminOrganisation[]>('/api/orgs', {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          'X-Apk-Store-Admin': 'true',
        },
      })
      organisations.value = response
      return response
    } catch (err) {
      console.error('Fetch organisations failed:', err)
      error.value = 'Impossible de charger les organisations.'
      return []
    } finally {
      loading.value = false
    }
  }

  return { organisations, loading, error, fetchOrganisations }
}
