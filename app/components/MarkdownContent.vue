<script setup lang="ts">
import { marked } from 'marked'

const props = defineProps<{ source?: string | null }>()

const html = computed(() => {
  if (!props.source) return ''
  const renderer = new marked.Renderer()
  // HTML brut échappé : seul le markdown est interprété
  renderer.html = ({ text }) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return marked.parse(props.source, { renderer, breaks: true }) as string
})
</script>

<template>
  <div class="markdown-content" v-html="html" />
</template>

<style scoped>
.markdown-content { color: inherit; line-height: 1.6; word-break: break-word; }
.markdown-content :deep(h1), .markdown-content :deep(h2), .markdown-content :deep(h3) { color: var(--text-color, #fff); margin: .8em 0 .4em; }
.markdown-content :deep(p) { margin: .5em 0; }
.markdown-content :deep(ul), .markdown-content :deep(ol) { padding-left: 1.4em; margin: .5em 0; }
.markdown-content :deep(code) { background: rgba(255,255,255,.08); padding: .1em .35em; border-radius: 6px; }
.markdown-content :deep(pre) { background: rgba(0,0,0,.35); padding: 12px; border-radius: 10px; overflow-x: auto; }
.markdown-content :deep(a) { color: #a78bfa; }
.markdown-content :deep(blockquote) { border-left: 3px solid #7c3aed; margin: .5em 0; padding-left: 12px; opacity: .85; }
</style>
