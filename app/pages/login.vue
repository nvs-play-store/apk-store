<script setup lang="ts">
import { z } from 'zod'

useSeoMeta({
  title: 'APK Store | Connexion',
  ogTitle: 'APK Store | Connexion',
  description: 'Connexion',
  ogDescription: 'Connexion',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const auth = useAuth()
const router = useRouter()

const form = reactive({
  email: '',
  password: '',
})
const busy = ref(false)
const errorMsg = ref<string | null>(null)

const Schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

async function onSubmit() {
  errorMsg.value = null
  const parsed = Schema.safeParse({
    email: form.email.trim().toLowerCase(),
    password: form.password,
  })
  if (!parsed.success) {
    errorMsg.value = 'Identifiants invalides.'
    return
  }
  busy.value = true
  try {
    await auth.login(parsed.data)
    await router.push('/')
  }
  catch {
    errorMsg.value = 'Email ou mot de passe incorrect.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Connexion</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">
            Connexion
          </h1>
          <p :class="$style.sub">
            Accédez aux organisations, projets, versions et notifications.
          </p>
        </header>

        <form :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">
            {{ errorMsg }}
          </div>

          <label :class="$style.field">
            <span :class="$style.label">Email</span>
            <input v-model="form.email" :class="$style.input" type="email" autocomplete="email" required>
          </label>

          <label :class="$style.field">
            <div :class="$style.passwordHeader">
              <span :class="$style.label">Mot de passe</span>
            </div>
            <input v-model="form.password" :class="$style.input" type="password" autocomplete="current-password" required>
          </label>

          <button :class="$style.primary" type="submit" :disabled="busy">
            {{ busy ? 'Connexion…' : 'Se connecter' }}
          </button>

          <div :class="$style.footer">
            <NuxtLink :class="$style.forgotLink" to="/forgot-password">
              Mot de passe oublié ?
            </NuxtLink>
          </div>

          <div :class="$style.footer">
            <span>Pas de compte ?</span>
            <NuxtLink :class="$style.link" to="/signup">
              Créer un compte
            </NuxtLink>
          </div>
        </form>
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
  max-width:480px;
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
.form {
  display:grid;
  gap:12px;
  padding:18px;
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
.passwordHeader {
  align-items:center;
  display:flex;
  justify-content:space-between;
}
.forgotLink {
  color:var(--primary-color);
  font-size:11px;
  font-weight:600;
  text-decoration:none;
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
.primary {
  background:var(--text-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--bg-color);
  cursor:pointer;
  font-weight:750;
  margin-top:4px;
  padding:12px 14px;
}
.primary:disabled {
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
  color:#991b1b;
  font-size:13px;
  padding:10px 12px;
}
</style>
