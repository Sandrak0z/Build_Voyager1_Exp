<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import Ruimte from './Ruimte.vue'
import BerichtenLijst from './BerichtenLijst.vue'

const props = defineProps({ bericht: { type: Object, default: null }, berichten: { type: Array, required: true }, voyager: { type: Object, default: () => ({}) } })
const emit = defineEmits(['intrekken', 'opnieuw'])
const ruimte = ref(null)
const toonLijst = ref(!props.bericht)
const ster = ref(null)
const hover = ref(null)
const miljard = computed(() => props.voyager?.afstand_km == null ? 25 : Math.round(props.voyager.afstand_km / 1e9))
const uren = computed(() => props.bericht?.verzonden && props.bericht?.aankomst ? Math.max(1, Math.round((new Date(props.bericht.aankomst) - new Date(props.bericht.verzonden)) / 3600000)) : 24)
const sterStijl = computed(() => ster.value ? { left: `${ster.value.x + 14}px`, top: `${ster.value.y + 22}px` } : {})

function voegAangekomenSterrenToe() {
  if (!ruimte.value) return
  props.berichten.forEach(item => {
    if (item._id !== props.bericht?._id && Date.now() >= new Date(item.aankomst).getTime()) ruimte.value.voegSterToe(item)
  })
}

watch(() => props.berichten, voegAangekomenSterrenToe)

onMounted(() => {
  voegAangekomenSterrenToe()
  if (props.bericht) {
    const { breedte, lengte } = props.bericht
    const leeg = waarde => waarde == null || waarde === ''
    const plaats = leeg(breedte) || leeg(lengte) ? undefined : { breedte, lengte }
    ruimte.value.stuurSignaal(() => {
      ruimte.value.voegSterToe(props.bericht, true)
      setTimeout(() => { ster.value = ruimte.value.sterScherm(props.bericht._id) }, 150)
    }, plaats)
  }
})

function intrekken(id) {
  ruimte.value?.verwijderSter(id)
  if (props.bericht?._id === id) { ster.value = null; toonLijst.value = true }
  emit('intrekken', id)
}
</script>

<template>
  <Ruimte ref="ruimte" modus="aarde" @sterHover="hover = $event" :camera="{ pos: [0, 0, 14], kijk: [0, 0, 0] }" :voyager="{ pos: [4.5, 3.9, 0], rot: [0.25, -0.8, 0.1], schaal: 0.3 }" :bol="{ pos: [-9.6, -8.6, -8], schaal: 9.6, rot: -1.45 }" :tol="0.05" />
  <p class="afstand">Afstand: ± {{ miljard }} miljard km</p>
  <div v-if="ster && !toonLijst" class="ster-label" :style="sterStijl"><span>Nieuwe ster</span><p>“{{ props.bericht?.tekst }}”<template v-if="props.bericht?.naam"> – {{ props.bericht.naam }}</template></p></div>
  <div v-if="hover && !toonLijst" class="hover-kader" :style="{ left: `${hover.x + 16}px`, top: `${hover.y + 16}px` }"><span>{{ hover.bericht.naam }}</span><p>“{{ hover.bericht.tekst }}”</p></div>
  <BerichtenLijst v-if="toonLijst" :berichten="props.berichten" @intrekken="intrekken" @nieuw="emit('opnieuw')" />
  <section v-else class="paneel">
    <header><p class="label">Bericht verzonden</p><h1>Je boodschap is onderweg</h1></header>
    <p class="uitleg">Het signaal bereikt Voyager 1 pas na ± {{ uren }} uur. Aan de rand van het heelal verschijnt een nieuwe ster: jouw bericht.</p>
    <div class="knoppen"><button type="button" @click="emit('opnieuw')">Nog een bericht sturen</button><button type="button" @click="toonLijst = true">Alle berichten</button><button type="button" @click="intrekken(props.bericht?._id)">Intrekken</button></div>
  </section>
</template>

<style scoped>
.afstand { position: fixed; top: 38px; left: calc(max(20px, 3vw) + 62px + 28px); z-index: 10; color: #fff; font: 700 clamp(18px, 1.9vw, 26px) Inter, sans-serif; text-shadow: 0 2px 12px #000; }
.ster-label { position: fixed; z-index: 10; width: 190px; pointer-events: none; text-shadow: 0 1px 8px #000; animation: verschijnen .8s ease both; }
.ster-label span, .label { color: #e9c05a; font: 12px "Chakra Petch", sans-serif; letter-spacing: .1em; text-transform: uppercase; }
.hover-kader { position: fixed; z-index: 11; max-width: 240px; padding: 10px 14px; border: 1px solid rgba(233,192,90,.6); border-radius: 10px; background: rgba(8,11,18,.92); pointer-events: none; }
.hover-kader span { display: block; color: #e9c05a; font: 12px "Chakra Petch", sans-serif; letter-spacing: .1em; text-transform: uppercase; }
.hover-kader p { margin-top: 4px; color: #fff; font: 13px/1.35 Inter, sans-serif; }
.ster-label p { margin-top: 4px; color: #fff; font: 13px/1.35 Inter, sans-serif; overflow-wrap: anywhere; }
.paneel { position: fixed; left: 48.5vw; right: 4vw; bottom: 10vh; z-index: 10; display: flex; flex-direction: column; gap: 14px; color: #fff; }
.label { margin: 0; letter-spacing: .16em; }
h1 { margin: 0 0 14px; color: #fff; font: 700 clamp(28px, 3.3vw, 46px)/1.1 Inter, sans-serif; text-shadow: 0 2px 14px #000; }
.uitleg { max-width: 480px; color: #c9ccd4; font: 16px/1.5 Inter, sans-serif; }
.knoppen { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
button { padding: 10px 16px; border: 1px solid rgba(255,255,255,.35); border-radius: 999px; background: transparent; color: #fff; font: 12px "Chakra Petch", sans-serif; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }
.knoppen button:first-child { border: 2px solid #e9c05a; background: #e9c05a; color: #1b1608; }
@keyframes verschijnen { from { opacity: 0; } to { opacity: 1; } }
@media (max-width: 760px) { .paneel { left: 5vw; right: 5vw; } }
</style>
