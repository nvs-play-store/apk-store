<script lang="ts">
export const subject = 'APK Store - Membre supprimé du projet'
</script>

<script setup lang="ts">
import { Section, Text } from '@vue-email/components'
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

const infoBoxStyle = {
  background: '#f3f4f6',
  borderRadius: '8px',
  padding: '16px',
  marginTop: '24px',
  borderLeft: '4px solid #9ca3af',
}

const infoTextStyle = {
  fontSize: '14px',
  color: '#4b5563',
  margin: '0',
  marginLeft: '10px',
}
</script>

<template>
  <EmailLayout title="Accès au projet révoqué">
    <Text :style="textStyle">
      L'administrateur a mis fin à votre accès au projet <strong>{{ project }}</strong>.
    </Text>
    <Text :style="textStyle">
      Vous ne recevrez plus de notifications pour ce projet et il ne sera plus visible dans votre catalogue personnel.
    </Text>
    <Section :style="infoBoxStyle">
      <Text :style="infoTextStyle">
        Si vous pensez qu'il s'agit d'une erreur, merci de contacter l'administrateur de votre organisation.
      </Text>
    </Section>
  </EmailLayout>
</template>
