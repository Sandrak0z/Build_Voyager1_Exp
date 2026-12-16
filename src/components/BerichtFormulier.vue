<script setup>
import { ref } from 'vue'
import { api } from '../api.js'

const emit = defineEmits(['verzonden'])
const naam = ref('')
const tekst = ref('')
const fout = ref('')
const bezig = ref(false)

async function verstuur() {
  if (bezig.value) return
  bezig.value = true
  fout.value = ''
  try {
    const bericht = await api.verstuur(naam.value.slice(0, 30) || 'Een bezoeker', tekst.value.slice(0, 140))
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
  <form class="bericht-formulier" novalidate @submit.prevent="verstuur">
    <div class="bericht-veld">
      <input v-model="naam" type="text" maxlength="30" autocomplete="off" aria-label="Je naam" placeholder="Je naam (optioneel)" @keydown.enter.prevent>
      <textarea v-model="tekst" rows="2" maxlength="140" aria-label="Bericht" placeholder="Hallo Voyager, we denken nog steeds aan jou." @keydown.enter.exact.prevent="verstuur"></textarea>
      <span class="teller">{{ tekst.length }} / 140</span>
    </div>
    <div class="bericht-acties">
      <span class="bericht-hint" role="status">{{ fout || 'Druk op enter om te verzenden' }}</span>
      <button type="submit" aria-label="Verstuur naar Voyager" :disabled="bezig">{{ bezig ? '…' : 'Send' }}</button>
    </div>
  </form>
</template>

<style scoped>
.bericht-formulier { width: 100%; }
.bericht-veld { position: relative; border: 2px solid #e9c05a; border-radius: 12px; background: rgba(8,11,18,.92); transition: box-shadow .2s ease; }
.bericht-veld:focus-within { box-shadow: 0 0 0 3px rgba(233,192,90,.25); }
input, textarea { display: block; width: 100%; border: 0; outline: 0; background: transparent; }
input { padding: 12px 16px 8px; border-bottom: 1px solid rgba(233,192,90,.35); color: #e9c05a; font-family: "Chakra Petch", sans-serif; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; }
input:focus { border-bottom-color: #e9c05a; }
input::placeholder { color: rgba(233,192,90,.6); opacity: 1; }
textarea { min-height: 70px; max-height: 20vh; padding: 10px 16px 30px; resize: none; overflow-y: auto; color: #fff; font-family: Inter, sans-serif; font-size: 17px; line-height: 1.4; }
textarea::placeholder { color: rgba(255,255,255,.45); opacity: 1; }
.teller { position: absolute; bottom: 9px; left: 16px; color: #aeb4c2; font-family: "Chakra Petch", sans-serif; font-size: 12px; letter-spacing: .08em; }
.bericht-acties { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 16px; }
.bericht-hint { color: #fff; font-family: "Chakra Petch", sans-serif; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; text-shadow: 0 1px 8px #000; }
button { display: flex; flex: 0 0 68px; width: 68px; height: 68px; align-items: center; justify-content: center; padding: 0 0 0 .08em; border: 0; border-radius: 50%; background: #e9c05a; color: #1b1608; box-shadow: 0 0 0 4px rgba(233,192,90,.22), 0 6px 20px rgba(0,0,0,.5); font-family: "Chakra Petch", sans-serif; font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; transition: background .2s ease, transform .15s ease, opacity .2s ease; }
button:not(:disabled):hover { background: #f5d16e; filter: none; }
button:not(:disabled):active { transform: scale(.94); }
button:disabled { opacity: .6; cursor: wait; }
</style>