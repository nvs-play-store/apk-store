<script setup lang="ts">
const route = useRoute()
const auth = useAuth()
const orgSlug = computed(() => String(route.params.org))
const projectSlug = computed(() => String(route.params.project))
const versionId = computed(() => String(route.params.version))

interface ProjectVersion {
  id: number
  versionName: string
  isPrerelease?: boolean
  artifactId?: number | null
  fileSize?: number | null
  changelog?: string | null
  sha256?: string | null
  createdAt: string
  uploadedAt?: string | null
}

interface Project {
  id: number
  name: string
  slug: string
  organisationId: number
  organisationName: string
  versions: ProjectVersion[]
}

const { data: project, error, pending, refresh } = await useFetch<Project>(
  `/api/apps/${orgSlug.value}/${projectSlug.value}`,
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  },
)

const version = computed(() => {
  if (!project.value) return null
  return project.value.versions.find(v => String(v.id) === versionId.value)
})

const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = computed(() => project.value && version.value ? `${project.value.name} v${version.value.versionName} par ${project.value.organisationName} - APK Store` : 'Version — APK Store')
const seoDescription = computed(() => {
  const changelog = version.value?.changelog?.replace(/[#>*`\[\]()]/g, '').replace(/\s+/g, ' ').trim()
  if (changelog) return changelog.slice(0, 200)
  return project.value && version.value ? `Version ${version.value.versionName} de ${project.value.name} sur APK Store : changelog et téléchargement de l'APK.` : "Un store d'APKs pour les développeurs"
})
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: () => `${siteUrl}/apps/${orgSlug.value}/${projectSlug.value}/versions/${versionId.value}`,
  ogSiteName: 'APK Store',
  ogLocale: 'fr_FR',
  ogImage: siteUrl + '/pwa-512x512.png',
  ogImageAlt: 'Logo APK Store',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: siteUrl + '/pwa-512x512.png',
})
useHead({
  link: [{ rel: 'canonical', href: () => `${siteUrl}/apps/${orgSlug.value}/${projectSlug.value}/versions/${versionId.value}` }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})

interface MyOrganisation {
  id: number
  role: string
}

const { data: myOrgs } = await useFetch<MyOrganisation[]>('/api/me/organisations', {
  headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  lazy: true,
  server: false,
})

const canManage = computed(() => {
  if (!auth.isAuthenticated.value || !myOrgs.value || !project.value) return false
  const myOrg = myOrgs.value.find(o => o.id === project.value!.organisationId)
  return !!myOrg && (myOrg.role === 'ADMIN' || myOrg.role === 'DEVELOPER')
})

function formatSize(bytes?: number | null) {
  if (!bytes) return '—'
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`
}

const fileInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const uploadError = ref<string | null>(null)

function triggerFileInput() {
  fileInput.value?.click()
}

async function onFileSelected(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  uploading.value = true
  uploadError.value = null
  const formData = new FormData()
  formData.append('apk', file)
  try {
    const method = version.value?.artifactId ? 'PUT' : 'POST'
    const url = `/api/projects/${project.value?.id}/versions/${version.value?.id}/apk`
    await $fetch(url, {
      method,
      body: formData,
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await refresh()
  }
  catch (e: any) {
    uploadError.value = e.data?.message ?? 'Une erreur est survenue lors de l\'envoi de l\'APK.'
  }
  finally {
    uploading.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

async function downloadApk() {
  if (!version.value?.artifactId) return
  try {
    const response = await $fetch<Blob>(`/api/download/${version.value.artifactId}`, {
      headers: auth.isAuthenticated.value
        ? { Authorization: `Bearer ${auth.getAccessToken()}` }
        : {},
      responseType: 'blob',
    })
    const url = window.URL.createObjectURL(response)
    const link = document.createElement('a')
    link.href = url
    const suffix = version.value.isPrerelease ? 'prerelease' : 'dev'
    const filename = `${project.value?.slug}-${version.value.versionName}-${suffix}.apk`
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }
  catch (e) {
    console.error('Erreur lors du téléchargement:', e)
    alert('Une erreur est survenue lors du téléchargement de l\'APK.')
  }
}

const isLatest = computed(() => {
  if (!project.value || !version.value) return false
  return project.value.versions[0]?.id === version.value.id
})

const deleting = ref(false)

async function deleteVersion() {
  if (!version.value || !project.value) return
  if (!confirm(`Êtes-vous sûr de vouloir supprimer cette version v${version.value.versionName} ? Cette action est irréversible et supprimera l'APK associé.`)) {
    return
  }
  deleting.value = true
  try {
    await $fetch(`/api/projects/${project.value.id}/versions/${version.value.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    navigateTo(`/apps/${orgSlug.value}/${projectSlug.value}`)
  }
  catch (e: any) {
    console.error('Erreur lors de la suppression:', e)
    alert(e.data?.message || 'Une erreur est survenue lors de la suppression de la version.')
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Projet : {{ project?.name }} | Version {{ version?.versionName }}</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <div v-if="pending" :class="$style.loading">Chargement…</div>
      <div v-else-if="error || !version" :class="$style.error">
        <h2 v-if="error?.statusCode === 404 || !version">Version non trouvée</h2>
        <h2 v-else>Une erreur est survenue</h2>
        <NuxtLink :to="`/apps/${orgSlug}/${projectSlug}`" :class="$style.backLink">Retour au projet</NuxtLink>
      </div>
      <div v-else :class="$style.content">
        <nav :class="$style.breadcrumb">
          <NuxtLink to="/apps">Apps</NuxtLink>
          <span :class="$style.separator">/</span>
          <NuxtLink :to="`/apps/${orgSlug}/${projectSlug}`">{{ project?.name }}</NuxtLink>
          <span :class="$style.separator">/</span>
          <span>v{{ version.versionName }}</span>
        </nav>
        <header :class="$style.header">
          <div :class="$style.headerMain">
            <div :class="$style.titleRow">
              <h1 :class="$style.title">Version {{ version.versionName }}</h1>
              <span v-if="version.isPrerelease" :class="$style.prereleaseBadge">Bêta</span>
            </div>
            <p :class="$style.date">Publiée {{ formatRelativeDate(version.createdAt) }}</p>
          </div>
          <div :class="$style.actions">
            <button v-if="version.artifactId" :class="$style.downloadBtn" @click="downloadApk">
              Télécharger l'APK
            </button>
            <template v-if="canManage">
              <input
                ref="fileInput"
                type="file"
                accept=".apk"
                style="display: none"
                @change="onFileSelected"
              >
              <button
                :class="version.artifactId ? $style.secondaryBtn : $style.primaryBtn"
                :disabled="uploading"
                @click="triggerFileInput"
              >
                {{ uploading ? 'Envoi...' : version.artifactId ? 'Remplacer l\'APK' : 'Ajouter un APK' }}
              </button>
              <button
                v-if="isLatest"
                :class="$style.deleteBtn"
                :disabled="deleting"
                @click="deleteVersion"
              >
                {{ deleting ? 'Suppression...' : 'Supprimer la version' }}
              </button>
            </template>
          </div>
        </header>
        <div v-if="uploadError" :class="$style.alertError">{{ uploadError }}</div>
        <div :class="$style.detailsGrid">
          <section :class="$style.section">
            <h2 :class="$style.sectionTitle">Notes de mise à jour</h2>
            <div :class="$style.changelog">
              <MarkdownContent v-if="version.changelog" :source="version.changelog" />
              <p v-else :class="$style.empty">Aucune note pour cette version.</p>
            </div>
          </section>
          <aside :class="$style.sidebar">
            <div :class="$style.infoCard">
              <h3 :class="$style.infoTitle">Informations techniques</h3>
              <div :class="$style.infoRow">
                <span :class="$style.infoLabel">Taille</span>
                <span :class="$style.infoValue">{{ formatSize(version.fileSize) }}</span>
              </div>
              <div v-if="version.sha256" :class="$style.infoRow">
                <span :class="$style.infoLabel">SHA-256</span>
                <code :class="$style.infoCode">{{ version.sha256.substring(0, 16) }}...</code>
              </div>
              <div v-if="version.uploadedAt" :class="$style.infoRow">
                <span :class="$style.infoLabel">Uploadé le</span>
                <span :class="$style.infoValue">{{ formatRelativeDate(version.uploadedAt) }}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  margin:0 auto;
  max-width:900px;
  padding:40px 24px;
}
.breadcrumb {
  color:var(--text-muted);
  font-size:14px;
  margin-bottom:24px;
}
.breadcrumb a {
  color:var(--primary-color);
  text-decoration:none;
}
.separator {
  margin:0 8px;
}
.header {
  align-items:flex-start;
  border-bottom:1px solid var(--border-color);
  display:flex;
  gap:24px;
  justify-content:space-between;
  margin-bottom:32px;
  padding-bottom:32px;
}
@media(max-width:640px) {
  .header {
    flex-direction:column;
  }
}
.titleRow {
  align-items:center;
  display:flex;
  gap:12px;
}
.title {
  color:var(--text-color);
  font-size:32px;
  letter-spacing:-.8px;
  margin:0;
}
.prereleaseBadge {
  background:light-dark(#fff7ed,rgba(251,146,60,.1));
  border:1px solid light-dark(#ffedd5,rgba(251,146,60,.2));
  border-radius:999px;
  color:light-dark(#9a3412,#fb923c);
  font-size:12px;
  font-weight:600;
  padding:4px 10px;
}
.date {
  color:var(--text-muted);
  font-size:16px;
  margin:8px 0 0;
}
.actions {
  display:flex;
  gap:12px;
}
.downloadBtn,.primaryBtn {
  background:var(--text-color);
  border-radius:12px;
  color:var(--bg-color);
  transition:opacity .2s;
}
.downloadBtn,.primaryBtn,.secondaryBtn {
  align-items:center;
  border:1px solid var(--border-color);
  cursor:pointer;
  display:inline-flex;
  font-size:14px;
  font-weight:700;
  justify-content:center;
  padding:12px 20px;
  text-decoration:none;
}
.secondaryBtn {
  background:var(--card-bg);
  border-radius:12px;
  color:var(--text-color);
  transition:background .2s;
}
.secondaryBtn:hover {
  background:var(--border-color);
}
.downloadBtn:hover,.primaryBtn:hover {
  opacity:.9;
}
.detailsGrid {
  display:grid;
  gap:40px;
  grid-template-columns:1fr 300px;
}
@media(max-width:768px) {
  .detailsGrid {
    grid-template-columns:1fr;
  }
}
.sectionTitle {
  color:var(--text-color);
  font-size:20px;
  margin:0 0 16px;
}
.changelog {
  color:var(--text-color);
  line-height:1.6;
  white-space:pre-wrap;
}
.empty {
  color:var(--text-muted);
  font-style:italic;
}
.infoCard {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:16px;
  padding:20px;
}
.infoTitle {
  color:var(--text-muted);
  font-size:14px;
  letter-spacing:.5px;
  margin:0 0 16px;
  text-transform:uppercase;
}
.infoRow {
  align-items:center;
  border-bottom:1px solid var(--border-color);
  display:flex;
  justify-content:space-between;
  padding:12px 0;
}
.infoRow:last-child {
  border-bottom:none;
}
.infoLabel {
  color:var(--text-muted);
  font-size:14px;
}
.infoValue {
  color:var(--text-color);
  font-size:14px;
  font-weight:600;
}
.infoCode {
  background:var(--bg-color);
  border-radius:4px;
  color:var(--text-color);
  font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;
  font-size:12px;
  padding:2px 6px;
}
.alertError {
  background:#b91c1c14;
  border:1px solid rgba(185,28,28,.25);
  border-radius:12px;
  color:#ef4444;
  font-size:14px;
  margin-bottom:24px;
  padding:12px;
}
.deleteBtn {
  align-items:center;
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:#ef4444;
  cursor:pointer;
  display:inline-flex;
  font-size:14px;
  font-weight:700;
  justify-content:center;
  padding:12px 20px;
  text-decoration:none;
  transition:background .2s;
}
.deleteBtn:hover:not(:disabled) {
  background:#ef44440d;
}
.deleteBtn:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.error,.loading {
  color:var(--text-muted);
  padding:60px 0;
  text-align:center;
}
.backLink {
  color:var(--primary-color);
  display:block;
  font-weight:600;
  margin-top:16px;
  text-decoration:none;
}
</style>
