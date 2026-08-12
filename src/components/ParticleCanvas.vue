<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ParticleUniverse } from '../particles/ParticleUniverse'
import type { ParticleMode } from '../experience/types'

const props = withDefaults(defineProps<{
  mode: ParticleMode
  intensity?: number
  progress?: number
  frozen?: boolean
}>(), { intensity: 0.88, progress: 0, frozen: false })
const host = ref<HTMLElement | null>(null)
let universe: ParticleUniverse | undefined

onMounted(() => {
  if (!host.value) return
  try {
    universe = new ParticleUniverse(host.value)
    universe.setMode(props.mode)
    universe.setIntensity(props.intensity)
    universe.setProgress(props.progress)
    universe.setFrozen(props.frozen)
  } catch {
    host.value.classList.add('particle-fallback')
  }
})
watch(() => props.mode, (mode) => universe?.setMode(mode))
watch(() => props.intensity, (value) => universe?.setIntensity(value))
watch(() => props.progress, (value) => universe?.setProgress(value))
watch(() => props.frozen, (value) => universe?.setFrozen(value))
onBeforeUnmount(() => universe?.dispose())
</script>

<template><div ref="host" class="particle-canvas" aria-hidden="true"></div></template>
