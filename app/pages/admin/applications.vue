<script setup lang="ts">
import { useApps } from '~/composables/admin/useApps'
const searchQuery = ref('')
const { apps, loading, error, fetchApps } = useApps()

const filteredApps = computed(() => {
  if (!searchQuery.value) return apps.value
  const query = searchQuery.value.toLowerCase()
  return apps.value.filter(
    app => app.name.toLowerCase().includes(query) || app.slug.toLowerCase().includes(query),
  )
})

onMounted(() => {
  fetchApps()
})
</script>

<template>
  <Head>
    <Title>APK Store | Administration | Applications</Title>
  </Head>
  <div class="applications-page">
    <div class="header-actions">
      <div class="search-bar">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
        <input v-model="searchQuery" type="text" placeholder="Rechercher une application...">
      </div>
      <button class="btn-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
        Ajouter une application
      </button>
    </div>
    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement des applications...</p>
    </div>
    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-primary" @click="fetchApps">Réessayer</button>
    </div>
    <div v-else class="apps-grid">
      <div v-for="app in filteredApps" :key="app.id" class="app-card">
        <div class="app-card-header">
          <div class="app-logo">
            <img style="object-fit:contain;background:transparent" v-if="app.logoImageId" :src="`/api/projects/${app.id}/images/${app.logoImageId}`" :alt="app.name">
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-primary"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
          </div>
          <div class="app-title-info">
            <h4 class="app-name">{{ app.name }}</h4>
            <span class="app-org">ID: #{{ app.id }}</span>
          </div>
        </div>
        <div class="app-card-body">
          <div class="app-meta">
            <div class="meta-item">
              <span class="label">Plateforme</span>
              <span :class="[app.platform?.toLowerCase(), 'platform-badge']">{{ app.platform }}</span>
            </div>
            <div class="meta-item">
              <span class="label">Visibilité</span>
              <span class="visibility-badge">{{ app.isPublic ? 'Public' : 'Privé' }}</span>
            </div>
          </div>
          <div class="app-dates">
            <div class="date-item">
              <span class="label">Créée le</span>
              <span class="date-value">{{ new Date(app.createdAt ?? '').toLocaleDateString() }}</span>
            </div>
          </div>
        </div>
        <div class="app-card-footer">
          <button class="btn-outline">Gérer</button>
          <button class="btn-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg>
          </button>
        </div>
      </div>
    </div>
    <div v-if="!loading && !error && filteredApps.length === 0" class="empty-state">
      <p>Aucune application trouvée.</p>
    </div>
  </div>
</template>

<style scoped>
.header-actions {
  align-items:center;
  display:flex;
  gap:16px;
  justify-content:space-between;
  margin-bottom:24px;
}
.search-bar {
  flex:1;
  max-width:400px;
  position:relative;
}
.search-icon {
  color:#9ca3af;
  left:12px;
  position:absolute;
  top:50%;
  transform:translateY(-50%);
}
.search-bar input {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:8px;
  color:inherit;
  padding:10px 12px 10px 40px;
  transition:all .2s;
  width:100%;
}
@media(prefers-color-scheme:dark) {
  .search-bar input {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.search-bar input:focus {
  border-color:var(--primary);
  box-shadow:0 0 0 2px #6366f133;
  outline:none;
}
.btn-primary {
  align-items:center;
  background-color:var(--primary);
  border:none;
  border-radius:8px;
  color:#fff;
  cursor:pointer;
  display:flex;
  font-weight:500;
  gap:8px;
  padding:10px 16px;
  transition:background-color .2s;
}
.btn-primary:hover {
  background-color:var(--primary-hover);
}
.apps-grid {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fill,minmax(300px,1fr));
}
.app-card {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:12px;
  display:flex;
  flex-direction:column;
  gap:16px;
  padding:20px;
  transition:transform .2s,box-shadow .2s;
}
@media(prefers-color-scheme:dark) {
  .app-card {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.app-card:hover {
  box-shadow:0 10px 15px -3px #0000001a;
  transform:translateY(-4px);
}
.app-card-header {
  gap:12px;
}
.app-card-header,.app-logo {
  align-items:center;
  display:flex;
}
.app-logo {
  background-color:var(--bg-light);
  border-radius:10px;
  height:48px;
  justify-content:center;
  overflow:hidden;
  width:48px;
}
@media(prefers-color-scheme:dark) {
  .app-logo {
    background-color:#1f2937;
  }
}
.app-logo img {
  height:100%;
  -o-object-fit:cover;
  object-fit:cover;
  width:100%;
}
.app-title-info {
  display:flex;
  flex-direction:column;
}
.app-name {
  font-size:1.1rem;
  font-weight:600;
  margin:0;
}
.app-org {
  color:#6b7280;
  font-size:.85rem;
}
@media(prefers-color-scheme:dark) {
  .app-org {
    color:#9ca3af;
  }
}
.app-card-body {
  border-bottom:1px solid var(--border-light);
  border-top:1px solid var(--border-light);
  display:flex;
  flex-direction:column;
  gap:12px;
  padding:12px 0;
}
@media(prefers-color-scheme:dark) {
  .app-card-body {
    border-color:var(--border-dark);
  }
}
.app-meta {
  display:flex;
  justify-content:space-between;
}
.meta-item {
  display:flex;
  flex-direction:column;
  gap:4px;
}
.label {
  color:#6b7280;
  font-size:.75rem;
  font-weight:600;
  text-transform:uppercase;
}
@media(prefers-color-scheme:dark) {
  .label {
    color:#9ca3af;
  }
}
.platform-badge {
  border-radius:4px;
  font-size:.75rem;
  font-weight:700;
  padding:2px 8px;
  text-transform:uppercase;
}
.platform-badge.mobile {
  background-color:#e0e7ff;
  color:#4338ca;
}
.platform-badge.vr {
  background-color:#fae8ff;
  color:#a21caf;
}
@media(prefers-color-scheme:dark) {
  .platform-badge.mobile {
    background-color:#312e81;
    color:#a5b4fc;
  }
  .platform-badge.vr {
    background-color:#701a75;
    color:#f5d0fe;
  }
}
.visibility-badge {
  font-size:.875rem;
  font-weight:500;
}
.app-dates {
  display:flex;
  justify-content:space-between;
}
.date-value {
  font-size:.875rem;
}
.app-card-footer {
  align-items:center;
  display:flex;
  justify-content:space-between;
}
.btn-outline {
  background:none;
  border:1px solid var(--primary);
  border-radius:6px;
  color:var(--primary);
  cursor:pointer;
  font-size:.875rem;
  font-weight:500;
  padding:6px 16px;
  transition:all .2s;
}
.btn-outline:hover {
  background-color:var(--primary);
  color:#fff;
}
.btn-icon {
  background:none;
  border:none;
  border-radius:4px;
  color:#9ca3af;
  cursor:pointer;
  padding:4px;
}
.btn-icon:hover {
  background-color:var(--bg-light);
  color:inherit;
}
@media(prefers-color-scheme:dark) {
  .btn-icon:hover {
    background-color:#1f2937;
  }
}
.error-state,.loading-state {
  align-items:center;
  color:#6b7280;
  display:flex;
  flex-direction:column;
  gap:16px;
  justify-content:center;
  padding:64px;
  text-align:center;
}
.loader {
  animation:spin-5c181e8b 1s ease-in-out infinite;
  border:3px solid var(--border-light);
  border-radius:50%;
  border-top-color:var(--primary);
  height:40px;
  width:40px;
}
@keyframes spin-5c181e8b {
  to {
    transform:rotate(1turn);
  }
}
.empty-state {
  color:#6b7280;
  padding:48px;
  text-align:center;
}
</style>
