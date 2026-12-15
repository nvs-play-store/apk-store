<script lang="ts">
export const subject = 'Réinitialisation de votre mot de passe'
</script>

<script setup lang="ts">
import { Button, Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

defineProps<{
  url: string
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
  backgroundColor: '#7c3aed',
  borderRadius: '10px',
  color: '#fff',
  fontSize: '14px',
  fontWeight: '700',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 24px',
}

const footerNoteStyle = {
  fontSize: '14px',
  color: '#666',
  marginTop: '24px',
  fontStyle: 'italic',
}
</script>

<template>
  <EmailLayout title="Mot de passe oublié ?">
    <Text :style="textStyle">
      Bonjour,
    </Text>
    <Text :style="textStyle">
      Vous avez demandé la réinitialisation de votre mot de passe pour votre compte APK Store.
    </Text>
    <Text :style="textStyle">
      Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe :
    </Text>
    <Section :style="actionsStyle">
      <Button :href="url" :style="buttonStyle">
        Réinitialiser mon mot de passe
      </Button>
    </Section>
    <Text :style="footerNoteStyle">
      Ce lien est valable pendant 1 heure. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet e-mail en toute sécurité.
    </Text>
  </EmailLayout>
</template>
