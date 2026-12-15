<script setup lang="ts">
const { isGlitched } = useKonami()

useHead({
  bodyAttrs: {
    class: computed(() => (isGlitched.value ? 'glitched' : '')),
  },
})
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <GlitchOverlay />
    <NuxtPage />
  </div>
</template>

<!-- Style global de l'application (chunk app-styles du build) : il vivait
     dans app.vue, pas dans un assets/css/main.css. Les sélecteurs ...
     sont reproduits tels quels depuis le build. -->
<style>
:root {
  color-scheme:light dark;
  --bg-color:light-dark(#fff,#0f172a);
  --text-color:light-dark(#111,#f8fafc);
  --text-muted:light-dark(hsla(0,0%,7%,.78),rgba(248,250,252,.7));
  --border-color:light-dark(hsla(0,0%,7%,.08),hsla(0,0%,100%,.12));
  --header-bg:light-dark(hsla(0,0%,100%,.72),rgba(15,23,42,.72));
  --card-bg:light-dark(#fff,#1e293b);
  --primary-color:#7c3aed;
  --primary-hover:#6d28d9;
  --accent-glow:light-dark(rgba(124,58,237,.1),rgba(124,58,237,.15));
  --accent-glow-secondary:light-dark(rgba(168,85,247,.08),rgba(168,85,247,.12));
}
body,html {
  background-color:var(--bg-color);
  border:0;
  color:var(--text-color);
  font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol;
  margin:0;
  overflow-x:hidden;
  padding:0;
}
:is(body,html),:is(body,html) * {
  box-sizing:border-box;
}
body.glitched {
  background-color:#000!important;
}
body.glitched #__nuxt {
  background-color:transparent!important;
}
body.glitched [class*=shell] {
  background:transparent!important;
}
body.glitched [class*=header] {
  background:#00000080!important;
  border-bottom-color:#00ff004d!important;
}
body.glitched [class*=card] {
  background:#000000b3!important;
  border-color:#00ff004d!important;
}
</style>
