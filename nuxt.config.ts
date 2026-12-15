// Reconstruction depuis le build Nitro déployé (voir README.md, section
// « Reconstruction depuis le build »). Les valeurs ci-dessous sont déduites
// des artefacts du build : manifest.webmanifest généré, sw.js (Workbox),
// appHead du renderer SSR et runtimeConfig inline du chunk Nitro.
import vue from 'unplugin-vue/rollup'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  modules: [
    // Seul module prouvé par le build (manifest + service worker générés).
    // @vueuse/core et @vue-email/* sont des dépendances, pas des modules Nuxt.
    '@vite-pwa/nuxt',
  ],

  // Pas de runtimeConfig : le runtimeConfig inline du build ne contient que
  // app/nitro/public (public vide). Le serveur lit process.env directement
  // via server/utils/env.ts (DATABASE_URL, APP_ORIGIN, JWT_*, SMTP_*,
  // APK_STORAGE_ROOT, APK_MAX_BYTES, RATE_LIMIT_*).

  // Le CSS global de l'original vit dans le <style> de app/app.vue
  // (chunk app-styles du build), pas dans un fichier assets/css/main.css.
  // Si un app/assets/css/main.css est créé, décommenter la ligne suivante :
  // css: ['~/assets/css/main.css'],

  app: {
    head: {
      // L'appHead du build ne contenait que charset + viewport (+ le lien
      // manifest injecté par le module PWA) ; les titres sont posés page par
      // page via useSeoMeta (« APK Store | … »). Le titre, la description et
      // le favicon ci-dessous sont des valeurs par défaut déduites de la page
      // d'accueil et de public/favicon.ico, écrasées par chaque page.
      title: 'APK Store',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: "Un store d'APKs pour les développeurs" },
        { name: 'theme-color', content: '#ffffff' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  // Les .map existent côté serveur (163 fichiers) et pas côté client.
  sourcemap: {
    server: true,
    client: false,
  },

  typescript: {
    strict: true,
    // Pas de vue-tsc dans les dépendances du build : typeCheck resterait
    // inopérant, on le laisse désactivé comme l'original le plus probable.
    typeCheck: false,
  },

  nitro: {
    preset: 'node-server',
    // Les templates email (app/mails/*.vue) sont importés côté serveur :
    // Rollup doit savoir compiler les SFC Vue (comme dans le build d'origine,
    // où les mails sont inlinés compilés dans les chunks Nitro).
    rollupConfig: {
      plugins: [vue()],
    },
  },

  pwa: {
    // skipWaiting + clientsClaim dans le sw.js du build.
    registerType: 'autoUpdate',
    manifest: {
      name: "APK Store",
      short_name: "APKStore",
      description: "APK Store POC Application",
      start_url: "/",
      scope: "/",
      display: "fullscreen",
      background_color: "#ffffff",
      theme_color: "#ffffff",
      lang: "en",
      icons: [
        {"src": "/pwa-192x192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "/pwa-512x512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "/pwa-maskable-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"},
        {"src": "/pwa-maskable-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        {"src": "/windows11/SmallTile.scale-100.png", "sizes": "71x71", "type": "image/png"},
        {"src": "/windows11/SmallTile.scale-125.png", "sizes": "89x89", "type": "image/png"},
        {"src": "/windows11/SmallTile.scale-150.png", "sizes": "107x107", "type": "image/png"},
        {"src": "/windows11/SmallTile.scale-200.png", "sizes": "142x142", "type": "image/png"},
        {"src": "/windows11/SmallTile.scale-400.png", "sizes": "284x284", "type": "image/png"},
        {"src": "/windows11/Square150x150Logo.scale-100.png", "sizes": "150x150", "type": "image/png"},
        {"src": "/windows11/Square150x150Logo.scale-125.png", "sizes": "188x188", "type": "image/png"},
        {"src": "/windows11/Square150x150Logo.scale-150.png", "sizes": "225x225", "type": "image/png"},
        {"src": "/windows11/Square150x150Logo.scale-200.png", "sizes": "300x300", "type": "image/png"},
        {"src": "/windows11/Square150x150Logo.scale-400.png", "sizes": "600x600", "type": "image/png"},
        {"src": "/windows11/Wide310x150Logo.scale-100.png", "sizes": "310x150", "type": "image/png"},
        {"src": "/windows11/Wide310x150Logo.scale-125.png", "sizes": "388x188", "type": "image/png"},
        {"src": "/windows11/Wide310x150Logo.scale-150.png", "sizes": "465x225", "type": "image/png"},
        {"src": "/windows11/Wide310x150Logo.scale-200.png", "sizes": "620x300", "type": "image/png"},
        {"src": "/windows11/Wide310x150Logo.scale-400.png", "sizes": "1240x600", "type": "image/png"},
        {"src": "/windows11/LargeTile.scale-100.png", "sizes": "310x310", "type": "image/png"},
        {"src": "/windows11/LargeTile.scale-125.png", "sizes": "388x388"},
        {"src": "/windows11/LargeTile.scale-150.png", "sizes": "465x465", "type": "image/png"},
        {"src": "/windows11/LargeTile.scale-200.png", "sizes": "620x620", "type": "image/png"},
        {"src": "/windows11/LargeTile.scale-400.png", "sizes": "1240x1240", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.scale-100.png", "sizes": "44x44", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.scale-125.png", "sizes": "55x55", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.scale-150.png", "sizes": "66x66", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.scale-200.png", "sizes": "88x88", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.scale-400.png", "sizes": "176x176", "type": "image/png"},
        {"src": "/windows11/StoreLogo.scale-100.png", "sizes": "50x50", "type": "image/png"},
        {"src": "/windows11/StoreLogo.scale-125.png", "sizes": "63x63", "type": "image/png"},
        {"src": "/windows11/StoreLogo.scale-150.png", "sizes": "75x75", "type": "image/png"},
        {"src": "/windows11/StoreLogo.scale-200.png", "sizes": "100x100", "type": "image/png"},
        {"src": "/windows11/StoreLogo.scale-400.png", "sizes": "200x200", "type": "image/png"},
        {"src": "/windows11/SplashScreen.scale-100.png", "sizes": "620x300", "type": "image/png"},
        {"src": "/windows11/SplashScreen.scale-125.png", "sizes": "775x375", "type": "image/png"},
        {"src": "/windows11/SplashScreen.scale-150.png", "sizes": "930x450", "type": "image/png"},
        {"src": "/windows11/SplashScreen.scale-200.png", "sizes": "1240x600", "type": "image/png"},
        {"src": "/windows11/SplashScreen.scale-400.png", "sizes": "2480x1200", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-16.png", "sizes": "16x16", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-20.png", "sizes": "20x20", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-24.png", "sizes": "24x24", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-30.png", "sizes": "30x30", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-32.png", "sizes": "32x32", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-36.png", "sizes": "36x36", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-40.png", "sizes": "40x40", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-44.png", "sizes": "44x44", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-48.png", "sizes": "48x48", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-60.png", "sizes": "60x60", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-64.png", "sizes": "64x64", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-72.png", "sizes": "72x72", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-80.png", "sizes": "80x80", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-96.png", "sizes": "96x96", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.targetsize-256.png", "sizes": "256x256", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-16.png", "sizes": "16x16", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-20.png", "sizes": "20x20", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-24.png", "sizes": "24x24", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-30.png", "sizes": "30x30", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-32.png", "sizes": "32x32", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-36.png", "sizes": "36x36", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-40.png", "sizes": "40x40", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-44.png", "sizes": "44x44", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-48.png", "sizes": "48x48", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-60.png", "sizes": "60x60", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-64.png", "sizes": "64x64", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-72.png", "sizes": "72x72", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-80.png", "sizes": "80x80", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-96.png", "sizes": "96x96", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-unplated_targetsize-256.png", "sizes": "256x256", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-16.png", "sizes": "16x16", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-20.png", "sizes": "20x20", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-24.png", "sizes": "24x24", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-30.png", "sizes": "30x30", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-32.png", "sizes": "32x32", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-36.png", "sizes": "36x36", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-40.png", "sizes": "40x40", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-44.png", "sizes": "44x44", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-48.png", "sizes": "48x48", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-60.png", "sizes": "60x60", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-64.png", "sizes": "64x64", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-72.png", "sizes": "72x72", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-80.png", "sizes": "80x80", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-96.png", "sizes": "96x96", "type": "image/png"},
        {"src": "/windows11/Square44x44Logo.altform-lightunplated_targetsize-256.png", "sizes": "256x256", "type": "image/png"},
        {"src": "/android/android-launchericon-512-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "/android/android-launchericon-192-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "/android/android-launchericon-144-144.png", "sizes": "144x144", "type": "image/png"},
        {"src": "/android/android-launchericon-96-96.png", "sizes": "96x96", "type": "image/png"},
        {"src": "/android/android-launchericon-72-72.png", "sizes": "72x72", "type": "image/png"},
        {"src": "/android/android-launchericon-48-48.png", "sizes": "48x48", "type": "image/png"},
        {"src": "/ios/16.png", "sizes": "16x16", "type": "image/png"},
        {"src": "/ios/20.png", "sizes": "20x20", "type": "image/png"},
        {"src": "/ios/29.png", "sizes": "29x29", "type": "image/png"},
        {"src": "/ios/32.png", "sizes": "32x32", "type": "image/png"},
        {"src": "/ios/40.png", "sizes": "40x40", "type": "image/png"},
        {"src": "/ios/50.png", "sizes": "50x50", "type": "image/png"},
        {"src": "/ios/57.png", "sizes": "57x57", "type": "image/png"},
        {"src": "/ios/58.png", "sizes": "58x58", "type": "image/png"},
        {"src": "/ios/60.png", "sizes": "60x60", "type": "image/png"},
        {"src": "/ios/64.png", "sizes": "64x64", "type": "image/png"},
        {"src": "/ios/72.png", "sizes": "72x72", "type": "image/png"},
        {"src": "/ios/76.png", "sizes": "76x76", "type": "image/png"},
        {"src": "/ios/80.png", "sizes": "80x80", "type": "image/png"},
        {"src": "/ios/87.png", "sizes": "87x87", "type": "image/png"},
        {"src": "/ios/100.png", "sizes": "100x100", "type": "image/png"},
        {"src": "/ios/114.png", "sizes": "114x114", "type": "image/png"},
        {"src": "/ios/120.png", "sizes": "120x120", "type": "image/png"},
        {"src": "/ios/128.png", "sizes": "128x128", "type": "image/png"},
        {"src": "/ios/144.png", "sizes": "144x144", "type": "image/png"},
        {"src": "/ios/152.png", "sizes": "152x152", "type": "image/png"},
        {"src": "/ios/167.png", "sizes": "167x167", "type": "image/png"},
        {"src": "/ios/180.png", "sizes": "180x180", "type": "image/png"},
        {"src": "/ios/192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "/ios/256.png", "sizes": "256x256", "type": "image/png"},
        {"src": "/ios/512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "/ios/1024.png", "sizes": "1024x1024", "type": "image/png"},
      ],
    },
    workbox: {
      // NavigationRoute vers « / » + cleanupOutdatedCaches dans le sw.js.
      navigateFallback: '/',
      cleanupOutdatedCaches: true,
      // Règles de runtime caching relues dans le sw.js du build.
      runtimeCaching: [
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          options: {
            cacheName: 'pages-cache',
            expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
          },
        },
        {
          urlPattern: ({ request }) =>
            ['style', 'script', 'worker'].includes(request.destination),
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'static-resources' },
        },
        {
          urlPattern: ({ request }) => request.destination === 'image',
          handler: 'CacheFirst',
          options: {
            cacheName: 'images-cache',
            expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 },
          },
        },
        {
          urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
          handler: 'NetworkFirst',
          options: {
            cacheName: 'api-cache',
            networkTimeoutSeconds: 5,
            expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
            cacheableResponse: { statuses: [0, 200] },
          },
        },
      ],
    },
    devOptions: {
      enabled: false,
    },
  },
})
