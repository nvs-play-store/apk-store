<script setup lang="ts">
import { Body, Container, Font, Head, Hr, Html, Img, Section, Text } from '@vue-email/components'

defineProps<{
  title: string
}>()

const bodyStyle = {
  backgroundColor: '#f9f9f9',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  padding: '40px 0',
}

const containerStyle = {
  maxWidth: '600px',
  margin: '0 auto',
  backgroundColor: '#ffffff',
  borderRadius: '16px',
  border: '1px solid rgba(17, 17, 17, 0.08)',
  overflow: 'hidden',
}

const headerStyle = {
  padding: '24px',
  // background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
  textAlign: 'center' as const,
}

const logoStyle = {
  display: 'inline-block',
  borderRadius: '8px',
  padding: '4px',
}

const contentStyle = {
  padding: '32px',
}

const titleStyle = {
  fontSize: '24px',
  fontWeight: '800',
  margin: '0 0 24px 0',
  color: '#111',
  letterSpacing: '-0.5px',
  lineHeight: '1.2',
}

const hrStyle = {
  borderColor: 'rgba(17, 17, 17, 0.05)',
  margin: '0',
}

const footerStyle = {
  padding: '24px',
  backgroundColor: '#fcfcfc',
  textAlign: 'center' as const,
}

const footerTextStyle = {
  color: '#666',
  fontSize: '12px',
  margin: '4px 0',
}
</script>

<template>
  <Html lang="fr">
    <Head>
      <Font
        font-family="Roboto"
        fallback-font-family="Verdana"
        :font-weight="400"
        font-style="normal"
      />
    </Head>
    <Body :style="bodyStyle">
      <Container :style="containerStyle">
        <Section :style="headerStyle">
          <Img
            src="https://apk-store.nicolas-choquet.fr/logo.png"
            alt="APK Store Logo"
            height="50"
            :style="logoStyle"
          />
        </Section>
        <Section :style="contentStyle">
          <Text :style="titleStyle">
            {{ title }}
          </Text>
          <slot />
        </Section>
        <Hr :style="hrStyle" />
        <Section :style="footerStyle">
          <Text :style="footerTextStyle">
            © 2026 APK Store. Tous droits réservés.
          </Text>
          <Text :style="footerTextStyle">
            Ceci est un message automatique, merci de ne pas y répondre.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
</template>
