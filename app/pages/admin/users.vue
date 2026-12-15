<script setup lang="ts">
import { useAdminAuth } from '~/composables/admin/useAdminAuth'
import { useUsers } from '~/composables/admin/useUsers'
const searchQuery = ref('')
const { user: currentUser } = useAdminAuth()
const { users, loading, error, fetchUsers } = useUsers()

onMounted(() => {
  fetchUsers()
})

const filteredUsers = computed(() => {
  const list = [...users.value]
  if (!searchQuery.value) return list
  const query = searchQuery.value.toLowerCase()
  return list.filter(
    user =>
      (user.firstName && user.firstName.toLowerCase().includes(query))
      || (user.lastName && user.lastName.toLowerCase().includes(query))
      || user?.email.toLowerCase().includes(query),
  )
})
</script>

<template>
  <Head>
    <Title>APK Store | Administration | Utilisateurs</Title>
  </Head>
  <div class="users-page">
    <div class="header-actions">
      <div class="search-bar">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
        <input v-model="searchQuery" type="text" placeholder="Rechercher un utilisateur...">
      </div>
      <button class="btn-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="16" y1="11" x2="22" y2="11" /></svg>
        Ajouter un utilisateur
      </button>
    </div>
    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement des utilisateurs...</p>
    </div>
    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-primary" @click="fetchUsers()">Réessayer</button>
    </div>
    <div v-else class="users-table-container">
      <table class="users-table">
        <thead>
          <tr>
            <th>Utilisateur</th>
            <th class="hide-mobile">Email</th>
            <th class="hide-tablet">Créé le</th>
            <th class="hide-tablet">ID</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="user in filteredUsers"
            :key="user.id"
            :class="{ 'current-user-row': currentUser && user.id === currentUser.id }"
          >
            <td>
              <div class="user-info">
                <div class="user-avatar">
                  {{ user.firstName ? user.firstName.charAt(0).toUpperCase() : user?.email.charAt(0).toUpperCase() }}
                </div>
                <div class="user-details">
                  <span class="user-name">
                    {{ user.firstName }} {{ user.lastName }}
                    <span v-if="user.isSuperAdmin" class="admin-badge">Super Admin</span>
                    <span v-if="currentUser && user.id === currentUser.id" class="me-badge">(Moi)</span>
                  </span>
                  <span class="user-email-mobile hide-desktop">{{ user?.email }}</span>
                </div>
              </div>
            </td>
            <td class="hide-mobile">{{ user?.email }}</td>
            <td class="hide-tablet">
              <span v-if="user.createdAt" class="date-text">{{ new Date(user.createdAt).toLocaleDateString() }}</span>
              <span v-else>-</span>
            </td>
            <td class="hide-tablet"><span class="id-badge">#{{ user.id }}</span></td>
            <td>
              <button class="btn-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="!loading && !error && filteredUsers.length === 0" class="empty-state">
      <p>Aucun utilisateur trouvé.</p>
    </div>
  </div>
</template>

<style scoped>
.header-actions {
  align-items:center;
  display:flex;
  gap:16px;
  justify-content:space-between;
  margin-bottom:24px;
}
.search-bar {
  flex:1;
  max-width:400px;
  position:relative;
}
.search-icon {
  color:#9ca3af;
  left:12px;
  position:absolute;
  top:50%;
  transform:translateY(-50%);
}
.search-bar input {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:8px;
  color:inherit;
  padding:10px 12px 10px 40px;
  transition:all .2s;
  width:100%;
}
@media(prefers-color-scheme:dark) {
  .search-bar input {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.search-bar input:focus {
  border-color:var(--primary);
  box-shadow:0 0 0 2px #6366f133;
  outline:none;
}
.btn-primary {
  align-items:center;
  background-color:var(--primary);
  border:none;
  border-radius:8px;
  color:#fff;
  cursor:pointer;
  display:flex;
  font-weight:500;
  gap:8px;
  padding:10px 16px;
  transition:background-color .2s;
}
.btn-primary:hover {
  background-color:var(--primary-hover);
}
.users-table-container {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:12px;
  overflow:hidden;
}
@media(prefers-color-scheme:dark) {
  .users-table-container {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.users-table {
  border-collapse:collapse;
  text-align:left;
  width:100%;
}
.users-table th {
  background-color:var(--bg-light);
  color:#6b7280;
  font-size:.75rem;
  font-weight:600;
  letter-spacing:.05em;
  padding:16px;
  text-transform:uppercase;
}
@media(prefers-color-scheme:dark) {
  .users-table th {
    background-color:#1f2937;
    color:#9ca3af;
  }
}
.users-table td {
  border-top:1px solid var(--border-light);
  padding:16px;
}
@media(prefers-color-scheme:dark) {
  .users-table td {
    border-color:var(--border-dark);
  }
}
.user-info {
  gap:12px;
}
.user-avatar,.user-info {
  align-items:center;
  display:flex;
}
.user-avatar {
  background-color:var(--primary);
  border-radius:50%;
  color:#fff;
  font-size:.875rem;
  font-weight:600;
  height:36px;
  justify-content:center;
  width:36px;
}
.user-name {
  align-items:center;
  display:flex;
  font-weight:500;
  gap:8px;
}
.me-badge {
  background-color:#e0e7ff;
  color:#4338ca;
}
.admin-badge,.me-badge {
  border-radius:4px;
  font-size:.7rem;
  font-weight:600;
  padding:2px 6px;
  text-transform:uppercase;
}
.admin-badge {
  background-color:#fef3c7;
  color:#92400e;
}
@media(prefers-color-scheme:dark) {
  .me-badge {
    background-color:#312e81;
    color:#a5b4fc;
  }
}
.current-user-row {
  background-color:#6366f10d;
}
@media(prefers-color-scheme:dark) {
  .current-user-row {
    background-color:#6366f11a;
  }
}
.id-badge {
  background-color:var(--bg-light);
  border-radius:4px;
  font-family:monospace;
  font-size:.75rem;
  padding:2px 8px;
}
.date-text {
  color:#4b5563;
  font-size:.875rem;
}
@media(prefers-color-scheme:dark) {
  .date-text {
    color:#9ca3af;
  }
  .id-badge {
    background-color:#1f2937;
  }
}
.btn-icon {
  background:none;
  border:none;
  border-radius:4px;
  color:#9ca3af;
  cursor:pointer;
  padding:4px;
}
.btn-icon:hover {
  background-color:var(--bg-light);
  color:inherit;
}
@media(prefers-color-scheme:dark) {
  .btn-icon:hover {
    background-color:#1f2937;
  }
}
.user-details {
  display:flex;
  flex-direction:column;
}
.user-email-mobile {
  color:#6b7280;
  font-size:.8rem;
}
@media(prefers-color-scheme:dark) {
  .user-email-mobile {
    color:#9ca3af;
  }
}
.hide-desktop {
  display:none;
}
@media(max-width:768px) {
  .header-actions {
    align-items:stretch;
    flex-direction:column;
  }
  .search-bar {
    max-width:none;
  }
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
  .users-table td,.users-table th {
    padding:12px;
  }
  .user-avatar {
    font-size:.75rem;
    height:32px;
    width:32px;
  }
}
.error-state,.loading-state {
  align-items:center;
  color:#6b7280;
  display:flex;
  flex-direction:column;
  gap:16px;
  justify-content:center;
  padding:64px;
  text-align:center;
}
.loader {
  animation:spin-8a19ca45 1s ease-in-out infinite;
  border:3px solid var(--border-light);
  border-radius:50%;
  border-top-color:var(--primary);
  height:40px;
  width:40px;
}
@keyframes spin-8a19ca45 {
  to {
    transform:rotate(1turn);
  }
}
.empty-state {
  color:#6b7280;
  padding:48px;
  text-align:center;
}
</style>
