<script setup lang="ts">
interface TagProject {
  id: number
  name: string
  slug: string
  description?: string | null
  logoImageId?: number | null
  platform?: string
  organisationName: string
  organisationSlug: string
  tags?: { id: number, name: string, slug: string }[]
}

interface TagProjectsResponse {
  tag: { name: string }
  items: TagProject[]
  pageSize: number
}

const route = useRoute()
const router = useRouter()
const slug = computed(() => String(route.params.slug))
const page = computed(() => {
  const p = Number(route.query.page ?? 1)
  return Number.isFinite(p) && p > 0 ? p : 1
})

const { data, pending, error } = await useFetch<TagProjectsResponse>(
  computed(() => `/api/tags/${slug.value}/projects`),
  {
    query: computed(() => ({ page: page.value })),
    watch: [slug, page],
  },
)

const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = computed(() => data.value ? `Applications ${data.value.tag.name} — APK Store` : 'Tag — APK Store')
const seoDescription = computed(() => data.value ? `Découvrez les applications Android marquées ${data.value.tag.name} sur APK Store : projets, versions et téléchargements.` : 'Recherche par tag sur APK Store.')
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: () => `${siteUrl}/tags/${slug.value}`,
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
  link: [{ rel: 'canonical', href: () => `${siteUrl}/tags/${slug.value}` }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})
</script>

<template>
  <Head>
    <Title v-if="data">
      APK Store | Tag : {{ data.tag.name }}
    </Title>
    <Title v-else>
      APK Store | Tag
    </Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <header :class="$style.header">
        <NuxtLink to="/apps" :class="$style.back">
          ← Retour au catalogue
        </NuxtLink>
        <div v-if="data" :class="$style.tagHeader">
          <span :class="$style.tagBadge">Tag</span>
          <h1 :class="$style.h1">
            {{ data.tag.name }}
          </h1>
        </div>
        <p v-if="data" :class="$style.sub">
          {{ data?.items?.length }} application{{ (data?.items?.length ?? 0) > 1 ? 's' : '' }} trouvée{{ (data?.items?.length ?? 0) > 1 ? 's' : '' }} pour ce tag.
        </p>
      </header>

      <div v-if="error" :class="$style.error">
        <h2 v-if="error.statusCode === 404">
          Tag non trouvé
        </h2>
        <h2 v-else>
          Une erreur est survenue lors du chargement des projets.
        </h2>
      </div>

      <div v-else :class="$style.appsGrid" role="list">
        <div v-if="pending" :class="$style.skeletonGrid">
          <div v-for="i in 8" :key="i" :class="$style.skeletonCard" />
        </div>

        <template v-else-if="data">
          <article v-for="app in data?.items ?? []" :key="app.id" :class="$style.appCard" role="application">
            <div :class="$style.appHeader">
              <img style="object-fit:contain;background:transparent" v-if="app.logoImageId" :src="`/api/projects/${app.id}/images/${app.logoImageId}`" :class="$style.appLogo" alt="Logo">
              <img v-else :src="`https://placehold.co/150?text=${app.name.charAt(0).toUpperCase()}`" :class="$style.appLogo" alt="Logo Placeholder">
              <div :class="$style.appTop">
                <div :class="$style.appNameRow">
                  <div :class="$style.appName">
                    {{ app.name }}
                  </div>
                  <span v-if="app.platform === 'VR'" :class="$style.vrBadge">VR</span>
                </div>
                <NuxtLink :to="`/orgs/${app.organisationSlug}`" :class="$style.appOrg">
                  {{ app.organisationName }}
                </NuxtLink>
              </div>
            </div>
            <p :class="$style.appDesc">
              {{ app.description ?? '—' }}
            </p>
            <div v-if="app.tags?.length" :class="$style.appTags">
              <NuxtLink
                v-for="t in app.tags"
                :key="t.id"
                :to="`/tags/${t.slug}`"
                :class="[$style.appTagMini, t.slug === slug ? $style.activeTag : '']"
              >
                {{ t.name }}
              </NuxtLink>
            </div>
            <div :class="$style.appBottom">
              <NuxtLink :class="$style.appLink" :to="`/apps/${app.organisationSlug}/${app.slug}`">
                Ouvrir
              </NuxtLink>
              <span :class="$style.appTypeTag">Public</span>
            </div>
          </article>

          <div v-if="data?.items.length === 0" :class="$style.empty">
            Aucun projet trouvé pour ce tag.
          </div>
        </template>
      </div>

      <div v-if="data && data?.items.length > 0" :class="$style.pagination">
        <button :disabled="page <= 1" @click="router.push({ query: { ...route.query, page: page - 1 } })">
          Précédent
        </button>
        <span>Page {{ page }}</span>
        <button :disabled="(data?.items.length ?? 0) < data.pageSize" @click="router.push({ query: { ...route.query, page: page + 1 } })">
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
.tagHeader {
  align-items:center;
  display:flex;
  gap:12px;
  margin-bottom:8px;
}
.tagBadge {
  background:var(--accent-glow);
  border-radius:6px;
  color:var(--primary-color);
  font-size:12px;
  font-weight:750;
  padding:4px 10px;
  text-transform:uppercase;
}
.h1 {
  color:var(--text-color);
  font-size:32px;
  letter-spacing:-.5px;
  margin:0;
}
.sub {
  color:var(--text-muted);
  margin:0;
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
.activeTag {
  background:var(--primary-color);
  border-color:var(--primary-color);
  color:#fff;
}
.appBottom {
  align-items:center;
  display:flex;
  justify-content:space-between;
  margin-top:auto;
}
.appLink {
  color:var(--primary-color);
  font-weight:750;
  text-decoration:none;
}
.appTypeTag {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:999px;
  color:var(--text-muted);
  font-size:12px;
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
  background:var(--header-bg);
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
.empty,.error {
  color:var(--text-muted);
  padding:60px 0;
  text-align:center;
}
.skeletonGrid {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fill,minmax(300px,1fr));
}
.skeletonCard {
  animation:shimmer 1.5s linear infinite;
  background:linear-gradient(90deg,var(--border-color),var(--accent-glow),var(--border-color));
  background-size:200% 100%;
  border:1px solid var(--border-color);
  border-radius:18px;
  height:200px;
}
@keyframes shimmer {
  0% {
    background-position:200% 0;
  }
  to {
    background-position:-200% 0;
  }
}
</style>
