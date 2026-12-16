<script setup lang="ts">
import { z } from 'zod'

const route = useRoute()
const router = useRouter()
const auth = useAuth()
const orgSlug = computed(() => String(route.params.org))
const projectSlug = computed(() => String(route.params.project))

interface ProjectTag {
  id: number
  name: string
  slug: string
}

interface Project {
  id: number
  name: string
  description?: string | null
  platform?: string
  isPublic: boolean
  logoImageId?: number | null
  screenshotIds?: number[]
  organisationId: number
  tags?: ProjectTag[]
  isCreator?: boolean
  createdByUserId?: number | null
}

const { data: project, error: projectError, refresh } = await useFetch<Project>(
  `/api/apps/${orgSlug.value}/${projectSlug.value}`,
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    server: false,
  },
)

useSeoMeta({
  title: () => project.value ? `Modifier ${project.value.name} — APK Store` : 'Modifier le projet — APK Store',
  ogTitle: () => project.value ? `Modifier ${project.value.name} — APK Store` : 'Modifier le projet — APK Store',
  description: () => project.value ? `Modification du projet ${project.value.name} sur APK Store.` : 'Modification du projet — APK Store',
  ogDescription: () => project.value ? `Modification du projet ${project.value.name} sur APK Store.` : 'Modification du projet — APK Store',
  ogImage: 'https://apk-store.nicolas-choquet.fr/pwa-512x512.png',
  robots: 'noindex, nofollow',
  twitterCard: 'summary_large_image',
})

interface MyOrganisation {
  id: number
  role: string
}

const { data: myOrgs, refresh: refreshMyOrgs } = await useFetch<MyOrganisation[]>('/api/me/organisations', {
  headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  server: false,
})

const isAdmin = computed(() => {
  if (!project.value || !myOrgs.value) return false
  const org = myOrgs.value.find(o => o.id === project.value?.organisationId)
  return org?.role === 'ADMIN'
})

// Suppression du projet : réservée à son créateur uniquement.
const isCreator = computed(() => {
  if (!project.value) return false
  return project.value.isCreator === true
    || (project.value.createdByUserId != null
      && auth.session.value?.userId != null
      && project.value.createdByUserId === auth.session.value.userId)
})

interface Member {
  id: number
  firstName: string
  lastName: string
  email: string
  role?: string
}

const { data: orgMembers, refresh: refreshOrgMembers } = await useFetch<Member[]>(
  computed(() => `/api/orgs/${project.value?.organisationId}/members`),
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    server: false,
  },
)

const { data: projectMembers, refresh: refreshMembers } = await useFetch<Member[]>(
  computed(() => `/api/projects/${project.value?.id}/members`),
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    server: false,
  },
)

watch(auth.isAuthenticated, (val) => {
  if (val) {
    refresh()
    refreshMyOrgs()
    refreshOrgMembers()
    refreshMembers()
  }
  else {
    router.replace('/login')
  }
})

const filteredDevelopers = computed(() => {
  if (!orgMembers.value) return []
  const currentUserId = auth.session.value?.userId
  const assignedIds = new Set(projectMembers.value?.map(m => m.id) || [])
  return orgMembers.value.filter(
    m => m.role === 'DEVELOPER' && m.id !== currentUserId && !assignedIds.has(m.id),
  )
})

const assignUserId = ref('')
const assignBusy = ref(false)
const assignSuccess = ref(false)

async function onAssign() {
  if (!assignUserId.value) return
  assignBusy.value = true
  assignSuccess.value = false
  try {
    await $fetch(`/api/projects/${project.value?.id}/members`, {
      method: 'POST',
      body: { userId: Number(assignUserId.value) },
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    assignSuccess.value = true
    assignUserId.value = ''
    await refreshMembers()
    setTimeout(() => {
      assignSuccess.value = false
    }, 3000)
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Erreur lors de l\'assignation.'
  }
  finally {
    assignBusy.value = false
  }
}

async function onRemoveMember(userId: number) {
  if (!confirm('Voulez-vous vraiment retirer ce développeur du projet ?')) return
  try {
    await $fetch(`/api/projects/${project.value?.id}/members/${userId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await refreshMembers()
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Erreur lors de la suppression.'
  }
}

const form = reactive({
  name: '',
  description: '',
  platform: 'MOBILE' as 'MOBILE' | 'VR',
  tags: '',
  isPublic: true,
})

watch(project, (p) => {
  if (p) {
    form.name = p.name
    form.description = p.description || ''
    form.platform = (p.platform as 'MOBILE' | 'VR') || 'MOBILE'
    form.tags = p.tags?.map(t => t.name).join(', ') || ''
    form.isPublic = p.isPublic
  }
}, { immediate: true })

const logoFile = ref<File | null>(null)
const screenshotFiles = ref<File[]>([])
const busy = ref(false)
const errorMsg = ref<string | null>(null)

const Schema = z.object({
  name: z.string().min(2, 'Le nom doit faire au moins 2 caractères').max(255),
  description: z.string().max(1000).optional(),
  platform: z.enum(['MOBILE', 'VR']),
  tags: z.string().optional(),
  isPublic: z.boolean(),
})

watch(auth.isAuthenticated, (val) => {
  if (!val) {
    router.push('/login')
  }
})

async function onSubmit() {
  errorMsg.value = null
  const parsed = Schema.safeParse(form)
  if (!parsed.success) {
    errorMsg.value = parsed.error.issues[0]?.message ?? 'Formulaire invalide.'
    return
  }
  busy.value = true
  try {
    const formData = new FormData()
    formData.append('name', form.name)
    formData.append('description', form.description)
    formData.append('platform', form.platform)
    formData.append('isPublic', String(form.isPublic))
    formData.append('tags', form.tags)
    if (logoFile.value) {
      formData.append('logo', logoFile.value)
    }
    for (const file of screenshotFiles.value) {
      formData.append('screenshots', file)
    }
    await $fetch(`/api/projects/${project.value?.id}`, {
      method: 'PUT',
      body: formData,
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await router.push(`/apps/${orgSlug.value}/${projectSlug.value}`)
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Une erreur est survenue.'
  }
  finally {
    busy.value = false
  }
}

function onLogoChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files?.[0]) logoFile.value = target.files[0]
}

function onScreenshotsChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files) {
    screenshotFiles.value = Array.from(target.files)
  }
}

async function onDeleteImage(imageId: number) {
  if (!confirm('Voulez-vous vraiment supprimer cette image ?')) return
  try {
    await $fetch(`/api/projects/${project.value?.id}/images/${imageId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await refresh()
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Erreur lors de la suppression de l\'image.'
  }
}

const showDeleteModal = ref(false)
const deleteBusy = ref(false)

async function onDeleteProject() {
  if (!isCreator.value) return
  deleteBusy.value = true
  try {
    await $fetch(`/api/projects/${project.value?.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await router.push('/apps')
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Erreur lors de la suppression du projet.'
    showDeleteModal.value = false
  }
  finally {
    deleteBusy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Éditer un projet</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <div v-if="!project && !projectError" :class="$style.loading">Chargement…</div>
      <div v-else-if="projectError" :class="$style.error">
        <h2>Projet non trouvé</h2>
        <NuxtLink to="/apps" :class="$style.backLink">Retour au catalogue</NuxtLink>
      </div>
      <section v-else :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">Modifier le projet</h1>
          <p :class="$style.sub">{{ project?.name }}</p>
        </header>
        <form :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">{{ errorMsg }}</div>
          <label :class="$style.field">
            <span :class="$style.label">Nom du projet</span>
            <input v-model="form.name" :class="$style.input" type="text" required>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Description</span>
            <textarea v-model="form.description" :class="[$style.input, $style.textarea]" />
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Plateforme</span>
            <select v-model="form.platform" :class="$style.input">
              <option value="MOBILE">Mobile (Android APK classiques)</option>
              <option value="VR">VR (Oculus, Vive, etc.)</option>
            </select>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Tags / Catégories (séparés par des virgules)</span>
            <input v-model="form.tags" :class="$style.input" type="text" placeholder="Ex: Productivité, Jeux, VR">
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Logo (Carré recommandé)</span>
            <div v-if="project?.logoImageId" :class="$style.currentLogo">
              <img style="object-fit:contain;background:transparent" :src="`/api/projects/${project.id}/images/${project.logoImageId}`" alt="Logo actuel">
            </div>
            <input type="file" accept="image/*" :class="$style.input" @change="onLogoChange">
          </label>
          <div :class="$style.field">
            <span :class="$style.label">Screenshots (Carousel)</span>
            <div v-if="project?.screenshotIds?.length" :class="$style.screenshotGrid">
              <div v-for="id in project.screenshotIds" :key="id" :class="$style.screenshotItem">
                <img :src="`/api/projects/${project.id}/images/${id}`" alt="Screenshot">
                <button
                  type="button"
                  :class="$style.deleteImageBtn"
                  title="Supprimer l'image"
                  @click="onDeleteImage(id)"
                >
                  ×
                </button>
              </div>
            </div>
            <input type="file" accept="image/*" multiple :class="$style.input" @change="onScreenshotsChange">
          </div>
          <label :class="$style.checkboxField">
            <input v-model="form.isPublic" type="checkbox">
            <span :class="$style.label">Projet public</span>
          </label>
          <div v-if="isAdmin" :class="$style.adminSection">
            <h3 :class="$style.sectionSubTitle">Développeurs assignés</h3>
            <div v-if="projectMembers && projectMembers.length > 0" :class="$style.memberList">
              <div v-for="m in projectMembers" :key="m.id" :class="$style.memberItem">
                <div :class="$style.memberInfo">
                  <span :class="$style.memberName">{{ m.firstName }} {{ m.lastName }}</span>
                  <span :class="$style.memberEmail">{{ m.email }}</span>
                </div>
                <button type="button" :class="$style.removeBtn" @click="onRemoveMember(m.id)">
                  Supprimer
                </button>
              </div>
            </div>
            <p v-else :class="$style.emptyMsg">Aucun développeur assigné spécifiquement.</p>
            <h3 :class="$style.sectionSubTitle" style="margin-top: 20px">Assigner un nouveau développeur</h3>
            <div :class="$style.assignRow">
              <select v-model="assignUserId" :class="$style.input">
                <option value="">Sélectionner un développeur...</option>
                <option v-for="m in filteredDevelopers" :key="m.id" :value="m.id">
                  {{ m.firstName }} {{ m.lastName }}
                </option>
              </select>
              <button
                type="button"
                :class="$style.assignBtn"
                :disabled="!assignUserId || assignBusy"
                @click="onAssign"
              >
                {{ assignBusy ? '...' : 'Assigner' }}
              </button>
            </div>
            <div style="margin-top: 8px">
              <NuxtLink
                :to="{ path: '/users/create', query: { orgId: project?.organisationId, projectId: project?.id, callback: route.fullPath } }"
                :class="$style.createLink"
              >
                + Créer un nouvel utilisateur
              </NuxtLink>
            </div>
            <p v-if="assignSuccess" :class="$style.successMsg">Membre assigné au projet !</p>
          </div>
          <div :class="$style.actions">
            <button
              v-if="isCreator"
              type="button"
              :class="$style.deleteBtn"
              @click="showDeleteModal = true"
            >
              Supprimer le projet
            </button>
            <div style="flex: 1" />
            <NuxtLink :to="`/apps/${orgSlug}/${projectSlug}`" :class="$style.secondary">Annuler</NuxtLink>
            <button :class="$style.primary" type="submit" :disabled="busy">
              {{ busy ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </form>
        <div v-if="showDeleteModal && project" :class="$style.modalOverlay">
          <div :class="$style.modal">
            <h2 :class="$style.modalTitle">Supprimer le projet</h2>
            <p :class="$style.modalText">
              Êtes-vous sûr de vouloir supprimer définitivement le projet <strong>{{ project.name }}</strong> ?
              Toutes les versions, images et données associées seront perdues.
            </p>
            <div :class="$style.modalActions">
              <button :class="$style.secondary" :disabled="deleteBusy" @click="showDeleteModal = false">
                Annuler
              </button>
              <button :class="$style.dangerBtn" :disabled="deleteBusy" @click="onDeleteProject">
                {{ deleteBusy ? 'Suppression…' : 'Confirmer la suppression' }}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  display:grid;
  min-height:calc(100vh - 100px);
  padding:40px 18px;
  place-items:center;
}
.card {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  box-shadow:0 18px 55px #0000001a;
  box-sizing:border-box;
  max-width:600px;
  padding:24px;
  width:100%;
}
@media(max-width:480px) {
  .page {
    padding:20px 12px;
  }
  .card {
    padding:16px;
  }
  .actions {
    align-items:stretch;
    flex-direction:column;
  }
  .actions>div {
    display:none;
  }
  .deleteBtn,.primary,.secondary {
    text-align:center;
    width:100%;
  }
  .assignRow {
    flex-direction:column;
  }
  .memberItem {
    align-items:flex-start;
    flex-direction:column;
    gap:12px;
  }
  .removeBtn {
    width:100%;
  }
}
.header {
  margin-bottom:24px;
}
.title {
  color:var(--text-color);
  font-size:24px;
  margin:0;
}
.sub {
  color:var(--text-muted);
  margin:4px 0 0;
}
.form {
  display:grid;
  gap:16px;
}
.field {
  display:grid;
  gap:6px;
}
.label {
  color:var(--text-muted);
  font-size:13px;
  font-weight:600;
}
.input {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:8px;
  box-sizing:border-box;
  color:var(--text-color);
  font-size:14px;
  padding:10px;
  width:100%;
}
.textarea {
  min-height:80px;
}
.checkboxField {
  align-items:center;
  cursor:pointer;
  display:flex;
  gap:8px;
}
.actions {
  display:flex;
  gap:12px;
  justify-content:flex-end;
  margin-top:8px;
}
.primary {
  background:var(--text-color);
  color:var(--bg-color);
  cursor:pointer;
  font-weight:600;
}
.primary,.secondary {
  border:1px solid var(--border-color);
  border-radius:8px;
  padding:10px 20px;
}
.secondary {
  background:var(--card-bg);
  color:var(--text-color);
  font-size:14px;
  text-decoration:none;
}
.alertError {
  background:#ef44441a;
  border-radius:8px;
  color:#ef4444;
  font-size:14px;
  padding:12px;
}
.error,.loading {
  color:var(--text-muted);
  padding:40px;
  text-align:center;
}
.adminSection {
  border-top:1px solid var(--border-color);
  margin-top:24px;
  padding-top:24px;
}
.sectionSubTitle {
  color:var(--text-color);
  font-size:14px;
  font-weight:700;
  margin-bottom:12px;
}
.assignRow {
  display:flex;
  gap:12px;
}
.assignBtn {
  background:var(--primary-color);
  border:none;
  border-radius:8px;
  color:#fff;
  cursor:pointer;
  font-weight:600;
  padding:10px 16px;
}
.assignBtn:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.createLink {
  color:var(--primary-color);
  display:inline-block;
  font-size:13px;
  font-weight:600;
  text-decoration:none;
  transition:opacity .2s;
}
.createLink:hover {
  opacity:.8;
}
.successMsg {
  color:#059669;
  font-size:13px;
  font-weight:600;
  margin-top:8px;
}
.memberList {
  display:grid;
  gap:12px;
  margin-bottom:20px;
}
.memberItem {
  align-items:center;
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:10px;
  display:flex;
  justify-content:space-between;
  padding:12px;
}
.memberInfo {
  display:grid;
  gap:2px;
}
.memberName {
  color:var(--text-color);
  font-size:14px;
  font-weight:650;
}
.memberEmail {
  color:var(--text-muted);
  font-size:12px;
}
.removeBtn {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:6px;
  color:#ef4444;
  cursor:pointer;
  font-size:12px;
  font-weight:700;
  padding:6px 12px;
}
.removeBtn:hover {
  background:var(--border-color);
}
.emptyMsg {
  color:var(--text-muted);
  font-size:13px;
  font-style:italic;
  margin-bottom:20px;
}
.currentLogo {
  margin-bottom:8px;
}
.currentLogo img {
  border:1px solid var(--border-color);
  border-radius:8px;
  height:64px;
  -o-object-fit:cover;
  object-fit:cover;
  width:64px;
}
.screenshotGrid {
  display:flex;
  flex-wrap:wrap;
  gap:12px;
  margin-bottom:12px;
}
.screenshotItem {
  height:80px;
  position:relative;
  width:120px;
}
.screenshotItem img {
  border:1px solid var(--border-color);
  border-radius:8px;
  height:100%;
  -o-object-fit:cover;
  object-fit:cover;
  width:100%;
}
.deleteImageBtn {
  align-items:center;
  background:#ef4444;
  border:none;
  border-radius:50%;
  box-shadow:0 2px 4px #0003;
  color:#fff;
  cursor:pointer;
  display:flex;
  font-size:14px;
  height:20px;
  justify-content:center;
  line-height:1;
  position:absolute;
  right:-6px;
  top:-6px;
  width:20px;
}
.deleteImageBtn:hover {
  background:#dc2626;
}
.deleteBtn {
  background:none;
  border:none;
  color:#dc2626;
  cursor:pointer;
  font-size:14px;
  font-weight:600;
  padding:10px 0;
}
.deleteBtn:hover {
  text-decoration:underline;
}
.modalOverlay {
  align-items:center;
  background:#00000080;
  display:flex;
  justify-content:center;
  inset:0;
  padding:18px;
  position:fixed;
  z-index:1000;
}
.modal {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  box-shadow:0 20px 60px #00000026;
  max-width:450px;
  padding:24px;
  width:100%;
}
.modalTitle {
  color:var(--text-color);
  font-size:20px;
  margin:0 0 12px;
}
.modalText {
  color:var(--text-muted);
  font-size:14px;
  line-height:1.5;
  margin-bottom:24px;
}
.modalActions {
  display:flex;
  gap:12px;
  justify-content:flex-end;
}
.dangerBtn {
  background:#ef4444;
  border:none;
  border-radius:8px;
  color:#fff;
  cursor:pointer;
  font-weight:600;
  padding:10px 20px;
}
.dangerBtn:hover {
  background:#dc2626;
}
.dangerBtn:disabled {
  cursor:not-allowed;
  opacity:.5;
}
</style>
