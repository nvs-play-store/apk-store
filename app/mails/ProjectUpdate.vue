<script setup lang="ts">
import { Button, Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

defineProps<{
  projectName: string
  updateTitle: string
  updateBody: string
  url: string
  downloadUrl?: string
}>()

const textStyle = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#111',
  margin: '16px 0',
}

const actionsStyle = {
  marginTop: '32px',
  textAlign: 'center' as const,
}

const buttonStyle = {
  backgroundColor: '#111',
  borderRadius: '10px',
  color: '#fff',
  fontSize: '14px',
  fontWeight: '700',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 24px',
}
</script>

<template>
  <EmailLayout :title="`Mise à jour : ${projectName}`">
    <Text :style="textStyle">
      Bonjour,
    </Text>
    <Text :style="textStyle">
      Une nouvelle mise à jour est disponible pour le projet <strong>{{ projectName }}</strong>.
    </Text>
    <Text :style="textStyle">
      <strong>{{ updateTitle }}</strong>
    </Text>
    <Text :style="textStyle">
      {{ updateBody }}
    </Text>
    <Section :style="actionsStyle">
      <Button :href="url" :style="buttonStyle">
        Voir le projet
      </Button>
      <Button
        v-if="downloadUrl"
        :href="downloadUrl"
        :style="{ ...buttonStyle, backgroundColor: '#2563eb', marginLeft: '12px' }"
      >
        Télécharger l'APK
      </Button>
    </Section>
  </EmailLayout>
</template>
