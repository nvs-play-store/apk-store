<script setup lang="ts">
const route = useRoute()
const auth = useAuth()
const orgSlug = computed(() => String(route.params.org))
const projectSlug = computed(() => String(route.params.project))

interface Project {
  id: number
  name: string
  organisationName: string
}

const { data: project, error: projectError } = await useFetch<Project>(
  `/api/apps/${orgSlug.value}/${projectSlug.value}`,
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    server: false,
  },
)

useSeoMeta({
  title: () => project.value ? `Analytics ${project.value.name} — APK Store` : 'Analytics — APK Store',
  ogTitle: () => project.value ? `Analytics ${project.value.name} — APK Store` : 'Analytics — APK Store',
  description: () => project.value ? `Analytics du projet ${project.value.name} sur APK Store.` : 'Analytics — APK Store',
  ogDescription: () => project.value ? `Analytics du projet ${project.value.name} sur APK Store.` : 'Analytics — APK Store',
  ogImage: 'https://apk-store.nicolas-choquet.fr/pwa-512x512.png',
  robots: 'noindex, nofollow',
  twitterCard: 'summary_large_image',
})

const selectedYear = ref(new Date().getFullYear())

interface MonthStat {
  month: number
  logged: number
  anonymous: number
  total: number
}

const { data: stats, pending: loadingStats } = await useFetch<MonthStat[]>(
  // @ts-expect-error l'URL peut être null tant que le projet n'est pas chargé
  () => (project.value ? `/api/projects/${project.value.id}/stats?year=${selectedYear.value}` : null),
  {
    headers: { Authorization: `Bearer ${auth.getAccessToken()}` },
    watch: [selectedYear, project],
    server: false,
  },
)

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
</script>

<template>
  <Head>
    <Title>APK Store | Analytics : {{ project?.name }}</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <div v-if="!project && !projectError" :class="$style.loading">Chargement…</div>
      <div v-else-if="projectError" :class="$style.error">
        <h2>Projet non trouvé</h2>
        <NuxtLink to="/apps" :class="$style.backLink">Retour au catalogue</NuxtLink>
      </div>
      <section v-else-if="project" :class="$style.card">
        <nav :class="$style.breadcrumb">
          <NuxtLink :to="`/apps/${orgSlug}/${projectSlug}`">← Retour au projet</NuxtLink>
        </nav>
        <header :class="$style.header">
          <h1 :class="$style.title">Statistiques de téléchargement</h1>
          <p :class="$style.sub">{{ project.name }} ({{ project.organisationName }})</p>
        </header>
        <section :class="$style.section">
          <header :class="$style.statsHeader">
            <h2 :class="$style.sectionTitle">Téléchargements par mois</h2>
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
  max-width:900px;
  padding:40px 18px;
}
.error,.loading {
  color:var(--text-muted);
  padding:60px 0;
  text-align:center;
}
.backLink {
  color:var(--primary-color);
  display:block;
  font-weight:600;
  margin-top:16px;
  text-decoration:none;
}
.card {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  box-shadow:0 18px 55px #0000001a;
  padding:32px;
}
.breadcrumb {
  margin-bottom:24px;
}
.breadcrumb a {
  color:var(--primary-color);
  font-size:14px;
  font-weight:600;
  text-decoration:none;
}
.header {
  border-bottom:1px solid var(--border-color);
  margin-bottom:32px;
  padding-bottom:16px;
}
.title {
  color:var(--text-color);
  font-size:24px;
  letter-spacing:-.5px;
  margin:0;
}
.sub {
  color:var(--text-muted);
  font-size:14px;
  margin:8px 0 0;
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
  background:#ffffffb3;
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
</style>
