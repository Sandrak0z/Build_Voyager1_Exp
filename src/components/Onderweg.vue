<template>
  <div class="onderweg">
    <Ruimte modus="leeg" :tol="0.05" :camera="camera" :voyager="sonde" />
    <div class="kaart">
      <p class="boven">Voyager 1 · nu</p>
      <h2>Nog altijd onderweg</h2>
      <dl>
        <div>
          <dt>Afstand tot de aarde</dt>
          <dd>± {{ km }} km</dd>
        </div>
        <div>
          <dt>Seintijd, enkele reis</dt>
          <dd>± {{ uren }} lichtuur</dd>
        </div>
      </dl>
    </div>
    <p class="scrollhint"><i></i><span>{{ voortgang >= 1 ? 'Naar bericht sturen' : 'Scroll om een bericht te sturen' }}</span></p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Ruimte from './Ruimte.vue'
import { gebruikScroll } from '../utils/scroll.js'
import { fmtKm } from '../utils/format.js'

const props = defineProps({ voyager: { type: Object, default: () => ({}) } })
const emit = defineEmits(['klaar'])

const { voortgang, glad: g } = gebruikScroll(0.0006, () => emit('klaar'))
const km = computed(() => props.voyager?.afstand_km == null ? '…' : fmtKm(props.voyager.afstand_km))
const uren = computed(() => props.voyager?.lichttijd_s == null ? '…' : (props.voyager.lichttijd_s / 3600).toFixed(1).replace('.', ','))
const camera = { pos: [0, 0, 15], kijk: [0, 0, 0] }
const sonde = computed(() => ({
  pos: [-4.6 - g.value * 2.4, 0.3 + g.value * 0.5, -g.value * 3],
  rot: [0.18, 0.75 + g.value * 0.4, 0.04],
  schaal: 0.85
}))
</script>

<style scoped>
.onderweg { position: fixed; inset: 0; z-index: 10; pointer-events: none; overflow: hidden; font-family: "Chakra Petch"; }
.kaart { position: absolute; right: max(24px, 8vw); top: 50%; transform: translateY(-50%); width: min(480px, 46vw); display: flex; flex-direction: column; gap: 14px; }
.boven { color: var(--gold); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; }
h2 { font-weight: 700; font-size: clamp(30px, 5vw, 60px); letter-spacing: .04em; text-transform: uppercase; line-height: 1.05; }
dl > div { border-top: 1px solid rgba(255, 255, 255, .3); padding: 10px 0; }
dt { font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
dd { font-size: 22px; font-weight: 700; }
.scrollhint { position: absolute; right: max(24px, 5vw); bottom: 28px; }
</style>
