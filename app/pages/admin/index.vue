<script setup lang="ts">
import { useAdminAuth } from '~/composables/admin/useAdminAuth'
import { useApps } from '~/composables/admin/useApps'
import { useUsers } from '~/composables/admin/useUsers'
import { useOrganisations } from '~/composables/admin/useOrganisations'
import { useDownloads } from '~/composables/admin/useDownloads'
useAdminAuth()
const { apps, fetchApps } = useApps()
const { users, fetchUsers } = useUsers()
const { organisations, fetchOrganisations } = useOrganisations()
const { totalDownloads, fetchDownloadsTree } = useDownloads()

interface ContactStat {
  subjectLabel?: string
  count: number
}

const { data: contactStats, pending: contactStatsPending } = await useFetch<ContactStat[]>('/api/admin/contact-stats', { headers: { Authorization: `Bearer ${useAuth().getAccessToken()}` } })

const colors = ['#4338ca', '#15803d', '#b45309', '#a21caf', '#e11d48', '#0891b2', '#4b5563']

const totalContactMessages = computed(() => {
  if (!contactStats.value) return 0
  return contactStats.value.reduce((acc, s) => acc + s.count, 0)
})

const pieSlices = computed(() => {
  if (!contactStats.value) return []
  const total = totalContactMessages.value
  let currentOffset = 0
  return contactStats.value.map((s, index) => {
    const percentage = total > 0 ? (s.count / total) * 100 : 0
    const slice = {
      label: s.subjectLabel || 'Sans sujet',
      count: s.count,
      percentage,
      offset: -currentOffset,
      color: colors[index % colors.length],
    }
    if (s.count > 0) {
      currentOffset += percentage
    }
    return slice
  })
})

const organizationsCount = computed(() => organisations.value?.length || 0)
const appsCount = computed(() => apps.value?.length || 0)
const usersCount = computed(() => users.value?.length || 0)

onMounted(() => {
  fetchApps()
  fetchUsers()
  fetchOrganisations()
  fetchDownloadsTree()
})

const formatNumber = (num: number) => {
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'k'
  return num
}
</script>

<template>
  <Head>
    <Title>APK Store | Administration</Title>
  </Head>
  <div class="dashboard-content">
    <div class="welcome-card">
      <h3>Bienvenue sur l'APK Store Admin</h3>
      <p>Gérez vos applications et utilisateurs depuis cet interface centralisée.</p>
    </div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon organisations">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18" /><path d="M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3" /><path d="M19 21V11" /><path d="M5 21V11" /><path d="M14 21V11" /><path d="M10 21V11" /></svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Organisations</span>
          <span class="stat-value">{{ organizationsCount }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon applications">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Applications</span>
          <span class="stat-value">{{ appsCount }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon users">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Utilisateurs</span>
          <span class="stat-value">{{ usersCount }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon downloads">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Téléchargements</span>
          <span class="stat-value">{{ formatNumber(totalDownloads) }}</span>
        </div>
      </div>
    </div>
    <div class="stats-container">
      <div class="card chart-card">
        <div class="card-header">
          <h4>Sujets des contacts</h4>
        </div>
        <div class="card-body">
          <div v-if="contactStatsPending" class="chart-loading">Chargement...</div>
          <div v-else-if="!contactStats || contactStats.length === 0 || totalContactMessages === 0" class="chart-empty">
            Aucun message de contact reçu.
          </div>
          <div v-else class="chart-content">
            <div class="pie-chart-wrapper">
              <svg viewBox="0 0 36 36" class="circular-chart">
                <path
                  v-for="(slice, index) in pieSlices.filter(s => s.count > 0)"
                  :key="index"
                  class="circle-slice"
                  :stroke="slice.color"
                  :stroke-dasharray="`${slice.percentage}, 100`"
                  :stroke-dashoffset="slice.offset"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
            </div>
            <div class="chart-legend">
              <div
                v-for="(slice, index) in pieSlices"
                :key="index"
                :class="[{ 'legend-item-empty': slice.count === 0 }, 'legend-item']"
              >
                <span class="legend-color" :style="{ backgroundColor: slice.color }" />
                <span class="legend-label">{{ slice.label }}</span>
                <span class="legend-value">{{ slice.count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.welcome-card {
  background:linear-gradient(135deg,var(--primary),var(--primary-hover));
  border-radius:16px;
  box-shadow:0 4px 6px -1px #0000001a;
  color:#fff;
  margin-bottom:24px;
  padding:32px;
}
.welcome-card h3 {
  font-size:1.5rem;
  margin:0 0 8px;
}
.welcome-card p {
  margin:0;
  opacity:.9;
}
.stats-grid {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
}
.stat-card {
  align-items:center;
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:12px;
  display:flex;
  gap:16px;
  padding:20px;
  transition:all .2s;
}
@media(prefers-color-scheme:dark) {
  .stat-card {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.stat-icon {
  align-items:center;
  border-radius:10px;
  display:flex;
  height:48px;
  justify-content:center;
  width:48px;
}
.stat-icon.applications {
  background-color:#e0e7ff;
  color:#4338ca;
}
.stat-icon.users {
  background-color:#dcfce7;
  color:#15803d;
}
.stat-icon.downloads {
  background-color:#fef3c7;
  color:#b45309;
}
.stat-icon.organisations {
  background-color:#fae8ff;
  color:#a21caf;
}
@media(prefers-color-scheme:dark) {
  .stat-icon.applications {
    background-color:#312e81;
    color:#a5b4fc;
  }
  .stat-icon.users {
    background-color:#064e3b;
    color:#6ee7b7;
  }
  .stat-icon.downloads {
    background-color:#78350f;
    color:#fcd34d;
  }
  .stat-icon.organisations {
    background-color:#701a75;
    color:#f5d0fe;
  }
}
.stat-info {
  display:flex;
  flex-direction:column;
}
.stat-label {
  color:#6b7280;
  font-size:.875rem;
}
@media(prefers-color-scheme:dark) {
  .stat-label {
    color:#9ca3af;
  }
}
.stat-value {
  font-size:1.25rem;
  font-weight:700;
}
.stats-container {
  margin-top:24px;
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
.chart-card {
  max-width:500px;
}
.card-header {
  border-bottom:1px solid var(--border-light);
  padding:16px 20px;
}
@media(prefers-color-scheme:dark) {
  .card-header {
    border-color:var(--border-dark);
  }
}
.card-header h4 {
  font-size:1rem;
  font-weight:600;
  margin:0;
}
.card-body {
  padding:24px;
}
.chart-content {
  align-items:center;
  display:flex;
  gap:32px;
}
.pie-chart-wrapper {
  height:150px;
  width:150px;
}
.circular-chart {
  display:block;
  margin:10px auto;
  max-height:250px;
  max-width:100%;
}
.circle-slice {
  fill:none;
  stroke-width:3.8;
  transition:stroke-dasharray .3s ease;
}
.chart-legend {
  display:flex;
  flex-direction:column;
  gap:8px;
}
.legend-item {
  align-items:center;
  display:flex;
  font-size:.875rem;
  gap:8px;
}
.legend-item-empty {
  opacity:.5;
}
.legend-color {
  border-radius:2px;
  height:12px;
  width:12px;
}
.legend-label {
  color:#4b5563;
  flex:1;
}
@media(prefers-color-scheme:dark) {
  .legend-label {
    color:#9ca3af;
  }
}
.legend-value {
  font-weight:600;
  min-width:24px;
  text-align:right;
}
.chart-empty,.chart-loading {
  color:#6b7280;
  font-size:.875rem;
  padding:24px;
  text-align:center;
}
</style>
