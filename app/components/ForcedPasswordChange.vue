<script setup lang="ts">
import { z } from 'zod'

const props = defineProps<{
  mustChangePassword?: boolean
}>()

const emit = defineEmits<{
  success: []
}>()

const auth = useAuth()
const router = useRouter()

const step = ref(1)
const busy = ref(false)
const errorMsg = ref<string | null>(null)
const success = ref(false)

const form = reactive({
  code: '',
  newPassword: '',
  confirmPassword: '',
})

const schema = z.object({
  code: z.string().length(6, 'Le code doit faire 6 chiffres'),
  newPassword: z.string().min(12, 'Le mot de passe doit faire au moins 12 caractères'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
})

async function requestCode() {
  busy.value = true
  errorMsg.value = null
  try {
    await $fetch('/api/auth/change-password-request', {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    step.value = 2
  } catch (e) {
    errorMsg.value = (e as { data?: { message?: string } }).data?.message
      ?? "Erreur lors de l'envoi du code."
  } finally {
    busy.value = false
  }
}

async function submit() {
  errorMsg.value = null
  const result = schema.safeParse(form)
  if (!result.success) {
    errorMsg.value = result.error.issues[0]?.message ?? 'Formulaire invalide'
    return
  }
  busy.value = true
  try {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      body: { code: form.code, newPassword: form.newPassword },
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    success.value = true
    emit('success')
    if (!props.mustChangePassword) {
      setTimeout(() => {
        router.push('/dashboard')
      }, 3000)
    }
  } catch (e) {
    errorMsg.value = (e as { data?: { message?: string } }).data?.message
      ?? 'Une erreur est survenue.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div :class="$style.container">
    <section :class="$style.card">
      <header :class="$style.header">
        <h1 :class="$style.title">
          Changer mon mot de passe
        </h1>
        <p :class="$style.sub">
          {{ mustChangePassword
            ? 'Pour votre première connexion, vous devez changer votre mot de passe.'
            : 'Une vérification par email est requise avant le changement.' }}
        </p>
      </header>

      <div v-if="success" :class="$style.successBox">
        <p>Votre mot de passe a été modifié avec succès !</p>
        <p v-if="!mustChangePassword">
          Redirection vers le dashboard...
        </p>
        <p v-else>
          Vous pouvez maintenant accéder au catalogue.
        </p>
      </div>

      <div v-else-if="step === 1" :class="$style.step1">
        <p :class="$style.infoText">
          Pour sécuriser votre compte, nous allons vous envoyer un code de confirmation par e-mail.
        </p>
        <button :class="$style.primary" :disabled="busy" @click="requestCode">
          {{ busy ? 'Envoi...' : 'Recevoir le code par email' }}
        </button>
      </div>

      <form v-else :class="$style.form" @submit.prevent="submit">
        <div v-if="errorMsg" :class="$style.alertError">
          {{ errorMsg }}
        </div>

        <label :class="$style.field">
          <span :class="$style.label">Code de confirmation (6 chiffres)</span>
          <input
            v-model="form.code"
            :class="$style.input"
            type="text"
            maxlength="6"
            required
            placeholder="123456"
            :disabled="busy"
          >
        </label>

        <label :class="$style.field">
          <span :class="$style.label">Nouveau mot de passe</span>
          <input
            v-model="form.newPassword"
            :class="$style.input"
            type="password"
            required
            placeholder="••••••••••••"
            :disabled="busy"
          >
          <span :class="$style.hint">Minimum 12 caractères.</span>
        </label>

        <label :class="$style.field">
          <span :class="$style.label">Confirmer le mot de passe</span>
          <input
            v-model="form.confirmPassword"
            :class="$style.input"
            type="password"
            required
            placeholder="••••••••••••"
            :disabled="busy"
          >
        </label>

        <div :class="$style.actions">
          <button
            type="button"
            :class="$style.secondary"
            :disabled="busy"
            @click="step = 1"
          >
            Retour
          </button>
          <button :class="$style.primary" type="submit" :disabled="busy">
            {{ busy ? 'Changement...' : 'Valider le changement' }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<style module>
.container {
  display: grid;
  padding: 40px 18px;
  place-items: center;
}

.card {
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  background: var(--header-bg);
  border: 1px solid var(--border-color);
  border-radius: 18px;
  box-shadow: 0 18px 55px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  padding: 32px;
  width: 100%;
}

.header {
  margin-bottom: 24px;
}

.title {
  color: var(--text-color);
  font-size: 24px;
  letter-spacing: -0.5px;
  margin: 0;
}

.sub {
  color: var(--text-muted);
  font-size: 14px;
  margin: 8px 0 0;
}

.infoText {
  color: var(--text-color);
  line-height: 1.5;
  margin-bottom: 24px;
}

.form,
.step1 {
  display: grid;
  gap: 20px;
}

.field {
  display: grid;
  gap: 6px;
}

.label {
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 650;
}

.input {
  background: var(--bg-color);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  color: var(--text-color);
  font-size: 14px;
  outline: none;
  padding: 12px;
}

.input:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 4px var(--accent-glow);
}

.hint {
  color: var(--text-muted);
  font-size: 12px;
}

.actions {
  display: flex;
  gap: 12px;
}

.primary {
  background: var(--primary-color);
  color: #fff;
  flex: 1;
  font-size: 15px;
  padding: 12px;
}

.primary,
.secondary {
  border: 1px solid var(--border-color);
  border-radius: 12px;
  cursor: pointer;
  font-weight: 750;
}

.secondary {
  background: transparent;
  color: var(--text-color);
  padding: 12px 20px;
}

.primary:disabled,
.secondary:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.alertError {
  background: rgba(185, 28, 28, 0.08);
  border: 1px solid rgba(185, 28, 28, 0.25);
  border-radius: 12px;
  color: #991b1b;
  font-size: 14px;
  padding: 12px;
}

.successBox {
  background: #f0fdf4;
  border: 1px solid #dcfce7;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
}

.successBox p {
  color: #15803d;
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 8px;
}
</style>
