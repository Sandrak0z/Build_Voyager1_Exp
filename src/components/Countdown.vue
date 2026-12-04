<template>
  <div class="countdown">
    <canvas ref="canvas" class="canvas"></canvas>
    <div class="kaart">
      <div class="kop">T-00:{{ String(Math.max(0, seconden)).padStart(2, '0') }}</div>
      <ul class="lijst">
        <li v-for="systeem in systemen" :key="systeem.naam">
          <span>{{ systeem.naam }}</span>
          <span class="status" :class="{ go: systeem.go }">{{ systeem.go ? 'GO' : 'WACHT' }}</span>
        </li>
      </ul>
      <p v-if="seconden <= 0" class="ontsteking">Ontsteking</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { maakLanceerScene } from '../three/lancering.js'
import { zetRumble } from '../audio.js'
const emit = defineEmits(['klaar'])
const canvas = ref(null)
const seconden = ref(10)
const systemen = ref(['Motoren', 'Brandstoffen', 'Navigatie', 'Communicatie'].map(naam => ({ naam, go: false })))
const getallen = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - .5).slice(0, 4)
let scene, animId, interval, startTimer, klaarTimer, geopend, vorige, opstijgTijd = 0, begonnen = false

function tik() {
  seconden.value--
  systemen.value.forEach((systeem, i) => { systeem.go = seconden.value <= getallen[i] })
  if (seconden.value > 0) return
  clearInterval(interval)
  seconden.value = 0
  systemen.value.forEach(systeem => { systeem.go = true })
  opstijgTijd = performance.now()
  zetRumble(1)
  klaarTimer = setTimeout(() => emit('klaar'), 3500)
}

function frame() {
  animId = requestAnimationFrame(frame)
  const nu = performance.now()
  const dt = Math.min((nu - vorige) / 1000, .05)
  vorige = nu
  const sinds = opstijgTijd ? (nu - opstijgTijd) / 1000 : -1
  scene.update({
    modus: 'pad',
    m: 0,
    v: 0,
    lift: sinds > 0 ? Math.pow(sinds, 2.1) * .9 : 0,
    vlam: opstijgTijd ? Math.min(1, sinds / 1.2) : 0,
    sinds,
    stoom: begonnen,
    dollie: Math.min(1, (nu - geopend) / 11000),
    trilling: opstijgTijd ? Math.min(1, sinds / 1.5) : begonnen ? .15 : 0
  }, dt)
}

function bijResize() {
  scene.pasAan()
}

onMounted(() => {
  scene = maakLanceerScene(canvas.value)
  geopend = vorige = performance.now()
  window.addEventListener('resize', bijResize)
  animId = requestAnimationFrame(frame)
  startTimer = setTimeout(() => {
    begonnen = true
    interval = setInterval(tik, 1000)
  }, 900)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animId)
  clearTimeout(startTimer)
  clearTimeout(klaarTimer)
  clearInterval(interval)
  window.removeEventListener('resize', bijResize)
  scene.dispose()
  zetRumble(0)
})
</script>

<style scoped>
.countdown { position: fixed; inset: 0; z-index: 10; color: #fff; font-family: "Chakra Petch"; }
.canvas { width: 100%; height: 100%; display: block; }
.kaart { position: absolute; right: max(24px, 7vw); top: 50%; transform: translateY(-50%); min-width: 240px; display: flex; flex-direction: column; gap: 18px; }
.kop { font-weight: 700; font-size: clamp(36px, 6vw, 72px); letter-spacing: .06em; color: #fff; text-shadow: 0 2px 16px rgba(0, 0, 0, .6); font-variant-numeric: tabular-nums; }
.lijst { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.lijst li { display: flex; justify-content: space-between; gap: 30px; font-size: 16px; letter-spacing: .1em; text-transform: uppercase; border-bottom: 1px solid rgba(255, 255, 255, .35); text-shadow: 0 2px 16px rgba(0, 0, 0, .6); }
.status { font-weight: 700; color: #ffb061; transition: color .3s; }
.status.go { color: #7dff9f; }
.ontsteking { font-size: 14px; letter-spacing: .2em; text-transform: uppercase; color: #ffb061; animation: knipper .5s ease-in-out infinite alternate; }
@keyframes knipper { from { opacity: .3; } to { opacity: 1; } }
</style>
