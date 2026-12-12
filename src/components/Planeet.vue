<template>
  <div class="planeet">
    <Ruimte :modus="soort" :tol="tol" :camera="camera" :voyager="sonde" :bol="inhoud.bol" />
    <svg class="lijn" viewBox="0 0 902 580" preserveAspectRatio="xMidYMid meet">
      <path class="ideaal" :d="idealePad" />
      <template v-if="!gelukt">
        <path class="eigen" :class="{ goed: opKoers }" :d="eigenPad" />
        <circle class="eindpunt" :class="{ goed: opKoers }" :cx="eind[0]" :cy="eind[1]" r="7" />
      </template>
    </svg>
    <div class="kop">
      <p class="boven">Zwaartekrachtshulp</p>
      <h2>{{ inhoud.kop }}</h2>
      <p class="sub">{{ inhoud.sub }}</p>
    </div>
    <div class="koers">
      <p class="status" :class="{ goed: opKoers || gelukt }">{{ gelukt ? 'Koers vergrendeld' : opKoers ? 'Op koers: houd spatie ingedrukt' : `Nog ${graden}° af` }}</p>
      <div class="balk"><div class="vulling" :style="{ width: vergrendeld * 100 + '%' }"></div></div>
      <p v-if="gelukt" class="uitleg">{{ inhoud.uitleg }}</p>
    </div>
    <Hoogtemeter :waarde="toestand.afstand" eenheid="1000 km" :stap="stap" tekst="Afstand tot planeet" />
    <Sleutels :spatie="true" :pijlen="true" :actief="vast" tekst="Houd de sonde op koers met pijltoetsen + spatie" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'
import Ruimte from './Ruimte.vue'
import Hoogtemeter from './Hoogtemeter.vue'
import Sleutels from './Sleutels.vue'

const props = defineProps({ soort: { type: String, default: 'jupiter' } })
const emit = defineEmits(['klaar'])

const INHOUD = {
  jupiter: {
    datum: '5 MAART 1979',
    kop: 'Jupiter slingert Voyager verder',
    sub: 'Dichtste nadering: ± 349.000 km',
    beginafstand: 2400,
    eindafstand: 349,
    bol: { pos: [6.5, 1.7, -14], schaal: 6.5 },
    uitleg: 'De zwaartekracht van Jupiter slingert Voyager 1 verder, richting Saturnus.'
  },
  saturnus: {
    datum: '12 NOVEMBER 1980',
    kop: 'Saturnus stuurt Voyager verder',
    sub: 'Dichtste nadering: ± 124.000 km',
    beginafstand: 1300,
    eindafstand: 124,
    bol: { pos: [6.2, 1.5, -16], schaal: 3.9 },
    uitleg: 'Saturnus geeft Voyager 1 een laatste zet naar de rand van het zonnestelsel.'
  }
}
const inhoud = computed(() => INHOUD[props.soort])

const teken = () => Math.random() < 0.5 ? -1 : 1
const toestand = reactive({ afstand: inhoud.value.beginafstand, reis: 0 })
const stuur = reactive({ yaw: teken() * (0.5 + Math.random() * 0.35), pitch: teken() * (0.3 + Math.random() * 0.2) })
const vast = ref(false)
const vergrendeld = ref(0)
const gelukt = ref(false)

const afwijking = computed(() => Math.sqrt(stuur.yaw ** 2 + stuur.pitch ** 2))
const opKoers = computed(() => afwijking.value < 0.07)
const graden = computed(() => Math.round(afwijking.value * 180 / Math.PI))
const stap = computed(() => Math.max(10, Math.round(toestand.afstand / 25)))

const camera = { pos: [0, 0, 14], kijk: [0, 0, 0] }
const tol = computed(() => gelukt.value ? 0.25 : 0.12)

const breedte = ref(window.innerWidth)
const hoogte = ref(window.innerHeight)

const A = [305, 330]
const B = [828, 270]
const C = [565, 450]
const idealePad = `M${A} Q${C} ${B}`
const punt = t => [0, 1].map(i => (1 - t) ** 2 * A[i] + 2 * (1 - t) * t * C[i] + t ** 2 * B[i])
const eind = computed(() => [B[0] + stuur.yaw * 190, B[1] + stuur.pitch * 230])
const eigenPad = computed(() => {
  const [ex, ey] = eind.value
  return `M${A} Q${C[0] + (ex - B[0]) * 0.6},${C[1] + (ey - B[1]) * 0.6} ${ex},${ey}`
})
const marker = computed(() => punt(toestand.reis))

const naarWereld = ([x, y]) => {
  const s = Math.min(breedte.value / 902, hoogte.value / 580)
  const px = (breedte.value - 902 * s) / 2 + x * s
  const py = (hoogte.value - 580 * s) / 2 + y * s
  const halfH = 14 * Math.tan(21 * Math.PI / 180)
  const halfB = halfH * (breedte.value / hoogte.value)
  return [(px / breedte.value - 0.5) * 2 * halfB, -(py / hoogte.value - 0.5) * 2 * halfH]
}

const sonde = computed(() => {
  if (!gelukt.value) return { pos: [-5, -0.3, 0], rot: [stuur.pitch, 0.7 + stuur.yaw, 0], schaal: 0.55 }
  const [mx, my] = marker.value
  const [nx, ny] = punt(Math.min(1, toestand.reis + 0.03))
  const hoek = Math.atan2(ny - my, nx - mx)
  const [wx, wy] = naarWereld([mx, my])
  return { pos: [wx, wy, 0], rot: [0.15, 0.5, -hoek * 0.6], schaal: 0.55 - 0.3 * toestand.reis }
})

const ingedrukt = {}
const BLOK = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ']
const bijResize = () => {
  breedte.value = window.innerWidth
  hoogte.value = window.innerHeight
}
const bijKeydown = e => {
  if (!BLOK.includes(e.key)) return
  e.preventDefault()
  ingedrukt[e.key] = true
  if (e.key === ' ') vast.value = true
}
const bijKeyup = e => {
  if (!BLOK.includes(e.key)) return
  e.preventDefault()
  ingedrukt[e.key] = false
  if (e.key === ' ') vast.value = false
}

let frameId = null
let vertraging = null
let laatste = 0
const frame = nu => {
  frameId = requestAnimationFrame(frame)
  const dt = Math.min(0.05, (nu - laatste) / 1000)
  laatste = nu
  if (gelukt.value) return
  if (ingedrukt.ArrowLeft) stuur.yaw -= 0.8 * dt
  if (ingedrukt.ArrowRight) stuur.yaw += 0.8 * dt
  if (ingedrukt.ArrowUp) stuur.pitch -= 0.6 * dt
  if (ingedrukt.ArrowDown) stuur.pitch += 0.6 * dt
  stuur.yaw = Math.max(-1.4, Math.min(1.4, stuur.yaw))
  stuur.pitch = Math.max(-0.9, Math.min(0.9, stuur.pitch))
  if (vast.value && opKoers.value) vergrendeld.value = Math.min(1, vergrendeld.value + dt / 1.6)
  else vergrendeld.value = Math.max(0, vergrendeld.value - dt / 0.8)
  if (vergrendeld.value === 1) {
    gelukt.value = true
    gsap.to(toestand, { reis: 1, duration: 2.4, ease: 'power1.inOut' })
    vertraging = gsap.delayedCall(3.2, () => emit('klaar'))
  }
}

onMounted(() => {
  window.addEventListener('resize', bijResize)
  window.addEventListener('keydown', bijKeydown)
  window.addEventListener('keyup', bijKeyup)
  gsap.to(toestand, { afstand: inhoud.value.eindafstand, duration: 6, ease: 'power2.inOut' })
  frameId = requestAnimationFrame(t => { laatste = t; frame(t) })
})

onUnmounted(() => {
  cancelAnimationFrame(frameId)
  gsap.killTweensOf(toestand)
  vertraging?.kill()
  window.removeEventListener('resize', bijResize)
  window.removeEventListener('keydown', bijKeydown)
  window.removeEventListener('keyup', bijKeyup)
})
</script>

<style scoped>
.planeet { position: fixed; inset: 0; z-index: 10; pointer-events: none; }
.lijn { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; z-index: 30; }
.ideaal { fill: none; stroke: #fff; stroke-width: 5; stroke-dasharray: 22 16; }
.eigen { fill: none; stroke: #f5c542; stroke-width: 4; stroke-dasharray: 8 8; opacity: .95; animation: loop 1s linear infinite; }
.eigen.goed { stroke: #8dffb0; }
@keyframes loop { to { stroke-dashoffset: -16; } }
.eindpunt { fill: rgba(245, 197, 66, .25); stroke: #f5c542; stroke-width: 2; }
.eindpunt.goed { fill: rgba(141, 255, 176, .25); stroke: #8dffb0; }
.kop { position: absolute; left: 120px; top: 13vh; max-width: 520px; display: flex; flex-direction: column; gap: 14px; text-shadow: 0 2px 14px #000; }
.boven { font-family: "Chakra Petch"; font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: #f5c542; }
h2 { font-family: Inter; font-weight: 700; font-size: clamp(30px, 4.4vw, 56px); line-height: 1.08; color: #fff; }
.sub { font-family: Inter; font-size: 16px; color: #cfd2d8; }
.koers { position: absolute; left: 120px; top: calc(13vh + 190px); width: 300px; display: flex; flex-direction: column; gap: 6px; font-family: "Chakra Petch"; text-shadow: 0 2px 12px #000; }
.status { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; font-weight: 400; color: #ff9d8c; }
.status.goed { color: #8dffb0; }
.balk { height: 3px; background: rgba(255, 255, 255, .18); }
.vulling { height: 100%; background: #f5c542; }
.uitleg { font-family: Inter; font-size: 14px; color: #ddd; line-height: 1.4; }
</style>
