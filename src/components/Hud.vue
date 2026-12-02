<template>
  <div class="hud">
    <div class="topbar">
      <div></div>
      <button v-show="menuActief" class="menu-btn" @click="toggleMenu">
        <span class="menu-text">{{ menuOpen ? 'Sluit' : 'Menu' }}</span>
        <div class="dot"></div>
      </button>
    </div>
    <div v-show="menuOpen" class="menu-overlay" aria-label="Hoofdstukken" @click.self="menuOpen=false">
      <div class="menu-items">
        <button v-for="item in hoofdstukken" :key="item.id" class="menu-item" :class="{active:item.id===huidig}" @click="$emit('ga',item.id);menuOpen=false">
          <span class="nummer">{{ item.nr }}</span>
          <span>{{ item.naam }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
defineProps({
  hoofdstukken: { type: Array, default: () => [] },
  huidig: String,
  menuActief: { type: Boolean, default: true }
})
defineEmits(['ga'])
const menuOpen = ref(false)
function toggleMenu() { menuOpen.value = !menuOpen.value }
</script>
<style scoped>
.hud { position: relative; pointer-events: none; }
.topbar { position: fixed; top: 24px; left: max(20px, 3vw); right: max(20px, 3vw); z-index: 60; display: flex; justify-content: flex-start; align-items: center; pointer-events: auto; }
.menu-btn { width: 62px; height: 62px; border-radius: 50%; border: 1px solid #f5c542; background: rgba(35, 41, 50, .25); color: #f2f2f2; font-family: "Chakra Petch"; font-weight: 400; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; position: relative; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 18px rgba(245, 197, 66, .35), inset 0 0 12px rgba(245, 197, 66, .2); }
.menu-text { pointer-events: none; }
.dot { position: absolute; width: 5px; height: 5px; background: #f5c542; border-radius: 50%; animation: orbit 6s linear infinite; transform-origin: 25px 25px; }
@keyframes orbit { from { transform: rotate(0deg) translateX(21px); } to { transform: rotate(360deg) translateX(21px); } }
.menu-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(35, 41, 50, .96); z-index: 55; display: flex; align-items: center; justify-content: center; animation: fadeIn .35s; pointer-events: auto; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.menu-items { display: flex; flex-direction: column; gap: 6px; padding: 90px max(24px, 14vw); width: 100%; max-height: 100vh; overflow-y: auto; }
.menu-item { background: transparent; border: none; color: #f2f2f2; font-family: "Chakra Petch"; font-weight: 400; font-size: clamp(16px, 2.6vw, 26px); letter-spacing: .1em; text-transform: uppercase; cursor: pointer; display: flex; gap: 18px; align-items: center; padding: 6px 12px; transition: color .2s; }
.menu-item:hover { color: #f5c542; }
.menu-item.active { color: #f5c542; }
.nummer { color: #f5c542; font-size: 12px; min-width: 2.6em; }
</style>
