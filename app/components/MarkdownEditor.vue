<script setup lang="ts">
const model = defineModel<string>({ default: '' })
const textarea = ref<HTMLTextAreaElement | null>(null)

function wrap(before: string, after = before, placeholder = 'texte') {
  const el = textarea.value
  if (!el) return
  const start = el.selectionStart, end = el.selectionEnd
  const selected = model.value.slice(start, end) || placeholder
  model.value = model.value.slice(0, start) + before + selected + after + model.value.slice(end)
  nextTick(() => { el.focus(); el.setSelectionRange(start + before.length, start + before.length + selected.length) })
}
function linePrefix(prefix: string) {
  const el = textarea.value
  if (!el) return
  const start = model.value.lastIndexOf('\n', el.selectionStart - 1) + 1
  model.value = model.value.slice(0, start) + prefix + model.value.slice(start)
  nextTick(() => el.focus())
}
</script>

<template>
  <div class="md-editor">
    <div class="md-toolbar">
      <button type="button" title="Gras" @click="wrap('**')"><strong>B</strong></button>
      <button type="button" title="Italique" @click="wrap('*')"><em>I</em></button>
      <button type="button" title="Titre" @click="linePrefix('## ')">H2</button>
      <button type="button" title="Liste" @click="linePrefix('- ')">• Liste</button>
      <button type="button" title="Liste numérotée" @click="linePrefix('1. ')">1. Liste</button>
      <button type="button" title="Code" @click="wrap('`')">&lt;/&gt;</button>
      <button type="button" title="Lien" @click="wrap('[', '](https://)', 'lien')">🔗</button>
      <button type="button" title="Citation" @click="linePrefix('> ')">❝</button>
    </div>
    <div class="md-panes">
      <textarea ref="textarea" v-model="model" class="md-input" rows="10" placeholder="Changelog en markdown…" />
      <div class="md-preview">
        <MarkdownContent :source="model" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.md-editor { border: 1px solid var(--border-color, #333); border-radius: 12px; overflow: hidden; }
.md-toolbar { display: flex; gap: 4px; flex-wrap: wrap; padding: 6px; background: rgba(255,255,255,.04); }
.md-toolbar button { background: var(--card-bg); color: var(--primary-color); border: 1px solid var(--border-color); border-radius: 8px; padding: 6px 12px; cursor: pointer; font-size: 14px; font-weight: 700; transition: all .2s; }
.md-toolbar button:hover { background: var(--border-color); }
.md-panes { display: grid; grid-template-columns: 1fr 1fr; }
@media (max-width: 700px) { .md-panes { grid-template-columns: 1fr; } }
.md-input { background: transparent; color: inherit; border: 0; padding: 12px; resize: vertical; font-family: monospace; }
.md-preview { padding: 12px; border-left: 1px solid var(--border-color, #333); overflow-y: auto; }
</style>
