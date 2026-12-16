<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'

interface Me {
  firstName?: string
  lastName?: string
  email?: string
  isSuperAdmin?: boolean
  mustChangePassword?: boolean
}

interface NavLink {
  to: string
  label: string
}

const auth = useAuth()
const isAuthed = computed(() => auth.isAuthenticated.value)
const $styles = useCssModule()

const { data: me, refresh } = await useFetch<Me | null>('/api/me', {
  // ne pas spammer si non connecté
  immediate: false,
  headers: computed(() => ({ Authorization: `Bearer ${auth.getAccessToken()}` })),
})

const router = useRouter()
const route = useRoute()

const showDropdown = ref(false)
const showMoreDropdown = ref(false)
const navContainer = ref<HTMLElement | null>(null)
const moreMenuDropdown = ref<HTMLElement | null>(null)
const dropdownStyle = ref<Record<string, string>>({})

const navLinks = ref<NavLink[]>([
  { to: '/', label: 'Accueil' },
  { to: '/apps', label: 'Catalogue' },
  { to: '/contact', label: 'Contact' },
])
const visibleLinks = ref<NavLink[]>([...navLinks.value])
const hiddenLinks = ref<NavLink[]>([])

function updateNav() {
  if (!navContainer.value) return
  const container = navContainer.value
  const containerWidth = container.offsetWidth

  if (hiddenLinks.value.length > 0) {
    visibleLinks.value = [...navLinks.value]
    hiddenLinks.value = []
    nextTick(() => {
      nextTick(() => {
        if (!navContainer.value) return
        calculateVisibleLinks(navContainer.value, navContainer.value.offsetWidth)
      })
    })
  }
  else {
    calculateVisibleLinks(container, containerWidth)
  }
}

function handleNavLinkClick() {
  showMoreDropdown.value = false
  updateNav()
}

function calculateVisibleLinks(container: HTMLElement, containerWidth: number) {
  const items = Array.from(container.querySelectorAll<HTMLElement>(`.${$styles.navLink}`))
  let currentWidth = 0
  const moreButtonWidth = 60
  const newVisible: NavLink[] = []
  const newHidden: NavLink[] = []

  for (let i = 0; i < navLinks.value.length; i++) {
    const item = items[i]
    if (!item) {
      newVisible.push(navLinks.value[i]!)
      continue
    }

    const itemWidth = item.offsetWidth + 12
    const isLast = i === navLinks.value.length - 1
    const totalWidthWithThisItem = currentWidth + itemWidth

    if (isLast) {
      if (totalWidthWithThisItem <= containerWidth) {
        newVisible.push(navLinks.value[i]!)
      }
      else {
        newHidden.push(navLinks.value[i]!)
      }
    }
    else {
      if (totalWidthWithThisItem + moreButtonWidth <= containerWidth) {
        newVisible.push(navLinks.value[i]!)
        currentWidth += itemWidth
      }
      else {
        newHidden.push(...navLinks.value.slice(i))
        break
      }
    }
  }

  if (newVisible.length === 0 && navLinks.value.length > 0 && containerWidth > 50) {
    newVisible.push(navLinks.value[0]!)
    if (navLinks.value.length > 1) {
      newHidden.push(...navLinks.value.slice(1))
    }
    else {
      newHidden.length = 0
    }
  }

  visibleLinks.value = newVisible
  hiddenLinks.value = newHidden
}

function updateDropdownPosition() {
  if (showMoreDropdown.value && moreMenuDropdown.value) {
    dropdownStyle.value = {
      position: 'fixed',
      top: '0',
      left: '0',
      visibility: 'hidden',
      display: 'block',
    }

    nextTick(() => {
      if (!moreMenuDropdown.value || !navContainer.value) return

      const dropdown = moreMenuDropdown.value
      const parent = dropdown.parentElement
      if (!parent) return

      const parentRect = parent.getBoundingClientRect()
      const top = parentRect.bottom + 8
      const left = 5

      dropdownStyle.value = {
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        minWidth: '180px',
        maxWidth: 'calc(100vw - 10px)',
        visibility: 'visible',
        display: 'block',
      }
    })
  }
}

watch(showMoreDropdown, (val) => {
  if (val) {
    updateDropdownPosition()
  }
})

onMounted(() => {
  updateNav()

  const resizeObserver = new ResizeObserver(() => {
    updateNav()
    updateDropdownPosition()
  })

  if (navContainer.value) {
    resizeObserver.observe(navContainer.value)
  }

  window.addEventListener('click', (event) => {
    const target = event.target as HTMLElement
    if (showDropdown.value && !target.closest(`.${$styles.userMenuContainer}`)) {
      showDropdown.value = false
    }
    if (showMoreDropdown.value && !target.closest(`.${$styles.moreMenuContainer}`)) {
      showMoreDropdown.value = false
    }
  })
})

async function handleLogout() {
  await auth.logout()
  me.value = null
  showDropdown.value = false
  await router.push('/')
}

let loadingMe = false
async function loadMe() {
  if (loadingMe || me.value) return
  loadingMe = true
  try {
    // Token expiré : le rafraîchir avant l'appel, sinon Bearer null -> 401.
    // Serveur en redémarrage : réessayer quelques fois au lieu
    // d'afficher « Compte » comme si on était déconnecté.
    for (let attempt = 0; attempt < 6 && !me.value; attempt++) {
      if (attempt > 0) await new Promise(r => setTimeout(r, 2000))
      await auth.ensureAccessToken()
      await refresh()
    }
  } finally {
    loadingMe = false
  }
}

watchEffect(() => {
  if (isAuthed.value) {
    if (!me.value) loadMe()
  }
  else {
    me.value = null
  }
})

watch(me, (user) => {
  if (user?.mustChangePassword && route.path !== '/' && route.path !== '/change-password') {
    router.push('/')
  }
  if (user && !user.mustChangePassword) {
    updateNav()
  }
}, { immediate: true })

const dropdownMoreMenuItems = useTemplateRef<HTMLElement>('moreMenuDropdown')
const dropdownProfile = useTemplateRef<HTMLElement>('profile')

onClickOutside(dropdownMoreMenuItems, () => {
  showMoreDropdown.value = false
})

onClickOutside(dropdownProfile, () => {
  showDropdown.value = false
})

const isOnline = ref(true)
if (import.meta.client) {
  isOnline.value = navigator.onLine
  window.addEventListener('online', () => (isOnline.value = true))
  window.addEventListener('offline', () => (isOnline.value = false))
}
</script>

<template>
  <div :class="$style.shell">
    <div v-if="!isOnline" :class="$style.offlineBanner">
      Vous êtes actuellement hors connexion. Vos modifications seront synchronisées une fois en ligne.
    </div>
    <header :class="$style.header">
      <div :class="$style.inner">
        <NuxtLink :class="$style.brand" to="/">
          <img src="/logo.png" alt="logo" :class="$style.logoDesktop">
          <img src="/favicon.ico" alt="logo" :class="$style.logoMobile">
        </NuxtLink>

        <nav ref="navContainer" :class="$style.nav">
          <template v-if="!me?.mustChangePassword">
            <NuxtLink
              v-for="link in visibleLinks"
              :key="link.to"
              :class="$style.navLink"
              :to="link.to"
              @click="handleNavLinkClick"
            >
              {{ link.label }}
            </NuxtLink>

            <div v-if="hiddenLinks.length > 0" :class="$style.moreMenuContainer">
              <button :class="$style.navLink" @click.stop="showMoreDropdown = !showMoreDropdown">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  :style="{
                    marginLeft: '4px',
                    transform: showMoreDropdown ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s',
                  }"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              <Transition name="fade">
                <div
                  v-if="showMoreDropdown"
                  ref="moreMenuDropdown"
                  :class="$style.moreDropdownMenu"
                  :style="dropdownStyle"
                >
                  <NuxtLink
                    v-for="link in hiddenLinks"
                    :key="link.to"
                    :to="link.to"
                    :class="$style.dropdownItem"
                    @click="handleNavLinkClick"
                  >
                    {{ link.label }}
                  </NuxtLink>
                </div>
              </Transition>
            </div>
          </template>
        </nav>

        <div :class="$style.actions">
          <NuxtLink v-if="!isAuthed" :class="$style.primaryBtn" to="/login">
            Connexion
          </NuxtLink>
          <div v-else :class="$style.userMenuContainer">
            <div :class="$style.userBtnGroup">
              <NuxtLink :class="$style.userBtn" to="/dashboard">
                <span :class="$style.userDot" />
                <span :class="$style.userText">{{ me?.firstName && me?.lastName ? `${me.firstName} ${me.lastName}` : 'Compte' }}</span>
              </NuxtLink>
              <button :class="$style.dropdownToggle" @click.stop="showDropdown = !showDropdown">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            <Transition name="fade">
              <div v-if="showDropdown" ref="profile" :class="$style.dropdownMenu">
                <template v-if="!me?.mustChangePassword">
                  <NuxtLink to="/dashboard" :class="$style.dropdownItem" @click="showDropdown = false">
                    Dashboard
                  </NuxtLink>
                  <NuxtLink v-if="me?.isSuperAdmin" to="/admin" :class="$style.dropdownItem" @click="showDropdown = false">
                    Administration
                  </NuxtLink>
                  <NuxtLink to="/change-password" :class="$style.dropdownItem" @click="showDropdown = false">
                    Changer mon mot de passe
                  </NuxtLink>
                  <div :class="$style.dropdownDivider" />
                </template>
                <button :class="$style.dropdownItem" @click="handleLogout">
                  Se déconnecter
                </button>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </header>

    <main :class="$style.main">
      <slot />
    </main>
  </div>
</template>

<style module>
.offlineBanner {
  background-color:#ff9800;
  color:#fff;
  font-size:.875rem;
  padding:.5rem;
  text-align:center;
  width:100%;
}
.shell {
  background:radial-gradient(900px 500px at 20% 0,var(--accent-glow),transparent 60%),radial-gradient(700px 450px at 90% 20%,var(--accent-glow-secondary),transparent 55%),var(--bg-color);
  min-height:100vh;
}
.header {
  -webkit-backdrop-filter:blur(10px);
  backdrop-filter:blur(10px);
  background:var(--header-bg);
  border-bottom:1px solid var(--border-color);
  position:sticky;
  top:0;
  z-index:20;
}
.inner {
  align-items:center;
  display:flex;
  gap:14px;
  justify-content:space-between;
  margin:0 auto;
  max-width:1100px;
  padding:12px 18px;
}
.brand {
  align-items:center;
  color:var(--text-color);
  display:inline-flex;
  flex-shrink:0;
  font-weight:850;
  gap:10px;
  letter-spacing:-.3px;
  text-decoration:none;
}
.logoDesktop {
  display:block;
  height:25px;
}
.logoMobile {
  display:none;
  height:25px;
}
@media(max-width:640px) {
  .logoDesktop {
    display:none;
  }
  .logoMobile {
    display:block;
  }
}
.nav {
  align-items:center;
  display:flex;
  flex:1;
  gap:5px;
}
.navLink {
  align-items:center;
  background:transparent;
  border:none;
  border-radius:10px;
  color:var(--text-muted);
  cursor:pointer;
  display:inline-flex;
  font-family:inherit;
  font-size:13px;
  font-weight:650;
  padding:8px;
  text-decoration:none;
  white-space:nowrap;
}
.navLink:hover {
  background:var(--border-color);
}
.actions {
  align-items:center;
  display:flex;
  flex-shrink:0;
  gap:10px;
  position:relative;
}
.primaryBtn {
  background:var(--text-color);
  border:1px solid var(--border-color);
  border-radius:12px;
  color:var(--bg-color);
  justify-content:center;
}
.primaryBtn,.userBtn {
  align-items:center;
  display:inline-flex;
  font-size:13px;
  font-weight:750;
  padding:10px 12px;
  text-decoration:none;
}
.userBtn {
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:12px 0 0 12px;
  border-right:none;
  color:var(--text-color);
  gap:10px;
}
.moreDropdownMenu {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:12px;
  box-shadow:0 10px 25px #0000001a;
  left:5px;
  margin-top:5px;
  max-width:calc(100vw - 10px);
  min-width:180px;
  overflow-x:hidden;
  padding:6px;
  position:fixed;
  z-index:100;
}
.userBtnGroup {
  align-items:stretch;
  display:flex;
}
.dropdownToggle {
  align-items:center;
  background:var(--header-bg);
  border:1px solid var(--border-color);
  border-radius:0 12px 12px 0;
  color:var(--text-color);
  cursor:pointer;
  display:flex;
  justify-content:center;
  padding:0 10px;
}
.dropdownToggle:hover {
  background:var(--border-color);
}
.dropdownMenu {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:12px;
  box-shadow:0 10px 25px #0000001a;
  min-width:180px;
  padding:6px;
  position:absolute;
  right:0;
  top:calc(100% + 8px);
  z-index:100;
}
.dropdownItem {
  background:transparent;
  border:none;
  border-radius:8px;
  color:var(--text-color);
  cursor:pointer;
  display:block;
  font-size:13px;
  font-weight:600;
  overflow:hidden;
  padding:10px 12px;
  text-align:left;
  text-decoration:none;
  text-overflow:ellipsis;
  white-space:nowrap;
  width:100%;
}
.dropdownItem:hover {
  background:var(--accent-glow);
  color:var(--primary-color);
}
.dropdownDivider {
  background:var(--border-color);
  height:1px;
  margin:4px 6px;
}
.userDot {
  background:var(--primary-color);
  border-radius:999px;
  box-shadow:0 0 0 4px var(--accent-glow);
  height:10px;
  width:10px;
}
.main {
  padding:0;
}
</style>

<style>
.fade-enter-active,.fade-leave-active {
  transition:opacity .2s;
}
.fade-enter-from,.fade-leave-to {
  opacity:0;
}
</style>
