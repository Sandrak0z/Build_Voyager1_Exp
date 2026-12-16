<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { fmtDatum, fmtKlok } from '../utils/format.js'

const props = defineProps({ berichten: { type: Array, required: true } })
const emit = defineEmits(['intrekken', 'nieuw'])
const nu = ref(Date.now())
let klok

onMounted(() => { klok = setInterval(() => { nu.value = Date.now() }, 1000) })
onUnmounted(() => clearInterval(klok))

function aangekomen(bericht) {
  return nu.value >= new Date(bericht.aankomst).getTime()
}
function voortgang(bericht) {
  const start = new Date(bericht.verzonden).getTime()
  const einde = new Date(bericht.aankomst).getTime()
  return einde === start ? (nu.value >= einde ? 1 : 0) : Math.max(0, Math.min(1, (nu.value - start) / (einde - start)))
}
</script>

<template>
  <section class="berichten-paneel">
    <header>
      <p class="label">Alle berichten</p>
      <h1>{{ props.berichten.length }} {{ props.berichten.length === 1 ? 'boodschap' : 'boodschappen' }} naar Voyager 1</h1>
    </header>
    <div v-if="!props.berichten.length" class="leeg">
      <p>Nog geen berichten. Stuur jij de eerste?</p>
      <button type="button" @click="emit('nieuw')">Bericht sturen</button>
    </div>
    <div v-else class="lijst" aria-live="polite">
      <article v-for="bericht in props.berichten" :key="bericht._id" class="kaart" :class="{ aangekomen: aangekomen(bericht) }">
        <div class="boven"><span class="naam">{{ bericht.naam }}</span><span class="status">{{ aangekomen(bericht) ? 'Aangekomen ★' : `Nog ${fmtKlok((new Date(bericht.aankomst).getTime() - nu) / 1000)}` }}</span></div>
        <p class="tekst">“{{ bericht.tekst }}”</p>
        <div class="onder"><time>{{ fmtDatum(bericht.verzonden) }}</time><button v-if="!aangekomen(bericht)" class="intrekken" type="button" @click="emit('intrekken', bericht._id)">Intrekken</button></div>
        <div class="balk"><span :style="{ width: `${(voortgang(bericht) * 100).toFixed(2)}%` }"></span></div>
      </article>
    </div>
    <button v-if="props.berichten.length" class="nieuw" type="button" @click="emit('nieuw')">Nog een bericht sturen</button>
  </section>
</template>

<style scoped>
.berichten-paneel { position: fixed; top: 34vh; bottom: 4vh; left: 48.5vw; right: 4vw; z-index: 10; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 14px; color: #fff; }
.label { margin: 0; color: #e9c05a; font: 12px "Chakra Petch", sans-serif; letter-spacing: .16em; text-transform: uppercase; }
h1 { margin: 6px 0 0; color: #fff; font: 700 clamp(22px, 2.4vw, 32px)/1.15 Inter, sans-serif; text-shadow: 0 2px 14px #000; }
.lijst { display: flex; min-height: 0; flex-direction: column; gap: 10px; overflow-y: auto; }
.kaart { padding: 12px 14px; border: 1px solid rgba(255,255,255,.14); border-radius: 8px; background: rgba(8,10,16,.66); backdrop-filter: blur(4px); }
.kaart.aangekomen { border-color: rgba(245,197,66,.55); }
.boven, .onder { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.naam, .status { font: 12px "Chakra Petch", sans-serif; letter-spacing: .08em; text-transform: uppercase; }
.naam { color: #e9c05a; }
.status { color: #c9ccd4; white-space: nowrap; font-variant-numeric: tabular-nums; }
.aangekomen .status { color: #f5c542; }
.tekst { margin: 10px 0; color: #fff; font: 16px/1.4 Inter, sans-serif; overflow-wrap: anywhere; }
time { color: #9ea3ad; font: 12px "Chakra Petch", sans-serif; }
.balk { height: 3px; margin-top: 10px; overflow: hidden; border-radius: 3px; background: rgba(255,255,255,.15); }
.balk span { display: block; height: 100%; background: #e9c05a; }
button { justify-self: start; padding: 10px 16px; border: 2px solid #e9c05a; border-radius: 999px; background: #e9c05a; color: #1b1608; font: 12px "Chakra Petch", sans-serif; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }
.leeg { align-self: center; color: #c9ccd4; font: 16px Inter, sans-serif; }
.leeg p { margin: 0 0 14px; }
.intrekken { padding: 5px 12px; border: 1px solid rgba(255,255,255,.35); background: transparent; color: #fff; }
@media (max-width: 760px) { .berichten-paneel { top: 42vh; left: 5vw; right: 5vw; } }
</style>
