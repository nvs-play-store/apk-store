<script setup lang="ts">
import { z } from 'zod'

const route = useRoute()
const router = useRouter()
const auth = useAuth()

useSeoMeta({
  title: 'APK Store | Inviter un utilisateur',
  ogTitle: 'APK Store | Inviter un utilisateur',
  description: 'Inviter un utilisateur',
  ogDescription: 'Inviter un utilisateur',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const orgSlug = computed(() => String(route.params.org))

interface MyOrganisation {
  id: number
  name: string
  slug: string
  role: string
}

const { data: organisations } = await useFetch<MyOrganisation[]>('/api/me/organisations', {
  headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  server: false,
})

const myOrg = computed(() => organisations.value?.find(o => o.slug === orgSlug.value))

interface OrgProject {
  id: number
  name: string
}

const { data: projects } = await useFetch<OrgProject[]>(
  // @ts-expect-error l'URL peut être null tant que l'organisation n'est pas chargée
  () => (myOrg.value ? `/api/orgs/${myOrg.value.id}/projects` : null),
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    server: false,
  },
)

const form = reactive({
  email: '',
  firstName: '',
  lastName: '',
  role: 'USER' as 'ADMIN' | 'DEVELOPER' | 'USER',
  projectId: null as number | null,
})

const selectedUserId = ref('')
const usersList = ref<{ id: number, email: string, firstName: string, lastName: string }[]>([])
const loadingUsers = ref(false)

async function fetchUsers(q: string) {
  if (q.length < 2) {
    usersList.value = []
    return
  }
  loadingUsers.value = true
  try {
    usersList.value = await $fetch('/api/users', {
      query: { q },
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
  }
  catch (e) {
    console.error('Failed to fetch users', e)
  }
  finally {
    loadingUsers.value = false
  }
}

const searchQuery = ref('')
watch(searchQuery, (val) => {
  fetchUsers(val)
})

function onUserSelected() {
  const user = usersList.value.find(u => u.id === Number(selectedUserId.value))
  if (user) {
    form.email = user.email
    form.firstName = user.firstName
    form.lastName = user.lastName
  }
  else if (selectedUserId.value === '') {
    form.email = ''
    form.firstName = ''
    form.lastName = ''
  }
}

const busy = ref(false)
const errorMsg = ref<string | null>(null)
const successMsg = ref<string | null>(null)

const Schema = z.object({
  email: z.string().email('Email invalide'),
  firstName: z.string().min(2, 'Le prénom est requis').max(255),
  lastName: z.string().min(2, 'Le nom est requis').max(255),
  role: z.enum(['ADMIN', 'DEVELOPER', 'USER']),
  projectId: z.number().nullable().optional(),
})

watch(auth.isAuthenticated, (val) => {
  if (!val) {
    router.push('/login')
  }
})

async function onSubmit() {
  errorMsg.value = null
  successMsg.value = null
  const parsed = Schema.safeParse(form)
  if (!parsed.success) {
    errorMsg.value = parsed.error.issues[0]?.message ?? 'Formulaire invalide.'
    return
  }
  if (!myOrg.value) {
    errorMsg.value = 'Organisation non trouvée.'
    return
  }
  busy.value = true
  try {
    const res = await $fetch<{ message: string }>(`/api/orgs/${myOrg.value.id}/members`, {
      method: 'POST',
      body: parsed.data,
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    successMsg.value = res.message
    form.email = ''
    form.firstName = ''
    form.lastName = ''
    form.projectId = null
    searchQuery.value = ''
    selectedUserId.value = ''
    usersList.value = []
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Une erreur est survenue.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Inviter un utilisateur</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">Inviter / Créer un membre</h1>
          <p :class="$style.sub">Organisation : <strong>{{ myOrg?.name || orgSlug }}</strong></p>
        </header>
        <form :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">{{ errorMsg }}</div>
          <div v-if="successMsg" :class="$style.alertSuccess">{{ successMsg }}</div>
          <div :class="$style.field">
            <span :class="$style.label">Rechercher un utilisateur existant</span>
            <div :class="$style.searchContainer">
              <input
                v-model="searchQuery"
                :class="$style.input"
                type="text"
                placeholder="Nom, prénom ou email..."
              >
              <select
                v-if="usersList.length > 0 || loadingUsers"
                v-model="selectedUserId"
                :class="$style.selectOverlay"
                @change="onUserSelected"
              >
                <option value="">-- Choisir un utilisateur --</option>
                <option v-for="u in usersList" :key="u.id" :value="u.id">
                  {{ u.firstName }} {{ u.lastName }} ({{ u.email }})
                </option>
              </select>
            </div>
            <span :class="$style.hint">Laissez vide pour créer un nouveau compte.</span>
          </div>
          <label :class="$style.field">
            <span :class="$style.label">Email</span>
            <input v-model="form.email" :class="$style.input" type="email" placeholder="email@exemple.com" required>
          </label>
          <div :class="$style.row">
            <label :class="$style.field">
              <span :class="$style.label">Prénom</span>
              <input v-model="form.firstName" :class="$style.input" type="text" placeholder="Jean" required>
            </label>
            <label :class="$style.field">
              <span :class="$style.label">Nom</span>
              <input v-model="form.lastName" :class="$style.input" type="text" placeholder="Dupont" required>
            </label>
          </div>
          <label :class="$style.field">
            <span :class="$style.label">Rôle dans l'organisation</span>
            <select v-model="form.role" :class="$style.input" required>
              <option value="USER">Utilisateur (USER)</option>
              <option value="DEVELOPER">Développeur (DEVELOPER)</option>
              <option value="ADMIN">Administrateur (ADMIN)</option>
            </select>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Assigner à un projet (Optionnel)</span>
            <select v-model="form.projectId" :class="$style.input">
              <option :value="null">Aucun projet spécifique</option>
              <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <span :class="$style.hint">L'utilisateur sera automatiquement abonné à ce projet.</span>
          </label>
          <div :class="$style.actions">
            <NuxtLink to="/dashboard" :class="$style.secondary">Retour</NuxtLink>
            <button :class="$style.primary" type="submit" :disabled="busy">
              {{ busy ? 'Traitement…' : 'Ajouter le membre' }}
            </button>
          </div>
        </form>
        <div :class="$style.info">
          <p>
            <strong>Note :</strong> Si l'utilisateur n'existe pas, un compte sera créé avec le mot de passe
            par défaut <code>Welcome123!</code>.
          </p>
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
  max-width:600px;
  padding:32px;
  width:100%;
}
.header {
  margin-bottom:24px;
}
.title {
  color:var(--text-color);
  font-size:24px;
  letter-spacing:-.5px;
  margin:0;
}
.sub {
  color:var(--text-muted);
  font-size:14px;
  margin:8px 0 0;
}
.form {
  display:grid;
  gap:20px;
}
.row {
  display:grid;
  gap:16px;
  grid-template-columns:1fr 1fr;
}
.field {
  display:grid;
  gap:6px;
}
.label {
  color:var(--text-muted);
  font-size:13px;
  font-weight:650;
}
.input {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
  font-size:14px;
  outline:none;
  padding:12px;
}
.input:focus {
  border-color:var(--primary-color);
  box-shadow:0 0 0 4px var(--accent-glow);
}
.searchContainer {
  display:flex;
  flex-direction:column;
  gap:8px;
  position:relative;
}
.selectOverlay {
  background:var(--card-bg);
  border:1px solid var(--primary-color);
  border-radius:12px;
  box-shadow:0 4px 12px var(--accent-glow);
  color:var(--text-color);
  font-size:14px;
  outline:none;
  padding:12px;
}
.hint {
  color:var(--text-muted);
  font-size:12px;
}
.actions {
  display:flex;
  gap:12px;
  justify-content:flex-end;
  margin-top:10px;
}
.primary {
  background:var(--text-color);
  color:var(--bg-color);
  cursor:pointer;
}
.primary,.secondary {
  border:1px solid var(--border-color);
  border-radius:12px;
  font-weight:700;
  padding:12px 24px;
}
.secondary {
  align-items:center;
  background:var(--card-bg);
  color:var(--text-color);
  display:flex;
  font-size:14px;
  text-decoration:none;
}
.alertError {
  background:#b91c1c14;
  border:1px solid rgba(185,28,28,.25);
  border-radius:12px;
  color:#ef4444;
  font-size:14px;
  padding:14px;
}
.alertSuccess {
  background:#16653414;
  border:1px solid rgba(22,101,52,.25);
  border-radius:12px;
  color:#16a34a;
  font-size:14px;
  padding:14px;
}
.info {
  border-top:1px solid var(--border-color);
  color:var(--text-muted);
  font-size:13px;
  margin-top:32px;
  padding-top:24px;
}
@media(max-width:480px) {
  .row {
    grid-template-columns:1fr;
  }
}
</style>
