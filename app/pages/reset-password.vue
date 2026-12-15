<script setup lang="ts">
import { z } from 'zod'

useSeoMeta({
  title: 'APK Store | Réinitialisation du mot de passe',
  ogTitle: 'APK Store | Réinitialisation du mot de passe',
  description: 'Réinitialisation du mot de passe',
  ogDescription: 'Réinitialisation du mot de passe',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const route = useRoute()
const router = useRouter()
const token = computed(() => route.query.token)

const password = ref('')
const confirmPassword = ref('')
const busy = ref(false)
const errorMsg = ref<string | null>(null)
const success = ref(false)

const Schema = z.object({
  password: z.string().min(12).max(256),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
})

async function onSubmit() {
  errorMsg.value = null
  if (!token.value) {
    errorMsg.value = 'Token manquant.'
    return
  }
  const parsed = Schema.safeParse({ password: password.value, confirmPassword: confirmPassword.value })
  if (!parsed.success) {
    errorMsg.value = parsed.error.issues[0]?.message ?? 'Formulaire invalide'
    return
  }
  busy.value = true
  try {
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: {
        token: token.value,
        password: password.value,
      },
    })
    success.value = true
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  }
  catch (e) {
    errorMsg.value = (e as { data?: { message?: string } }).data?.message ?? 'Une erreur est survenue.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Réinitialisation du mot de passe</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">
            Nouveau mot de passe
          </h1>
          <p :class="$style.sub">
            Définissez votre nouveau mot de passe sécurisé.
          </p>
        </header>

        <div v-if="success" :class="$style.successBox">
          <p>Votre mot de passe a été réinitialisé avec succès !</p>
          <p>Redirection vers la page de connexion...</p>
        </div>

        <form v-else :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">
            {{ errorMsg }}
          </div>

          <label :class="$style.field">
            <span :class="$style.label">Nouveau mot de passe</span>
            <input v-model="password" :class="$style.input" type="password" required placeholder="••••••••••••" :disabled="busy">
            <span :class="$style.hint">Minimum 12 caractères.</span>
          </label>

          <label :class="$style.field">
            <span :class="$style.label">Confirmer le mot de passe</span>
            <input v-model="confirmPassword" :class="$style.input" type="password" required placeholder="••••••••••••" :disabled="busy">
          </label>

          <button :class="$style.primary" type="submit" :disabled="busy">
            {{ busy ? 'Réinitialisation...' : 'Changer le mot de passe' }}
          </button>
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
  background:#ffffffc7;
  border:1px solid hsla(0,0%,7%,.1);
  border-radius:18px;
  box-shadow:0 18px 55px #1212121a;
  max-width:450px;
  overflow:hidden;
  padding:32px;
  width:100%;
}
.header {
  margin-bottom:24px;
}
.title {
  font-size:24px;
  letter-spacing:-.5px;
  margin:0;
}
.sub {
  color:#121212a6;
  font-size:14px;
  margin:8px 0 0;
}
.form {
  display:grid;
  gap:20px;
}
.field {
  display:grid;
  gap:6px;
}
.label {
  color:#121212b3;
  font-size:13px;
  font-weight:650;
}
.input {
  background:#ffffffd9;
  border:1px solid hsla(0,0%,7%,.12);
  border-radius:12px;
  font-size:14px;
  outline:none;
  padding:12px;
}
.input:focus {
  border-color:#7c3aed73;
  box-shadow:0 0 0 4px #7c3aed24;
}
.hint {
  color:#12121280;
  font-size:12px;
}
.primary {
  background:#111;
  border:1px solid hsla(0,0%,7%,.1);
  border-radius:12px;
  color:#fff;
  cursor:pointer;
  font-size:15px;
  font-weight:750;
  padding:12px;
}
.primary:disabled {
  cursor:not-allowed;
  opacity:.6;
}
.alertError {
  background:#b91c1c14;
  border:1px solid rgba(185,28,28,.25);
  border-radius:12px;
  color:#991b1b;
  font-size:14px;
  padding:12px;
}
.successBox {
  background:#f0fdf4;
  border:1px solid #dcfce7;
  border-radius:12px;
  padding:24px;
  text-align:center;
}
.successBox p {
  color:#15803d;
  font-size:15px;
  font-weight:600;
  margin-bottom:8px;
}
</style>
