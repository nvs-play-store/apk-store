<script setup lang="ts">
const auth = useAuth()
const router = useRouter()

useSeoMeta({
  title: 'APK Store | Dashboard',
  ogTitle: 'APK Store | Dashboard',
  description: 'Dashboard',
  ogDescription: 'Dashboard',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

interface Organisation {
  id: number
  name: string
  slug: string
  role: string
  isCreator?: boolean
  createdByUserId?: number | null
}

interface Me {
  id: number
  firstName: string
  lastName: string
  isSuperAdmin?: boolean
  organisations?: Organisation[]
}

const { data: me, pending, refresh: refreshMe } = await useFetch<Me>('/api/me', {
  headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
  lazy: true,
  server: false,
})

const selectedYear = ref(new Date().getFullYear())

interface MonthStat {
  month: number
  logged: number
  anonymous: number
  total: number
}

const { data: stats, pending: loadingStats, refresh: refreshStats } = await useFetch<MonthStat[]>(
  () => `/api/me/stats?year=${selectedYear.value}`,
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    watch: [selectedYear],
    server: false,
  },
)

watch(auth.isAuthenticated, (val) => {
  if (val) {
    refreshMe()
    refreshStats()
  }
  else {
    router.replace('/login')
  }
})

const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']

const chartData = computed(() => {
  const data = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    name: monthNames[i],
    logged: 0,
    anonymous: 0,
    total: 0,
  }))
  if (stats.value) {
    for (const s of stats.value) {
      const m = data[s.month - 1]
      if (m) {
        m.logged = Number(s.logged)
        m.anonymous = Number(s.anonymous)
        m.total = Number(s.total)
      }
    }
  }
  return data
})

const maxVal = computed(() => {
  const max = Math.max(...chartData.value.map(d => d.total), 10)
  return Math.ceil(max / 10) * 10
})

const isVertical = ref(true)

// --- Suppression (organisations créées par l'utilisateur uniquement) ---
const deletingOrgId = ref<number | null>(null)
const deleteError = ref<string | null>(null)

function isOrgCreator(org: Organisation) {
  return org.isCreator === true
    || (org.createdByUserId != null && me.value != null && org.createdByUserId === me.value.id)
}

async function deleteOrganisation(org: Organisation) {
  if (!isOrgCreator(org) || deletingOrgId.value !== null) return
  if (!confirm(`Supprimer définitivement l'organisation « ${org.name} » ? Cette action est irréversible.`)) return
  deletingOrgId.value = org.id
  deleteError.value = null
  try {
    await $fetch(`/api/orgs/${org.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    })
    await refreshMe()
  }
  catch (error: any) {
    if (error?.statusCode === 409 || error?.response?.status === 409) {
      deleteError.value = `Impossible de supprimer « ${org.name} » : cette organisation contient encore des projets. Supprimez d'abord ses projets, puis réessayez.`
    }
    else {
      deleteError.value = error?.data?.message || `La suppression de « ${org.name} » a échoué. Veuillez réessayer.`
    }
  }
  finally {
    deletingOrgId.value = null
  }
}
</script>

<template>
  <Head>
    <Title>APK Store | Dashboard</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <section :class="$style.card">
        <h1 :class="$style.title">Dashboard</h1>
        <p v-if="pending" :class="$style.text">Chargement…</p>
        <p v-else :class="$style.text">
          Connecté en tant que <strong>{{ me?.firstName }} {{ me?.lastName }}</strong>.
        </p>
        <div :class="$style.actions">
          <NuxtLink v-if="me?.isSuperAdmin" :class="$style.btnAdmin" to="/admin">Administration</NuxtLink>
          <NuxtLink :class="$style.btnPrimary" to="/projects/create">Créer un projet</NuxtLink>
          <NuxtLink :class="$style.btn" to="/orgs/create">Créer une organisation</NuxtLink>
        </div>
        <p v-if="deleteError" :class="$style.deleteError" role="alert">{{ deleteError }}</p>
        <section v-if="me?.organisations?.length" :class="$style.section">
          <h2 :class="$style.sectionTitle">Mes Organisations</h2>
          <div :class="$style.orgGrid">
            <div v-for="org in me.organisations" :key="org.id" :class="$style.orgCard">
              <div :class="$style.orgInfo">
                <NuxtLink :to="`/orgs/${org.slug}`" :class="$style.orgName">{{ org.name }}</NuxtLink>
                <span :class="$style.orgRole">{{ org.role }}</span>
              </div>
              <div :class="$style.orgActions">
                <NuxtLink
                  v-if="org.role === 'ADMIN'"
                  :class="$style.inviteBtn"
                  :to="`/orgs/${org.slug}/invite`"
                >
                  Inviter membre
                </NuxtLink>
                <button
                  v-if="isOrgCreator(org)"
                  type="button"
                  :class="$style.deleteBtn"
                  :disabled="deletingOrgId === org.id"
                  @click="deleteOrganisation(org)"
                >
                  {{ deletingOrgId === org.id ? 'Suppression…' : 'Supprimer' }}
                </button>
              </div>
            </div>
          </div>
        </section>
        <section :class="$style.section">
          <header :class="$style.statsHeader">
            <h2 :class="$style.sectionTitle">Statistiques de téléchargement</h2>
            <select v-model="selectedYear" :class="$style.yearSelect">
              <option v-for="y in [2024, 2025, 2026]" :key="y" :value="y">{{ y }}</option>
            </select>
          </header>
          <div :class="$style.chartContainer">
            <div v-if="loadingStats" :class="$style.loadingOverlay">Chargement...</div>
            <div :class="$style.chart">
              <div v-for="d in chartData" :key="d.month" :class="$style.chartBarGroup">
                <div :class="$style.barWrapper">
                  <div :class="$style.barStack">
                    <div
                      :class="$style.barLogged"
                      :style="isVertical ? { height: `${(d.logged / maxVal) * 100}%` } : { width: `${(d.logged / maxVal) * 100}%` }"
                      :title="`${d.logged} loggés`"
                    />
                    <div
                      :class="$style.barAnonymous"
                      :style="isVertical ? { height: `${(d.anonymous / maxVal) * 100}%` } : { width: `${(d.anonymous / maxVal) * 100}%` }"
                      :title="`${d.anonymous} anonymes`"
                    />
                  </div>
                  <div :class="$style.barLabel">{{ d.total }}</div>
                </div>
                <div :class="$style.monthLabel">{{ d.name }}</div>
              </div>
            </div>
            <div :class="$style.legend">
              <div :class="$style.legendItem">
                <span :class="[$style.legendDot, $style.dotLogged]" /> Loggés
              </div>
              <div :class="$style.legendItem">
                <span :class="[$style.legendDot, $style.dotAnonymous]" /> Anonymes
              </div>
            </div>
          </div>
        </section>
      </section>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  margin:0 auto;
  max-width:1100px;
  padding:26px 18px;
}
.card {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  box-shadow:0 18px 55px #0000001a;
  padding:18px;
}
.title {
  color:var(--text-color);
  font-size:18px;
  letter-spacing:-.2px;
  margin:0;
}
.text {
  color:var(--text-muted);
  line-height:1.6;
  margin:12px 0 0;
}
.actions {
  border-bottom:1px solid var(--border-color);
  display:flex;
  flex-wrap:wrap;
  gap:10px;
  margin-top:14px;
  padding-bottom:24px;
}
.section {
  margin-top:24px;
}
.sectionTitle {
  color:var(--text-color);
  font-size:16px;
  font-weight:750;
  margin-bottom:16px;
}
.orgGrid {
  display:grid;
  gap:16px;
  grid-template-columns:repeat(auto-fill,minmax(280px,1fr));
}
.orgCard {
  align-items:center;
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:14px;
  display:flex;
  justify-content:space-between;
  padding:16px;
}
.orgInfo {
  display:flex;
  flex-direction:column;
  gap:4px;
}
.orgName {
  color:var(--text-color);
  font-size:14px;
  font-weight:700;
  text-decoration:none;
}
.orgName:hover {
  color:var(--primary-color);
  text-decoration:underline;
}
.orgRole {
  color:var(--text-muted);
  font-size:11px;
  font-weight:700;
  letter-spacing:.5px;
  text-transform:uppercase;
}
.inviteBtn {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:8px;
  color:var(--primary-color);
  font-size:12px;
  font-weight:700;
  padding:6px 10px;
  text-decoration:none;
}
.inviteBtn:hover {
  background:var(--primary-color);
  color:#fff;
}
.statsHeader {
  align-items:center;
  display:flex;
  justify-content:space-between;
  margin-bottom:20px;
}
.yearSelect {
  border-radius:8px;
  color:var(--text-color);
  font-size:13px;
  font-weight:600;
  padding:6px 12px;
}
.chartContainer,.yearSelect {
  background:var(--bg-color);
  border:1px solid var(--border-color);
}
.chartContainer {
  border-radius:18px;
  padding:24px;
  position:relative;
}
.loadingOverlay {
  align-items:center;
  background:light-dark(hsla(0,0%,100%,.7),rgba(15,23,42,.7));
  border-radius:18px;
  color:var(--primary-color);
  display:flex;
  font-weight:600;
  inset:0;
  justify-content:center;
  position:absolute;
  z-index:5;
}
.chart {
  align-items:flex-end;
  display:flex;
  gap:12px;
  height:200px;
  justify-content:space-between;
  padding-top:20px;
}
@media(max-width:640px) {
  .chart {
    align-items:stretch;
    flex-direction:column;
    height:auto;
    padding-top:0;
  }
}
.chartBarGroup {
  align-items:center;
  display:flex;
  flex:1;
  flex-direction:column;
  height:100%;
}
@media(max-width:640px) {
  .chartBarGroup {
    flex-direction:row;
    gap:12px;
    height:32px;
    margin-bottom:8px;
    width:100%;
  }
}
.barWrapper {
  align-items:center;
  display:flex;
  flex:1;
  flex-direction:column;
  gap:4px;
  justify-content:flex-end;
  position:relative;
  width:100%;
}
@media(max-width:640px) {
  .barWrapper {
    flex-direction:row-reverse;
    height:100%;
    justify-content:flex-start;
  }
}
.barStack {
  background:var(--border-color);
  border-radius:6px;
  display:flex;
  flex-direction:column;
  height:100%;
  justify-content:flex-end;
  max-width:32px;
  overflow:hidden;
  width:100%;
}
@media(max-width:640px) {
  .barStack {
    flex-direction:row;
    height:12px;
    justify-content:flex-start;
    max-width:none;
  }
}
.barLogged {
  background:var(--primary-color);
  transition:height .3s ease,width .3s ease;
}
.barAnonymous {
  background:var(--accent-glow);
  transition:height .3s ease,width .3s ease;
}
.barLabel {
  color:var(--text-muted);
  font-size:10px;
  font-weight:700;
}
.monthLabel {
  color:var(--text-muted);
  font-size:11px;
  font-weight:600;
  margin-top:8px;
}
@media(max-width:640px) {
  .monthLabel {
    flex-shrink:0;
    margin-top:0;
    width:40px;
  }
}
.legend {
  display:flex;
  gap:20px;
  justify-content:center;
  margin-top:24px;
}
.legendItem {
  align-items:center;
  color:var(--text-muted);
  display:flex;
  font-size:12px;
  font-weight:600;
  gap:8px;
}
.legendDot {
  border-radius:3px;
  height:10px;
  width:10px;
}
.dotLogged {
  background:var(--primary-color);
}
.dotAnonymous {
  background:var(--accent-glow);
}
.btn {
  background:var(--card-bg);
  color:var(--text-color);
  cursor:pointer;
}
.btnAdmin,.btn {
  align-items:center;
  border:1px solid var(--border-color);
  border-radius:12px;
  display:inline-flex;
  font-weight:750;
  padding:10px 12px;
  text-decoration:none;
}
.btnAdmin {
  background:#f59e0b;
  color:#fff;
}
.btnPrimary {
  align-items:center;
  background:var(--text-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--bg-color);
  display:inline-flex;
  font-weight:750;
  padding:10px 12px;
  text-decoration:none;
}
.orgActions {
  align-items: center;
  display: flex;
  gap: 8px;
}
.deleteBtn {
  background: var(--bg-color);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: #dc2626;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 10px;
}
.deleteBtn:hover:not(:disabled) {
  background: #dc2626;
  color: #fff;
}
.deleteBtn:disabled {
  cursor: wait;
  opacity: .6;
}
.deleteError {
  color: #dc2626;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  margin: 14px 0 0;
}
</style>
