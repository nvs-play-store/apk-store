<script setup lang="ts">
const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = 'Contact — APK Store'
const seoDescription = 'Contactez l’équipe APK Store pour toute question sur la publication et la distribution de vos applications Android.'
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: siteUrl + '/contact',
  ogSiteName: 'APK Store',
  ogLocale: 'fr_FR',
  ogImage: siteUrl + '/pwa-512x512.png',
  ogImageAlt: 'Logo APK Store',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: siteUrl + '/pwa-512x512.png',
})
useHead({
  link: [{ rel: 'canonical', href: siteUrl + '/contact' }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})
interface ContactSubject {
  id: number
  label: string
}

const form = ref({
  name: '',
  email: '',
  subjectId: '',
  otherSubject: '',
  message: '',
  code: '',
})

const { data: subjects } = await useFetch<ContactSubject[]>('/api/contact/subjects')

const isOtherSubject = computed(() => {
  const selected = subjects.value?.find(s => s.id === parseInt(form.value.subjectId))
  return selected?.label === 'Autre' || form.value.subjectId === 'other'
})

const step = ref(1)
const loading = ref(false)
const error = ref('')
const success = ref(false)

async function sendCode() {
  if (!form.value.email || !form.value.email.includes('@')) {
    error.value = 'Veuillez entrer une adresse email valide.'
    return
  }

  loading.value = true
  error.value = ''

  try {
    await $fetch('/api/contact/send-code', {
      method: 'POST',
      body: { email: form.value.email },
    })
    step.value = 2
  }
  catch (e) {
    error.value = (e as { statusMessage?: string }).statusMessage || "Une erreur est survenue lors de l'envoi du code."
  }
  finally {
    loading.value = false
  }
}

async function submitForm() {
  if (!form.value.code) {
    error.value = 'Veuillez entrer le code de vérification reçu par email.'
    return
  }

  loading.value = true
  error.value = ''

  try {
    await $fetch('/api/contact', {
      method: 'POST',
      body: form.value,
    })
    success.value = true
  }
  catch (e) {
    error.value = (e as { statusMessage?: string }).statusMessage || "Une erreur est survenue lors de l'envoi du message."
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <NuxtLayout>
    <div :class="$style.container">
      <div :class="$style.card">
        <h1 :class="$style.title">
          Contactez-nous
        </h1>
        <p :class="$style.description">
          Une question, une suggestion ou un problème technique ? N'hésitez pas à nous envoyer un message.
        </p>

        <div v-if="success" :class="$style.successBox">
          <div :class="$style.successIcon">
            ✓
          </div>
          <h2>Message envoyé !</h2>
          <p>Merci pour votre message. Nous vous répondrons dans les plus brefs délais.</p>
          <NuxtLink to="/" :class="$style.primaryBtn">
            Retour à l'accueil
          </NuxtLink>
        </div>

        <form v-else-if="step === 1" :class="$style.form" @submit.prevent="sendCode">
          <div :class="$style.formGroup">
            <label for="name">Nom complet</label>
            <input id="name" v-model="form.name" type="text" placeholder="Votre nom" required :disabled="loading">
          </div>

          <div :class="$style.formGroup">
            <label for="email">Email</label>
            <input id="email" v-model="form.email" type="email" placeholder="votre@email.com" required :disabled="loading">
          </div>

          <div :class="$style.formGroup">
            <label for="subject">Sujet</label>
            <select id="subject" v-model="form.subjectId" required :disabled="loading" :class="$style.select">
              <option value="" disabled>
                Sélectionnez un sujet
              </option>
              <option v-for="s in subjects" :key="s.id" :value="s.id">
                {{ s.label }}
              </option>
              <option value="other">
                Autre
              </option>
            </select>
          </div>

          <div v-if="isOtherSubject" :class="$style.formGroup">
            <label for="otherSubject">Précisez le sujet</label>
            <input id="otherSubject" v-model="form.otherSubject" type="text" placeholder="Sujet de votre message" required :disabled="loading">
          </div>

          <div :class="$style.formGroup">
            <label for="message">Message</label>
            <textarea id="message" v-model="form.message" placeholder="Votre message ici..." required :disabled="loading" rows="5" />
          </div>

          <div v-if="error" :class="$style.error">
            {{ error }}
          </div>

          <button type="submit" :class="$style.primaryBtn" :disabled="loading">
            {{ loading ? 'Envoi en cours...' : 'Continuer' }}
          </button>
        </form>

        <form v-else-if="step === 2" :class="$style.form" @submit.prevent="submitForm">
          <div :class="$style.infoBox">
            <p>Un code de vérification a été envoyé à <strong>{{ form.email }}</strong>.</p>
            <p>Veuillez le saisir ci-dessous pour confirmer que vous n'êtes pas un bot.</p>
          </div>

          <div :class="$style.formGroup">
            <label for="code">Code de vérification</label>
            <input id="code" v-model="form.code" type="text" placeholder="123456" required :disabled="loading" maxlength="6" :class="$style.codeInput">
          </div>

          <div v-if="error" :class="$style.error">
            {{ error }}
          </div>

          <div :class="$style.btnRow">
            <button type="button" :class="$style.secondaryBtn" :disabled="loading" @click="step = 1">
              Retour
            </button>
            <button type="submit" :class="$style.primaryBtn" :disabled="loading">
              {{ loading ? 'Vérification...' : 'Envoyer le message' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </NuxtLayout>
</template>

<style module>
.container {
  margin:0 auto;
  max-width:800px;
  padding:60px 20px;
}
.card {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:24px;
  box-shadow:0 10px 40px #0000000d;
  padding:48px;
}
.title {
  color:var(--text-color);
  font-size:32px;
  font-weight:850;
  letter-spacing:-1px;
  margin-bottom:12px;
}
.description {
  color:var(--text-muted);
  font-size:16px;
  line-height:1.6;
  margin-bottom:40px;
}
.form {
  display:flex;
  flex-direction:column;
  gap:24px;
}
.formGroup {
  display:flex;
  flex-direction:column;
  gap:8px;
}
.formGroup label {
  color:var(--text-color);
  font-size:14px;
  font-weight:650;
}
.formGroup input,.formGroup select,.formGroup textarea {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
  font-size:15px;
  padding:12px 16px;
  transition:all .2s;
}
.formGroup input:focus,.formGroup select:focus,.formGroup textarea:focus {
  border-color:#2563eb;
  box-shadow:0 0 0 3px #2563eb1a;
  outline:none;
}
.select {
  -webkit-appearance:none;
  -moz-appearance:none;
  appearance:none;
  background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-position:right 16px center;
  background-repeat:no-repeat;
  background-size:16px;
  padding-right:48px!important;
}
.codeInput {
  font-size:24px!important;
  font-weight:700;
  letter-spacing:8px;
  text-align:center;
}
.primaryBtn {
  background:var(--text-color);
  border:none;
  border-radius:12px;
  color:var(--bg-color);
  cursor:pointer;
  font-size:15px;
  font-weight:700;
  padding:14px 24px;
  text-align:center;
  text-decoration:none;
  transition:all .2s;
}
.primaryBtn:hover:not(:disabled) {
  opacity:.9;
  transform:translateY(-1px);
}
.primaryBtn:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.secondaryBtn {
  background:transparent;
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
  cursor:pointer;
  font-size:15px;
  font-weight:700;
  padding:14px 24px;
  transition:all .2s;
}
.secondaryBtn:hover:not(:disabled) {
  background:#0000000d;
}
.btnRow {
  display:grid;
  gap:16px;
  grid-template-columns:1fr 2fr;
}
.error {
  background:#ef44441a;
  border-radius:12px;
  color:#ef4444;
  font-size:14px;
  font-weight:600;
  padding:12px 16px;
}
.successBox {
  padding:20px 0;
  text-align:center;
}
.successIcon {
  align-items:center;
  background:#10b981;
  border-radius:50%;
  color:#fff;
  display:flex;
  font-size:32px;
  height:64px;
  justify-content:center;
  margin:0 auto 24px;
  width:64px;
}
.successBox h2 {
  font-size:24px;
  font-weight:800;
  margin-bottom:12px;
}
.successBox p {
  color:var(--text-muted);
  margin-bottom:32px;
}
.infoBox {
  background:#2563eb0d;
  border:1px solid rgba(37,99,235,.1);
  border-radius:12px;
  color:#2563eb;
  font-size:14px;
  line-height:1.5;
  padding:16px;
}
.infoBox p {
  margin:4px 0;
}
@media(max-width:640px) {
  .card {
    padding:32px 24px;
  }
}
</style>
