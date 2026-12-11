<template>
  <div class="sonde">
    <Transition name="kaart" mode="out-in">
      <div v-if="zichtbaar" :key="actief" class="kaart">
        <p class="boven">{{ stops[actief].boven }}</p>
        <p class="titel">{{ stops[actief].titel }}</p>
        <p class="tekst">{{ stops[actief].tekst }}</p>
      </div>
    </Transition>
    <div v-if="zichtbaar" class="balk"><div class="vul" :style="{ height: voortgang * 100 + '%' }"></div></div>
    <div v-if="zichtbaar" class="scrollhint onder"><i></i><span>{{ voortgang >= 0.99 ? 'Verder naar de aarde' : 'Scroll om in te zoomen' }}</span></div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { gebruikScroll } from '../utils/scroll.js'
import { PUNTEN } from '../three/voyager.js'
import { mix } from '../three/lancering.js'

const emit = defineEmits(['klaar', 'camera'])

const stops = [
  { punt: 'overzicht', boven: 'Gelanceerd in 1977', titel: 'Voyager 1', tekst: 'Een sonde ter grootte van een kleine auto, gebouwd om de buitenplaneten te bezoeken.' },
  { punt: 'antenne', boven: 'Communicatie', titel: 'Hoge-gain schotel', tekst: 'De schotel van 3,7 meter stuurt gegevens naar de aarde, met een zender van slechts 23 watt.' },
  { punt: 'camera', boven: 'Wetenschap', titel: "Camera's", tekst: "Twee camera's, een groothoek- en een smalhoekcamera, zitten met spectrometers op een draaibaar platform aan het einde van een boom van 2,5 meter. Ze fotografeerden Jupiter, Saturnus en hun manen. Na de familiefoto van het zonnestelsel in 1990 zijn ze uitgeschakeld." },
  { punt: 'boom', boven: 'Meten', titel: 'Magnetometer', tekst: "De magnetometers meten magneetvelden. Ze zitten op een aparte boom van 13 meter, aan de kant tegenover de camera's, zodat de magnetische storing van de sonde zelf zo klein mogelijk blijft." },
  { punt: 'energie', boven: 'Energie', titel: "Drie RTG's", tekst: 'Warmte van radioactief plutonium wordt omgezet in stroom. Zonnepanelen zouden hier te weinig licht krijgen.' },
  { punt: 'record', boven: 'Een boodschap', titel: 'Golden Record', tekst: 'Een vergulde koperen plaat van 30 centimeter (12 inch) met geluiden van de aarde, muziek, beelden en groeten in 55 talen, voor wie ons ooit vindt.' }
]

const { glad: voortgang } = gebruikScroll(0.00012, () => emit('klaar'))
const zichtbaar = ref(false)
let timer

const camera = computed(() => {
  const p = voortgang.value * 5
  const i = Math.min(Math.floor(p), 4)
  const rest = Math.min(p - i, 1)
  const t = rest * rest * (3 - 2 * rest)
  const van = PUNTEN[stops[i].punt]
  const naar = PUNTEN[stops[i + 1].punt]
  return {
    pos: van.positie.map((x, k) => mix(x, naar.positie[k], t)),
    kijk: van.kijk.map((x, k) => mix(x, naar.kijk[k], t))
  }
})

const actief = computed(() => Math.round(voortgang.value * 5))

watch(camera, c => emit('camera', c), { immediate: true })

onMounted(() => {
  timer = setTimeout(() => { zichtbaar.value = true }, 2600)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
})
</script>

<style scoped>
.sonde { position: fixed; inset: 0; z-index: 10; pointer-events: none; }
.kaart { position: absolute; left: max(24px, 7vw); bottom: 16vh; max-width: 420px; display: flex; flex-direction: column; gap: 10px; font-family: "Chakra Petch"; background: rgba(4, 6, 12, .62); padding: 18px 20px; border-radius: 6px; backdrop-filter: blur(4px); box-shadow: 0 2px 14px #000; }
.kaart-enter-active, .kaart-leave-active { transition: opacity .5s ease, transform .5s ease; }
.kaart-enter-from { opacity: 0; transform: translateY(10px); }
.kaart-leave-to { opacity: 0; transform: translateY(-10px); }
.boven { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--gold); }
.titel { font-weight: 700; font-size: clamp(26px, 4vw, 46px); letter-spacing: .06em; text-transform: uppercase; }
.tekst { font-family: var(--body); font-size: 18px; line-height: 1.45; }
.balk { position: absolute; right: max(24px, 5vw); top: 25%; bottom: 25%; width: 2px; background: rgba(255, 255, 255, .18); }
.vul { width: 100%; background: var(--gold); }
.onder { position: absolute; bottom: 28px; right: max(24px, 5vw); }
</style>
