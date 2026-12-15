<script setup lang="ts">
import { Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

defineProps<{
  code: string
}>()

const textStyle = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#111',
  margin: '16px 0',
}

const codeBoxStyle = {
  backgroundColor: '#f4f4f4',
  borderRadius: '8px',
  padding: '24px',
  textAlign: 'center' as const,
  margin: '32px 0',
}

const codeStyle = {
  fontSize: '32px',
  fontWeight: 'bold',
  letterSpacing: '8px',
  color: '#2563eb',
  margin: '0',
}
</script>

<template>
  <EmailLayout title="Votre code de vérification">
    <Text :style="textStyle">
      Bonjour,
    </Text>
    <Text :style="textStyle">
      Vous avez demandé un code de vérification pour envoyer un message via notre formulaire de contact.
    </Text>
    <Section :style="codeBoxStyle">
      <Text :style="codeStyle">
        {{ code }}
      </Text>
    </Section>
    <Text :style="textStyle">
      Ce code est valable pendant 10 minutes. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet e-mail.
    </Text>
  </EmailLayout>
</template>
