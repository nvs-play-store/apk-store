import { render } from '@vue-email/render'
import type { Component } from 'vue'

/**
 * Rend un composant mail (app/mails/*.vue) en versions HTML et texte brut,
 * prêtes à passer à sendEmail côté serveur.
 */
export const getMailTemplates = async (
  component: Component,
  props: Record<string, unknown>,
): Promise<{ html: string, text: string }> => {
  const html = await render(component, props, { pretty: true })
  const text = await render(component, props, { plainText: true })
  return { html, text }
}
