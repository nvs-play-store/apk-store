<script setup lang="ts">
interface PublicApp {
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

interface Me {
  mustChangePassword?: boolean
}

const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = 'APK Store — Le store d\'APKs pour les développeurs'
const seoDescription = "Publiez, versionnez et distribuez vos applications Android en APK : organisations, projets, versions avec changelogs markdown et téléchargements, dans un store privé pensé pour les développeurs."
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  keywords: 'APK, Android, store, distribution, développeurs, versions, changelog, applications',
  robots: 'index, follow',
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: siteUrl + '/',
  ogSiteName: 'APK Store',
  ogLocale: 'fr_FR',
  ogImage: siteUrl + '/pwa-512x512.png',
  ogImageAlt: 'Logo APK Store',
  ogImageWidth: 512,
  ogImageHeight: 512,
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: siteUrl + '/pwa-512x512.png',
  twitterImageAlt: 'Logo APK Store',
})
useHead({
  link: [{ rel: 'canonical', href: siteUrl + '/' }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'APK Store',
      url: siteUrl + '/',
      description: seoDescription,
      inLanguage: 'fr-FR',
    }),
  }],
})

const route = useRoute()
const router = useRouter()
const auth = useAuth()

const search = ref(typeof route.query.q === 'string' ? route.query.q : '')
const page = computed(() => {
  const p = Number(route.query.page ?? 1)
  return Number.isFinite(p) && p > 0 ? p : 1
})
const queryParam = computed(() => search.value.trim())

const { data, pending, error } = await useFetch<{ items: PublicApp[] }>('/api/apps', {
  query: computed(() => ({ query: queryParam.value, page: page.value })),
  watch: [queryParam, page],
})

function submitSearch() {
  router.push({ path: '/', query: { ...(queryParam.value ? { q: queryParam.value } : {}), page: 1 } })
}

const featured = computed(() => (data.value?.items ?? []).slice(0, 6))
const isAuthed = computed(() => auth.isAuthenticated.value)

const me = ref<Me | null>(null)
const refreshMe = async () => {
  me.value = await $fetch<Me>('/api/me', { headers: { Authorization: `Bearer ${auth.getAccessToken()}` } })
}

watchEffect(async () => {
  if (isAuthed.value) {
    await refreshMe()
  }
  else {
    me.value = null
  }
})

async function onPasswordChanged() {
  await refreshMe()
  if (isAuthed.value) {
    await router.push('/dashboard')
  }
}
</script>

<template>
  <Head>
    <Title>APK Store</Title>
  </Head>
  <NuxtLayout>
    <main v-if="me?.mustChangePassword" :class="$style.page">
      <ForcedPasswordChange @success="onPasswordChanged" />
    </main>

    <main v-else :class="$style.page">
      <section :class="$style.hero">
        <div :class="$style.heroGrid">
          <div :class="$style.heroLeft">
            <div :class="$style.badge">
              APK Distribution Platform
            </div>
            <h1 :class="$style.h1">
              Distribuez vos APKs de développement comme un store — sans friction.
            </h1>
            <p :class="$style.subtitle">
              Multi-organisations, rôles par organisation, gestion des versions, téléchargement public et notifications automatiques à chaque mise à jour.
            </p>
            <div :class="$style.ctaRow">
              <NuxtLink v-if="!isAuthed" :class="$style.primaryCta" to="/signup">
                Créer un compte
              </NuxtLink>
              <NuxtLink :class="$style.secondaryCta" to="/docs">
                Voir la documentation
              </NuxtLink>
            </div>
            <div :class="$style.trustRow">
              <div :class="$style.trustItem">
                <span :class="$style.trustDot" /> OAuth2 maison + tokens
              </div>
              <div :class="$style.trustItem">
                <span :class="$style.trustDot" /> Upload streaming (0 buffer)
              </div>
              <div :class="$style.trustItem">
                <span :class="$style.trustDot" /> MySQL + Drizzle
              </div>
            </div>
          </div>

          <div :class="$style.heroRight" aria-hidden="true">
            <div :class="$style.previewCard">
              <div :class="$style.previewHeader">
                <div :class="$style.previewPill">
                  v1.4.0
                </div>
                <div :class="$style.previewStatus">
                  APK prêt
                </div>
              </div>
              <div :class="$style.previewBody">
                <div :class="$style.previewTitle">
                  Nom du projet
                </div>
                <div :class="$style.previewSub">
                  Organisation · Public
                </div>
                <div :class="$style.previewMeta">
                  <div :class="$style.previewMetric">
                    <div :class="$style.metricLabel">
                      Dernier upload
                    </div>
                    <div :class="$style.metricValue">
                      il y a 2h
                    </div>
                  </div>
                  <div :class="$style.previewMetric">
                    <div :class="$style.metricLabel">
                      Téléchargements
                    </div>
                    <div :class="$style.metricValue">
                      1 248
                    </div>
                  </div>
                </div>
                <div :class="$style.previewActions">
                  <div :class="$style.fakeBtnStrong">
                    Télécharger
                  </div>
                  <div :class="$style.fakeBtn">
                    Changelog
                  </div>
                </div>
                <div :class="$style.previewFootnote">
                  Notifications envoyées aux utilisateurs abonnés lors de chaque mise à jour.
                </div>
              </div>
            </div>
            <div :class="$style.previewGlow" />
          </div>
        </div>
      </section>

      <section :class="$style.section">
        <header :class="$style.sectionHeader">
          <h2 :class="$style.h2">
            Conçu pour les cycles de dev rapides
          </h2>
          <p :class="$style.sectionSub">
            Un workflow simple côté équipe, une expérience claire côté testeurs et utilisateurs.
          </p>
        </header>

        <div :class="$style.features">
          <article :class="$style.featureCard">
            <div :class="$style.icon">
              🔐
            </div>
            <h3 :class="$style.h3">
              Multi-tenant réel
            </h3>
            <p :class="$style.p">
              Un utilisateur peut être Admin dans une organisation, Développeur dans une autre, et simple utilisateur ailleurs.
            </p>
          </article>
          <article :class="$style.featureCard">
            <div :class="$style.icon">
              📦
            </div>
            <h3 :class="$style.h3">
              Versions &amp; artefacts
            </h3>
            <p :class="$style.p">
              Un projet regroupe des versions. Chaque version pointe sur un APK courant, remplaçable sans casser l’historique.
            </p>
          </article>
          <article :class="$style.featureCard">
            <div :class="$style.icon">
              ⚡
            </div>
            <h3 :class="$style.h3">
              Uploads robustes
            </h3>
            <p :class="$style.p">
              Upload en streaming, contrôle taille, hash SHA-256, move atomique. Conçu pour éviter corruption et OOM.
            </p>
          </article>
          <article :class="$style.featureCard">
            <div :class="$style.icon">
              🔔
            </div>
            <h3 :class="$style.h3">
              Notifications automatiques
            </h3>
            <p :class="$style.p">
              Après un téléchargement (auth), abonnement implicite au projet et notifications in-app + email lors des mises à jour.
            </p>
          </article>
          <article :class="$style.featureCard">
            <div :class="$style.icon">
              🌍
            </div>
            <h3 :class="$style.h3">
              Catalogue public
            </h3>
            <p :class="$style.p">
              Listing accessible aux non-connectés. Téléchargement public, avec abonnement optionnel si connecté.
            </p>
          </article>
          <article :class="$style.featureCard">
            <div :class="$style.icon">
              🧩
            </div>
            <h3 :class="$style.h3">
              API first
            </h3>
            <p :class="$style.p">
              Endpoints dédiés pour upload/replace, intégration CI/CD via client credentials, et gestion complète des rôles.
            </p>
          </article>
        </div>
      </section>

      <section :class="$style.section">
        <header :class="$style.sectionHeader">
          <h2 :class="$style.h2">
            Catalogue public
          </h2>
          <p :class="$style.sectionSub">
            Recherchez une application et accédez aux versions disponibles.
          </p>
        </header>

        <form :class="$style.searchBar" @submit.prevent="submitSearch">
          <input v-model="search" :class="$style.searchInput" placeholder="Rechercher une app…" autocomplete="off" inputmode="search">
          <button :class="$style.searchBtn" type="submit" :disabled="pending">
            Rechercher
          </button>
        </form>

        <div v-if="error" :class="$style.error">
          Une erreur est survenue lors du chargement du catalogue.
        </div>

        <div v-else :class="$style.appsGrid" role="list">
          <div v-if="pending" :class="$style.skeletonGrid">
            <div v-for="i in 6" :key="i" :class="$style.skeletonCard" />
          </div>

          <template v-else>
            <article v-for="app in featured" :key="app.id" :class="$style.appCard" role="application">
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
                <NuxtLink v-for="tag in app.tags" :key="tag.id" :to="`/tags/${tag.slug}`" :class="$style.appTagMini">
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
          </template>

          <div v-if="!pending && (data?.items?.length ?? 0) === 0" :class="$style.empty">
            Aucun projet public trouvé.
          </div>
        </div>

        <div :class="$style.moreRow">
          <NuxtLink :class="$style.moreLink" to="/apps">
            Voir tout le catalogue →
          </NuxtLink>
        </div>
      </section>

      <footer :class="$style.footer">
        <div :class="$style.footerInner">
          <div :class="$style.footerBrand">
            <div :class="$style.footerLogo">
              APK Store
            </div>
            <div :class="$style.footerText">
              Distribution d’APKs de développement, multi-org, versionnée et traçable.
            </div>
          </div>
          <div :class="$style.footerCols">
            <div :class="$style.footerCol">
              <div :class="$style.footerTitle">
                Produit
              </div>
              <NuxtLink :class="$style.footerLink" to="/apps">
                Catalogue
              </NuxtLink>
              <NuxtLink :class="$style.footerLink" to="/docs">
                Docs
              </NuxtLink>
            </div>
            <div v-if="!isAuthed" :class="$style.footerCol">
              <div :class="$style.footerTitle">
                Compte
              </div>
              <NuxtLink :class="$style.footerLink" to="/signup">
                Créer un compte
              </NuxtLink>
              <NuxtLink :class="$style.footerLink" to="/login">
                Se connecter
              </NuxtLink>
            </div>
            <div :class="$style.footerCol">
              <div :class="$style.footerTitle">
                Légal
              </div>
              <NuxtLink :class="$style.footerLink" to="/cgu">
                CGU
              </NuxtLink>
              <NuxtLink :class="$style.footerLink" to="/contact">
                Contact
              </NuxtLink>
            </div>
          </div>
        </div>
      </footer>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  background:radial-gradient(900px 500px at 20% 0,var(--accent-glow),transparent 60%),radial-gradient(700px 450px at 90% 20%,var(--accent-glow-secondary),transparent 55%),var(--bg-color);
  color:var(--text-color);
  min-height:100vh;
}
.hero {
  padding:64px 24px 28px;
}
.heroGrid {
  align-items:center;
  display:grid;
  gap:28px;
  grid-template-columns:1.15fr .85fr;
  margin:0 auto;
  max-width:1100px;
}
@media(max-width:980px) {
  .heroGrid {
    grid-template-columns:1fr;
  }
}
.badge {
  align-items:center;
  -webkit-backdrop-filter:blur(8px);
  backdrop-filter:blur(8px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:999px;
  color:var(--text-muted);
  display:inline-flex;
  font-size:12px;
  gap:10px;
  letter-spacing:.2px;
  padding:8px 12px;
}
.h1 {
  color:var(--text-color);
  font-size:44px;
  letter-spacing:-.8px;
  line-height:1.07;
  margin:14px 0 0;
}
@media(max-width:980px) {
  .h1 {
    font-size:36px;
  }
}
.subtitle {
  color:var(--text-muted);
  font-size:16px;
  line-height:1.6;
  margin:14px 0 0;
  max-width:58ch;
}
.ctaRow {
  align-items:center;
  display:flex;
  flex-wrap:wrap;
  gap:12px;
  margin-top:22px;
}
.primaryCta {
  background:var(--primary-color);
  color:#fff;
}
.primaryCta,.secondaryCta {
  align-items:center;
  border:1px solid var(--border-color);
  border-radius:12px;
  display:inline-flex;
  font-weight:650;
  justify-content:center;
  padding:12px 16px;
  text-decoration:none;
}
.secondaryCta {
  background:var(--header-bg);
  color:var(--text-color);
}
.trustRow {
  display:flex;
  flex-wrap:wrap;
  gap:14px;
  margin-top:18px;
}
.trustItem {
  align-items:center;
  color:var(--text-muted);
  display:inline-flex;
  font-size:12px;
  gap:10px;
}
.trustDot {
  background:var(--primary-color);
  border-radius:999px;
  box-shadow:0 0 0 4px var(--accent-glow);
  height:10px;
  width:10px;
}
.heroRight {
  display:flex;
  justify-content:center;
  position:relative;
  -webkit-user-select:none;
  -moz-user-select:none;
  user-select:none;
}
.previewCard {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  box-shadow:0 22px 60px #0000001a;
  max-width:420px;
  overflow:hidden;
  position:relative;
  width:100%;
  z-index:2;
}
.previewHeader {
  align-items:center;
  border-bottom:1px solid var(--border-color);
  display:flex;
  justify-content:space-between;
  padding:14px 16px;
}
.previewPill {
  background:var(--accent-glow);
  border-radius:999px;
  color:var(--primary-color);
  font-size:12px;
  font-weight:700;
  padding:6px 10px;
}
.previewStatus {
  color:#10b981;
  font-size:12px;
}
.previewBody {
  padding:16px;
}
.previewTitle {
  color:var(--text-color);
  font-size:16px;
  font-weight:750;
  letter-spacing:-.2px;
}
.previewSub {
  color:var(--text-muted);
  font-size:12px;
  margin-top:4px;
}
.previewMeta {
  display:grid;
  gap:10px;
  grid-template-columns:1fr 1fr;
  margin-top:14px;
}
.previewMetric {
  background:var(--bg-color);
  border:1px solid var(--border-color);
  border-radius:14px;
  padding:12px;
}
.metricLabel {
  color:var(--text-muted);
  font-size:11px;
}
.metricValue {
  color:var(--text-color);
  font-size:14px;
  font-weight:720;
  margin-top:6px;
}
.previewActions {
  display:flex;
  gap:10px;
  margin-top:14px;
}
.fakeBtnStrong {
  background:var(--text-color);
  color:var(--bg-color);
}
.fakeBtnStrong,.fakeBtn {
  border-radius:12px;
  flex:1;
  font-weight:700;
  padding:12px 10px;
  text-align:center;
}
.fakeBtn {
  background:var(--border-color);
  border:1px solid var(--border-color);
  color:var(--text-color);
}
.previewFootnote {
  color:var(--text-muted);
  font-size:12px;
  line-height:1.5;
  margin-top:12px;
}
.previewGlow {
  background:radial-gradient(260px 200px at 40% 25%,var(--accent-glow),transparent 65%);
  filter:blur(18px);
  inset:-40px;
  position:absolute;
  z-index:1;
}
.section {
  padding:46px 24px;
}
.sectionHeader {
  margin:0 auto 18px;
  max-width:1100px;
}
.h2 {
  color:var(--text-color);
  font-size:22px;
  letter-spacing:-.2px;
  margin:0;
}
.sectionSub {
  color:var(--text-muted);
  line-height:1.6;
  margin:8px 0 0;
  max-width:70ch;
}
.features {
  display:grid;
  gap:14px;
  grid-template-columns:repeat(3,minmax(0,1fr));
  margin:18px auto 0;
  max-width:1100px;
}
@media(max-width:980px) {
  .features {
    grid-template-columns:1fr;
  }
}
.featureCard {
  -webkit-backdrop-filter:blur(8px);
  backdrop-filter:blur(8px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  padding:16px;
}
.icon {
  align-items:center;
  background:var(--accent-glow);
  border-radius:12px;
  display:inline-flex;
  font-size:18px;
  height:38px;
  justify-content:center;
  width:38px;
}
.h3 {
  color:var(--text-color);
  font-size:15px;
  font-weight:750;
  margin:12px 0 0;
}
.p {
  color:var(--text-muted);
  font-size:13px;
  line-height:1.6;
  margin:8px 0 0;
}
.searchBar {
  align-items:center;
  display:flex;
  gap:10px;
  margin:14px auto 0;
  max-width:1100px;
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
.searchInput:focus {
  border-color:var(--primary-color);
  box-shadow:0 0 0 4px var(--accent-glow);
}
.searchBtn {
  background:var(--text-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--bg-color);
  cursor:pointer;
  font-weight:700;
  padding:12px 14px;
}
.searchBtn:disabled {
  cursor:not-allowed;
  opacity:.65;
}
.appsGrid {
  margin:18px auto 0;
  max-width:1100px;
}
.appCard {
  -webkit-backdrop-filter:blur(8px);
  backdrop-filter:blur(8px);
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:18px;
  margin-bottom:12px;
  max-width:600px;
  padding:16px;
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
  font-weight:780;
  letter-spacing:-.2px;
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
  font-size:13px;
  line-height:1.55;
  margin:10px 0 0;
  min-height:34px;
}
.appTags {
  display:flex;
  flex-wrap:wrap;
  gap:4px;
  margin-top:10px;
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
  margin-top:12px;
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
  font-size:12px;
  padding:6px 10px;
}
.skeletonGrid {
  display:grid;
  gap:12px;
}
.skeletonCard {
  animation:shimmer 1.15s linear infinite;
  background:linear-gradient(90deg,var(--border-color),var(--accent-glow),var(--border-color));
  background-size:200% 100%;
  border:1px solid var(--border-color);
  border-radius:18px;
  height:96px;
}
@keyframes shimmer {
  0% {
    background-position:200% 0;
  }
  to {
    background-position:-200% 0;
  }
}
.empty {
  color:var(--text-muted);
  margin-top:12px;
}
.moreRow {
  margin:10px auto 0;
  max-width:1100px;
}
.moreLink {
  color:var(--text-muted);
  font-weight:750;
  text-decoration:none;
}
.error {
  color:#b91c1c;
  margin:14px auto 0;
  max-width:1100px;
}
.footer {
  padding:42px 24px 56px;
}
.footerInner {
  border-top:1px solid var(--border-color);
  display:flex;
  flex-wrap:wrap;
  gap:18px;
  justify-content:space-between;
  margin:0 auto;
  max-width:1100px;
  padding-top:22px;
}
.footerBrand {
  max-width:420px;
}
.footerLogo {
  font-weight:850;
  letter-spacing:-.4px;
}
.footerText {
  color:var(--text-muted);
  font-size:13px;
  line-height:1.6;
  margin-top:8px;
}
.footerCols {
  display:flex;
  gap:28px;
}
.footerCol {
  min-width:160px;
}
.footerTitle {
  color:var(--text-muted);
  font-size:12px;
  font-weight:750;
  margin-bottom:8px;
}
.footerLink {
  color:var(--text-color);
  display:block;
  padding:6px 0;
  text-decoration:none;
}
</style>
