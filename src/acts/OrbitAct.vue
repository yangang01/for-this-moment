<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import InteractionHint from '../components/InteractionHint.vue'
import { storyContent } from '../content/storyContent'
import { holdProgressAt } from '../experience/orbitHold'

const emit = defineEmits<{ freeze: [value: boolean]; complete: [] }>()
const progress = ref(0)
const holding = ref(false)
const revealed = ref(false)
const idleSince = ref(Date.now())
let frame = 0
let releaseTimer: ReturnType<typeof setTimeout> | undefined

function holdTick(start: number) {
  progress.value = holdProgressAt(performance.now() - start)
  if (progress.value >= 1) { reveal(); return }
  frame = requestAnimationFrame(() => holdTick(start))
}

function startHold() {
  if (holding.value || revealed.value) return
  holding.value = true
  emit('freeze', true)
  const start = performance.now()
  frame = requestAnimationFrame(() => holdTick(start))
}

function cancelHold() {
  if (!holding.value || revealed.value) return
  cancelAnimationFrame(frame)
  holding.value = false
  progress.value = 0
  idleSince.value = Date.now()
  emit('freeze', false)
}

function reveal() {
  if (revealed.value) return
  cancelAnimationFrame(frame)
  holding.value = false
  progress.value = 1
  revealed.value = true
  emit('freeze', true)
  navigator.vibrate?.([12, 45, 12])
  releaseTimer = globalThis.setTimeout(() => {
    emit('freeze', false)
    emit('complete')
  }, 1100)
}

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  if (releaseTimer !== undefined) clearTimeout(releaseTimer)
})
</script>

<template>
  <section class="act orbit-act" :class="{ holding, revealed }">
    <p class="act-label">原来，有一束光总在附近</p>
    <div class="companion-system" aria-hidden="true">
      <div class="her-star"><i></i><b>✦</b></div>
      <div class="companion-track"><i class="companion-light"></i></div>
      <div class="memory-trails"><i v-for="index in 4" :key="index"></i></div>
    </div>
    <button class="time-hold" type="button" :style="{ '--hold-progress': `${progress * 360}deg` }" @pointerdown="startHold" @pointerup="cancelHold" @pointerleave="cancelHold" @pointercancel="cancelHold">
      <span>{{ revealed ? '这一刻被接住了' : holding ? '别松手' : '按住这一刻' }}</span>
      <small>{{ Math.round(progress * 100) }}%</small>
    </button>
    <Transition name="orbit-copy">
      <div v-if="revealed" class="orbit-copy" aria-live="polite">
        <p v-for="line in storyContent.orbitLines" :key="line">{{ line }}</p>
      </div>
    </Transition>
    <InteractionHint v-if="!holding && !revealed" :idle-since="idleSince" instruction="那束光还在绕着她走" strong-instruction="长按中央，让时间停下来" auto-label="替我停住这一刻" @assist="reveal" />
  </section>
</template>
