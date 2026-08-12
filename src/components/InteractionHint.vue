<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { hintLevelAt } from '../experience/hintPolicy'

const props = defineProps<{
  idleSince: number
  instruction: string
  strongInstruction: string
  autoLabel: string
}>()
const emit = defineEmits<{ assist: [] }>()
const now = ref(Date.now())
let ticker: ReturnType<typeof setInterval> | undefined
const level = computed(() => hintLevelAt(Math.max(0, now.value - props.idleSince)))

onMounted(() => {
  ticker = globalThis.setInterval(() => { now.value = Date.now() }, 250)
})
onBeforeUnmount(() => {
  if (ticker !== undefined) clearInterval(ticker)
})
</script>

<template>
  <Transition name="hint-fade">
    <div v-if="level > 0" class="interaction-hint" :class="`level-${level}`" role="status">
      <i v-if="level >= 2" aria-hidden="true">⌁</i>
      <span>{{ level >= 2 ? strongInstruction : instruction }}</span>
      <button v-if="level >= 3" type="button" @click="emit('assist')">{{ autoLabel }}</button>
    </div>
  </Transition>
</template>

<style scoped>
.interaction-hint{position:absolute;z-index:12;left:50%;bottom:max(28px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;max-width:calc(100% - 42px);padding:9px 13px;border:1px solid #d9c8ff36;border-radius:999px;background:#090817c7;color:#d8d2e6;font-size:11px;letter-spacing:.04em;transform:translateX(-50%);backdrop-filter:blur(12px);pointer-events:none}.interaction-hint span{white-space:nowrap;flex:none}
.interaction-hint i{color:#f2d28e;font-size:18px;animation:hint-pulse 1.2s ease-in-out infinite}.interaction-hint button{border:0;border-radius:999px;padding:6px 10px;background:#f2d28e;color:#21182b;font:inherit;white-space:nowrap;flex:none;pointer-events:auto}.hint-fade-enter-active,.hint-fade-leave-active{transition:.35s ease}.hint-fade-enter-from,.hint-fade-leave-to{opacity:0;transform:translate(-50%,8px)}@keyframes hint-pulse{50%{transform:translateY(-4px);filter:drop-shadow(0 0 8px #f2d28e)}}
@media (prefers-reduced-motion:reduce){.interaction-hint i{animation:none}}
</style>
