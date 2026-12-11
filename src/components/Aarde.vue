<template>
  <div class="aarde">
    <Ruimte modus="aarde" :tol="0.1" :camera="camera" :voyager="sonde" :bol="bol" />
    <Transition name="afstand">
      <div v-if="voortgang > 0.55" class="kaart">
        <p class="boven">Voyager 1 nu</p>
        <h2>{{ km }} km</h2>
        <p class="tekst">van de aarde. Hier is hij, rechts van ons, op weg naar de rand van het zonnestelsel.</p>
      </div>
    </Transition>
    <p class="scrollhint"><i></i><span>{{ voortgang >= 1 ? 'Naar de baan' : 'Scroll om uit te zoomen' }}</span></p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Ruimte from './Ruimte.vue'
import { gebruikScroll } from '../utils/scroll.js'
import { fmtKm } from '../utils/format.js'

const props = defineProps({ voyager: { type: Object, default: () => ({}) } })
const emit = defineEmits(['klaar'])

function lerp(a, b, t) {
  return a + (b - a) * t
}

const { voortgang, glad: g } = gebruikScroll(0.0005, () => emit('klaar'))
const km = computed(() => props.voyager?.afstand_km == null ? '…' : fmtKm(props.voyager.afstand_km))
const camera = computed(() => ({
  pos: [0, lerp(0, 3, g.value), lerp(14, 60, g.value)],
  kijk: [0, lerp(0, -1, g.value), 0]
}))
const sonde = computed(() => ({
  pos: [lerp(-3.4, 14, g.value), lerp(0.2, 4, g.value), lerp(0, -20, g.value)],
  rot: [0.12, lerp(-0.3, -0.9, g.value), 0],
  schaal: lerp(0.55, 1.2, g.value)
}))
const bol = computed(() => ({
  pos: [lerp(5, -20, g.value), lerp(-9, -3, g.value), lerp(-26, -32, g.value)],
  schaal: lerp(19, 7, g.value)
}))
</script>

<style scoped>
.aarde { position: fixed; inset: 0; z-index: 10; pointer-events: none; overflow: hidden; }
.kaart { position: absolute; left: max(24px, 7vw); bottom: 16vh; max-width: 440px; display: flex; flex-direction: column; gap: 10px; font-family: "Chakra Petch"; text-shadow: 0 2px 14px #000; }
.boven { color: var(--gold); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; }
.kaart h2 { font-size: clamp(24px, 3.6vw, 42px); font-weight: 700; letter-spacing: .06em; }
.tekst { font-family: "Newsreader", Georgia, serif; font-size: 18px; line-height: 1.45; }
.afstand-enter-active, .afstand-leave-active { transition: opacity .8s ease; }
.afstand-enter-from, .afstand-leave-to { opacity: 0; }
.scrollhint { position: absolute; right: max(24px, 5vw); bottom: 28px; }
</style>
