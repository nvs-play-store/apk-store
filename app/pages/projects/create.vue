<script setup lang="ts">
import { z } from 'zod'

const auth = useAuth()
const router = useRouter()

useSeoMeta({
  title: 'APK Store | Créer un projet',
  ogTitle: 'APK Store | Créer un projet',
  description: 'Créer un projet',
  ogDescription: 'Créer un projet',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

interface MyOrganisation {
  id: number
  name: string
  slug: string
  role: string
}

await auth.ensureAccessToken()
const { data: organisations, pending: loadingOrgs } = await useFetch<MyOrganisation[]>('/api/me/organisations', {
  headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  server: false,
})

const form = reactive({
  organisationId: '' as string | number,
  name: '',
  slug: '',
  description: '',
  platform: 'MOBILE' as 'MOBILE' | 'VR',
  tags: '',
  isPublic: true,
})
const logoFile = ref<File | null>(null)
const screenshotFiles = ref<File[]>([])
const busy = ref(false)
const errorMsg = ref<string | null>(null)

const Schema = z.object({
  organisationId: z.coerce.number().positive('Veuillez choisir une organisation'),
  name: z.string().min(2, 'Le nom doit faire au moins 2 caractères').max(255),
  slug: z.string().min(2, 'Le slug doit faire au moins 2 caractères').max(255).regex(/^[a-z0-9-]+$/, 'Slug invalide (a-z, 0-9, -)'),
  description: z.string().max(1000).optional(),
  platform: z.enum(['MOBILE', 'VR']),
  tags: z.string().optional(),
  isPublic: z.boolean(),
})

function slugify(input: string) {
  return input.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

watch(() => form.name, (v) => {
  if (!form.slug || form.slug === slugify(form.name.slice(0, -1))) {
    form.slug = slugify(v)
  }
})

const filteredOrgs = computed(() => {
  return (organisations.value ?? []).filter(o => o.role === 'ADMIN' || o.role === 'DEVELOPER')
})

watch(filteredOrgs, (orgs) => {
  if (orgs.length === 1 && !form.organisationId) {
    form.organisationId = orgs[0]!.id
  }
}, { immediate: true })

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
    formData.append('name', parsed.data.name)
    formData.append('slug', parsed.data.slug)
    formData.append('description', parsed.data.description || '')
    formData.append('platform', parsed.data.platform)
    formData.append('isPublic', String(parsed.data.isPublic))
    formData.append('tags', parsed.data.tags || '')
    if (logoFile.value) {
      formData.append('logo', logoFile.value)
    }
    for (const file of screenshotFiles.value) {
      formData.append('screenshots', file)
    }
    const project = await $fetch<{ slug: string }>(`/api/orgs/${parsed.data.organisationId}/projects`, {
      method: 'POST',
      body: formData,
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    const org = filteredOrgs.value.find(o => o.id === parsed.data.organisationId)
    await router.push(`/apps/${org!.slug}/${project.slug}`)
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Une erreur est survenue lors de la création du projet.'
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
</script>

<template>
  <Head>
    <Title>APK Store | Créer un projet</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">Créer un projet</h1>
          <p :class="$style.sub">Un projet regroupe les versions de votre application APK.</p>
        </header>
        <form :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">{{ errorMsg }}</div>
          <label :class="$style.field">
            <span :class="$style.label">Organisation</span>
            <select v-model="form.organisationId" :class="$style.input" required :disabled="loadingOrgs">
              <option value="" disabled>Choisir une organisation</option>
              <option v-for="org in filteredOrgs" :key="org.id" :value="org.id">
                {{ org.name }} ({{ org.role }})
              </option>
            </select>
            <p v-if="!loadingOrgs && filteredOrgs.length === 0" :class="$style.hint">
              Vous devez être Admin ou Développeur d'une organisation pour créer un projet.
              <NuxtLink to="/orgs/create">Créer une organisation</NuxtLink>
            </p>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Nom du projet</span>
            <input v-model="form.name" :class="$style.input" type="text" placeholder="Ex: Mon App Super" required>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Slug</span>
            <input v-model="form.slug" :class="$style.input" type="text" placeholder="ex-mon-app-super" required>
            <span :class="$style.hint">Utilisé dans l'URL du store.</span>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Description</span>
            <textarea v-model="form.description" :class="[$style.input, $style.textarea]" placeholder="Optionnel..." />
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
            <input type="file" accept="image/*" :class="$style.input" @change="onLogoChange">
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Screenshots (Carousel)</span>
            <input type="file" accept="image/*" multiple :class="$style.input" @change="onScreenshotsChange">
          </label>
          <label :class="$style.checkboxField">
            <input v-model="form.isPublic" type="checkbox">
            <span :class="$style.label">Projet public (visible dans le catalogue sans connexion)</span>
          </label>
          <div :class="$style.actions">
            <NuxtLink to="/dashboard" :class="$style.secondary">Annuler</NuxtLink>
            <button :class="$style.primary" type="submit" :disabled="busy || filteredOrgs.length === 0">
              {{ busy ? 'Création…' : 'Créer le projet' }}
            </button>
          </div>
        </form>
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
  overflow:hidden;
  width:100%;
}
.header {
  padding:24px 24px 0;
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
  gap:16px;
  padding:24px;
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
.textarea {
  min-height:80px;
  resize:vertical;
}
.hint {
  color:var(--text-muted);
  font-size:12px;
}
.createOrgLink {
  color:var(--primary-color);
  display:block;
  font-weight:600;
  margin-top:4px;
  text-decoration:none;
}
.checkboxField {
  align-items:center;
  cursor:pointer;
  display:flex;
  gap:10px;
}
.alertError {
  background:#b91c1c14;
  border:1px solid rgba(185,28,28,.25);
  border-radius:12px;
  color:#ef4444;
  font-size:14px;
  padding:12px;
}
.actions {
  display:flex;
  gap:12px;
  justify-content:flex-end;
  margin-top:10px;
}
.primary {
  background:var(--text-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--bg-color);
  cursor:pointer;
  font-weight:750;
  padding:12px 20px;
}
.primary:disabled {
  cursor:not-allowed;
  opacity:.6;
}
.secondary {
  align-items:center;
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
  display:flex;
  font-size:14px;
  font-weight:750;
  padding:12px 20px;
  text-decoration:none;
}
</style>
