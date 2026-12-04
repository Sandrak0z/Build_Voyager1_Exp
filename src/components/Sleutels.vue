<template>
  <div class="sleutels">
    <p v-if="tekst" class="tekst">{{ tekst }}</p>
    <div class="rij">
      <div v-if="spatie" class="toets spatie" :class="{ actief }">SPATIE</div>
      <template v-if="pijlen">
        <div class="toets">↑</div>
        <div class="toets">←</div>
        <div class="toets">↓</div>
        <div class="toets">→</div>
      </template>
    </div>
  </div>
</template>

<script setup>
defineProps({
  tekst: { type: String, default: '' },
  spatie: { type: Boolean, default: true },
  pijlen: { type: Boolean, default: false },
  actief: { type: Boolean, default: false }
})
</script>

<style scoped>
.sleutels { position: fixed; bottom: 28px; left: 0; right: 0; z-index: 20; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 0 16px; text-align: center; color: #f2f2f2; font-family: "Chakra Petch"; pointer-events: none; }
.tekst { font-size: 12px; letter-spacing: .1em; text-transform: uppercase; text-shadow: 0 1px 8px #000; }
.rij { display: flex; align-items: center; justify-content: center; gap: 14px; }
.toets { --goud: linear-gradient(#f5c542, #f5c542); min-width: 38px; height: 38px; padding: 0 10px; display: flex; align-items: center; justify-content: center; font-size: 12px; letter-spacing: .1em; background-image: var(--goud), var(--goud), var(--goud), var(--goud), var(--goud), var(--goud), var(--goud), var(--goud); background-size: 8px 2px, 2px 8px, 8px 2px, 2px 8px, 8px 2px, 2px 8px, 8px 2px, 2px 8px; background-position: 0 0, 0 0, 100% 0, 100% 0, 0 100%, 0 100%, 100% 100%, 100% 100%; background-repeat: no-repeat; }
.spatie { min-width: 150px; }
.actief { background-color: rgba(245, 197, 66, .25); }
</style>
