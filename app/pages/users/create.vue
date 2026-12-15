<script setup lang="ts">
import { z } from 'zod'

const route = useRoute()
const router = useRouter()
const auth = useAuth()

useSeoMeta({
  title: 'APK Store | Créer un utilisateur',
  ogTitle: 'APK Store | Créer un utilisateur',
  description: 'Créer un utilisateur',
  ogDescription: 'Créer un utilisateur',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const orgId = computed(() => (route.query.orgId ? Number(route.query.orgId) : null))
const projectId = computed(() => (route.query.projectId ? Number(route.query.projectId) : null))
const callback = computed(() => route.query.callback as string | undefined)

const form = reactive({
  email: '',
  firstName: '',
  lastName: '',
  role: 'DEVELOPER',
})
const busy = ref(false)
const errorMsg = ref<string | null>(null)
const successMsg = ref<string | null>(null)

const Schema = z.object({
  email: z.string().email('Email invalide'),
  firstName: z.string().min(2, 'Le prénom doit faire au moins 2 caractères').max(255),
  lastName: z.string().min(2, 'Le nom doit faire au moins 2 caractères').max(255),
  role: z.enum(['ADMIN', 'DEVELOPER', 'USER']),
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
    errorMsg.value = parsed.error.issues[0]?.message ?? 'Formulaire invalide'
    return
  }
  if (!orgId.value) {
    errorMsg.value = "ID d'organisation manquant dans l'URL"
    return
  }
  busy.value = true
  try {
    await $fetch(`/api/orgs/${orgId.value}/members`, {
      method: 'POST',
      body: {
        ...form,
        projectId: projectId.value,
      },
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    successMsg.value = 'Utilisateur créé et invité avec succès !'
    if (callback.value) {
      setTimeout(() => {
        router.push(callback.value!)
      }, 1500)
    }
  }
  catch (e) {
    errorMsg.value = (e as { data?: { message?: string } }).data?.message ?? 'Une erreur est survenue lors de la création.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Créer un utilisateur</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <div :class="$style.container">
        <header :class="$style.header">
          <NuxtLink :to="callback || '/dashboard'" :class="$style.backBtn">
            ← Retour
          </NuxtLink>
          <h1 :class="$style.title">
            Créer un utilisateur
          </h1>
          <p :class="$style.sub">
            Ajouter un nouveau membre sans qu'il n'ait à créer sa propre organisation.
          </p>
        </header>

        <section :class="$style.card">
          <form :class="$style.form" @submit.prevent="onSubmit">
            <div v-if="errorMsg" :class="$style.alertError">
              {{ errorMsg }}
            </div>
            <div v-if="successMsg" :class="$style.alertSuccess">
              {{ successMsg }}
            </div>

            <div :class="$style.grid">
              <label :class="$style.field">
                <span :class="$style.label">Prénom</span>
                <input v-model="form.firstName" :class="$style.input" type="text" required placeholder="Jean">
              </label>
              <label :class="$style.field">
                <span :class="$style.label">Nom</span>
                <input v-model="form.lastName" :class="$style.input" type="text" required placeholder="Dupont">
              </label>
            </div>

            <label :class="$style.field">
              <span :class="$style.label">Adresse Email</span>
              <input v-model="form.email" :class="$style.input" type="email" required placeholder="jean.dupont@exemple.com">
            </label>

            <label :class="$style.field">
              <span :class="$style.label">Rôle dans l'organisation</span>
              <select v-model="form.role" :class="$style.input">
                <option value="USER">
                  Utilisateur (Lecteur)
                </option>
                <option value="DEVELOPER">
                  Développeur (Peut uploader des builds)
                </option>
                <option value="ADMIN">
                  Administrateur (Gestion complète)
                </option>
              </select>
            </label>

            <div :class="$style.info">
              <p>L'utilisateur recevra un email avec ses identifiants de connexion temporaires.</p>
            </div>

            <div :class="$style.actions">
              <button :class="$style.primary" type="submit" :disabled="busy">
                {{ busy ? 'Création...' : "Créer l'utilisateur" }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  padding:40px 20px;
}
.container {
  margin:0 auto;
  max-width:600px;
}
.header {
  margin-bottom:30px;
}
.backBtn {
  color:var(--primary-color);
  display:inline-block;
  font-size:14px;
  font-weight:600;
  margin-bottom:16px;
  text-decoration:none;
}
.title {
  color:var(--text-color);
  font-size:28px;
  font-weight:850;
  letter-spacing:-.5px;
  margin-bottom:8px;
}
.sub {
  color:var(--text-muted);
  font-size:16px;
}
.card {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:20px;
  box-shadow:0 4px 12px #00000008;
  padding:32px;
}
.form {
  display:flex;
  flex-direction:column;
  gap:20px;
}
.grid {
  display:grid;
  gap:16px;
  grid-template-columns:1fr 1fr;
}
@media(max-width:480px) {
  .grid {
    grid-template-columns:1fr;
  }
}
.field {
  display:flex;
  flex-direction:column;
  gap:8px;
}
.label {
  color:var(--text-color);
  font-size:13px;
  font-weight:700;
  margin-left:4px;
}
.input {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
  font-size:14px;
  padding:12px 16px;
  transition:all .2s;
}
.input:focus {
  border-color:var(--primary-color);
  box-shadow:0 0 0 4px var(--accent-glow);
  outline:none;
}
.info {
  background:var(--accent-glow);
  border-left:4px solid var(--primary-color);
  border-radius:12px;
  padding:12px 16px;
}
.info p {
  color:var(--text-muted);
  font-size:13px;
  margin:0;
}
.actions {
  margin-top:10px;
}
.primary {
  background:var(--text-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--bg-color);
  cursor:pointer;
  font-size:15px;
  font-weight:750;
  padding:14px;
  transition:transform .1s;
  width:100%;
}
.primary:active {
  transform:scale(.98);
}
.primary:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.alertError {
  background:#b91c1c14;
  border:1px solid rgba(185,28,28,.25);
  border-radius:12px;
  color:#ef4444;
  font-size:14px;
  padding:12px 16px;
}
.alertSuccess {
  background:#16653414;
  border:1px solid rgba(22,101,52,.25);
  border-radius:12px;
  color:#16a34a;
  font-size:14px;
  padding:12px 16px;
}
</style>
