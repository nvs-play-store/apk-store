<script lang="ts">
export const subject = 'Bienvenue sur APK Store !'
</script>

<script setup lang="ts">
import { Button, Section, Text } from '@vue-email/components'
import EmailLayout from './EmailLayout.vue'

// Ne jamais afficher le mot de passe en clair dans un email : masqué par des *
const props = defineProps<{ email: string; password: string; mainMessage?: string; endMessage?: string }>()
const maskedPassword = '*'.repeat(props.password?.length ?? 0)
const mainMessage = props.mainMessage ?? 'vous venez de créer votre première organisation et de vous inscrire'
const email = props.email
const endMessage = props.endMessage

const textStyle = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#111',
  margin: '16px 0',
}

const cardStyle = {
  background: '#f9f9f9',
  borderRadius: '12px',
  padding: '20px',
  margin: '24px 0',
  border: '1px solid rgba(17, 17, 17, 0.05)',
}

const credentialsStyle = {
  marginTop: '16px',
}

const credentialItemStyle = {
  fontSize: '14px',
  margin: '8px 0',
  color: '#111',
}

const codeStyle = {
  background: '#eee',
  padding: '2px 6px',
  borderRadius: '4px',
  fontFamily: 'monospace',
}

const warningStyle = {
  color: '#b91c1c',
  fontSize: '14px',
  fontWeight: '600',
  background: '#fef2f2',
  padding: '12px',
  borderRadius: '8px',
  borderLeft: '4px solid #b91c1c',
  margin: '24px 0',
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
  <EmailLayout title="Bienvenue sur APK Store !">
    <Text :style="textStyle">
      Félicitation, {{ mainMessage }}.
    </Text>
    <Section :style="cardStyle">
      <Text :style="textStyle">
        Vous pouvez maintenant vous connecter avec les identifiants suivants :
      </Text>
      <Section :style="credentialsStyle">
        <Text :style="credentialItemStyle">
          <strong>Email :</strong>
          <code :style="codeStyle">{{ email }}</code>
        </Text>
        <Text :style="credentialItemStyle">
          <strong>Mot de passe :</strong>
          <code :style="codeStyle">{{ maskedPassword }}</code>
        </Text>
      </Section>
    </Section>
    <Text v-if="endMessage" :style="warningStyle">
      {{ endMessage }}
    </Text>
    <Section :style="actionsStyle">
      <Button href="https://apk-store.nicolas-choquet.fr/login" :style="buttonStyle">
        Se connecter
      </Button>
    </Section>
  </EmailLayout>
</template>
