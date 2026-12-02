<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from './api.js'
import { startAudio } from './audio.js'
import Hud from './components/Hud.vue'
import Titel from './components/Titel.vue'
import Start from './components/Start.vue'
import Countdown from './components/Countdown.vue'
import Raket from './components/Raket.vue'
import Sonde from './components/Sonde.vue'
import Archief from './components/Archief.vue'
import Aarde from './components/Aarde.vue'
import Baan from './components/Baan.vue'
import Planeet from './components/Planeet.vue'
import Onderweg from './components/Onderweg.vue'
import Bericht from './components/Bericht.vue'
import Verzonden from './components/Verzonden.vue'

const schermen = [
  { id: 'start', nr: 1, kop: 'Start' },
  { id: 'countdown', nr: 2, kop: 'Countdown' },
  { id: 'lancering', nr: 3, kop: 'Lancering' },
  { id: 'klim', nr: 4, kop: 'Klim' },
  { id: 'scheiding', nr: 5, kop: 'Scheiding' },
  { id: 'sonde', nr: 6, kop: 'De sonde' },
  { id: 'archief1', nr: 7, kop: 'Archief 1' },
  { id: 'archief2', nr: 8, kop: 'Archief 2' },
  { id: 'archief3', nr: 9, kop: 'Archief 3' },
  { id: 'aarde', nr: 10, kop: 'Aarde en sonde' },
  { id: 'baan', nr: 11, kop: 'Baan' },
  { id: 'jupiter', nr: 11.1, kop: 'Jupiter' },
  { id: 'baan2', nr: 11.2, kop: 'Baan naar Saturnus' },
  { id: 'saturnus', nr: 11.3, kop: 'Saturnus' },
  { id: 'onderweg', nr: 12, kop: 'Nog altijd onderweg' },
  { id: 'bericht', nr: 13, kop: 'Bericht sturen' },
  { id: 'verzonden', nr: 14, kop: 'Bericht onderweg' }
]

const hoofdstukken = schermen.filter(s => s.id !== 'start')
const raketGroep = ['lancering', 'klim', 'scheiding', 'sonde']

const huidig = ref('titel')
const raketTeller = ref(0)
const vanCountdown = ref(false)
const sondeCamera = ref('')
const voyager = ref('')
const berichten = ref([])
const laatste = ref('')
const fout = ref('')
const geluid = ref(false)

const laag = computed(() => raketGroep.includes(huidig.value) ? 'raket' : huidig.value)

function volgende() {
  const index = schermen.findIndex(s => s.id === huidig.value)
  if (index < schermen.length - 1) huidig.value = schermen[index + 1].id
}

function begin(metGeluid) {
  geluid.value = metGeluid && startAudio()
  huidig.value = 'countdown'
}

async function ververs() {
  try {
    berichten.value = await api.berichten()
  } catch (e) {
    fout.value = 'Kan de API niet bereiken. Draait de server?'
  }
}

function ga(id) {
  vanCountdown.value = false
  if (id === 'verzonden') {
    laatste.value = ''
    ververs()
  }
  if (raketGroep.includes(id)) raketTeller.value++
  huidig.value = id
}

function bijVerzonden(bericht) {
  laatste.value = bericht
  berichten.value.unshift(bericht)
  huidig.value = 'verzonden'
}

async function intrekken(id) {
  try {
    await api.trekIn(id)
    berichten.value = berichten.value.filter(b => b.id !== id)
    if (laatste.value?.id === id) laatste.value = ''
  } catch (e) {
    fout.value = e.message
  }
}

onMounted(async () => {
  try {
    voyager.value = await api.voyager()
  } catch (e) {
    fout.value = 'Kan de API niet bereiken. Draait de server?'
  }
  ververs()
})
</script>

<template>
  <Hud :hoofdstukken="hoofdstukken.map(s => ({ ...s, naam: s.kop }))" :huidig="huidig" :menu-actief="huidig !== 'start'" @ga="ga" />
  <p v-if="fout" class="serverfout" role="alert">{{ fout }}</p>
  <Transition name="scherm">
    <div :key="laag" class="laag">
      <Titel v-if="huidig === 'titel'" @klaar="huidig = 'start'" />
      <Start v-if="huidig === 'start'" @start="begin" />
      <Countdown v-else-if="huidig === 'countdown'" @klaar="vanCountdown = true; huidig = 'lancering'" />
      <template v-else-if="laag === 'raket'">
        <Raket :key="raketTeller" :scherm="huidig" :van-countdown="vanCountdown" :sonde-camera="sondeCamera" @fase="huidig = $event" />
        <Sonde v-if="huidig === 'sonde'" @camera="sondeCamera = $event" @klaar="volgende" />
      </template>
      <Archief v-else-if="laag.startsWith('archief')" :deel="Number(laag.slice(-1))" :key="huidig" @klaar="volgende" />
      <Aarde v-else-if="huidig === 'aarde'" :voyager="voyager" @klaar="volgende" />
      <template v-else-if="huidig === 'baan' || huidig === 'baan2'">
        <Baan :deel="huidig === 'baan' ? 1 : 2" :key="huidig" @klaar="volgende" />
      </template>
      <template v-else-if="huidig === 'jupiter' || huidig === 'saturnus'">
        <Planeet :soort="huidig" :key="huidig" @klaar="volgende" />
      </template>
      <Onderweg v-else-if="huidig === 'onderweg'" :voyager="voyager" @klaar="volgende" />
      <Bericht v-else-if="huidig === 'bericht'" :voyager="voyager" @verzonden="bijVerzonden" />
      <Verzonden v-else-if="huidig === 'verzonden'" :bericht="laatste" :berichten="berichten" :voyager="voyager" @intrekken="intrekken" @opnieuw="huidig = 'bericht'" />
    </div>
  </Transition>
</template>

<style>
.laag { position: fixed; inset: 0; }
.scherm-enter-active, .scherm-leave-active { transition: opacity 1.1s ease; }
.scherm-enter-from, .scherm-leave-to { opacity: 0; }
html, body { overflow: hidden; height: 100%; }
</style>
