<script setup lang="ts">
const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = 'Documentation — APK Store'
const seoDescription = 'Documentation APK Store : publier un projet, gérer les organisations, les versions et les téléchargements d’APK.'
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: siteUrl + '/docs',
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
  link: [{ rel: 'canonical', href: siteUrl + '/docs' }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})
</script>

<template>
  <Head>
    <Title>APK Store | Documentation</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <header :class="$style.header">
        <h1 :class="$style.title">
          Documentation
        </h1>
        <p :class="$style.sub">
          Apprenez à utiliser la plateforme APK Store.
        </p>
      </header>

      <section :class="$style.section">
        <h2>Pour les utilisateurs</h2>
        <p>
          APK Store vous permet de télécharger les versions de développement des applications de votre organisation. Vous pouvez parcourir le
          <NuxtLink to="/apps">
            catalogue public
          </NuxtLink>
          ou accéder à votre dashboard pour voir les projets auxquels vous avez accès.
        </p>
      </section>

      <section :class="$style.section">
        <h2>Pour les développeurs</h2>
        <p>
          Vous pouvez intégrer l'upload d'APK dans votre CI/CD via nos endpoints API.
        </p>
        <h3>Endpoints d'upload</h3>
        <pre :class="$style.code">POST /api/projects/:projectId/versions/:versionId/apk</pre>
        <p>
          Cet endpoint permet d'uploader un fichier APK pour une version spécifique.
        </p>
      </section>

      <section :class="$style.section">
        <h2>Authentification</h2>
        <p>
          La plateforme utilise un système OAuth2 maison. Vous pouvez obtenir des tokens pour vos outils automatisés via l'endpoint <code>/api/oauth/token</code>.
        </p>
      </section>
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  margin:0 auto;
  max-width:800px;
  padding:40px 24px;
}
.header {
  border-bottom:1px solid var(--border-color);
  margin-bottom:40px;
  padding-bottom:20px;
}
.title {
  color:var(--text-color);
  font-size:36px;
  margin:0 0 10px;
}
.sub {
  color:var(--text-muted);
  font-size:18px;
}
.section {
  margin-bottom:32px;
}
.section h2 {
  color:var(--text-color);
  font-size:24px;
  margin-bottom:16px;
}
.section h3 {
  color:var(--text-color);
  font-size:18px;
  margin:20px 0 12px;
}
.section p {
  color:var(--text-muted);
  line-height:1.6;
}
.code {
  border:1px solid var(--border-color);
  border-radius:8px;
  color:var(--text-color);
  font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;
  font-size:14px;
  overflow-x:auto;
  padding:16px;
}
.code,code {
  background:var(--card-bg);
}
code {
  border-radius:4px;
  color:var(--primary-color);
  padding:2px 4px;
}
</style>
