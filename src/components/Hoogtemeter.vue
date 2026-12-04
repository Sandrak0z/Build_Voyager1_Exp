<template>
  <div class="meter">
    <svg width="90" height="256" viewBox="0 0 90 256">
      <line v-for="streep in streepjes" :key="streep.n" :x1="streep.x" :y1="streep.y" x2="22" :y2="streep.y" stroke="#f2f2f2" opacity=".6" />
      <g fill="none" stroke="#e8b84a" stroke-width="2">
        <path d="M26 100 L26 112 L38 112" />
        <path d="M26 156 L26 144 L38 144" />
        <path d="M84 100 L84 112 L72 112" />
        <path d="M84 156 L84 144 L72 144" />
      </g>
    </svg>
    <div class="vak">
      <div class="getal">{{ getal }}</div>
      <div class="eenheid">{{ eenheid }}</div>
    </div>
    <p v-if="tekst" class="tekst">{{ tekst }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({
  waarde: { type: Number, default: 0 },
  eenheid: { type: String, default: 'm' },
  stap: { type: Number, default: 100 },
  tekst: { type: String, default: '' }
})

const streepjes = computed(() => {
  const basis = Math.floor(props.waarde / props.stap)
  const lijst = []
  for (let i = 0; i < 17; i++) {
    const n = basis + 8 - i
    const y = ((n * props.stap - props.waarde) / props.stap) * -16 + 128
    if (y < 0 || y > 256) continue
    lijst.push({ n, y, x: n % 5 === 0 ? 8 : 14 })
  }
  return lijst
})

const getal = computed(() => props.waarde < 100 ? props.waarde.toFixed(1).replace('.', ',') : String(Math.round(props.waarde)))
</script>

<style scoped>
.meter { position: fixed; left: max(14px, 2vw); top: 50%; transform: translateY(-50%); width: 90px; height: 256px; z-index: 20; color: #f2f2f2; font-family: "Chakra Petch"; pointer-events: none; }
.vak { position: absolute; left: 28px; top: 50%; transform: translateY(-50%); min-width: 52px; text-align: center; }
.getal { font-size: 13px; font-variant-numeric: tabular-nums; font-weight: 400; }
.eenheid { font-size: 12px; color: #f5c542; letter-spacing: .1em; }
.tekst { position: absolute; top: 270px; left: 0; font-size: 12px; color: #f5c542; letter-spacing: .1em; text-transform: uppercase; white-space: nowrap; }
</style>
