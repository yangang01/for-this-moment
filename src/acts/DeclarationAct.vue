<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import InteractionHint from '../components/InteractionHint.vue'
import { storyContent } from '../content/storyContent'
import { declarationFrameAt } from '../experience/declarationSequence'

const emit = defineEmits<{ sent: []; complete: [] }>()
const text = ref('')
const ready = ref(false)
const sent = ref(false)
const continueReady = ref(false)
const continued = ref(false)
const idleSince = ref(Date.now())
const startY = ref(0)
let frame = 0
let completionTimer: ReturnType<typeof setTimeout> | undefined

function tick(start: number) {
  const elapsed = performance.now() - start
  text.value = declarationFrameAt(elapsed)
  if (elapsed >= 3200) {
    ready.value = true
    idleSince.value = Date.now()
    return
  }
  frame = requestAnimationFrame(() => tick(start))
}

function send() {
  if (!ready.value || sent.value) return
  sent.value = true
  navigator.vibrate?.([12, 40, 18])
  emit('sent')
  const settleDelay = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1800
  completionTimer = globalThis.setTimeout(() => { continueReady.value = true }, settleDelay)
}

function continueStory() {
  if (!continueReady.value || continued.value) return
  continued.value = true
  emit('complete')
}

function pointerDown(event: PointerEvent) { startY.value = event.clientY }
function pointerUp(event: PointerEvent) { if (startY.value - event.clientY >= 48) send() }

onMounted(() => { frame = requestAnimationFrame(() => tick(performance.now())) })
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  if (completionTimer !== undefined) clearTimeout(completionTimer)
})
</script>

<template>
  <section class="act declaration-act" :class="{ sent }" @pointerdown="pointerDown" @pointerup="pointerUp">
    <p class="act-label">那天，我终于决定说出口</p>
    <div class="declaration-silence" aria-hidden="true"><i></i><i></i></div>
    <div class="typing-field" :class="{ ready }">
      <span>{{ text }}</span><i v-if="!sent"></i>
      <small v-if="!ready">有些话，删了又写</small>
    </div>
    <button class="send-declaration" type="button" :disabled="!ready || sent" @click="send">
      <i aria-hidden="true">↑</i><span>{{ sent ? '已经送达' : '向上滑动发送' }}</span>
    </button>
    <Transition name="truth-reveal">
      <div v-if="sent" class="declaration-truth" aria-live="polite">
        <div class="separate-stars" aria-hidden="true"><i></i><i></i><b></b></div>
        <p v-for="line in storyContent.declarationAfter" :key="line">{{ line }}</p>
      </div>
    </Transition>
    <button v-if="continueReady" type="button" class="story-continue declaration-continue" :disabled="continued" @click="continueStory">看看最后的心意</button>
    <InteractionHint v-if="ready && !sent" :idle-since="idleSince" instruction="这句话已经写好了" strong-instruction="向上滑动，把它送出去" auto-label="发送这句话" @assist="send" />
  </section>
</template>
