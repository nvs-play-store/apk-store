<script lang="ts">
export const subject = 'APK Store - Changement de rôle'
</script>

<script setup lang="ts">
import { Button, Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

defineProps<{
  organization: string
  role: string
}>()

const textStyle = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#111',
  margin: '16px 0',
}

const badgeStyle = {
  background: 'rgba(124, 58, 237, 0.1)',
  borderRadius: '12px',
  padding: '4px 20px',
  margin: '24px 0',
  border: '1px solid rgba(124, 58, 237, 0.2)',
  textAlign: 'center' as const,
}

const badgeTextStyle = {
  color: '#7c3aed',
  fontSize: '16px',
  margin: '8px 0',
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
  <EmailLayout :title="`Changement de rôle sur ${organization}`">
    <Text :style="textStyle">
      Félicitation, un nouveau rôle vous a été attribué sur l'organisation <strong>{{ organization }}</strong>.
    </Text>
    <Section :style="badgeStyle">
      <Text :style="badgeTextStyle">
        Votre nouveau rôle : <strong>{{ role }}</strong>
      </Text>
    </Section>
    <Text :style="textStyle">
      Ce changement peut affecter vos permissions d'accès aux projets et aux fonctionnalités de gestion.
    </Text>
    <Section :style="actionsStyle">
      <Button href="https://apk-store.nicolas-choquet.fr/dashboard" :style="buttonStyle">
        Accéder à l'organisation
      </Button>
    </Section>
  </EmailLayout>
</template>
