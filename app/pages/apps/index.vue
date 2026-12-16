<script setup lang="ts">
const route = useRoute()
const router = useRouter()

const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = 'Catalogue des applications — APK Store'
const seoDescription = 'Découvrez les applications Android publiées sur APK Store : projets, versions, changelogs et téléchargements.'
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: siteUrl + '/apps',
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
  link: [{ rel: 'canonical', href: siteUrl + '/apps' }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})

const search = ref(typeof route.query.q === 'string' ? route.query.q : '')
const page = computed(() => {
  const p = Number(route.query.page ?? 1)
  return Number.isFinite(p) && p > 0 ? p : 1
})
const queryParam = computed(() => search.value.trim())
const tagFilter = computed(() => (typeof route.query.tag === 'string' ? route.query.tag : ''))

interface AppTag {
  id: number
  name: string
  slug: string
}

interface CatalogueApp {
  id: number
  name: string
  slug: string
  description?: string | null
  platform?: string
  logoImageId?: number | null
  organisationName: string
  organisationSlug: string
  tags?: AppTag[]
}

interface CatalogueResponse {
  items: CatalogueApp[]
  pageSize: number
}

const { data, pending, error } = await useFetch<CatalogueResponse>('/api/apps', {
  query: computed(() => ({
    query: queryParam.value,
    page: page.value,
    tag: tagFilter.value,
  })),
  watch: [queryParam, page, tagFilter],
})

function submitSearch() {
  router.push({
    path: '/apps',
    query: {
      ...(queryParam.value ? { q: queryParam.value } : {}),
      ...(tagFilter.value ? { tag: tagFilter.value } : {}),
      page: 1,
    },
  })
}

function clearTag() {
  router.push({
    path: '/apps',
    query: {
      ...(queryParam.value ? { q: queryParam.value } : {}),
      page: 1,
    },
  })
}
</script>

<template>
  <Head>
    <Title>APK Store | Catalogue des applications</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <header :class="$style.header">
        <NuxtLink to="/" :class="$style.back">← Accueil</NuxtLink>
        <h1 :class="$style.h1">Catalogue des applications</h1>
        <p :class="$style.sub">Toutes les applications disponibles publiquement sur la plateforme.</p>
      </header>
      <form :class="$style.searchBar" @submit.prevent="submitSearch">
        <input
          v-model="search"
          :class="$style.searchInput"
          placeholder="Rechercher une app…"
          autocomplete="off"
          inputmode="search"
        >
        <button :class="$style.searchBtn" type="submit" :disabled="pending">Rechercher</button>
      </form>
      <div v-if="tagFilter" :class="$style.activeFilters">
        <span :class="$style.activeTag">
          Tag: {{ tagFilter }}
          <button :class="$style.clearTag" @click="clearTag">×</button>
        </span>
      </div>
      <div v-if="error" :class="$style.error">
        Une erreur est survenue lors du chargement du catalogue.
      </div>
      <div v-else :class="$style.appsGrid" role="list">
        <div v-if="pending" :class="$style.skeletonGrid">
          <div v-for="i in 8" :key="i" :class="$style.skeletonCard" />
        </div>
        <template v-else>
          <article v-for="app in data?.items" :key="app.id" :class="$style.appCard" role="application">
            <div :class="$style.appHeader">
              <img style="object-fit:contain;background:transparent"
                v-if="app.logoImageId"
                :src="`/api/projects/${app.id}/images/${app.logoImageId}`"
                :class="$style.appLogo"
                alt="Logo"
              >
              <img
                v-else
                :src="`https://placehold.co/150?text=${app.name.charAt(0).toUpperCase()}`"
                :class="$style.appLogo"
                alt="Logo Placeholder"
              >
              <div :class="$style.appTop">
                <div :class="$style.appNameRow">
                  <div :class="$style.appName">{{ app.name }}</div>
                  <span v-if="app.platform === 'VR'" :class="$style.vrBadge">VR</span>
                </div>
                <NuxtLink :to="`/orgs/${app.organisationSlug}`" :class="$style.appOrg">
                  {{ app.organisationName }}
                </NuxtLink>
              </div>
            </div>
            <p :class="$style.appDesc">{{ app.description ?? '—' }}</p>
            <div v-if="app.tags?.length" :class="$style.appTags">
              <NuxtLink
                v-for="tag in app.tags"
                :key="tag.id"
                :to="`/tags/${tag.slug}`"
                :class="$style.appTagMini"
              >
                {{ tag.name }}
              </NuxtLink>
            </div>
            <div :class="$style.appBottom">
              <NuxtLink :class="$style.appLink" :to="`/apps/${app.organisationSlug}/${app.slug}`">
                Ouvrir
              </NuxtLink>
              <span :class="$style.appTag">Public</span>
            </div>
          </article>
          <div v-if="(data?.items?.length ?? 0) === 0" :class="$style.empty">
            Aucun projet trouvé.
          </div>
        </template>
      </div>
      <div v-if="data && data.items.length > 0" :class="$style.pagination">
        <button :disabled="page <= 1" @click="router.push({ query: { ...route.query, page: page - 1 } })">
          Précédent
        </button>
        <span>Page {{ page }}</span>
        <button
          :disabled="data.items.length < data.pageSize"
          @click="router.push({ query: { ...route.query, page: page + 1 } })"
        >
          Suivant
        </button>
      </div>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  margin:0 auto;
  max-width:1100px;
  padding:40px 24px;
}
.header {
  margin-bottom:32px;
}
.back {
  color:var(--primary-color);
  display:inline-block;
  font-weight:600;
  margin-bottom:16px;
  text-decoration:none;
}
.h1 {
  color:var(--text-color);
  font-size:32px;
  letter-spacing:-.5px;
  margin:0;
}
.sub {
  color:var(--text-muted);
  margin:8px 0 0;
}
.searchBar {
  display:flex;
  gap:10px;
  margin-bottom:32px;
}
.searchInput {
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--text-color);
  flex:1;
  outline:none;
  padding:12px 14px;
}
.searchBtn:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.activeFilters {
  display:flex;
  gap:8px;
  margin-bottom:24px;
}
.activeTag {
  align-items:center;
  background:var(--primary-color);
  border-radius:999px;
  color:#fff;
  display:flex;
  font-size:13px;
  font-weight:600;
  gap:8px;
  padding:6px 12px;
}
.clearTag {
  background:none;
  border:none;
  color:#fff;
  cursor:pointer;
  font-size:18px;
  line-height:1;
  padding:0;
}
.appsGrid {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fill,minmax(300px,1fr));
}
.appCard {
  -webkit-backdrop-filter:blur(8px);
  backdrop-filter:blur(8px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  display:flex;
  flex-direction:column;
  padding:20px;
}
.appHeader {
  align-items:center;
  display:flex;
  gap:12px;
  margin-bottom:12px;
}
.appLogo {
  border:1px solid var(--border-color);
  border-radius:10px;
  height:48px;
  -o-object-fit:cover;
  object-fit:cover;
  width:48px;
}
.appTop {
  display:flex;
  flex-direction:column;
  justify-content:center;
}
.appName {
  color:var(--text-color);
  font-size:18px;
  font-weight:780;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.appNameRow {
  align-items:center;
  display:flex;
  gap:8px;
  overflow:hidden;
}
.vrBadge {
  background:var(--primary-color);
  border-radius:4px;
  color:#fff;
  flex-shrink:0;
  font-size:10px;
  font-weight:900;
  padding:2px 5px;
  text-transform:uppercase;
}
.appOrg {
  color:var(--text-muted);
  font-size:12px;
  text-decoration:none;
}
.appOrg:hover {
  color:var(--primary-color);
  text-decoration:underline;
}
.appDesc {
  color:var(--text-muted);
  flex:1;
  font-size:14px;
  line-height:1.5;
  margin-bottom:12px;
}
.appTags {
  display:flex;
  flex-wrap:wrap;
  gap:4px;
  margin-bottom:16px;
}
.appTagMini {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:999px;
  color:var(--text-muted);
  font-size:10px;
  padding:1px 6px;
  text-decoration:none;
}
.appTagMini:hover {
  border-color:var(--primary-color);
  color:var(--primary-color);
}
.appBottom {
  align-items:center;
  display:flex;
  justify-content:space-between;
}
.appLink {
  color:var(--primary-color);
  font-weight:750;
  text-decoration:none;
}
.appTag {
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:999px;
  color:var(--text-muted);
  font-size:11px;
  padding:4px 8px;
}
.pagination {
  align-items:center;
  display:flex;
  gap:20px;
  justify-content:center;
  margin-top:40px;
}
.pagination button {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:8px;
  color:var(--text-color);
  cursor:pointer;
  padding:8px 16px;
}
.pagination button:disabled {
  cursor:not-allowed;
  opacity:.5;
}
.skeletonCard {
  animation:_shimmer_16y1u_1 1.5s infinite;
  background:linear-gradient(90deg,var(--border-color),var(--accent-glow),var(--border-color));
  background-size:200% 100%;
  border:1px solid var(--border-color);
  border-radius:18px;
  height:160px;
}
@keyframes _shimmer_16y1u_1 {
  0% {
    background-position:200% 0;
  }
  to {
    background-position:-200% 0;
  }
}
.empty {
  color:var(--text-muted);
  grid-column:1/-1;
  padding:40px;
  text-align:center;
}
.error {
  color:#ef4444;
  padding:20px;
  text-align:center;
}
</style>
