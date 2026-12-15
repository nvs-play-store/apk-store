<script setup lang="ts">
interface ContactMessage {
  id: number
  name: string
  email: string
  subjectLabel?: string
  otherSubject?: string
  createdAt: string
}

const { data: messages, pending } = await useFetch<ContactMessage[]>('/api/admin/contact-messages', { headers: { Authorization: `Bearer ${useAuth().getAccessToken()}` } })

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
</script>

<template>
  <Head>
    <Title>APK Store | Administration | Contacts</Title>
  </Head>
  <div class="admin-contacts">
    <div class="card">
      <div class="card-header">
        <h3>Messages de contact</h3>
        <p>Liste des messages reçus via le formulaire de contact.</p>
      </div>
      <div v-if="pending" class="loading">
        Chargement des messages...
      </div>
      <div v-else-if="messages && messages.length > 0" class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th class="hide-mobile">Date</th>
              <th>Nom</th>
              <th class="hide-tablet">Email</th>
              <th>Sujet</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="msg in messages" :key="msg.id">
              <td class="date-cell hide-mobile">{{ formatDate(msg.createdAt) }}</td>
              <td class="name-cell">
                {{ msg.name }}
                <div class="mobile-date hide-desktop">{{ formatDate(msg.createdAt) }}</div>
              </td>
              <td class="email-cell hide-tablet">{{ msg.email }}</td>
              <td class="subject-cell">
                <span class="subject-label">{{ msg.subjectLabel || 'Sans sujet' }}</span>
                <div v-if="msg.otherSubject" class="other-subject">
                  ({{ msg.otherSubject }})
                </div>
              </td>
              <td class="actions-cell">
                <NuxtLink :to="`/admin/contacts/${msg.id}/reply`" class="btn-reply" title="Répondre">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" /></svg>
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="empty-state">
        Aucun message reçu pour le moment.
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-contacts {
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
  padding:24px;
}
@media(prefers-color-scheme:dark) {
  .card-header {
    border-color:var(--border-dark);
  }
}
.card-header h3 {
  font-size:1.25rem;
  margin:0 0 4px;
}
.card-header p {
  color:#6b7280;
  font-size:.875rem;
  margin:0;
}
.table-container {
  overflow-x:auto;
}
.admin-table {
  border-collapse:collapse;
  font-size:.875rem;
  width:100%;
}
.admin-table th {
  background-color:#00000005;
  border-bottom:1px solid var(--border-light);
  color:#374151;
  font-weight:600;
  padding:12px 24px;
  text-align:left;
}
@media(prefers-color-scheme:dark) {
  .admin-table th {
    background-color:#ffffff05;
    border-color:var(--border-dark);
    color:#d1d5db;
  }
}
.admin-table td {
  border-bottom:1px solid var(--border-light);
  padding:16px 24px;
  vertical-align:top;
}
@media(prefers-color-scheme:dark) {
  .admin-table td {
    border-color:var(--border-dark);
  }
}
.date-cell {
  color:#6b7280;
  white-space:nowrap;
}
.name-cell {
  font-weight:500;
}
.subject-label {
  background-color:#f3f4f6;
  border-radius:4px;
  color:#4b5563;
  display:inline-block;
  font-size:.75rem;
  font-weight:600;
  padding:2px 8px;
}
@media(prefers-color-scheme:dark) {
  .subject-label {
    background-color:#374151;
    color:#d1d5db;
  }
}
.other-subject {
  color:#6b7280;
  font-size:.75rem;
  font-style:italic;
  margin-top:4px;
}
.actions-cell {
  padding:16px 24px;
  text-align:right;
}
.btn-reply {
  align-items:center;
  background-color:#f3f4f6;
  border-radius:8px;
  color:#4b5563;
  display:inline-flex;
  justify-content:center;
  padding:8px;
  text-decoration:none;
  transition:all .2s;
}
.btn-reply:hover {
  background-color:#e5e7eb;
  color:var(--primary);
}
.mobile-date {
  color:#6b7280;
  font-size:.75rem;
  font-weight:400;
  margin-top:2px;
}
@media(prefers-color-scheme:dark) {
  .mobile-date {
    color:#9ca3af;
  }
}
.hide-desktop {
  display:none;
}
@media(max-width:768px) {
  .hide-tablet {
    display:none;
  }
}
@media(max-width:640px) {
  .hide-mobile {
    display:none;
  }
  .hide-desktop {
    display:block;
  }
  .admin-table td,.admin-table th {
    padding:12px 16px;
  }
  .card-header {
    padding:16px;
  }
}
@media(prefers-color-scheme:dark) {
  .btn-reply {
    background-color:#374151;
    color:#d1d5db;
  }
  .btn-reply:hover {
    background-color:#4b5563;
    color:#a5b4fc;
  }
}
.empty-state,.loading {
  color:#6b7280;
  padding:48px;
  text-align:center;
}
@media(prefers-color-scheme:dark) {
  .empty-state,.loading {
    color:#9ca3af;
  }
}
</style>
