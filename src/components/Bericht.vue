<script setup>
import { ref, computed } from 'vue'
import { api } from '../api.js'
import { vraagPlaats } from '../utils/plaats.js'
import Ruimte from './Ruimte.vue'

const props = defineProps({ voyager: { type: Object, default: () => ({}) } })
const emit = defineEmits(['verzonden'])
const naam = ref('')
const tekst = ref('')
const fout = ref('')
const bezig = ref(false)
const metPlaats = ref(false)
const miljard = computed(() => props.voyager?.afstand_km == null ? 25 : Math.round(props.voyager.afstand_km / 1e9))

async function verstuur() {
  if (bezig.value) return
  bezig.value = true
  fout.value = ''
  try {
    const plaats = metPlaats.value ? await vraagPlaats() : null
    const bericht = await api.verstuur(naam.value.slice(0, 30) || 'Een bezoeker', tekst.value.slice(0, 140), plaats)
    tekst.value = ''
    emit('verzonden', bericht)
  } catch (error) {
    fout.value = error.status ? `${error.message} (status ${error.status})` : error.message
  } finally {
    bezig.value = false
  }
}
</script>

<template>
  <div class="bericht">
    <Ruimte modus="aarde" :camera="{ pos: [0, 0, 14], kijk: [0, 0, 0] }" :tol="0.05" :voyager="{ pos: [4.5, 3.9, 0], rot: [0.25, -0.8, 0.1], schaal: 0.3 }" :bol="{ pos: [-9.6, -8.6, -8], schaal: 9.6, rot: -1.45 }" />
    <p class="afstand">Afstand: ± {{ miljard }} miljard km</p>
    <section class="paneel">
      <p class="label">Bericht naar Voyager 1</p>
      <h1>Stuur een boodschap de ruimte in</h1>
      <form novalidate @submit.prevent="verstuur">
        <div class="velden">
          <input v-model="naam" maxlength="30" autocomplete="off" aria-label="Je naam" placeholder="Je naam (optioneel)" @keydown.enter.prevent>
          <textarea v-model="tekst" rows="2" maxlength="140" aria-label="Bericht" placeholder="Hallo Voyager, we denken nog steeds aan jou." @keydown.enter.exact.prevent="verstuur"></textarea>
          <span class="teller">{{ tekst.length }} / 140</span>
        </div>
        <label class="plaats"><input v-model="metPlaats" type="checkbox">Laat de straal vertrekken vanaf mijn plaats op aarde (afgerond op 0,1°)</label>
        <div class="acties"><span class="hint" role="status">{{ fout || 'Druk op enter om te verzenden' }}</span><button type="submit" aria-label="Verstuur naar Voyager" :disabled="bezig">{{ bezig ? '…' : 'Send' }}</button></div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.bericht { position: fixed; inset: 0; z-index: 10; pointer-events: none; color: #fff; }
.afstand { position: fixed; top: 38px; left: calc(max(20px, 3vw) + 62px + 28px); z-index: 10; color: #fff; font: 700 clamp(18px, 1.9vw, 26px) Inter, sans-serif; text-shadow: 0 2px 12px #000; }
.paneel { position: fixed; left: 48.5vw; right: 4vw; bottom: 3vh; display: flex; flex-direction: column; gap: 14px; pointer-events: auto; }
.label { color: #e9c05a; font: 12px "Chakra Petch", sans-serif; letter-spacing: .16em; text-transform: uppercase; }
h1 { margin: 0 0 6px; color: #fff; font: 700 clamp(26px, 3.1vw, 42px)/1.1 Inter, sans-serif; text-shadow: 0 2px 14px #000; }
.velden { position: relative; border: 2px solid #e9c05a; border-radius: 12px; background: rgba(8,11,18,.92); }
.velden:focus-within { box-shadow: 0 0 0 3px rgba(233,192,90,.25); }
input, textarea { display: block; width: 100%; border: 0; outline: 0; background: transparent; }
input { padding: 12px 16px 8px; border-bottom: 1px solid rgba(233,192,90,.35); color: #e9c05a; font: 12px "Chakra Petch", sans-serif; letter-spacing: .12em; text-transform: uppercase; }
input:focus { border-bottom-color: #e9c05a; }
input::placeholder { color: rgba(233,192,90,.6); opacity: 1; }
textarea { min-height: 70px; max-height: 20vh; padding: 10px 16px 30px; resize: none; color: #fff; font: 17px/1.4 Inter, sans-serif; }
textarea::placeholder { color: rgba(255,255,255,.45); opacity: 1; }
.teller { position: absolute; bottom: 9px; left: 16px; color: #aeb4c2; font: 12px "Chakra Petch", sans-serif; letter-spacing: .08em; }
.plaats { display: flex; align-items: center; gap: 10px; margin-top: 14px; color: #fff; font: 12px "Chakra Petch", sans-serif; letter-spacing: .08em; text-transform: uppercase; text-shadow: 0 1px 8px #000; cursor: pointer; }
.plaats input { display: block; flex: 0 0 18px; width: 18px; height: 18px; margin: 0; padding: 0; border: 0; accent-color: #e9c05a; cursor: pointer; }
.acties { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 16px; }
.hint { color: #fff; font: 12px "Chakra Petch", sans-serif; letter-spacing: .12em; text-transform: uppercase; text-shadow: 0 1px 8px #000; }
button { display: flex; flex: 0 0 68px; width: 68px; height: 68px; align-items: center; justify-content: center; padding: 0 0 0 .08em; border: 0; border-radius: 50%; background: #e9c05a; color: #1b1608; box-shadow: 0 0 0 4px rgba(233,192,90,.22), 0 6px 20px rgba(0,0,0,.5); font: 700 13px "Chakra Petch", sans-serif; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
button:not(:disabled):hover { background: #f5d16e; filter: none; }
button:not(:disabled):active { transform: scale(.94); }
button:disabled { opacity: .6; cursor: wait; }
@media (max-width: 760px) { .paneel { left: 5vw; right: 5vw; } }
</style>
