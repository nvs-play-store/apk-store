<script lang="ts">
export const subject = 'Code de confirmation - Changement de mot de passe'
</script>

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

const codeContainerStyle = {
  background: '#f3f4f6',
  borderRadius: '12px',
  padding: '24px',
  margin: '24px 0',
  textAlign: 'center' as const,
  border: '1px solid rgba(17, 17, 17, 0.05)',
}

const codeStyle = {
  fontSize: '32px',
  fontWeight: '800',
  letterSpacing: '4px',
  color: '#7c3aed',
  fontFamily: 'monospace',
  margin: '0',
}

const footerNoteStyle = {
  fontSize: '14px',
  color: '#666',
  marginTop: '24px',
  fontStyle: 'italic',
}
</script>

<template>
  <EmailLayout title="Changement de mot de passe">
    <Text :style="textStyle">
      Bonjour,
    </Text>
    <Text :style="textStyle">
      Vous avez initié un changement de mot de passe sur votre compte APK Store.
    </Text>
    <Text :style="textStyle">
      Veuillez saisir le code de confirmation suivant pour valider l'opération :
    </Text>
    <Section :style="codeContainerStyle">
      <Text :style="codeStyle">
        {{ code }}
      </Text>
    </Section>
    <Text :style="footerNoteStyle">
      Ce code est valable pendant 15 minutes. Si vous n'êtes pas à l'origine de cette demande, veuillez sécuriser votre compte ou contacter un administrateur.
    </Text>
  </EmailLayout>
</template>
