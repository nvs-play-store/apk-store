const KONAMI_CODE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

export function useKonami() {
  const isGlitched = useState('isGlitched', () => false)
  let index = 0

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      isGlitched.value = false
      return
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
    if (key === KONAMI_CODE[index]) {
      index++
      if (index === KONAMI_CODE.length) {
        isGlitched.value = true
        index = 0
      }
    } else {
      index = key === KONAMI_CODE[0] ? 1 : 0
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
  })

  return { isGlitched }
}
