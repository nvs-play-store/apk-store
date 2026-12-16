<script setup lang="ts">
import { z } from 'zod'

const auth = useAuth()
const router = useRouter()

useSeoMeta({
  title: 'APK Store | Créer une organisation',
  ogTitle: 'APK Store | Créer une organisation',
  description: 'Créer une organisation',
  ogDescription: 'Créer une organisation',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const form = reactive({
  name: '',
  slug: '',
})
const logoFile = ref<File | null>(null)
const busy = ref(false)
const errorMsg = ref<string | null>(null)

const Schema = z.object({
  name: z.string().min(2, 'Le nom doit faire au moins 2 caractères').max(255),
  slug: z.string().min(2, 'Le slug doit faire au moins 2 caractères').max(255).regex(/^[a-z0-9-]+$/, 'Slug invalide (a-z, 0-9, -)'),
})

function slugify(input: string) {
  return input.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

watch(() => form.name, (v) => {
  if (!form.slug || form.slug === slugify(form.name.slice(0, -1))) {
    form.slug = slugify(v)
  }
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
    formData.append('name', parsed.data.name)
    formData.append('slug', parsed.data.slug)
    if (logoFile.value) formData.append('logo', logoFile.value)
    await $fetch('/api/orgs', {
      method: 'POST',
      body: formData,
      headers: { Authorization: `Bearer ${await auth.ensureAccessToken()}` },
    })
    await router.push('/projects/create')
  }
  catch (e: any) {
    errorMsg.value = e.data?.message ?? 'Une erreur est survenue lors de la création de l\'organisation.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Créer une organisation</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">Créer une organisation</h1>
          <p :class="$style.sub">Une organisation regroupe vos projets et vos équipes.</p>
        </header>
        <form :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">{{ errorMsg }}</div>
          <label :class="$style.field">
            <span :class="$style.label">Nom de l'organisation</span>
            <input v-model="form.name" :class="$style.input" type="text" placeholder="Ex: Ma Super Entreprise" required>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Slug</span>
            <input v-model="form.slug" :class="$style.input" type="text" placeholder="ma-super-entreprise" required>
            <span :class="$style.hint">Utilisé dans les URLs.</span>
          </label>
          <label :class="$style.field">
            <span :class="$style.label">Logo (optionnel)</span>
            <input :class="$style.input" type="file" accept="image/*" @change="logoFile = ($event.target as HTMLInputElement).files?.[0] ?? null">
          </label>
          <div :class="$style.actions">
            <NuxtLink to="/dashboard" :class="$style.secondary">Annuler</NuxtLink>
            <button :class="$style.primary" type="submit" :disabled="busy">
              {{ busy ? 'Création…' : 'Créer l\'organisation' }}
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
  max-width:500px;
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
.hint {
  color:var(--text-muted);
  font-size:12px;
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
