<script setup lang="ts">
const route = useRoute()
const orgSlug = computed(() => String(route.params.org))
const projectSlug = computed(() => String(route.params.project))
const auth = useAuth()

interface ProjectTag {
  id: number
  name: string
  slug: string
}

interface ProjectVersion {
  id: number
  versionName: string
  isPrerelease?: boolean
  artifactId?: number | null
  fileSize?: number | null
  changelog?: string | null
  sha256?: string | null
  createdAt?: string
}

interface Project {
  id: number
  name: string
  slug: string
  description?: string | null
  platform?: string
  logoImageId?: number | null
  screenshotIds?: number[]
  organisationId: number
  organisationName: string
  tags?: ProjectTag[]
  versions: ProjectVersion[]
  updatedAt?: string
}

const { data: project, error, pending, refresh: refreshProject } = await useFetch<Project>(
  computed(() => `/api/apps/${orgSlug.value}/${projectSlug.value}`),
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  },
)

const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = computed(() => project.value ? `${project.value.name} par ${project.value.organisationName} - APK Store` : 'Projet — APK Store')
const seoDescription = computed(() => project.value?.description || (project.value ? `Téléchargez ${project.value.name} par ${project.value.organisationName} sur APK Store : versions, changelogs et APK.` : "Un store d'APKs pour les développeurs"))
const seoImage = computed(() => project.value?.logoImageId ? `${siteUrl}/api/projects/${project.value.id}/images/${project.value.logoImageId}` : siteUrl + '/pwa-512x512.png')
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: () => `${siteUrl}/apps/${orgSlug.value}/${projectSlug.value}`,
  ogSiteName: 'APK Store',
  ogLocale: 'fr_FR',
  ogImage: seoImage,
  ogImageAlt: () => project.value ? `Logo ${project.value.name}` : 'Logo APK Store',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: seoImage,
})
useHead({
  link: [{ rel: 'canonical', href: () => `${siteUrl}/apps/${orgSlug.value}/${projectSlug.value}` }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})

watch(auth.isAuthenticated, () => {
  refreshProject()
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

const latestVersion = computed(() => project.value?.versions[0])

const carouselRef = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(true)

function updateScrollButtons() {
  if (!carouselRef.value) return
  const { scrollLeft, scrollWidth, clientWidth } = carouselRef.value
  canScrollLeft.value = scrollLeft > 5
  canScrollRight.value = scrollLeft + clientWidth < scrollWidth - 5
}

function scrollCarousel(direction: 'left' | 'right') {
  if (!carouselRef.value) return
  const scrollAmount = 320
  carouselRef.value.scrollBy({
    left: direction === 'left' ? -scrollAmount : scrollAmount,
    behavior: 'smooth',
  })
}

watch(carouselRef, (carousel) => {
  if (carousel) {
    carousel.addEventListener('scroll', updateScrollButtons)
    setTimeout(updateScrollButtons, 100)
  }
}, { once: true })

watch(() => project.value?.screenshotIds, () => {
  nextTick(updateScrollButtons)
}, { deep: true })

interface MyOrganisation {
  id: number
  role: string
}

const { data: myOrgs, refresh: refreshMyOrgs } = await useFetch<MyOrganisation[]>('/api/me/organisations', {
  headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  lazy: true,
  server: false,
})

watch(auth.isAuthenticated, () => {
  refreshMyOrgs()
})

const isOrgAdmin = computed(() => {
  if (!auth.isAuthenticated.value || !myOrgs.value || !project.value) return false
  const myOrg = myOrgs.value.find(o => o.id === project.value!.organisationId)
  return !!myOrg && myOrg.role === 'ADMIN'
})

const editingVersion = ref<ProjectVersion | null>(null)
const editingChangelog = ref('')
function editChangelog(version: ProjectVersion) {
  editingVersion.value = version
  editingChangelog.value = version.changelog || ''
}
async function saveChangelog() {
  if (!project.value || !editingVersion.value) return
  try {
    await $fetch(`/api/projects/${project.value.id}/versions/${editingVersion.value.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${await auth.ensureAccessToken()}` },
      body: { changelog: editingChangelog.value },
    })
    editingVersion.value = null
    await refreshProject()
  } catch (e: any) {
    alert(e.data?.message || 'Une erreur est survenue lors de la modification du changelog.')
  }
}

const canManage = computed(() => {
  if (!auth.isAuthenticated.value || !myOrgs.value || !project.value) return false
  const myOrg = myOrgs.value.find(o => o.id === project.value!.organisationId)
  return !!myOrg && (myOrg.role === 'ADMIN' || myOrg.role === 'DEVELOPER')
})

async function downloadApk(versionToDownload?: ProjectVersion) {
  if (!versionToDownload?.artifactId) return
  try {
    const response = await $fetch<Blob>(`/api/download/${versionToDownload.artifactId}`, {
      headers: auth.isAuthenticated.value
        ? { Authorization: `Bearer ${auth.getAccessToken()}` }
        : {},
      responseType: 'blob',
    })
    const url = window.URL.createObjectURL(response)
    const link = document.createElement('a')
    link.href = url
    const suffix = versionToDownload.isPrerelease ? 'prerelease' : 'dev'
    const filename = `${project.value?.slug}-${versionToDownload.versionName}-${suffix}.apk`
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

const deleting = ref(false)

async function deleteLatestVersion() {
  if (!latestVersion.value || !project.value) return
  if (!confirm(`Êtes-vous sûr de vouloir supprimer la dernière version v${latestVersion.value.versionName} ? Cette action est irréversible et supprimera l'APK associé.`)) {
    return
  }
  deleting.value = true
  try {
    await $fetch(`/api/projects/${project.value.id}/versions/${latestVersion.value.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await refreshProject()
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
    <Title>APK Store | Projet : {{ project?.name }}</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <div v-if="pending" :class="$style.loading">Chargement…</div>
      <div v-else-if="error" :class="$style.error">
        <h2 v-if="error.statusCode === 404">Application non trouvée</h2>
        <h2 v-else>Une erreur est survenue</h2>
        <NuxtLink to="/apps" :class="$style.backLink">Retour au catalogue</NuxtLink>
      </div>
      <div v-else-if="project" :class="$style.content">
        <nav :class="$style.breadcrumb">
          <NuxtLink to="/apps">Apps</NuxtLink>
          <span :class="$style.separator">/</span>
          <NuxtLink :to="`/orgs/${orgSlug}`">{{ project.organisationName }}</NuxtLink>
        </nav>
        <header :class="$style.header">
          <div :class="$style.headerMain">
            <div :class="$style.titleRow">
              <img style="object-fit:contain;background:transparent"
                v-if="project.logoImageId"
                :src="`/api/projects/${project.id}/images/${project.logoImageId}`"
                :class="$style.logo"
                alt="Logo"
              >
              <img
                v-else
                :src="`https://placehold.co/150?text=${project.name.charAt(0).toUpperCase()}`"
                :class="$style.logo"
                alt="Logo Placeholder"
              >
              <div>
                <div :class="$style.titleWrapper">
                  <h1 :class="$style.title">{{ project.name }}</h1>
                  <span v-if="project.platform === 'VR'" :class="$style.vrBadge">VR</span>
                </div>
                <div v-if="project.tags?.length" :class="$style.tagList">
                  <NuxtLink
                    v-for="tag in project.tags"
                    :key="tag.id"
                    :to="`/tags/${tag.slug}`"
                    :class="$style.projectTag"
                  >
                    {{ tag.name }}
                  </NuxtLink>
                </div>
                <div :class="$style.headerLinks">
                  <NuxtLink
                    v-if="canManage"
                    :to="`/apps/${orgSlug}/${projectSlug}/edit`"
                    :class="$style.editLink"
                  >
                    Modifier le projet
                  </NuxtLink>
                  <NuxtLink
                    v-if="canManage"
                    :to="`/apps/${orgSlug}/${projectSlug}/stats`"
                    :class="$style.editLink"
                  >
                    Statistiques
                  </NuxtLink>
                </div>
                <p v-if="project?.updatedAt" :class="$style.lastUpdate">
                  Mis à jour {{ formatRelativeDate(project.updatedAt) }}
                </p>
              </div>
            </div>
            <p :class="$style.description">{{ project.description || 'Aucune description fournie.' }}</p>
          </div>
          <div v-if="latestVersion?.artifactId" :class="$style.mainDownload">
            <button :class="$style.downloadBtn" @click="downloadApk(latestVersion)">
              Télécharger la v{{ latestVersion.versionName }} {{ latestVersion.isPrerelease ? '(Bêta)' : '' }}
            </button>
            <span :class="$style.fileMeta">
              {{ formatSize(latestVersion.fileSize) }} · {{ latestVersion.isPrerelease ? 'Bêta' : 'Stable' }}
            </span>
          </div>
        </header>
        <section v-if="project.screenshotIds?.length" :class="$style.carouselSection">
          <div :class="$style.carouselWrapper">
            <button
              v-show="canScrollLeft"
              :class="[$style.carouselBtn, $style.prev]"
              aria-label="Précédent"
              @click="scrollCarousel('left')"
            >
              ‹
            </button>
            <div ref="carouselRef" :class="$style.carousel">
              <div :class="$style.carouselSpacer" />
              <div v-for="id in project.screenshotIds" :key="id" :class="$style.carouselImgContainer">
                <img :src="`/api/projects/${project.id}/images/${id}`" :class="$style.carouselImg" alt="Screenshot">
              </div>
              <div :class="$style.carouselSpacer" />
            </div>
            <button
              v-show="canScrollRight"
              :class="[$style.carouselBtn, $style.next]"
              aria-label="Suivant"
              @click="scrollCarousel('right')"
            >
              ›
            </button>
          </div>
        </section>
        <section :class="$style.versionsSection">
          <div :class="$style.sectionHeader">
            <h2 :class="$style.sectionTitle">Versions</h2>
            <div v-if="canManage" :class="$style.adminActions">
              <button
                v-if="project.versions.length > 0"
                :class="$style.deleteVersionBtn"
                :disabled="deleting"
                @click="deleteLatestVersion"
              >
                {{ deleting ? 'Suppression...' : 'Supprimer la dernière version' }}
              </button>
              <NuxtLink :to="`/apps/${orgSlug}/${projectSlug}/versions/create`" :class="$style.addVersionBtn">
                + Ajouter une version
              </NuxtLink>
            </div>
          </div>
          <div :class="$style.versionList">
            <NuxtLink
              v-for="version in project.versions"
              :key="version.id"
              :to="`/apps/${orgSlug}/${projectSlug}/versions/${version.id}`"
              :class="$style.versionCard"
            >
              <div :class="$style.versionHeader">
                <div :class="$style.versionInfo">
                  <span :class="$style.versionNumber">v{{ version.versionName }}</span>
                  <span v-if="version.isPrerelease" :class="$style.prereleaseBadge">Bêta</span>
                  <span v-if="version?.createdAt" :class="$style.versionDate">
                    {{ formatRelativeDate(version.createdAt) }}
                  </span>
                </div>
                <button
                  v-if="version.artifactId"
                  :class="$style.smallDownloadBtn"
                  @click.stop.prevent="downloadApk(version)"
                >
                  Télécharger
                </button>
                <span v-else :class="$style.noApk">Aucun APK</span>
              </div>
              <div v-if="version.changelog || isOrgAdmin" :class="$style.changelog">
                <strong>Changelog:</strong>
                <MarkdownContent v-if="version.changelog" :source="version.changelog" />
                <button v-if="isOrgAdmin" type="button" style="background:var(--card-bg);border:1px solid var(--border-color);border-radius:8px;color:var(--primary-color);cursor:pointer;font-size:14px;font-weight:700;padding:6px 12px" @click.stop.prevent="editChangelog(version)">
                  Modifier le changelog
                </button>
              </div>
              <div v-if="version.sha256" :class="$style.sha" :title="`SHA-256: ${version.sha256}`">
                SHA-256: <code>{{ version.sha256 }}</code>
              </div>
            </NuxtLink>
            <div v-if="project.versions.length === 0" :class="$style.emptyVersions">
              Aucune version disponible pour ce projet.
            </div>
          </div>
        </section>
      </div>
    </main>
  <div v-if="editingVersion" style="position:fixed;inset:0;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px">
      <div style="background:var(--card-bg);color:var(--text-color);border:1px solid var(--border-color);border-radius:16px;padding:20px;width:min(900px,100%);max-height:90vh;overflow:auto">
        <h3>Changelog v{{ editingVersion.versionName }} (markdown)</h3>
        <MarkdownEditor v-model="editingChangelog" />
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">
          <button type="button" style="background:var(--card-bg);border:1px solid var(--border-color);border-radius:12px;color:var(--text-color);cursor:pointer;font-size:14px;font-weight:750;padding:12px 20px" @click="editingVersion = null">Annuler</button>
          <button type="button" style="background:var(--text-color);border:1px solid var(--border-color);border-radius:12px;color:var(--bg-color);cursor:pointer;font-weight:750;padding:12px 20px" @click="saveChangelog">Enregistrer</button>
        </div>
      </div>
    </div>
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
  gap:40px;
  justify-content:space-between;
  margin-bottom:48px;
  padding-bottom:32px;
}
@media(max-width:640px) {
  .header {
    flex-direction:column;
    gap:24px;
  }
}
.titleRow {
  align-items:center;
  display:flex;
  gap:20px;
}
.titleWrapper {
  align-items:center;
  display:flex;
  gap:12px;
}
.vrBadge {
  background:var(--primary-color);
  border-radius:6px;
  color:#fff;
  flex-shrink:0;
  font-size:12px;
  font-weight:900;
  padding:3px 10px;
  text-transform:uppercase;
}
.tagList {
  display:flex;
  flex-wrap:wrap;
  gap:6px;
  margin:8px 0;
}
.projectTag {
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:999px;
  color:var(--text-muted);
  font-size:11px;
  padding:2px 8px;
  text-decoration:none;
}
.projectTag:hover {
  border-color:var(--primary-color);
  color:var(--primary-color);
}
.logo {
  border:1px solid var(--border-color);
  border-radius:16px;
  height:80px;
  -o-object-fit:cover;
  object-fit:cover;
  width:80px;
}
.editLink {
  color:var(--primary-color);
  font-size:13px;
  font-weight:600;
  text-decoration:none;
}
.headerLinks {
  display:flex;
  gap:12px;
  margin-bottom:4px;
}
.lastUpdate {
  color:var(--text-muted);
  font-size:12px;
  margin:0;
}
.carouselSection {
  margin-bottom:64px;
}
.carouselWrapper {
  align-items:center;
  display:flex;
  position:relative;
}
.carousel {
  display:flex;
  gap:20px;
  overflow-x:auto;
  padding:10px 0 20px;
  scroll-behavior:smooth;
  scrollbar-width:none;
  -webkit-overflow-scrolling:touch;
  scroll-snap-type:x mandatory;
}
.carousel::-webkit-scrollbar {
  display:none;
}
.carouselSpacer {
  flex:0 0 calc(50% - 150px);
  width:calc(50% - 150px);
}
.carouselImgContainer {
  flex:0 0 auto;
  scroll-snap-align:center;
  transition:transform .3s cubic-bezier(.4,0,.2,1);
}
.carouselImgContainer:hover {
  transform:scale(1.02);
}
.carouselImg {
  background:var(--card-bg);
  border-radius:20px;
  box-shadow:0 10px 15px -3px #0000001a,0 4px 6px -2px #0000000d,0 0 0 1px var(--border-color);
  height:380px;
  -o-object-fit:cover;
  object-fit:cover;
}
.carouselBtn {
  align-items:center;
  -webkit-backdrop-filter:blur(8px);
  backdrop-filter:blur(8px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:50%;
  box-shadow:0 4px 12px #0000001a;
  color:var(--text-color);
  cursor:pointer;
  display:flex;
  font-size:24px;
  height:44px;
  justify-content:center;
  position:absolute;
  top:50%;
  transform:translateY(-50%);
  transition:all .2s,opacity .3s,visibility .3s;
  width:44px;
  z-index:10;
}
.carouselBtn:hover {
  background:var(--border-color);
  box-shadow:0 6px 16px #00000026;
  transform:translateY(-50%) scale(1.1);
}
.prev {
  left:-22px;
}
.next {
  right:-22px;
}
@media(max-width:900px) {
  .prev {
    left:4px;
  }
  .next {
    right:4px;
  }
}
.title {
  color:var(--text-color);
  font-size:36px;
  letter-spacing:-.8px;
  margin:0;
}
.description {
  color:var(--text-muted);
  font-size:18px;
  line-height:1.6;
  max-width:600px;
}
.mainDownload {
  align-items:center;
  display:flex;
  flex-direction:column;
  gap:12px;
  min-width:240px;
}
.downloadBtn {
  align-items:center;
  background:var(--text-color);
  border-radius:12px;
  box-shadow:0 10px 25px #12121226;
  color:var(--bg-color);
  cursor:pointer;
  display:inline-flex;
  font-weight:700;
  justify-content:center;
  padding:14px 24px;
  text-align:center;
  text-decoration:none;
  width:100%;
}
.fileMeta {
  color:var(--text-muted);
  font-size:13px;
}
.sectionHeader {
  align-items:center;
  display:flex;
  justify-content:space-between;
  margin-bottom:24px;
}
@media(max-width:640px) {
  .sectionHeader {
    align-items:flex-start;
    flex-direction:column;
    gap:16px;
  }
}
.sectionTitle {
  color:var(--text-color);
  font-size:24px;
  margin-bottom:0;
}
.addVersionBtn {
  background:var(--text-color);
  border-radius:10px;
  color:var(--bg-color);
  font-size:14px;
  font-weight:700;
  padding:8px 16px;
  text-decoration:none;
  transition:all .2s;
}
@media(max-width:640px) {
  .addVersionBtn {
    box-sizing:border-box;
    text-align:center;
    width:100%;
  }
}
.addVersionBtn:hover {
  opacity:.9;
}
.adminActions {
  display:flex;
  gap:12px;
}
@media(max-width:640px) {
  .adminActions {
    flex-direction:column;
    width:100%;
  }
}
.deleteVersionBtn {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:10px;
  color:#ef4444;
  cursor:pointer;
  font-size:14px;
  font-weight:700;
  padding:8px 16px;
  transition:all .2s;
}
@media(max-width:640px) {
  .deleteVersionBtn {
    box-sizing:border-box;
    text-align:center;
    width:100%;
  }
}
.deleteVersionBtn:hover:not(:disabled) {
  background:#ef44440d;
  border-color:#fecaca;
}
.deleteVersionBtn:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.versionList {
  display:flex;
  flex-direction:column;
  gap:16px;
}
.versionCard {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:16px;
  color:inherit;
  display:block;
  padding:20px;
  text-decoration:none;
  transition:transform .2s,box-shadow .2s;
}
.versionCard:hover {
  border-color:var(--primary-color);
  box-shadow:0 8px 30px #1212120a;
  transform:translateY(-2px);
}
.versionHeader {
  align-items:center;
  display:flex;
  justify-content:space-between;
  margin-bottom:12px;
}
.versionInfo {
  align-items:center;
  display:flex;
  gap:12px;
}
.versionNumber {
  color:var(--text-color);
  font-size:18px;
  font-weight:750;
}
.prereleaseBadge {
  background:light-dark(#fff7ed,rgba(251,146,60,.1));
  border:1px solid light-dark(#ffedd5,rgba(251,146,60,.2));
  border-radius:999px;
  color:light-dark(#9a3412,#fb923c);
  font-size:11px;
  font-weight:600;
  padding:2px 8px;
}
.versionDate {
  color:var(--text-muted);
  font-size:13px;
}
.smallDownloadBtn {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:8px;
  color:var(--primary-color);
  font-size:14px;
  font-weight:700;
  padding:6px 12px;
  text-decoration:none;
  transition:all .2s;
}
.smallDownloadBtn:hover {
  background:var(--border-color);
}
.noApk {
  color:var(--text-muted);
  font-size:13px;
  font-style:italic;
}
.changelog {
  border-top:1px dashed var(--border-color);
  color:var(--text-color);
  font-size:14px;
  margin-top:12px;
  padding-top:12px;
}
.changelog strong {
  color:var(--text-color);
  display:block;
  margin-bottom:4px;
}
.changelog p {
  margin:0;
  white-space:pre-wrap;
}
.sha {
  color:var(--text-muted);
  font-size:11px;
  margin-top:12px;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.sha code {
  background:var(--bg-color);
  border-radius:4px;
  color:var(--text-color);
  font-family:inherit;
  padding:2px 4px;
}
.emptyVersions,.error,.loading {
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
