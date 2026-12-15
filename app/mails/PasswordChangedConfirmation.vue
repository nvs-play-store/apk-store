<script lang="ts">
export const subject = 'APK Store - Votre mot de passe a été modifié'
</script>

<script setup lang="ts">
import { Button, Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

defineProps<{
  firstName: string
}>()

const textStyle = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#111',
  margin: '16px 0',
}

const infoBoxStyle = {
  background: '#fef2f2',
  borderRadius: '12px',
  padding: '16px',
  marginTop: '24px',
  borderLeft: '4px solid #b91c1c',
}

const infoTextStyle = {
  fontSize: '14px',
  color: '#991b1b',
  margin: '0',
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
  <EmailLayout title="Sécurité : Mot de passe modifié">
    <Text :style="textStyle">
      Bonjour {{ firstName }},
    </Text>
    <Text :style="textStyle">
      Nous vous informons que le mot de passe de votre compte APK Store vient d'être modifié avec succès.
    </Text>
    <Section :style="infoBoxStyle">
      <Text :style="infoTextStyle">
        <strong>Si vous n'êtes pas à l'origine de cette modification :</strong>
        veuillez réinitialiser votre mot de passe immédiatement et contacter notre support.
      </Text>
    </Section>
    <Section :style="actionsStyle">
      <Button href="https://apk-store.nicolas-choquet.fr/login" :style="buttonStyle">
        Accéder à mon compte
      </Button>
    </Section>
  </EmailLayout>
</template>
