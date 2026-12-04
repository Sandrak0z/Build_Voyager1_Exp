<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { maakLanceerScene } from '../three/lancering.js'
import { PUNTEN } from '../three/voyager.js'
import { zetRumble } from '../audio.js'

const props = defineProps({
  scherm: { type: String, default: 'lancering' },
  vanCountdown: { type: Boolean, default: false },
  sondeCamera: { type: Object, default: null }
})
const emit = defineEmits(['fase'])

const KLIM_VANAF = 8000
const SCHEIDING_VANAF = 160000
const AUTO_TOT = 2600
const AUTO_SNELHEID = 900
const DRIFT = 140
const TOPSNELHEID = 36000

const canvas = ref(null)
let v = props.vanCountdown ? 375 : 0
let m = props.scherm === 'klim' ? 8001 : props.scherm === 'scheiding' || props.scherm === 'sonde' ? 160001 : props.vanCountdown ? 625 : 0
const hoogte = ref(m)
const fase = ref(props.scherm)
const kopWeg = ref(props.scherm === 'sonde')
const gestart = ref(props.vanCountdown || m > 0)
const toonHint = ref(!props.vanCountdown && props.scherm === 'lancering')
const geopend = performance.now()
let scheidStart = props.scherm === 'scheiding' ? geopend : props.scherm === 'sonde' ? geopend - 7000 : null
let sondeStart = props.scherm === 'sonde' ? geopend - 5000 : null
let vast = false
let scene, animId, vorige

function drukIn() {
  vast = true
}

function laatLos() {
  vast = false
}

function bijToetsOmlaag(e) {
  if (e.code !== 'Space') return
  e.preventDefault()
  vast = true
}

function bijToetsOmhoog(e) {
  if (e.code !== 'Space') return
  e.preventDefault()
  vast = false
}

function bijResize() {
  scene.pasAan()
}

function frame() {
  animId = requestAnimationFrame(frame)
  const nu = performance.now()
  const dt = Math.min((nu - vorige) / 1000, .05)
  vorige = nu
  if (fase.value !== 'sonde') {
    const scheiding = scheidStart !== null
    if (!scheiding) {
      if (!gestart.value && vast) gestart.value = true
      if (gestart.value) {
        const auto = m < AUTO_TOT
        const doel = auto ? AUTO_SNELHEID : vast ? TOPSNELHEID : DRIFT
        const k = auto ? .9 : vast ? 1.1 : .7
        v += (doel - v) * (1 - Math.exp(-k * dt))
        if (m > 2000) toonHint.value = true
      }
    } else {
      v -= v * (1 - Math.exp(-dt))
    }
    m += v * dt
    hoogte.value = m
    zetRumble(scheiding ? .15 : Math.min(1, v / 20000))
    if (fase.value === 'lancering' && m >= KLIM_VANAF) {
      fase.value = 'klim'
      emit('fase', 'klim')
    }
    if (fase.value === 'klim' && m >= SCHEIDING_VANAF) {
      fase.value = 'scheiding'
      scheidStart = nu
      v = TOPSNELHEID
      emit('fase', 'scheiding')
    }
    if (scheidStart !== null) {
      const sinds = nu - scheidStart
      if (sinds > 3200) kopWeg.value = true
      if (sinds > 6500) {
        fase.value = 'sonde'
        sondeStart = nu
        v = 0
        zetRumble(0)
        emit('fase', 'sonde')
      }
    }
  }
  scene.update({
    modus: 'vlucht',
    m,
    v,
    vlam: scheidStart !== null ? .6 : Math.min(1, v / 500),
    scheidT: scheidStart !== null ? (nu - scheidStart) / 1000 : undefined,
    mengT: props.vanCountdown && scheidStart === null ? (nu - geopend) / 1000 : undefined,
    sonde: sondeStart !== null ? { t: (nu - sondeStart) / 1000, cam: props.sondeCamera || PUNTEN.overzicht } : undefined
  }, dt)
}

onMounted(() => {
  scene = maakLanceerScene(canvas.value)
  vorige = performance.now()
  window.addEventListener('resize', bijResize)
  window.addEventListener('keydown', bijToetsOmlaag)
  window.addEventListener('keyup', bijToetsOmhoog)
  animId = requestAnimationFrame(frame)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animId)
  window.removeEventListener('resize', bijResize)
  window.removeEventListener('keydown', bijToetsOmlaag)
  window.removeEventListener('keyup', bijToetsOmhoog)
  scene.dispose()
  zetRumble(0)
})
</script>
