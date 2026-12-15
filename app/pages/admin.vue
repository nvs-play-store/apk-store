<script setup lang="ts">
import { useAdminAuth } from '~/composables/admin/useAdminAuth'
definePageMeta({
  layout: 'admin',
})

const isLoading = ref(true)
const { isAuthenticated, fetchUser, user } = useAdminAuth()
const router = useRouter()

onMounted(async () => {
  const fetchedUser = await fetchUser()
  if (fetchedUser && !fetchedUser.isSuperAdmin) {
    await router.push('/login')
    return
  }
  setTimeout(() => {
    isLoading.value = false
  }, 1000)
})
</script>

<template>
  <Head v-if="!isAuthenticated">
    <Title>APK Store | Administration | {{ isLoading ? 'Chargement...' : 'Error' }}</Title>
  </Head>
  <div class="app-root">
    <NuxtRouteAnnouncer />
    <AdminLoadingScreen v-if="isLoading" />
    <template v-else>
      <NuxtLayout v-if="isAuthenticated && user?.isSuperAdmin">
        <NuxtPage :key="$route.fullPath" />
      </NuxtLayout>
      <AdminLoginError v-else />
    </template>
  </div>
</template>

<style>
.app-root {
  min-height:100vh;
}
</style>
