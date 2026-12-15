const allowed = new Set([
  'public:read',
  'org:read',
  'org:admin',
  'project:write',
  'apk:write',
  'notifications:read',
])

export function normalizeScope(scope: string): string {
  const parts = scope.split(' ').map((s) => s.trim()).filter(Boolean)
  const norm = Array.from(new Set(parts.filter((p) => allowed.has(p)))).sort()
  return norm.join(' ')
}
