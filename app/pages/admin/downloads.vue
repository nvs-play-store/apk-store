<script setup lang="ts">
import { useDownloads } from '~/composables/admin/useDownloads'
const { downloadsTree, loading, error, fetchDownloadsTree, totalDownloads } = useDownloads()

const expandedNodes = ref(new Set<string>())

const toggleNode = (type: string, id: number) => {
  const key = `${type}-${id}`
  if (expandedNodes.value.has(key)) {
    expandedNodes.value.delete(key)
  }
  else {
    expandedNodes.value.add(key)
  }
}

const isExpanded = (type: string, id: number) => expandedNodes.value.has(`${type}-${id}`)

const retry = async () => {
  await fetchDownloadsTree()
}

onMounted(async () => {
  await retry()
})

interface DownloadVersion {
  id: number
  name: string
  downloads?: number
  isPrerelease?: boolean
  createdAt: string
}

const sortedVersions = (project: { versions: unknown[] }) =>
  [...(project.versions as DownloadVersion[])].sort(
    (a, b) => (parseInt(String(b.createdAt)) - parseInt(String(a.createdAt)) ? 1 : -1),
  )

const formatNumber = (num: number | string | null | undefined) => {
  if (num === undefined || num === null) return '0'
  const n = parseInt(String(num))
  if (isNaN(n)) return '0'
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M'
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'k'
  return n.toString()
}
</script>

<template>
  <div class="downloads-page">
    <div class="header-summary">
      <div class="summary-card">
        <span class="summary-label">Total des téléchargements</span>
        <h3 class="summary-value">{{ formatNumber(totalDownloads) }}</h3>
      </div>
    </div>
    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement de l'arborescence des téléchargements...</p>
    </div>
    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-primary" @click="retry">Réessayer</button>
    </div>
    <div v-else class="tree-container">
      <div v-for="org in downloadsTree" :key="org.id" class="org-node">
        <div class="node-header org-header" @click="toggleNode('org', org.id)">
          <div class="node-title">
            <svg :class="[{ rotated: isExpanded('org', org.id) }, 'chevron']" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="node-icon"><path d="M3 21h18" /><path d="M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3" /><path d="M19 21V11" /><path d="M5 21V11" /><path d="M14 21V11" /><path d="M10 21V11" /></svg>
            <span class="name">{{ org.name }}</span>
          </div>
          <div class="node-stats">
            <span class="badge">{{ org.projects.length }} projets</span>
            <span class="download-count">{{ formatNumber(org.totalDownloads) }} downloads</span>
          </div>
        </div>
        <div v-if="isExpanded('org', org.id)" class="node-children">
          <div v-if="org.projects.length === 0" class="empty-node">Aucun projet</div>
          <div v-for="project in org.projects" :key="project.id" class="project-node">
            <div class="node-header project-header" @click="toggleNode('project', project.id)">
              <div class="node-title">
                <svg :class="[{ rotated: isExpanded('project', project.id) }, 'chevron']" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="node-icon"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
                <span class="name">{{ project.name }}</span>
              </div>
              <div class="node-stats">
                <span class="badge">{{ project.versions.length }} versions</span>
                <span class="download-count">{{ formatNumber(project.downloads) }} downloads</span>
              </div>
            </div>
            <div v-if="isExpanded('project', project.id)" class="node-children">
              <div v-if="project.versions.length === 0" class="empty-node">Aucune version</div>
              <div
                v-for="version in sortedVersions(project)"
                :key="version.id"
                class="version-node"
              >
                <div class="node-header version-header">
                  <div class="node-title">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="node-icon"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    <span class="name">v{{ version.name }}</span>
                    <span class="download-count">{{ formatNumber(version.downloads) }} downloads</span>
                    <span v-if="version.isPrerelease" class="prerelease-tag">Bêta</span>
                  </div>
                  <div class="node-stats">
                    <span class="date">{{ new Date(version.createdAt).toLocaleDateString() }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="!loading && !error && downloadsTree.length === 0" class="empty-state">
      <p>Aucune organisation disponible.</p>
    </div>
  </div>
</template>

<style scoped>
.downloads-page {
  display:flex;
  flex-direction:column;
  gap:24px;
}
.header-summary {
  display:grid;
  gap:20px;
  grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
}
.summary-card {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
  border-radius:12px;
  display:flex;
  flex-direction:column;
  gap:8px;
  padding:20px;
}
@media(prefers-color-scheme:dark) {
  .summary-card {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
}
.summary-label {
  color:#6b7280;
  font-size:.875rem;
}
.summary-value {
  color:var(--primary);
  font-size:2rem;
  font-weight:700;
  margin:0;
}
.tree-container {
  display:flex;
  flex-direction:column;
  gap:12px;
}
.node-header {
  border-radius:8px;
  cursor:pointer;
  justify-content:space-between;
  padding:12px 16px;
  transition:all .2s;
  -webkit-user-select:none;
  -moz-user-select:none;
  user-select:none;
}
.node-header,.node-title {
  align-items:center;
  display:flex;
}
.node-title {
  gap:10px;
}
.chevron {
  color:#9ca3af;
  transition:transform .2s;
}
.chevron.rotated {
  transform:rotate(90deg);
}
.node-icon {
  color:var(--primary);
}
.name {
  font-weight:600;
}
.node-stats {
  align-items:center;
  display:flex;
  gap:12px;
}
.badge {
  background-color:var(--bg-light);
  border-radius:999px;
  color:#6b7280;
  font-size:.75rem;
  padding:2px 8px;
}
.download-count {
  color:var(--primary);
  font-size:.875rem;
  font-weight:700;
}
.org-header {
  background-color:var(--card-bg-light);
  border:1px solid var(--border-light);
}
.org-header:hover {
  border-color:var(--primary);
}
.node-children {
  display:flex;
  flex-direction:column;
  gap:8px;
  margin-top:4px;
  padding-left:24px;
}
.project-header {
  background-color:#6366f10d;
  border:1px solid transparent;
}
.project-header:hover {
  background-color:#6366f11a;
  border-color:#6366f133;
}
.version-header {
  background-color:transparent;
  cursor:default;
  opacity:.8;
  padding:8px 12px;
}
.version-header .name {
  font-size:.9rem;
  font-weight:500;
}
.prerelease-tag {
  background-color:#fef3c7;
  border-radius:4px;
  color:#92400e;
  font-size:.7rem;
  font-weight:700;
  padding:1px 6px;
  text-transform:uppercase;
}
.date {
  color:#9ca3af;
  font-size:.75rem;
}
.empty-node {
  color:#9ca3af;
  font-size:.85rem;
  font-style:italic;
  padding:8px 16px;
}
@media(prefers-color-scheme:dark) {
  .org-header {
    background-color:var(--card-bg-dark);
    border-color:var(--border-dark);
  }
  .badge {
    background-color:#1f2937;
    color:#9ca3af;
  }
  .project-header {
    background-color:#6366f11a;
  }
  .prerelease-tag {
    background-color:#78350f;
    color:#fcd34d;
  }
}
.error-state,.loading-state {
  align-items:center;
  color:#6b7280;
  display:flex;
  flex-direction:column;
  gap:16px;
  justify-content:center;
  padding:64px;
  text-align:center;
}
.loader {
  animation:spin-0a0178a9 1s ease-in-out infinite;
  border:3px solid var(--border-light);
  border-radius:50%;
  border-top-color:var(--primary);
  height:40px;
  width:40px;
}
@keyframes spin-0a0178a9 {
  to {
    transform:rotate(1turn);
  }
}
.btn-primary {
  background-color:var(--primary);
  border:none;
  border-radius:8px;
  color:#fff;
  cursor:pointer;
  font-weight:500;
  padding:8px 16px;
}
.empty-state {
  color:#6b7280;
  padding:48px;
  text-align:center;
}
</style>
