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
  { id: 'titel', nr: 1, kop: 'Titel' },
  { id: 'start', nr: 2, kop: 'Start' },
  { id: 'countdown', nr: 3, kop: 'Countdown' },
  { id: 'lancering', nr: 4, kop: 'Lancering' },
  { id: 'klim', nr: 5, kop: 'Klim' },
  { id: 'scheiding', nr: 6, kop: 'Scheiding' },
  { id: 'sonde', nr: 7, kop: 'De sonde' },
  { id: 'archief1', nr: 8, kop: 'Archief 1' },
  { id: 'archief2', nr: 9, kop: 'Archief 2' },
  { id: 'archief3', nr: 10, kop: 'Archief 3' },
  { id: 'aarde', nr: 11, kop: 'Aarde en sonde' },
  { id: 'baan', nr: 12, kop: 'Baan' },
  { id: 'jupiter', nr: 12.1, kop: 'Jupiter' },
  { id: 'baan2', nr: 12.2, kop: 'Baan naar Saturnus' },
  { id: 'saturnus', nr: 12.3, kop: 'Saturnus' },
  { id: 'onderweg', nr: 13, kop: 'Nog altijd onderweg' },
  { id: 'bericht', nr: 14, kop: 'Bericht sturen' },
  { id: 'verzonden', nr: 15, kop: 'Bericht onderweg' }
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
