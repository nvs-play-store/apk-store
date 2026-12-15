<script setup lang="ts">
import { useAdminAuth } from '~/composables/admin/useAdminAuth'
const route = useRoute()
const { accessToken, user } = useAdminAuth()

interface OrganisationProject {
  id: number
  name: string
  slug: string
  platform?: string
  isPublic?: boolean
  logoImageId?: number | null
}

interface Organisation {
  id: number
  name: string
  slug: string
  createdAt: string
  projects?: OrganisationProject[]
}

const organisation = ref<Organisation | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const slug = route.params.slug

const orgRole = computed(() => {
  if (!user.value || !organisation.value) return null
  const userOrgs = user.value.organisations as { slug: string, role?: string }[] | undefined
  const userOrg = userOrgs?.find(o => o.slug === organisation.value?.slug)
  return userOrg?.role || null
})

const fetchOrganisation = async () => {
  loading.value = true
  error.value = null
  try {
    organisation.value = await $fetch<Organisation>(`/api/orgs/${slug}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  }
  catch (e) {
    console.error('Fetch organisation details failed:', e)
    error.value = 'Impossible de charger les détails de l\'organisation.'
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchOrganisation()
})
</script>

<template>
  <Head>
    <Title>APK Store | Administration | {{ organisation?.name }}</Title>
  </Head>
  <div class="org-details-page">
    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement des détails de l'organisation...</p>
    </div>
    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <NuxtLink to="/admin/organisations" class="btn-primary">Retour aux organisations</NuxtLink>
    </div>
    <div v-else-if="organisation" class="org-container">
      <div class="header-section">
        <NuxtLink to="/admin/organisations" class="back-link">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
          Retour
        </NuxtLink>
        <div class="title-with-badge">
          <h2 class="page-title">{{ organisation.name }}</h2>
          <span class="slug-badge">/{{ organisation.slug }}</span>
        </div>
      </div>
      <div class="org-overview">
        <div class="info-card">
          <div class="info-item">
            <span class="label">Date de création</span>
            <span class="value">{{ new Date(organisation.createdAt).toLocaleDateString() }}</span>
          </div>
          <div v-if="orgRole" class="info-item">
            <span class="label">Votre Rôle</span>
            <span :class="[orgRole.toLowerCase(), 'role-badge']">{{ orgRole }}</span>
          </div>
        </div>
      </div>
      <div class="projects-section">
        <div class="section-header">
          <h3>Applications de l'organisation</h3>
          <span class="count-badge">{{ organisation.projects?.length || 0 }}</span>
        </div>
        <div v-if="organisation.projects && organisation.projects.length > 0" class="projects-grid">
          <div v-for="project in organisation.projects" :key="project.id" class="project-card">
            <div class="project-info">
              <div class="project-logo">
                <img style="object-fit:contain;background:transparent"
                  v-if="project.logoImageId"
                  :src="`/api/projects/${project.id}/images/${project.logoImageId}`"
                  :alt="project.name"
                  class="project-logo-img"
                >
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-primary"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
              </div>
              <div class="project-details">
                <h4 class="project-name">{{ project.name }}</h4>
                <span class="project-slug">{{ project.slug }}</span>
              </div>
            </div>
            <div class="project-meta">
              <span :class="[project.platform?.toLowerCase(), 'platform-tag']">{{ project.platform }}</span>
              <span class="visibility-tag">{{ project.isPublic ? 'Public' : 'Privé' }}</span>
            </div>
          </div>
        </div>
        <div v-else class="empty-projects">
          <p>Aucune application trouvée pour cette organisation.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.org-details-page {
  padding:24px 0;
}
.header-section {
  display:flex;
  flex-direction:column;
  gap:16px;
  margin-bottom:32px;
}
.back-link {
  align-items:center;
  color:#6b7280;
  display:flex;
  font-size:.875rem;
  font-weight:500;
  gap:8px;
  text-decoration:none;
  transition:color .2s;
}
.back-link:hover {
  color:var(--primary);
}
.title-with-badge {
  align-items:center;
  display:flex;
  flex-wrap:wrap;
  gap:12px;
}
.page-title {
  font-size:1.875rem;
  font-weight:700;
  margin:0;
}
.slug-badge {
  background-color:var(--bg-light);
  border-radius:9999px;
  color:#6b7280;
  font-family:monospace;
  font-size:.875rem;
  padding:4px 12px;
}
@media(prefers-color-scheme:dark) {
  .slug-badge {
    background-color:#1f2937;
    color:#9ca3af;
  }
}
.org-overview {
  margin-bottom:40px;
}
.info-card {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:12px;
  display:flex;
  gap:48px;
  padding:24px;
}
@media(prefers-color-scheme:dark) {
  .info-card {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.info-item {
  display:flex;
  flex-direction:column;
  gap:4px;
}
.info-item .label {
  color:#6b7280;
  font-size:.75rem;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
}
.info-item .value {
  font-size:1.125rem;
  font-weight:600;
}
.role-badge {
  border-radius:9999px;
  display:inline-block;
  font-size:.75rem;
  font-weight:700;
  margin-top:4px;
  padding:4px 10px;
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
.projects-section {
  display:flex;
  flex-direction:column;
  gap:24px;
}
.section-header {
  align-items:center;
  display:flex;
  gap:12px;
}
.section-header h3 {
  font-size:1.25rem;
  font-weight:600;
  margin:0;
}
.count-badge {
  background-color:var(--primary);
  border-radius:6px;
  color:#fff;
  font-size:.875rem;
  font-weight:600;
  padding:2px 8px;
}
.projects-grid {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fill,minmax(280px,1fr));
}
.project-card {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:12px;
  padding:16px;
  transition:all .2s;
}
@media(prefers-color-scheme:dark) {
  .project-card {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.project-card:hover {
  box-shadow:0 4px 6px -1px #0000001a;
  transform:translateY(-2px);
}
.project-info {
  gap:12px;
  margin-bottom:16px;
}
.project-info,.project-logo {
  align-items:center;
  display:flex;
}
.project-logo {
  background-color:var(--bg-light);
  border-radius:8px;
  flex-shrink:0;
  height:40px;
  justify-content:center;
  width:40px;
}
@media(prefers-color-scheme:dark) {
  .project-logo {
    background-color:#1f2937;
  }
}
.project-logo-img {
  border-radius:8px;
  height:100%;
  -o-object-fit:cover;
  object-fit:cover;
  width:100%;
}
.project-details {
  display:flex;
  flex-direction:column;
  min-width:0;
}
.project-name {
  font-size:1rem;
  font-weight:600;
  margin:0;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.project-slug {
  color:#6b7280;
  font-family:monospace;
  font-size:.75rem;
}
.project-meta {
  align-items:center;
  display:flex;
  justify-content:space-between;
}
.platform-tag {
  border-radius:4px;
  font-size:.7rem;
  font-weight:700;
  padding:2px 6px;
  text-transform:uppercase;
}
.platform-tag.mobile {
  background-color:#e0e7ff;
  color:#4338ca;
}
.platform-tag.vr {
  background-color:#fae8ff;
  color:#a21caf;
}
@media(prefers-color-scheme:dark) {
  .platform-tag.mobile {
    background-color:#312e81;
    color:#a5b4fc;
  }
  .platform-tag.vr {
    background-color:#701a75;
    color:#f5d0fe;
  }
}
.visibility-tag {
  color:#6b7280;
  font-size:.75rem;
}
@media(prefers-color-scheme:dark) {
  .visibility-tag {
    color:#9ca3af;
  }
}
.empty-projects {
  background-color:var(--bg-light);
  border-radius:12px;
  color:#6b7280;
  padding:48px;
  text-align:center;
}
@media(prefers-color-scheme:dark) {
  .empty-projects {
    background-color:#111827;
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
  animation:spin-e1aa353c 1s ease-in-out infinite;
  border:3px solid var(--border-light);
  border-radius:50%;
  border-top-color:var(--primary);
  height:40px;
  width:40px;
}
@keyframes spin-e1aa353c {
  to {
    transform:rotate(1turn);
  }
}
.btn-primary {
  background-color:var(--primary);
  border:none;
  border-radius:8px;
  color:#fff;
  cursor:pointer;
  font-weight:500;
  padding:10px 20px;
  text-decoration:none;
  transition:background-color .2s;
}
.btn-primary:hover {
  background-color:var(--primary-hover);
}
</style>
