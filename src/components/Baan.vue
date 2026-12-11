<template>
  <div class="baan">
    <svg ref="svg" viewBox="-60 -120 1032 800" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="gloed">
          <stop offset="0" stop-color="#fffbe9" />
          <stop offset=".12" stop-color="#fff2c9" />
          <stop offset=".3" stop-color="#d8b479" stop-opacity=".55" />
          <stop offset=".6" stop-color="#8a6a3d" stop-opacity=".22" />
          <stop offset="1" stop-color="#8a6a3d" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g class="inhoud">
        <circle cx="492" cy="282" r="150" fill="url(#gloed)" />
        <circle v-for="b in banen" :key="b[0]" cx="492" cy="282" :r="b[0]" fill="none" stroke="#fff" :stroke-width="b[1]" :stroke-opacity="b[2]" />
        <circle cx="492" cy="282" r="17" fill="#fff" />
        <circle v-for="p in puntjes" :key="p.join()" :cx="p[0]" :cy="p[1]" r="2.4" fill="#fff" />
        <path v-for="(r, i) in routes" :key="i" class="route" :d="pad(r)" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="14 12" />
        <g v-for="p in planeten" :key="p.naam">
          <ellipse v-if="p.ring" :cx="p.x" :cy="p.y" rx="11" ry="3.2" fill="none" :stroke="kleur(p)" stroke-width="1.6" />
          <circle :cx="p.x" :cy="p.y" :r="p.r" :fill="kleur(p)" />
          <text :x="p.x + p.l[0]" :y="p.y + p.l[1]" :text-anchor="p.ankers">{{ p.naam }}</text>
        </g>
        <image v-if="afbeelding" :href="afbeelding" :x="sondePunt.x - 42" :y="sondePunt.y - 42" width="84" height="84" class="sonde" />
        <circle v-else :cx="sondePunt.x" :cy="sondePunt.y" r="5" fill="#f5c542" />
      </g>
    </svg>
    <p class="titel">Baan van Voyager I</p>
    <p class="jaar">{{ jaar }}</p>
    <p class="noot">Zwaartekracht versnelt de sonde</p>
    <p class="scrollhint"><i></i><span>{{ voortgang >= 1 ? (deel === 1 ? 'Jupiter bereikt' : 'Saturnus bereikt') : 'Scroll om verder te reizen' }}</span></p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { gebruikScroll } from '../utils/scroll.js'
import { voyagerAfbeelding } from '../three/sprite.js'

const props = defineProps({ deel: { type: Number, default: 1 } })
const emit = defineEmits(['klaar'])

const { voortgang, glad: g } = gebruikScroll(0.0006, () => emit('klaar'))
const svg = ref(null)
const afbeelding = ref('')

const banen = [[26, 1, .35], [42, 1, .4], [60, 1.2, .5], [85, 1.6, .8], [105, 1.6, .8], [177, 2.4, 1], [225, 2.4, 1], [318, 2.6, 1], [393, 2.6, 1]]
const puntjes = [[569, 262], [432, 287], [582, 343], [468, 258]]
const planeten = [
  { x: 487, y: 197, r: 3, naam: 'Earth', l: [0, -12], ankers: 'middle' },
  { x: 366, y: 406, r: 6, naam: 'Jupiter', l: [17, 4], ankers: 'start' },
  { x: 558, y: 497, r: 5, naam: 'Saturn', l: [0, -16], ankers: 'middle', ring: true },
  { x: 810, y: 309, r: 6, naam: 'Uranus', l: [-14, 4], ankers: 'end' },
  { x: 866, y: 162, r: 6, naam: 'Neptune', l: [-14, 4], ankers: 'end' }
]
const routes = [
  [[487, 197], [412, 214], [364, 268], [350, 340], [366, 406]],
  [[366, 406], [392, 462], [468, 500], [558, 497]],
  [[558, 497], [660, 512], [765, 505], [818, 440], [832, 330], [824, 292]]
]

const pad = pts => pts.reduce((d, c, i) => {
  if (!i) return `M${c}`
  const a = pts[i - 2] || pts[i - 1]
  const b = pts[i - 1]
  const e = pts[i + 1] || c
  return `${d}C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c}`
}, '')

const kleur = p => {
  const goud = (p.naam === 'Jupiter' && (props.deel === 2 || voortgang.value === 1)) || (p.naam === 'Saturn' && props.deel === 2 && voortgang.value === 1)
  return goud ? '#f5c542' : '#fff'
}

const sondePunt = computed(() => {
  const route = svg.value?.querySelectorAll('.route')[props.deel - 1]
  if (!route) return { x: routes[0][0][0], y: routes[0][0][1] }
  return route.getPointAtLength(route.getTotalLength() * g.value)
})
const jaar = computed(() => props.deel === 1 ? Math.round(1977 + 2 * g.value) : Math.round(1979 + g.value))

onMounted(async () => { afbeelding.value = await voyagerAfbeelding() })
</script>

<style scoped>
.baan { position: fixed; inset: 0; z-index: 10; background: radial-gradient(circle at 54% 50%, #4b4338 0%, #231f1a 34%, #0d0c0b 68%, #070706 100%); font-family: "Chakra Petch"; }
svg { width: 100%; height: 100%; display: block; }
.inhoud { transform-box: view-box; transform-origin: 50% 50%; animation: inzoomen 2.4s cubic-bezier(.2, .7, .2, 1) both; }
@keyframes inzoomen { from { transform: scale(2.2); opacity: 0; } to { transform: scale(1); opacity: 1; } }
text { fill: #fff; font-family: "Chakra Petch"; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; }
.sonde { filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .6)); }
.titel, .jaar { position: absolute; top: 38px; font-family: Inter; font-weight: 700; font-size: clamp(20px, 2.5vw, 30px); color: #fff; text-shadow: 0 2px 12px #000; font-variant-numeric: tabular-nums; }
.titel { left: calc(max(20px, 3vw) + 62px + 28px); }
.jaar { right: max(20px, 3vw); }
.noot { position: absolute; left: max(20px, 3vw); bottom: 28px; font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: var(--gold); text-shadow: 0 1px 8px #000; }
.scrollhint { position: absolute; right: max(24px, 5vw); bottom: 28px; }
</style>
