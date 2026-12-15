<script setup lang="ts">
const { isGlitched } = useKonami()
const canvas = ref<HTMLCanvasElement | null>(null)
let animationFrameId: ReturnType<typeof setTimeout> | undefined
let ctx: CanvasRenderingContext2D | null = null

const initMatrix = () => {
  if (!canvas.value) return
  ctx = canvas.value.getContext('2d')
  if (!ctx) return

  const updateSize = () => {
    if (!canvas.value) return
    canvas.value.width = window.innerWidth
    canvas.value.height = window.innerHeight
  }
  updateSize()

  const columns = Math.floor(window.innerWidth / 20) + 1
  const ypos = Array(columns).fill(0)

  const handleResize = () => {
    updateSize()
  }
  window.addEventListener('resize', handleResize)

  const matrix = () => {
    if (!ctx || !canvas.value) return
    const width = canvas.value.width
    const height = canvas.value.height
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#0f0'
    ctx.font = '15pt monospace'
    ypos.forEach((y, ind) => {
      const text = String.fromCharCode(Math.floor(Math.random() * 128))
      const x = ind * 20
      ctx!.fillText(text, x, y)
      if (y > 100 + Math.random() * 10000) ypos[ind] = 0
      else ypos[ind] = y + 20
    })
  }

  const animate = () => {
    if (isGlitched.value) {
      matrix()
      animationFrameId = setTimeout(() => {
        requestAnimationFrame(animate)
      }, 50)
    }
  }
  animate()

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })
}

onMounted(() => {
  if (isGlitched.value) initMatrix()
})

watch(isGlitched, (val) => {
  if (val) {
    nextTick(() => {
      initMatrix()
    })
  } else {
    clearTimeout(animationFrameId)
    cancelAnimationFrame(animationFrameId as unknown as number)
  }
})

onUnmounted(() => {
  clearTimeout(animationFrameId)
  cancelAnimationFrame(animationFrameId as unknown as number)
})
</script>

<template>
  <div v-if="isGlitched">
    <div class="glitch-background">
      <canvas ref="canvas" />
    </div>
    <div class="glitch-foreground">
      <div class="crt-overlay" />
      <div class="scanlines" />
    </div>
  </div>
</template>

<style scoped>
.glitch-background {
  background: #000;
  height: 100vh;
  z-index: -1;
}

.glitch-background,
.glitch-foreground {
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  position: fixed;
  width: 100vw;
  will-change: transform;
}

.glitch-foreground {
  z-index: 9999;
}

canvas {
  height: 100%;
  width: 100%;
}

.crt-overlay {
  background:
    radial-gradient(rgba(19, 17, 17, 0) 50%, rgba(0, 0, 0, 0.4)),
    linear-gradient(rgba(19, 17, 17, 0) 50%, rgba(0, 0, 0, 0.2) 0),
    linear-gradient(90deg, rgba(255, 0, 0, 0.08), rgba(0, 255, 0, 0.04), rgba(0, 0, 255, 0.08));
  background-size: 100% 100%, 100% 4px, 3px 100%;
  height: 100%;
  z-index: 2;
}

.crt-overlay,
.scanlines {
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 100%;
}

.scanlines {
  animation: scanline-scroll 6s linear infinite;
  background: linear-gradient(rgba(19, 17, 17, 0), rgba(0, 255, 0, 0.1) 50%, rgba(19, 17, 17, 0));
  background-size: 100% 100px;
  height: 100vh;
  opacity: 0.3;
  z-index: 3;
}

@keyframes scanline-scroll {
  0% {
    transform: translateY(-100%);
  }
  100% {
    transform: translateY(100%);
  }
}

.glitch-foreground::after {
  animation: flicker 0.1s infinite;
  background: rgba(19, 17, 17, 0.1);
  content: ' ';
  display: block;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  z-index: 4;
}

@keyframes flicker {
  0% { opacity: 0.27861; }
  5% { opacity: 0.34769; }
  10% { opacity: 0.23604; }
  15% { opacity: 0.50626; }
  20% { opacity: 0.18128; }
  25% { opacity: 0.53891; }
  30% { opacity: 0.45583; }
  35% { opacity: 0.37807; }
  40% { opacity: 0.26559; }
  45% { opacity: 0.54693; }
  50% { opacity: 0.56019; }
  55% { opacity: 0.08523; }
  60% { opacity: 0.41056; }
  65% { opacity: 0.43437; }
  70% { opacity: 0.55231; }
  75% { opacity: 0.11893; }
  80% { opacity: 0.06711; }
  85% { opacity: 0.03983; }
  90% { opacity: 0.01612; }
  95% { opacity: 0.01083; }
  100% { opacity: 0.01248; }
}

:global(body.glitched) {
  color: #0f0 !important;
  filter: sepia(100%) hue-rotate(90deg) brightness(1.2) contrast(1.2);
  transition: filter 0.5s ease;
}

:global(body.glitched *) {
  color: inherit;
  text-shadow: 0 0 5px #0f0;
}
</style>
