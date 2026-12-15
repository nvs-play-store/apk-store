<script setup lang="ts">
import { Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

defineProps<{
  name: string
  email: string
  subject: string
  message: string
}>()

const textStyle = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#111',
  margin: '16px 0',
}

const labelStyle = {
  fontWeight: 'bold',
  color: '#666',
  fontSize: '14px',
  textTransform: 'uppercase' as const,
  display: 'block',
  marginBottom: '4px',
}

const valueBoxStyle = {
  backgroundColor: '#f9f9f9',
  border: '1px solid #eee',
  borderRadius: '8px',
  padding: '12px 16px',
  marginBottom: '20px',
}
</script>

<template>
  <EmailLayout title="Nouveau message de contact">
    <Text :style="textStyle">
      Vous avez reçu un nouveau message depuis le formulaire de contact de l'APK Store.
    </Text>
    <Section>
      <Text :style="labelStyle">
        Nom
      </Text>
      <div :style="valueBoxStyle">
        <Text :style="{ ...textStyle, margin: 0 }">
          {{ name }}
        </Text>
      </div>

      <Text :style="labelStyle">
        Email
      </Text>
      <div :style="valueBoxStyle">
        <Text :style="{ ...textStyle, margin: 0 }">
          {{ email }}
        </Text>
      </div>

      <Text :style="labelStyle">
        Sujet
      </Text>
      <div :style="valueBoxStyle">
        <Text :style="{ ...textStyle, margin: 0 }">
          {{ subject }}
        </Text>
      </div>

      <Text :style="labelStyle">
        Message
      </Text>
      <div :style="{ ...valueBoxStyle, whiteSpace: 'pre-wrap' as const }">
        <Text :style="{ ...textStyle, margin: 0 }">
          {{ message }}
        </Text>
      </div>
    </Section>
  </EmailLayout>
</template>
