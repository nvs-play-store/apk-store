import { useAdminAuth, type AdminUser } from './useAdminAuth'

export function useUsers() {
  const { getAccessToken } = useAuth()
  const users = useState<AdminUser[]>('users_list', () => [])
  const loading = useState('users_loading', () => false)
  const error = useState<string | null>('users_error', () => null)

  const fetchUsers = async (): Promise<void> => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<AdminUser[]>('/api/users/all', {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          'X-Apk-Store-Admin': 'true',
        },
      })
      users.value = response || []
    } catch (err) {
      console.error('Fetch users failed:', err)
      error.value = 'Impossible de charger les utilisateurs.'
    } finally {
      loading.value = false
    }
  }

  return { users, loading, error, fetchUsers }
}
