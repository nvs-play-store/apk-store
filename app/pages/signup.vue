<script setup lang="ts">
import { z } from 'zod'

useSeoMeta({
  title: 'APK Store | Inscription',
  ogTitle: 'APK Store | Inscription',
  description: 'Inscription',
  ogDescription: 'Inscription',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const auth = useAuth()
const router = useRouter()
useRoute()

const step = ref(1)
const orgForm = reactive({
  name: '',
  slug: '',
})
const userForm = reactive({
  email: '',
  firstName: '',
  lastName: '',
  password: '',
  confirmPassword: '',
})
const busy = ref(false)
const errorMsg = ref<string | null>(null)

const OrgSchema = z.object({
  name: z.string().min(2).max(255),
  slug: z.string().min(2).max(255).regex(/^[a-z0-9-]+$/, 'Slug invalide (a-z, 0-9, -).'),
})

const UserSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  password: z.string().min(12).max(256),
  confirmPassword: z.string().min(12).max(256),
}).refine(v => v.password === v.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas.',
  path: ['confirmPassword'],
})

function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

watch(
  () => orgForm.name,
  (v) => {
    if (!orgForm.slug || orgForm.slug === slugify(orgForm.name.slice(0, -1))) {
      orgForm.slug = slugify(v)
    }
  },
)

function goToStep2() {
  errorMsg.value = null
  const parsed = OrgSchema.safeParse(orgForm)
  if (!parsed.success) {
    errorMsg.value = parsed.error.issues[0]?.message ?? 'Organisation invalide.'
    return
  }
  step.value = 2
}

function backToStep1() {
  errorMsg.value = null
  step.value = 1
}

async function submitAll() {
  errorMsg.value = null

  const orgParsed = OrgSchema.safeParse(orgForm)
  if (!orgParsed.success) {
    errorMsg.value = orgParsed.error.issues[0]?.message ?? 'Organisation invalide.'
    step.value = 1
    return
  }

  const userParsed = UserSchema.safeParse(userForm)
  if (!userParsed.success) {
    errorMsg.value = userParsed.error.issues[0]?.message ?? 'Utilisateur invalide.'
    step.value = 2
    return
  }

  busy.value = true
  try {
    const userRes = await auth.register({
      email: userForm.email.trim().toLowerCase(),
      firstName: userForm.firstName.trim(),
      lastName: userForm.lastName.trim(),
      password: userForm.password,
    }) as { _offline?: boolean } | undefined

    if (userRes?._offline) {
      errorMsg.value = 'Mode hors connexion détecté. Votre inscription sera finalisée une fois en ligne.'
      return
    }

    await auth.login({
      email: userForm.email.trim().toLowerCase(),
      password: userForm.password,
    })

    await $fetch('/api/orgs', {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
      body: {
        name: orgForm.name.trim(),
        slug: orgForm.slug.trim(),
      },
    })

    await router.push('/dashboard')
  }
  catch (e) {
    const status = (e as { status?: number, response?: { status?: number } })?.status
      ?? (e as { response?: { status?: number } })?.response?.status
    if (status === 409) {
      errorMsg.value = 'Email déjà utilisé.'
      step.value = 2
      return
    }
    if (status === 400) {
      errorMsg.value = 'Requête invalide.'
      return
    }
    if (status === 401) {
      errorMsg.value = 'Connexion impossible.'
      return
    }
    errorMsg.value = 'Impossible de finaliser l’inscription.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Inscription</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">
            Créer un compte
          </h1>
          <p :class="$style.sub">
            Étape {{ step }} / 2 — {{ step === 1 ? 'Création de l’organisation' : 'Création du compte admin' }}.
          </p>
          <div :class="$style.progress" aria-hidden="true">
            <div :class="[$style.progressStep, step >= 1 ? $style.progressOn : $style.progressOff]">
              1
            </div>
            <div :class="$style.progressBar">
              <div :class="[$style.progressFill, step === 2 ? $style.progressFillOn : $style.progressFillOff]" />
            </div>
            <div :class="[$style.progressStep, step === 2 ? $style.progressOn : $style.progressOff]">
              2
            </div>
          </div>
        </header>

        <div :class="$style.body">
          <div v-if="errorMsg" :class="$style.alertError">
            {{ errorMsg }}
          </div>

          <form v-if="step === 1" :class="$style.form" @submit.prevent="goToStep2">
            <label :class="$style.field">
              <span :class="$style.label">Nom de l’organisation</span>
              <input v-model="orgForm.name" :class="$style.input" autocomplete="organization" required>
            </label>

            <label :class="$style.field">
              <span :class="$style.label">Slug</span>
              <input v-model="orgForm.slug" :class="$style.input" inputmode="url" required>
              <span :class="$style.hint">Utilisé dans les URLs. Format: a-z, 0-9, “-”.</span>
            </label>

            <button :class="$style.primary" type="submit" :disabled="busy">
              Continuer
            </button>

            <div :class="$style.footer">
              <span>Déjà un compte ?</span>
              <NuxtLink :class="$style.link" to="/login">
                Se connecter
              </NuxtLink>
            </div>
          </form>

          <form v-else :class="$style.form" @submit.prevent="submitAll">
            <div :class="$style.summary">
              <div :class="$style.summaryTitle">
                Organisation
              </div>
              <div :class="$style.summaryText">
                <strong>{{ orgForm.name }}</strong>
                <span :class="$style.summaryMuted">· {{ orgForm.slug }}</span>
              </div>
              <button :class="$style.ghostBtn" type="button" :disabled="busy" @click="backToStep1">
                Modifier
              </button>
            </div>

            <div :class="$style.row2">
              <label :class="$style.field">
                <span :class="$style.label">Prénom</span>
                <input v-model="userForm.firstName" :class="$style.input" autocomplete="given-name" required>
              </label>
              <label :class="$style.field">
                <span :class="$style.label">Nom</span>
                <input v-model="userForm.lastName" :class="$style.input" autocomplete="family-name" required>
              </label>
            </div>

            <label :class="$style.field">
              <span :class="$style.label">Email</span>
              <input v-model="userForm.email" :class="$style.input" type="email" autocomplete="email" required>
            </label>

            <label :class="$style.field">
              <span :class="$style.label">Mot de passe</span>
              <input v-model="userForm.password" :class="$style.input" type="password" autocomplete="new-password" required>
              <span :class="$style.hint">Minimum 12 caractères.</span>
            </label>

            <label :class="$style.field">
              <span :class="$style.label">Confirmer</span>
              <input v-model="userForm.confirmPassword" :class="$style.input" type="password" autocomplete="new-password" required>
            </label>

            <div :class="$style.actionsRow">
              <button :class="$style.secondary" type="button" :disabled="busy" @click="backToStep1">
                Retour
              </button>
              <button :class="$style.primary" type="submit" :disabled="busy">
                {{ busy ? 'Création…' : 'Créer l’organisation et le compte' }}
              </button>
            </div>

            <div :class="$style.footer">
              <span>Déjà un compte ?</span>
              <NuxtLink :class="$style.link" to="/login">
                Se connecter
              </NuxtLink>
            </div>
          </form>
        </div>
      </section>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  background:radial-gradient(900px 450px at 15% 0,var(--accent-glow),transparent 60%),radial-gradient(700px 450px at 90% 20%,var(--accent-glow-secondary),transparent 55%),var(--bg-color);
  display:grid;
  min-height:calc(100vh - 65px);
  padding:28px 18px 0;
  place-items:center;
}
.card {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  box-shadow:0 18px 55px #0000001a;
  max-width:560px;
  overflow:hidden;
  width:100%;
}
.header {
  padding:18px 18px 0;
}
.title {
  color:var(--text-color);
  font-size:20px;
  letter-spacing:-.2px;
  margin:0;
}
.sub {
  color:var(--text-muted);
  font-size:13px;
  line-height:1.6;
  margin:8px 0 0;
}
.progress {
  align-items:center;
  display:flex;
  gap:10px;
  margin-top:14px;
}
.progressStep {
  align-items:center;
  border:1px solid var(--border-color);
  border-radius:999px;
  display:inline-flex;
  font-size:12px;
  font-weight:800;
  height:28px;
  justify-content:center;
  width:28px;
}
.progressOn {
  background:var(--accent-glow);
  color:var(--primary-color);
}
.progressOff {
  background:var(--bg-color);
  color:var(--text-muted);
}
.progressBar {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:999px;
  flex:1;
  height:8px;
  overflow:hidden;
}
.progressFill {
  height:100%;
  transition:width .18s ease;
}
.progressFillOff {
  width:0;
}
.progressFillOn {
  background:var(--primary-color);
  width:100%;
}
.body {
  padding:18px;
}
.form,.row2 {
  display:grid;
  gap:12px;
}
.row2 {
  grid-template-columns:1fr 1fr;
}
@media(max-width:560px) {
  .row2 {
    grid-template-columns:1fr;
  }
}
.field {
  display:grid;
  gap:6px;
}
.label {
  color:var(--text-muted);
  font-size:12px;
  font-weight:650;
}
.input {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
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
.actionsRow {
  align-items:center;
  display:flex;
  gap:10px;
}
.primary {
  background:var(--text-color);
  color:var(--bg-color);
  flex:1;
}
.primary,.secondary {
  border:1px solid var(--border-color);
  border-radius:12px;
  cursor:pointer;
  font-weight:750;
  padding:12px 14px;
}
.secondary {
  background:var(--card-bg);
  color:var(--text-color);
}
.primary:disabled,.secondary:disabled {
  cursor:not-allowed;
  opacity:.7;
}
.footer {
  color:var(--text-muted);
  display:flex;
  font-size:13px;
  gap:8px;
  justify-content:center;
  margin-top:6px;
}
.link {
  color:var(--primary-color);
  font-weight:750;
  text-decoration:none;
}
.alertError {
  background:#b91c1c14;
  border:1px solid rgba(185,28,28,.25);
  border-radius:12px;
  color:#ef4444;
  font-size:13px;
  padding:10px 12px;
}
.summary {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:14px;
  display:grid;
  gap:6px;
  padding:12px;
}
.summaryTitle {
  color:var(--text-muted);
  font-size:12px;
  font-weight:750;
}
.summaryText {
  align-items:baseline;
  color:var(--text-color);
  display:flex;
  flex-wrap:wrap;
  gap:8px;
}
.summaryMuted {
  color:var(--text-muted);
  font-size:12px;
}
.ghostBtn {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
  cursor:pointer;
  font-weight:750;
  justify-self:start;
  padding:8px 10px;
}
</style>
