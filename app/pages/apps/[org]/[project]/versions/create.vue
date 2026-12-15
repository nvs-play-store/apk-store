<script setup lang="ts">
import { z } from 'zod'

const route = useRoute()
const router = useRouter()
const auth = useAuth()

useSeoMeta({
  title: 'APK Store | Créer une version',
  ogTitle: 'APK Store | Créer une version',
  description: 'Créer une version',
  ogDescription: 'Créer une version',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const orgSlug = computed(() => String(route.params.org))
const projectSlug = computed(() => String(route.params.project))

interface Project {
  id: number
  name: string
  organisationName: string
}

const { data: project, pending: loadingProject, error: projectError } = await useFetch<Project>(
  `/api/apps/${orgSlug.value}/${projectSlug.value}`,
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    server: false,
  },
)

const form = reactive({
  versionName: '',
  changelog: '',
  isPrerelease: false,
})
const busy = ref(false)
const errorMsg = ref<string | null>(null)

const Schema = z.object({
  versionName: z.string().min(1, 'Le nom de version est requis').max(64),
  changelog: z.string().max(10000).optional(),
  isPrerelease: z.boolean(),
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
  if (!project.value) {
    errorMsg.value = 'Projet non chargé.'
    return
  }
  busy.value = true
  try {
    const version = await $fetch<{ id: number }>(`/api/projects/${project.value.id}/versions`, {
      method: 'POST',
      body: parsed.data,
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await router.push(`/apps/${orgSlug.value}/${projectSlug.value}/versions/${version.id}`)
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Une erreur est survenue lors de la création de la version.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Créer une version</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <div v-if="loadingProject" :class="$style.loading">Chargement du projet…</div>
      <div v-else-if="projectError || !project" :class="$style.error">
        <h1 v-if="projectError?.statusCode === 404">Projet non trouvé</h1>
        <h1 v-else>Une erreur est survenue</h1>
        <NuxtLink to="/apps" :class="$style.backLink">Retour au catalogue</NuxtLink>
      </div>
      <section v-else :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">Nouvelle version</h1>
          <p :class="$style.sub">
            Ajouter une version pour <strong>{{ project.name }}</strong> ({{ project.organisationName }})
          </p>
        </header>
        <form :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">{{ errorMsg }}</div>
          <label :class="$style.field">
            <span :class="$style.label">Nom de la version</span>
            <input v-model="form.versionName" :class="$style.input" type="text" placeholder="Ex: 1.0.0" required>
            <span :class="$style.hint">Ex: 1.2.4, v2-beta, 2024.01...</span>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Changelog</span>
            <textarea
              v-model="form.changelog"
              :class="[$style.input, $style.textarea]"
              placeholder="Notes de mise à jour..."
            />
          </label>
          <label :class="$style.checkboxField">
            <input v-model="form.isPrerelease" type="checkbox">
            <span :class="$style.label">Version Bêta</span>
          </label>
          <div :class="$style.actions">
            <NuxtLink :to="`/apps/${orgSlug}/${projectSlug}`" :class="$style.secondary">Annuler</NuxtLink>
            <button :class="$style.primary" type="submit" :disabled="busy">
              {{ busy ? 'Création…' : 'Créer la version' }}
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
  min-height:120px;
  resize:vertical;
}
.hint {
  color:var(--text-muted);
  font-size:12px;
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
