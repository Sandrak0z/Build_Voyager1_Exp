<template>
  <div class="archief">
    <Ruimte
      modus="aarde"
      :camera="{ pos: [0, 0, 14], kijk: [0, 0, 0] }"
      :voyager="{ pos: [-3.4, 0.2, 2], rot: [0.12, -0.3, 0], schaal: 0.55 }"
      :bol="{ pos: [3, -5.5, -13], schaal: 11 }"
    />
    <div v-for="(foto, i) in kaarten" :key="foto.bestand" class="kaart" :style="kaartStijl(i)">
      <img v-if="!mislukt[i]" :src="foto.bestand" alt="" @error="mislukt[i] = true">
      <div v-else class="fallback">Archieffoto</div>
      <p class="bijschrift">{{ foto.bijschrift }}</p>
    </div>
    <p class="deel">Archief 1 / 1</p>
    <p class="scrollhint"><i></i><span>Scroll om de foto's te bekijken</span></p>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import Ruimte from './Ruimte.vue'
import { gebruikScroll } from '../utils/scroll.js'

const emit = defineEmits(['klaar'])
const kaarten = [
  { bestand: '/beeld/archief-1.jpg', bijschrift: 'Monteurs aan het werk aan Voyager 1, 1977', y: 18 },
  { bestand: '/beeld/archief-2.jpg', bijschrift: 'De sonde in de clean room', y: 52 },
  { bestand: '/beeld/archief-3.jpg', bijschrift: 'De schotel wordt getest', y: 30 },
  { bestand: '/beeld/archief-1.jpg', bijschrift: 'Voyager 1 wordt voorbereid', y: 58 }
]
const mislukt = reactive({})
const { glad } = gebruikScroll(0.0006, () => emit('klaar'))

function kaartStijl(i) {
  const t = Math.max(0, Math.min(1, (glad.value - i * 0.25) / 0.75))
  return {
    left: `${105 - t * 160}vw`,
    top: `${kaarten[i].y}vh`,
    opacity: t > 0 && t < 1 ? 1 : 0,
    transform: `translateY(-50%) rotate(${i % 2 === 0 ? -2 : 2.2}deg)`
  }
}
</script>

<style scoped>
.archief { position: fixed; inset: 0; z-index: 10; overflow: hidden; pointer-events: none; }
.kaart { position: absolute; width: min(38vw, 520px); background: #111; box-shadow: 0 20px 50px rgba(0, 0, 0, .6); transition: opacity .3s ease; }
.kaart img, .fallback { width: 100%; aspect-ratio: 3 / 2; }
.kaart img { display: block; object-fit: cover; filter: sepia(.25) contrast(1.05); }
.fallback { display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #2b3340, #161a22); color: #98a2b8; font-family: "Chakra Petch"; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; }
.bijschrift { background: #0a0d14; color: #cfd5e4; font-family: "JetBrains Mono"; font-size: 12px; letter-spacing: .04em; padding: 8px 10px; }
.deel { position: absolute; left: max(24px, 7vw); bottom: 28px; color: var(--gold); font-family: "Chakra Petch"; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; }
.scrollhint { position: absolute; right: max(24px, 5vw); bottom: 28px; }
</style>
