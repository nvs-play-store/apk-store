<script setup lang="ts">
useAuth()
useRouter()

useSeoMeta({
  title: 'APK Store | Changement de mot de passe',
  ogTitle: 'APK Store | Changement de mot de passe',
  description: 'Changement de mot de passe',
  ogDescription: 'Changement de mot de passe',
  ogImage: '/pwa-512x512.png',
  twitterCard: 'app',
})

async function onPasswordChanged() {
}
</script>

<template>
  <Head>
    <Title>APK Store | Changement de mot de passe</Title>
  </Head>
  <NuxtLayout>
    <main :class="$style.page">
      <ForcedPasswordChange @success="onPasswordChanged" />
    </main>
  </NuxtLayout>
</template>

<style module>
.page {
  display:grid;
  min-height:calc(100vh - 100px);
  padding:40px 18px;
  place-items:center;
}
</style>
