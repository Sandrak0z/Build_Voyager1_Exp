<template>
  <div class="start">
    <p class="eyebrow">Lancering van Voyager 1</p>
    <p class="jaarregel"><span ref="dag" class="dag">5 SEPTEMBER&nbsp;</span><span>{{ jaar }}</span></p>
    <p class="plaats">CAPE CANAVERAL, FLORIDA</p>
    <div v-if="knoppen" class="knoppen">
      <button class="hoofd" @click="emit('start', true)">
        <span>Start ervaring</span>
        <span class="cirkel">→</span>
      </button>
      <button class="tekst" @click="emit('start', false)">Of ga zonder geluid naar binnen</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
const emit = defineEmits(['start'])
const dag = ref(null)
const jaar = ref(new Date().getFullYear())
const knoppen = ref(false)
const teller = { waarde: jaar.value }
let tween, dagTween, dagTimer, knopTimer

function toets(e) {
  if (e.key === 'Enter' && knoppen.value) emit('start', true)
}

onMounted(() => {
  window.addEventListener('keydown', toets)
  tween = gsap.to(teller, {
    waarde: 1977, duration: 3.2, delay: 0.6, ease: 'power2.inOut',
    onUpdate: () => { jaar.value = Math.round(teller.waarde) },
    onComplete: () => {
      jaar.value = 1977
      dagTimer = setTimeout(() => {
        dagTween = gsap.fromTo(dag.value, { maxWidth: 0, opacity: 0 }, { maxWidth: '12em', opacity: 1, duration: 1 })
      }, 400)
      knopTimer = setTimeout(() => { knoppen.value = true }, 1800)
    }
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', toets)
  tween?.kill()
  dagTween?.kill()
  clearTimeout(dagTimer)
  clearTimeout(knopTimer)
})
</script>

<style scoped>
.start { position: fixed; inset: 0; z-index: 40; background: #232932; color: #f2f2f2; font-family: "Chakra Petch"; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.eyebrow { font-family: "Chakra Petch"; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #f5c542; margin-bottom: 14px; }
.jaarregel { font-weight: 700; font-size: clamp(24px, 4.6vw, 52px); letter-spacing: .06em; font-variant-numeric: tabular-nums; margin-bottom: 14px; }
.dag { display: inline-block; vertical-align: bottom; overflow: hidden; white-space: nowrap; max-width: 0; opacity: 0; }
.plaats { font-size: clamp(12px, 1.6vw, 17px); letter-spacing: .06em; }
.knoppen { margin-top: 26px; display: flex; flex-direction: column; align-items: center; gap: 18px; animation: verschijn 1s; }
@keyframes verschijn { from { opacity: 0; } to { opacity: 1; } }
.hoofd { display: flex; align-items: center; gap: 18px; background: transparent; border: 0; padding: 0; color: #f2f2f2; font-family: "Chakra Petch"; font-weight: 400; font-size: 13px; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }
.cirkel { width: 54px; height: 54px; border: 1px solid #f5c542; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 18px rgba(245, 197, 66, .35), inset 0 0 12px rgba(245, 197, 66, .2); transition: box-shadow .3s; animation: puls 2.4s ease-in-out infinite; }
.hoofd:hover .cirkel { box-shadow: 0 0 28px rgba(245, 197, 66, .6), inset 0 0 12px rgba(245, 197, 66, .2); }
@keyframes puls { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
.tekst { background: transparent; border: 0; padding: 0; color: #f5c542; font-family: "Chakra Petch"; font-weight: 400; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }
</style>
