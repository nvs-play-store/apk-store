<script setup lang="ts">
import { z } from 'zod'

useSeoMeta({
  title: 'APK Store | Mot de passe oublié',
  ogTitle: 'APK Store | Mot de passe oublié',
  description: 'Mot de passe oublié',
  ogDescription: 'Mot de passe oublié',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

const email = ref('')
const busy = ref(false)
const errorMsg = ref<string | null>(null)
const success = ref(false)

const Schema = z.string().email('Email invalide')

async function onSubmit() {
  errorMsg.value = null
  const parsed = Schema.safeParse(email.value)
  if (!parsed.success) {
    errorMsg.value = parsed.error.issues[0]?.message ?? 'Email invalide'
    return
  }
  busy.value = true
  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: email.value.trim().toLowerCase() },
    })
    success.value = true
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
    <Title>APK Store | Mot de passe oublié</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <header :class="$style.header">
          <h1 :class="$style.title">
            Mot de passe oublié
          </h1>
          <p :class="$style.sub">
            Saisissez votre email pour recevoir un lien de réinitialisation.
          </p>
        </header>

        <div v-if="success" :class="$style.successBox">
          <p>Si un compte existe avec cet email, un lien de réinitialisation vous a été envoyé.</p>
          <NuxtLink to="/login" :class="$style.backLink">
            Retour à la connexion
          </NuxtLink>
        </div>

        <form v-else :class="$style.form" @submit.prevent="onSubmit">
          <div v-if="errorMsg" :class="$style.alertError">
            {{ errorMsg }}
          </div>

          <label :class="$style.field">
            <span :class="$style.label">Adresse Email</span>
            <input v-model="email" :class="$style.input" type="email" required placeholder="votre@email.com" :disabled="busy">
          </label>

          <button :class="$style.primary" type="submit" :disabled="busy">
            {{ busy ? 'Envoi...' : 'Envoyer le lien' }}
          </button>

          <div :class="$style.footer">
            <NuxtLink :class="$style.link" to="/login">
              Retour à la connexion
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
.primary {
  background:var(--text-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--bg-color);
  cursor:pointer;
  font-size:15px;
  font-weight:750;
  margin-top:4px;
  padding:12px 14px;
}
.primary:disabled {
  cursor:not-allowed;
  opacity:.7;
}
.alertError {
  background:#b91c1c14;
  border:1px solid rgba(185,28,28,.25);
  border-radius:12px;
  color:#991b1b;
  font-size:13px;
  padding:10px 12px;
}
.successBox {
  padding:18px;
  text-align:center;
}
.successBox p {
  color:var(--text-color);
  font-size:14px;
  line-height:1.5;
  margin-bottom:16px;
}
.backLink {
  color:var(--primary-color);
  font-size:13px;
  font-weight:750;
  text-decoration:none;
}
.footer {
  margin-top:6px;
  text-align:center;
}
.link {
  color:var(--primary-color);
  font-size:13px;
  font-weight:750;
  text-decoration:none;
}
.link:hover {
  text-decoration:underline;
}
</style>
