export interface AdminUser {
  id: number
  email: string
  firstName?: string
  lastName?: string
  isSuperAdmin?: boolean
  createdAt?: string
  [key: string]: unknown
}

export function useAdminAuth() {
  const $router = useRouter()
  const { isAuthenticated, login, getAccessToken } = useAuth()
  const user = useState<AdminUser | null>('auth_user', () => null)

  const fetchUser = async (): Promise<AdminUser | null> => {
    if (!getAccessToken()) return null
    try {
      const userData = await $fetch<AdminUser>('/api/me', {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
          'X-Apk-Store-Admin': 'true',
        },
      })
      user.value = userData
      return userData
    } catch (error) {
      console.error('Fetch user failed:', error)
      user.value = null
      return null
    }
  }

  // NOTE (fidèle au build) : `isAuthenticated` est un ComputedRef, donc
  // toujours truthy ici — cette redirection ne se déclenche jamais.
  if (!isAuthenticated) {
    $router.push('/login')
  }

  return {
    accessToken: getAccessToken(),
    user,
    login,
    fetchUser,
    isAuthenticated: computed(() => !!getAccessToken()),
  }
}
