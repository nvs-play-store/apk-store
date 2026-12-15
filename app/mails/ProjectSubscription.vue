<script lang="ts">
export const subject = 'APK Store - Souscription à un projet'
</script>

<script setup lang="ts">
import { Button, Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

defineProps<{
  project: string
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
  <EmailLayout title="Souscription à un projet !">
    <Text :style="textStyle">
      Félicitation, vous avez souscrit au projet <strong>{{ project }}</strong>.
    </Text>
    <Text :style="textStyle">
      Vous recevrez désormais des notifications concernant les nouvelles versions et mises à jour de ce projet.
    </Text>
    <Section :style="actionsStyle">
      <Button href="https://apk-store.nicolas-choquet.fr/dashboard" :style="buttonStyle">
        Voir mon dashboard
      </Button>
    </Section>
  </EmailLayout>
</template>
