<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const messageId = route.params.id

interface ContactMessage {
  id: number
  name: string
  email: string
  subjectLabel?: string
  otherSubject?: string
  message: string
  createdAt: string
}

const { data: originalMessage, pending } = await useFetch<ContactMessage>(`/api/admin/contact-messages/${messageId}`, { headers: { Authorization: `Bearer ${useAuth().getAccessToken()}` } })

const replyContent = ref('')
const isSending = ref(false)

function formatDate(dateStr?: string) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

async function sendReply() {
  if (!replyContent.value || isSending.value) return
  isSending.value = true
  try {
    await $fetch(`/api/admin/contact-messages/${messageId}/reply`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${useAuth().getAccessToken()}` },
      body: { message: replyContent.value },
    })
    alert('Réponse envoyée avec succès !')
    router.push('/admin/contacts')
  }
  catch (error) {
    console.error('Erreur lors de l\'envoi de la réponse:', error)
    alert('Une erreur est survenue lors de l\'envoi de la réponse.')
  }
  finally {
    isSending.value = false
  }
}

onMounted(() => {
  console.log('Component mounted')
})
</script>

<template>
  <Head>
    <Title>APK Store | Administration | Réponse à un message</Title>
  </Head>
  <div class="reply-page">
    <div class="back-link">
      <NuxtLink to="/admin/contacts" class="btn-back">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
        Retour à la liste
      </NuxtLink>
    </div>
    <div v-if="pending" class="loading">Chargement du message...</div>
    <div v-else-if="originalMessage" class="reply-container">
      <div class="card original-message">
        <div class="card-header">
          <h3>Message original de {{ originalMessage.name }}</h3>
          <div class="message-meta">
            <span class="email">{{ originalMessage.email }}</span>
            <span class="date">{{ formatDate(originalMessage.createdAt) }}</span>
          </div>
        </div>
        <div class="card-body">
          <div class="subject-info">
            <strong>Sujet :</strong> {{ originalMessage.subjectLabel || 'Sans sujet' }}
            <span v-if="originalMessage.otherSubject">({{ originalMessage.otherSubject }})</span>
          </div>
          <div class="message-text">{{ originalMessage.message }}</div>
        </div>
      </div>
      <div class="card reply-form-card">
        <div class="card-header">
          <h3>Répondre au message</h3>
        </div>
        <div class="card-body">
          <form @submit.prevent="sendReply">
            <div class="form-group">
              <label for="reply-message">Votre réponse</label>
              <textarea
                id="reply-message"
                v-model="replyContent"
                rows="10"
                required
                placeholder="Écrivez votre réponse ici..."
                :disabled="isSending"
              />
            </div>
            <div class="form-actions">
              <button type="submit" class="btn-submit" :disabled="isSending || !replyContent">
                <template v-if="isSending">Envoi en cours...</template>
                <template v-else>Envoyer la réponse</template>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    <div v-else class="error-state">
      Message introuvable.
    </div>
  </div>
</template>

<style scoped>
.reply-page {
  display:flex;
  flex-direction:column;
  gap:24px;
}
.btn-back {
  align-items:center;
  color:#6b7280;
  display:inline-flex;
  font-weight:500;
  gap:8px;
  text-decoration:none;
  transition:color .2s;
}
.btn-back:hover {
  color:var(--primary);
}
.reply-container {
  display:flex;
  flex-direction:column;
  gap:24px;
}
.card {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:12px;
  overflow:hidden;
}
@media(prefers-color-scheme:dark) {
  .card {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.card-header {
  border-bottom:1px solid var(--border-light);
  padding:20px 24px;
}
@media(prefers-color-scheme:dark) {
  .card-header {
    border-color:var(--border-dark);
  }
}
.card-header h3 {
  font-size:1.125rem;
  margin:0;
}
.message-meta {
  color:#6b7280;
  display:flex;
  font-size:.875rem;
  gap:16px;
  margin-top:4px;
}
.card-body {
  padding:24px;
}
.subject-info {
  font-size:.95rem;
  margin-bottom:16px;
}
.message-text {
  background-color:#f9fafb;
  border-radius:8px;
  color:#4b5563;
  line-height:1.6;
  padding:16px;
  white-space:pre-wrap;
}
@media(prefers-color-scheme:dark) {
  .message-text {
    background-color:#1f2937;
    color:#d1d5db;
  }
}
.form-group {
  display:flex;
  flex-direction:column;
  gap:8px;
  margin-bottom:24px;
}
.form-group label {
  font-size:.95rem;
  font-weight:500;
}
textarea {
  background-color:#fff;
  border:1px solid var(--border-light);
  border-radius:8px;
  font-family:inherit;
  font-size:.95rem;
  padding:12px;
  resize:vertical;
  transition:border-color .2s;
}
@media(prefers-color-scheme:dark) {
  textarea {
    background-color:#111827;
    border-color:var(--border-dark);
    color:#fff;
  }
}
textarea:focus {
  border-color:var(--primary);
  outline:none;
}
.btn-submit {
  background-color:var(--primary);
  border:none;
  border-radius:8px;
  color:#fff;
  cursor:pointer;
  font-weight:600;
  padding:12px 24px;
  transition:opacity .2s;
}
.btn-submit:hover:not(:disabled) {
  opacity:.9;
}
.btn-submit:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.error-state,.loading {
  color:#6b7280;
  padding:48px;
  text-align:center;
}
</style>
