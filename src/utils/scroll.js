import { ref, onMounted, onUnmounted } from 'vue'
export function gebruikScroll(snelheid = 0.0007, bijEinde = () => {}) {
  const voortgang = ref(0)
  const glad = ref(0)
  let lastY = 0
  let eindAufgerafen = false
  let eindTimer = null
  let frameId = null
  const handleWheel = (e) => {
    e.preventDefault()
    voortgang.value = Math.max(0, Math.min(1, voortgang.value + e.deltaY * snelheid))
  }
  const handleTouchStart = (e) => {
    lastY = e.touches[0].clientY
  }
  const handleTouchMove = (e) => {
    const currentY = e.touches[0].clientY
    const delta = (lastY - currentY) * snelheid * 3
    voortgang.value = Math.max(0, Math.min(1, voortgang.value + delta))
    lastY = currentY
  }
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') voortgang.value = Math.max(0, Math.min(1, voortgang.value + 0.04))
    else if (e.key === 'ArrowUp') voortgang.value = Math.max(0, Math.min(1, voortgang.value - 0.04))
  }
  const updateGlad = () => {
    if (voortgang.value === 1 && !eindAufgerafen) {
      eindAufgerafen = true
      eindTimer = setTimeout(() => { bijEinde() }, 900)
    } else if (voortgang.value < 1) {
      eindAufgerafen = false
      if (eindTimer) clearTimeout(eindTimer)
    }
    glad.value += (voortgang.value - glad.value) * 0.08
    frameId = requestAnimationFrame(updateGlad)
  }
  onMounted(() => {
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('touchstart', handleTouchStart)
    window.addEventListener('touchmove', handleTouchMove)
    window.addEventListener('keydown', handleKeyDown)
    frameId = requestAnimationFrame(updateGlad)
  })
  onUnmounted(() => {
    window.removeEventListener('wheel', handleWheel)
    window.removeEventListener('touchstart', handleTouchStart)
    window.removeEventListener('touchmove', handleTouchMove)
    window.removeEventListener('keydown', handleKeyDown)
    if (frameId) cancelAnimationFrame(frameId)
    if (eindTimer) clearTimeout(eindTimer)
  })
  return { voortgang, glad }
}
