<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'
import { useAdminAuth } from '~/composables/admin/useAdminAuth'

const { user } = useAdminAuth()
const isSidebarOpen = ref(false)
const route = useRoute()

const sidebarRef = useTemplateRef<HTMLElement>('sidebar')
onClickOutside(sidebarRef, () => {
  isSidebarOpen.value = false
})

const pageTitle = computed(() => {
  if (route.path === '/admin/organisations') return 'Organisations'
  if (route.path === '/admin/applications') return 'Applications'
  if (route.path === '/admin/users') return 'Utilisateurs'
  if (route.path === '/admin/downloads') return 'Téléchargements'
  if (route.path === '/admin/contacts') return 'Messages de contact'
  if (route.path.startsWith('/admin/contacts/') && route.path.endsWith('/reply')) return 'Répondre au message'
  return 'Dashboard'
})

const displayName = computed(() => {
  if (user.value?.firstName || user.value?.lastName) {
    return `${user.value?.firstName || ''} ${user.value?.lastName || ''}`.trim()
  }
  return user.value?.email || 'Utilisateur'
})

const userInitial = computed(() => {
  if (user.value?.firstName) {
    return user.value.firstName.charAt(0).toUpperCase()
  }
  if (user.value?.lastName) {
    return user.value.lastName.charAt(0).toUpperCase()
  }
  return (user.value?.email || 'A').charAt(0).toUpperCase()
})
</script>

<template>
  <Head>
    <Link rel="stylesheet" href="/assets/css/admin.css" />
  </Head>
  <div class="dashboard-layout">
    <aside ref="sidebar" class="sidebar" :class="{ 'sidebar-open': isSidebarOpen }">
      <div class="sidebar-header">
        <NuxtLink to="/">
          <img src="/logo.png" alt="APK Store Logo" class="sidebar-logo">
        </NuxtLink>
      </div>
      <nav class="sidebar-nav">
        <NuxtLink to="/admin" class="nav-item" exact-active-class="active">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
          Dashboard
        </NuxtLink>
        <NuxtLink to="/admin/organisations" class="nav-item" active-class="active">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18" /><path d="M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3" /><path d="M19 21V11" /><path d="M5 21V11" /><path d="M14 21V11" /><path d="M10 21V11" /></svg>
          Organisations
        </NuxtLink>
        <NuxtLink to="/admin/applications" class="nav-item" active-class="active">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
          Applications
        </NuxtLink>
        <NuxtLink to="/admin/users" class="nav-item" active-class="active">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
          Utilisateurs
        </NuxtLink>
        <NuxtLink to="/admin/downloads" class="nav-item" active-class="active">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
          Téléchargements
        </NuxtLink>
        <NuxtLink to="/admin/contacts" class="nav-item" active-class="active">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
          Contacts
        </NuxtLink>
      </nav>
    </aside>
    <main class="main-content">
      <header class="top-bar">
        <button class="menu-toggle" @click="isSidebarOpen = !isSidebarOpen">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
        </button>
        <h2>{{ pageTitle }}</h2>
        <div class="user-profile">
          <div class="avatar" :title="displayName">
            {{ userInitial }}
          </div>
          <span class="user-name">{{ displayName }}</span>
        </div>
      </header>
      <div class="content-body">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-layout {
  display:flex;
  min-height:100vh;
}
.sidebar {
  background-color:var(--card-bg-light);
  border-right:1px solid var(--border-light);
  display:flex;
  flex-direction:column;
  transition:transform .3s ease,background-color .3s;
  width:260px;
  z-index:100;
}
@media(max-width:768px) {
  .sidebar {
    height:100vh;
    position:fixed;
    transform:translate(-100%);
  }
  .sidebar-open {
    transform:translate(0);
  }
}
@media(prefers-color-scheme:dark) {
  .sidebar {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.sidebar-header {
  align-items:center;
  display:flex;
  justify-content:center;
  padding:24px;
}
.sidebar-logo {
  height:40px;
  -o-object-fit:contain;
  object-fit:contain;
  width:auto;
}
.sidebar-nav {
  flex:1;
  padding:0 12px;
}
.nav-item {
  align-items:center;
  border-radius:8px;
  color:#6b7280;
  display:flex;
  font-weight:500;
  gap:12px;
  margin-bottom:4px;
  padding:12px 16px;
  text-decoration:none;
  transition:all .2s;
}
@media(prefers-color-scheme:dark) {
  .nav-item {
    color:#9ca3af;
  }
}
.nav-item:hover {
  background-color:var(--bg-light);
  color:var(--primary);
}
@media(prefers-color-scheme:dark) {
  .nav-item:hover {
    background-color:#1f2937;
  }
}
.nav-item.active {
  background-color:#eef2ff;
  color:var(--primary);
}
@media(prefers-color-scheme:dark) {
  .nav-item.active {
    background-color:#312e81;
    color:#a5b4fc;
  }
}
.main-content {
  background-color:var(--bg-light);
  display:flex;
  flex:1;
  flex-direction:column;
  transition:background-color .3s;
}
@media(prefers-color-scheme:dark) {
  .main-content {
    background-color:var(--bg-dark);
  }
}
.top-bar {
  align-items:center;
  background-color:var(--card-bg-light);
  border-bottom:1px solid var(--border-light);
  display:flex;
  height:64px;
  justify-content:space-between;
  padding:0 24px;
  transition:background-color .3s;
}
@media(prefers-color-scheme:dark) {
  .top-bar {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.top-bar h2 {
  font-size:1.25rem;
  font-weight:600;
  margin:0;
}
.menu-toggle {
  background:none;
  border:none;
  color:inherit;
  cursor:pointer;
  display:none;
}
@media(max-width:768px) {
  .menu-toggle {
    display:block;
  }
}
.user-profile {
  align-items:center;
  display:flex;
  gap:12px;
}
.user-profile .avatar {
  align-items:center;
  background-color:var(--primary);
  border-radius:50%;
  color:#fff;
  display:flex;
  flex-shrink:0;
  font-weight:700;
  height:36px;
  justify-content:center;
  width:36px;
}
.user-name {
  font-size:.9rem;
  font-weight:500;
}
@media(max-width:640px) {
  .user-name {
    display:none;
  }
}
.content-body {
  flex:1;
  overflow-y:auto;
  padding:24px;
}
</style>
