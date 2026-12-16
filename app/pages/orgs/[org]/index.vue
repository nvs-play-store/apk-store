<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const auth = useAuth()
const orgSlug = computed(() => String(route.params.org))

interface OrgAdmin {
  id: number
  firstName: string
  lastName: string
  email: string
}

interface OrgProject {
  id: number
  name: string
  slug: string
  description?: string | null
  isPublic?: boolean
  logoImageId?: number | null
  isCreator?: boolean
  createdByUserId?: number | null
}

interface Organisation {
  id: number
  name: string
  slug: string
  createdAt: string
  isMember?: boolean
  isCreator?: boolean
  createdByUserId?: number | null
  hasLogo?: boolean
  admins: OrgAdmin[]
  projects: OrgProject[]
}

const { data: org, pending, error, refresh: refreshOrg } = await useFetch<Organisation>(
  `/api/orgs/${orgSlug.value}`,
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  },
)

const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = computed(() => org.value ? `${org.value.name} — APK Store` : 'Organisation — APK Store')
const seoDescription = computed(() => org.value ? `Découvrez les applications Android publiées par ${org.value.name} sur APK Store : ${org.value.projects.length} projet(s), versions et téléchargements.` : "Un store d'APKs pour les développeurs")
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: () => `${siteUrl}/orgs/${orgSlug.value}`,
  ogSiteName: 'APK Store',
  ogLocale: 'fr_FR',
  ogImage: () => org.value?.hasLogo ? `${siteUrl}/api/orgs/${org.value.id}/logo` : siteUrl + '/pwa-512x512.png',
  ogImageAlt: () => org.value ? `Logo ${org.value.name}` : 'Logo APK Store',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: () => org.value?.hasLogo ? `${siteUrl}/api/orgs/${org.value.id}/logo` : siteUrl + '/pwa-512x512.png',
})
useHead({
  link: [{ rel: 'canonical', href: () => `${siteUrl}/orgs/${orgSlug.value}` }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})

// --- Suppression (créateur uniquement, jamais pour un simple membre) ---
const currentUserId = computed(() => auth.session.value?.userId)

function isCreatorOf(item?: { isCreator?: boolean, createdByUserId?: number | null } | null) {
  if (!item) return false
  return item.isCreator === true
    || (item.createdByUserId != null && currentUserId.value != null && item.createdByUserId === currentUserId.value)
}

const isOrgCreator = computed(() => isCreatorOf(org.value))
const deletingOrg = ref(false)
const isOrgAdmin = computed(() => !!org.value?.admins.some((a) => a.id === auth.session.value?.userId))
async function uploadLogo(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file || !org.value) return
  const formData = new FormData()
  formData.append('logo', file)
  try {
    await $fetch(`/api/orgs/${org.value.id}/logo`, { method: 'PUT', body: formData, headers: { Authorization: `Bearer ${await auth.ensureAccessToken()}` } })
    await refreshOrg()
  } catch (e: any) { alert(e.data?.message || "Erreur lors de l'envoi du logo.") }
}
async function transferOrganisation() {
  if (!org.value) return
  const email = prompt("Email du nouvel utilisateur propriétaire de l'organisation :")
  if (!email) return
  if (!confirm(`Transférer définitivement « ${org.value.name} » à ${email} ? Vous resterez membre admin, mais plus propriétaire.`)) return
  try {
    await $fetch(`/api/orgs/${org.value.id}/transfer`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
      body: { email },
    })
    alert('Organisation transférée.')
    await refreshOrg()
  } catch (e: any) {
    alert(e.data?.message || "Une erreur est survenue lors du transfert.")
  }
}

const deletingProjectId = ref<number | null>(null)
const deleteError = ref<string | null>(null)

async function deleteOrganisation() {
  if (!org.value || !isOrgCreator.value || deletingOrg.value) return
  if (!confirm(`Supprimer définitivement l'organisation « ${org.value.name} » ? Cette action est irréversible.`)) return
  deletingOrg.value = true
  deleteError.value = null
  try {
    await $fetch(`/api/orgs/${org.value.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await router.push('/dashboard')
  }
  catch (e: any) {
    if (e?.statusCode === 409 || e?.response?.status === 409) {
      deleteError.value = `Impossible de supprimer « ${org.value.name} » : cette organisation contient encore des projets. Supprimez d'abord ses projets, puis réessayez.`
    }
    else {
      deleteError.value = e?.data?.message || `La suppression de « ${org.value.name} » a échoué. Veuillez réessayer.`
    }
  }
  finally {
    deletingOrg.value = false
  }
}

async function deleteProject(project: OrgProject) {
  if (!isCreatorOf(project) || deletingProjectId.value !== null) return
  if (!confirm(`Supprimer définitivement le projet « ${project.name} » ? Toutes les versions, images et données associées seront perdues.`)) return
  deletingProjectId.value = project.id
  deleteError.value = null
  try {
    await $fetch(`/api/projects/${project.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await refreshOrg()
  }
  catch (e: any) {
    deleteError.value = e?.data?.message || `La suppression du projet « ${project.name} » a échoué. Veuillez réessayer.`
  }
  finally {
    deletingProjectId.value = null
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Organisation : {{ org?.name }}</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <div v-if="pending" :class="$style.loading">Chargement de l'organisation…</div>
      <div v-else-if="error || !org" :class="$style.error">
        <h1 v-if="error?.statusCode === 404">Organisation non trouvée</h1>
        <h1 v-else>Une erreur est survenue</h1>
        <NuxtLink to="/apps" :class="$style.backLink">Retour au catalogue</NuxtLink>
      </div>
      <div v-else :class="$style.content">
        <header :class="$style.header">
          <img v-if="org.hasLogo" :src="`/api/orgs/${org.id}/logo`" :alt="`Logo ${org.name}`" style="width:96px;height:96px;object-fit:contain;background:transparent;border-radius:16px">
          <div :class="$style.headerMain">
            <h1 :class="$style.title">{{ org.name }}</h1>
            <p :class="$style.meta">Créée {{ formatRelativeDate(org.createdAt) }}</p>
          </div>
          <div v-if="org.isMember" :class="$style.badge">
            Membre
          </div>
          <label v-if="isOrgAdmin" style="background:var(--card-bg);border:1px solid var(--border-color);border-radius:8px;color:var(--primary-color);cursor:pointer;font-size:14px;font-weight:700;padding:6px 12px">
            {{ org.hasLogo ? 'Modifier le logo' : 'Ajouter un logo' }}
            <input type="file" accept="image/*" style="display:none" @change="uploadLogo">
          </label>
          <button
            v-if="isOrgCreator"
            type="button"
            style="background:var(--card-bg);border:1px solid var(--border-color);border-radius:8px;color:var(--primary-color);cursor:pointer;font-size:14px;font-weight:700;padding:6px 12px"
            @click="transferOrganisation"
          >
            Transférer l'organisation
          </button>
          <button
            v-if="isOrgCreator"
            type="button"
            :class="$style.deleteBtn"
            :disabled="deletingOrg"
            @click="deleteOrganisation"
          >
            {{ deletingOrg ? 'Suppression…' : 'Supprimer l\'organisation' }}
          </button>
        </header>
        <p v-if="deleteError" :class="$style.deleteError" role="alert">{{ deleteError }}</p>
        <section :class="$style.section">
          <h2 :class="$style.sectionTitle">Administrateurs</h2>
          <div :class="$style.adminList">
            <div v-for="admin in org.admins" :key="admin.id" :class="$style.adminCard">
              <div :class="$style.adminAvatar">
                {{ admin.firstName.charAt(0) }}{{ admin.lastName.charAt(0) }}
              </div>
              <div :class="$style.adminInfo">
                <div :class="$style.adminName">{{ admin.firstName }} {{ admin.lastName }}</div>
                <div :class="$style.adminEmail">{{ admin.email }}</div>
              </div>
            </div>
          </div>
        </section>
        <section :class="$style.section">
          <div :class="$style.sectionHeader">
            <h2 :class="$style.sectionTitle">Projets</h2>
            <span :class="$style.projectCount">{{ org.projects.length }} projet(s)</span>
          </div>
          <div :class="$style.projectsGrid">
            <div v-for="project in org.projects" :key="project.id" :class="$style.projectCardWrapper">
              <NuxtLink :to="`/apps/${org.slug}/${project.slug}`" :class="$style.projectCard">
                <div :class="$style.projectHeader">
                  <img style="object-fit:contain;background:transparent"
                    v-if="project.logoImageId"
                    :src="`/api/projects/${project.id}/images/${project.logoImageId}`"
                    :class="$style.projectLogo"
                    alt="Logo"
                  >
                  <img
                    v-else
                    :src="`https://placehold.co/150?text=${project.name.charAt(0).toUpperCase()}`"
                    :class="$style.projectLogo"
                    alt="Logo Placeholder"
                  >
                  <div :class="$style.projectTop">
                    <div :class="$style.projectName">{{ project.name }}</div>
                    <div :class="$style.projectVisibility">{{ project.isPublic ? 'Public' : 'Privé' }}</div>
                  </div>
                </div>
                <p :class="$style.projectDesc">{{ project.description || 'Aucune description.' }}</p>
              </NuxtLink>
              <button
                v-if="isCreatorOf(project)"
                type="button"
                :class="$style.deleteProjectBtn"
                :disabled="deletingProjectId === project.id"
                @click="deleteProject(project)"
              >
                {{ deletingProjectId === project.id ? 'Suppression…' : 'Supprimer' }}
              </button>
            </div>
            <div v-if="org.projects.length === 0" :class="$style.empty">
              Aucun projet disponible pour le moment.
            </div>
          </div>
        </section>
      </div>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  margin:0 auto;
  max-width:1000px;
  padding:40px 24px 0;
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
.header {
  align-items:center;
  border-bottom:1px solid var(--border-color);
  display:flex;
  flex-wrap:wrap;
  gap:16px;
  justify-content:space-between;
  margin-bottom:48px;
  padding-bottom:32px;
}
.headerMain { flex:1 1 260px; min-width:0; }
.title {
  color:var(--text-color);
  font-size:36px;
  letter-spacing:-1px;
  margin:0;
}
.meta {
  color:var(--text-muted);
  font-size:14px;
  margin:8px 0 0;
}
.badge {
  background:var(--accent-glow);
  border-radius:999px;
  color:var(--primary-color);
  font-size:13px;
  font-weight:700;
  padding:6px 12px;
}
.section {
  margin-bottom:48px;
}
.sectionTitle {
  color:var(--text-color);
  font-size:20px;
  font-weight:800;
  margin-bottom:24px;
}
.adminList {
  display:grid;
  gap:16px;
  grid-template-columns:repeat(auto-fill,minmax(280px,1fr));
}
.adminCard {
  align-items:center;
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:16px;
  display:flex;
  gap:12px;
  padding:16px;
}
.adminAvatar {
  align-items:center;
  background:var(--text-color);
  border-radius:12px;
  color:var(--bg-color);
  display:flex;
  font-size:14px;
  font-weight:700;
  height:40px;
  justify-content:center;
  width:40px;
}
.adminInfo {
  display:flex;
  flex-direction:column;
}
.adminName {
  color:var(--text-color);
  font-size:15px;
  font-weight:700;
}
.adminEmail {
  color:var(--text-muted);
  font-size:13px;
}
.sectionHeader {
  align-items:baseline;
  display:flex;
  justify-content:space-between;
  margin-bottom:24px;
}
.projectCount {
  color:var(--text-muted);
  font-size:14px;
}
.projectsGrid {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fill,minmax(300px,1fr));
}
.projectCard {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:20px;
  color:inherit;
  display:flex;
  flex-direction:column;
  padding:20px;
  text-decoration:none;
  transition:all .2s;
}
.projectCard:hover {
  border-color:var(--primary-color);
  box-shadow:0 12px 30px var(--accent-glow);
  transform:translateY(-2px);
}
.projectHeader {
  align-items:center;
  display:flex;
  gap:16px;
  margin-bottom:16px;
}
.projectLogo {
  border:1px solid var(--border-color);
  border-radius:14px;
  height:56px;
  -o-object-fit:cover;
  object-fit:cover;
  width:56px;
}
.projectTop {
  display:flex;
  flex-direction:column;
}
.projectName {
  color:var(--text-color);
  font-size:18px;
  font-weight:800;
  letter-spacing:-.3px;
}
.projectVisibility {
  color:var(--text-muted);
  font-size:12px;
  font-weight:600;
}
.projectDesc {
  color:var(--text-muted);
  display:-webkit-box;
  font-size:14px;
  -webkit-line-clamp:2;
  line-height:1.5;
  margin:0;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
.empty {
  background:var(--accent-glow);
  border-radius:20px;
  color:var(--text-muted);
  grid-column:1/-1;
  padding:40px;
  text-align:center;
}
.deleteBtn, .deleteProjectBtn {
  background: var(--bg-color, transparent);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: #dc2626;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 10px;
}
.deleteBtn:hover:not(:disabled), .deleteProjectBtn:hover:not(:disabled) {
  background: #dc2626;
  color: #fff;
}
.deleteBtn:disabled, .deleteProjectBtn:disabled {
  cursor: wait;
  opacity: .6;
}
.deleteError {
  color: #dc2626;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  margin: 14px 0 0;
}
.projectCardWrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.projectCardWrapper > a {
  flex: 1;
}
.deleteProjectBtn {
  align-self: flex-end;
}
</style>
