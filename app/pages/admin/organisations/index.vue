<script setup lang="ts">
import { useOrganisations } from '~/composables/admin/useOrganisations'
const searchQuery = ref('')
const { organisations, loading, error, fetchOrganisations } = useOrganisations()

const filteredOrganisations = computed(() => {
  if (!searchQuery.value) return organisations.value
  const query = searchQuery.value.toLowerCase()
  return organisations.value.filter(
    org => org.name.toLowerCase().includes(query) || org.slug.toLowerCase().includes(query),
  )
})

onMounted(() => {
  fetchOrganisations()
})
</script>

<template>
  <Head>
    <Title>APK Store | Administration | Organisations</Title>
  </Head>
  <div class="organisations-page">
    <div class="header-actions">
      <div class="search-bar">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
        <input v-model="searchQuery" type="text" placeholder="Rechercher une organisation...">
      </div>
    </div>
    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement des organisations...</p>
    </div>
    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-primary" @click="fetchOrganisations">Réessayer</button>
    </div>
    <div v-else class="organisations-grid">
      <div v-for="org in filteredOrganisations" :key="org.id" class="org-card">
        <div class="org-info">
          <div class="org-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18" /><path d="M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3" /><path d="M19 21V11" /><path d="M5 21V11" /><path d="M14 21V11" /><path d="M10 21V11" /></svg>
          </div>
          <div class="org-details">
            <h4 class="org-name">{{ org.name }}</h4>
            <span class="org-slug">/{{ org.slug }}</span>
          </div>
        </div>
        <div class="org-meta">
          <div class="meta-item">
            <span class="label">Créée le</span>
            <span class="value">{{ new Date(String(org.createdAt)).toLocaleDateString() }}</span>
          </div>
          <div v-if="org.role" class="meta-item mt-2">
            <span class="label">Votre Rôle</span>
            <span :class="[org.role.toLowerCase(), 'role-badge']">{{ org.role }}</span>
          </div>
        </div>
        <div class="org-footer">
          <NuxtLink :to="`/admin/organisations/${org.slug}`" class="btn-outline">
            Voir les détails
          </NuxtLink>
        </div>
      </div>
    </div>
    <div v-if="!loading && !error && filteredOrganisations.length === 0" class="empty-state">
      <p>Aucune organisation trouvée.</p>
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
.organisations-grid {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fill,minmax(300px,1fr));
}
.org-card {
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
  .org-card {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.org-card:hover {
  box-shadow:0 10px 15px -3px #0000001a;
  transform:translateY(-4px);
}
.org-info {
  gap:12px;
}
.org-icon,.org-info {
  align-items:center;
  display:flex;
}
.org-icon {
  background-color:#fae8ff;
  border-radius:10px;
  color:#a21caf;
  height:48px;
  justify-content:center;
  width:48px;
}
@media(prefers-color-scheme:dark) {
  .org-icon {
    background-color:#701a75;
    color:#f5d0fe;
  }
}
.org-details {
  display:flex;
  flex-direction:column;
}
.org-name {
  font-size:1.1rem;
  font-weight:600;
  margin:0;
}
.org-slug {
  color:#6b7280;
  font-size:.85rem;
}
@media(prefers-color-scheme:dark) {
  .org-slug {
    color:#9ca3af;
  }
}
.org-meta {
  border-bottom:1px solid var(--border-light);
  border-top:1px solid var(--border-light);
  padding:12px 0;
}
@media(prefers-color-scheme:dark) {
  .org-meta {
    border-color:var(--border-dark);
  }
}
.meta-item {
  align-items:center;
  display:flex;
  justify-content:space-between;
}
.meta-item .label {
  color:#6b7280;
  font-size:.875rem;
}
.meta-item .value {
  font-size:.875rem;
  font-weight:500;
}
.mt-2 {
  margin-top:8px;
}
@media(prefers-color-scheme:dark) {
  .meta-item .label {
    color:#9ca3af;
  }
}
.role-badge {
  border-radius:9999px;
  font-size:.75rem;
  font-weight:600;
  padding:2px 8px;
  text-transform:uppercase;
}
.role-badge.admin {
  background-color:#fee2e2;
  color:#991b1b;
}
.role-badge.developer {
  background-color:#e0e7ff;
  color:#3730a3;
}
.role-badge.user {
  background-color:#f3f4f6;
  color:#374151;
}
@media(prefers-color-scheme:dark) {
  .role-badge.admin {
    background-color:#7f1d1d;
    color:#fecaca;
  }
  .role-badge.developer {
    background-color:#312e81;
    color:#c7d2fe;
  }
  .role-badge.user {
    background-color:#374151;
    color:#d1d5db;
  }
}
.org-footer {
  display:flex;
  justify-content:flex-end;
}
.btn-outline {
  border:1px solid var(--primary);
  border-radius:6px;
  color:var(--primary);
  font-size:.875rem;
  font-weight:500;
  padding:6px 12px;
  text-decoration:none;
  transition:all .2s;
}
.btn-outline:hover {
  background-color:var(--primary);
  color:#fff;
}
.empty-state {
  color:#6b7280;
  padding:48px;
  text-align:center;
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
  animation:spin-a98f68c7 1s ease-in-out infinite;
  border:3px solid var(--border-light);
  border-radius:50%;
  border-top-color:var(--primary);
  height:40px;
  width:40px;
}
@keyframes spin-a98f68c7 {
  to {
    transform:rotate(1turn);
  }
}
</style>
