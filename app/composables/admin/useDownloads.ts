import { useAdminAuth } from './useAdminAuth'

export interface ProjectVersionDownloads {
  id?: number
  version?: string
  downloads?: number
  [key: string]: unknown
}

export interface ProjectDownloads {
  id: number
  name: string
  slug: string
  downloads: number
  versions: ProjectVersionDownloads[]
}

export interface OrganisationDownloads {
  id: number
  name: string
  slug: string
  totalDownloads: number
  projects: ProjectDownloads[]
}

interface GlobalStatsResponse {
  totalDownloads?: number
  organisations?: Array<{
    id: number
    name: string
    slug: string
    downloads: number
    projects: ProjectDownloads[]
  }>
}

export function useDownloads() {
  const { getAccessToken } = useAuth()
  const downloadsTree = useState<OrganisationDownloads[]>('downloads_tree', () => [])
  const rawStats = useState<GlobalStatsResponse | null>('downloads_raw_stats', () => null)
  const loading = useState('downloads_loading', () => false)
  const error = useState<string | null>('downloads_error', () => null)

  const fetchDownloadsTree = async (): Promise<void> => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<GlobalStatsResponse>('/api/stats/global', {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          'X-Apk-Store-Admin': 'true',
        },
      })
      rawStats.value = response
      if (response && response.organisations) {
        downloadsTree.value = response.organisations.map(org => ({
          id: org.id,
          name: org.name,
          slug: org.slug,
          totalDownloads: org.downloads,
          projects: org.projects.map(project => ({
            id: project.id,
            name: project.name,
            slug: project.slug,
            downloads: project.downloads,
            versions: project.versions,
          })),
        }))
      } else {
        downloadsTree.value = []
      }
    } catch (err) {
      console.error('Fetch downloads tree failed:', err)
      error.value = 'Impossible de récupérer les statistiques de téléchargement.'
    } finally {
      loading.value = false
    }
  }

  const fetchProjectDownloads = fetchDownloadsTree

  const totalDownloads = computed(() => rawStats.value?.totalDownloads || 0)

  return {
    downloadsTree,
    loading,
    error,
    fetchProjectDownloads,
    fetchDownloadsTree,
    totalDownloads,
  }
}
