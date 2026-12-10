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

<template>
  <div class="raket-laag" @pointerdown="drukIn" @pointerup="laatLos" @pointerleave="laatLos">
    <canvas ref="canvas" class="raket-canvas"></canvas>
    <div v-if="fase !== 'sonde'" class="hoogtemeter">
      <span>{{ hoogte < 10000 ? `${Math.round(hoogte / 100) * 100}` : `${Math.round(hoogte / 5000) * 5}` }}</span>
      <span class="eenheid">{{ hoogte < 10000 ? 'm' : 'km' }}</span>
      <small v-if="fase === 'scheiding'">Hoogte</small>
    </div>
    <Transition name="hint">
      <button v-if="fase !== 'scheiding' && fase !== 'sonde' && toonHint" type="button" class="raket-hint" :class="{ actief: vast }" @pointerdown.stop="drukIn" @pointerup.stop="laatLos" @pointerleave.stop="laatLos">
        <span class="raket-hint__toets">SPATIE</span>
        <span class="raket-hint__tekst">{{ fase === 'lancering' && !vanCountdown && !vast && hoogte < 100 ? 'Houd spatie ingedrukt om te lanceren' : 'Houd spatie ingedrukt om sneller te stijgen' }}</span>
      </button>
    </Transition>
  </div>
</template>

<style scoped>
.raket-laag { position: fixed; inset: 0; z-index: 10; touch-action: none; color: #fff; font-family: 'Chakra Petch', sans-serif; }
.raket-canvas { display: block; width: 100%; height: 100%; }
.hint-enter-active, .hint-leave-active { transition: opacity .8s ease; }
.hint-enter-from, .hint-leave-to { opacity: 0; }
.hoogtemeter { position: absolute; left: max(24px, 5vw); top: 50%; display: flex; flex-direction: column; color: #fff; font-size: clamp(24px, 4vw, 48px); text-shadow: 0 2px 14px rgba(0,0,0,.55); transform: translateY(-50%); pointer-events: none; }
.eenheid { color: #f5c542; font-size: 14px; letter-spacing: .14em; }
.hoogtemeter small { margin-top: 8px; font-size: 12px; letter-spacing: .12em; }
.raket-hint { position: absolute; bottom: 8vh; left: 50%; display: grid; justify-items: center; gap: 8px; padding: 0; border: 0; background: transparent; color: #fff; transform: translateX(-50%); cursor: pointer; }
.raket-hint__toets { position: relative; display: grid; place-items: center; min-width: 172px; min-height: 54px; padding: 0 24px; background: transparent; color: #f5f7fa; font-size: 17px; font-weight: 700; letter-spacing: .1em; text-shadow: 0 0 10px rgba(255,255,255,.25); }
.raket-hint__toets::before { position: absolute; inset: 0; background: linear-gradient(#f5c542, #f5c542) left top / 12px 2px no-repeat, linear-gradient(#f5c542, #f5c542) left top / 2px 12px no-repeat, linear-gradient(#f5c542, #f5c542) right top / 12px 2px no-repeat, linear-gradient(#f5c542, #f5c542) right top / 2px 12px no-repeat, linear-gradient(#f5c542, #f5c542) left bottom / 12px 2px no-repeat, linear-gradient(#f5c542, #f5c542) left bottom / 2px 12px no-repeat, linear-gradient(#f5c542, #f5c542) right bottom / 12px 2px no-repeat, linear-gradient(#f5c542, #f5c542) right bottom / 2px 12px no-repeat; content: ''; }
.raket-hint__tekst { color: rgba(245, 247, 250, .88); font-family: 'Chakra Petch', sans-serif; font-size: 12px; letter-spacing: .06em; text-align: center; text-shadow: 0 2px 10px rgba(0,0,0,.8); }
.raket-hint.actief .raket-hint__toets { color: #f5c542; }
.raket-hint:focus-visible { outline: 2px solid #f5c542; outline-offset: 5px; }
</style>
