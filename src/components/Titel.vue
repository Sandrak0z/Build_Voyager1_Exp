<template>
  <div class="titel">
    <canvas ref="canvas" class="canvas"></canvas>
    <div v-if="toonBlok" class="blok">
      <p class="ondertitel">The farthest journey in human history</p>
      <button class="knop" @click="emit('klaar')">
        <span>Druk op Enter</span>
        <span class="cirkel">→</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
const emit = defineEmits(['klaar'])
const canvas = ref(null)
const toonBlok = ref(false)
let ctx, deeltjes = [], animId, blokTimer, start = 0, muisX = -9999, muisY = -9999, weg = false

async function opbouwen() {
  await document.fonts.load('800 100px "Bricolage Grotesque"')
  if (weg || !canvas.value) return
  const br = canvas.value.clientWidth
  const ho = canvas.value.clientHeight
  const ratio = Math.min(window.devicePixelRatio, 2)
  canvas.value.width = br * ratio
  canvas.value.height = ho * ratio
  ctx = canvas.value.getContext('2d')
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  const stap = br < 700 ? 4 : 5
  const verborgen = document.createElement('canvas')
  verborgen.width = br
  verborgen.height = ho
  const vc = verborgen.getContext('2d')
  const grootte = Math.min(br * 0.15, 190)
  vc.font = `800 ${grootte}px "Bricolage Grotesque"`
  vc.fillStyle = '#fff'
  vc.textAlign = 'center'
  vc.textBaseline = 'middle'
  vc.fillText('VOYAGER I', br / 2, ho / 2 - grootte * 0.1)
  const data = vc.getImageData(0, 0, br, ho).data
  deeltjes = []
  for (let y = 0; y < ho; y += stap) {
    for (let x = 0; x < br; x += stap) {
      if (data[(y * br + x) * 4 + 3] > 128) {
        const hoek = Math.random() * Math.PI * 2
        const afstand = Math.max(br, ho) * (0.4 + Math.random() * 0.8)
        deeltjes.push({
          x: br / 2 + Math.cos(hoek) * afstand, y: ho / 2 + Math.sin(hoek) * afstand,
          vx: 0, vy: 0, tx: x, ty: y, r: 0.9 + Math.random() * 1.3,
          vertraging: Math.random() * 1.6, fase: Math.random() * Math.PI * 2, goud: Math.random() < 0.12
        })
      }
    }
  }
  start = performance.now()
}

function teken() {
  animId = requestAnimationFrame(teken)
  if (!ctx) return
  const tijd = performance.now() - start
  ctx.clearRect(0, 0, canvas.value.clientWidth, canvas.value.clientHeight)
  for (const d of deeltjes) {
    if (tijd > d.vertraging * 1000) {
      const zweefX = Math.sin(tijd / 900 + d.fase) * 1.2
      const zweefY = Math.cos(tijd / 1100 + d.fase) * 1.2
      d.vx += (d.tx + zweefX - d.x) * 0.012
      d.vy += (d.ty + zweefY - d.y) * 0.012
      const dx = d.x - muisX
      const dy = d.y - muisY
      const afstand = Math.hypot(dx, dy)
      if (afstand < 110) {
        const duw = (110 - afstand) / 110 * 3.2
        d.vx += (dx / afstand) * duw
        d.vy += (dy / afstand) * duw
      }
      d.vx *= 0.88
      d.vy *= 0.88
      d.x += d.vx
      d.y += d.vy
    }
    const alfa = 0.55 + Math.sin(tijd / 500 + d.fase) * 0.35
    ctx.fillStyle = d.goud ? `rgba(245,197,66,${alfa})` : `rgba(240,244,255,${alfa})`
    ctx.beginPath()
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function beweeg(e) {
  muisX = e.clientX
  muisY = e.clientY
}

function toets(e) {
  if (e.key === 'Enter' && toonBlok.value) emit('klaar')
}

onMounted(async () => {
  window.addEventListener('resize', opbouwen)
  window.addEventListener('pointermove', beweeg)
  window.addEventListener('keydown', toets)
  await opbouwen()
  if (weg) return
  blokTimer = setTimeout(() => { toonBlok.value = true }, 3400)
  animId = requestAnimationFrame(teken)
})

onBeforeUnmount(() => {
  weg = true
  cancelAnimationFrame(animId)
  clearTimeout(blokTimer)
  window.removeEventListener('resize', opbouwen)
  window.removeEventListener('pointermove', beweeg)
  window.removeEventListener('keydown', toets)
})
</script>

<style scoped>
.titel { position: fixed; inset: 0; z-index: 30; background: radial-gradient(ellipse at 50% 55%, #111826, #04060c 70%); }
.canvas { width: 100%; height: 100%; display: block; }
.blok { position: absolute; left: 50%; bottom: 11vh; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 26px; text-align: center; animation: verschijn 1.2s; }
@keyframes verschijn { from { opacity: 0; } to { opacity: 1; } }
.ondertitel { font-family: "Chakra Petch"; font-size: clamp(12px, 1.6vw, 18px); letter-spacing: .14em; text-transform: uppercase; color: #f2f2f2; }
.knop { display: flex; align-items: center; gap: 18px; background: transparent; border: 0; padding: 0; color: #f2f2f2; font-family: "Chakra Petch"; font-weight: 400; font-size: 13px; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }
.cirkel { width: 54px; height: 54px; border: 1px solid #f5c542; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 18px rgba(245, 197, 66, .35), inset 0 0 12px rgba(245, 197, 66, .2); animation: puls 2.4s ease-in-out infinite; }
@keyframes puls { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
</style>
