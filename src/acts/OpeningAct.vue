<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import InteractionHint from '../components/InteractionHint.vue'
import { storyContent } from '../content/storyContent'

const emit = defineEmits<{ awaken: []; complete: [] }>()
const awakening = ref(false)
const idleSince = ref(Date.now())
let completionTimer: ReturnType<typeof setTimeout> | undefined

function awaken() {
  if (awakening.value) return
  awakening.value = true
  emit('awaken')
  navigator.vibrate?.(8)
  completionTimer = globalThis.setTimeout(() => emit('complete'), 700)
}

onBeforeUnmount(() => {
  if (completionTimer !== undefined) clearTimeout(completionTimer)
})
</script>

<template>
  <section class="act opening-act" :class="{ awakening }">
    <div class="opening-depth" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="kicker">PRIVATE SIGNAL · 23:00</p>
    <button class="arrival-message" type="button" :disabled="awakening" @click="awaken">
      <span>{{ storyContent.openingMessage }}</span>
      <small>刚刚</small>
    </button>
    <div class="opening-title">
      <span>FOR THIS MOMENT</span>
      <h1>{{ storyContent.title }}</h1>
      <p>{{ storyContent.opening }}</p>
    </div>
    <InteractionHint
      v-if="!awakening"
      :idle-since="idleSince"
      instruction="有一条消息抵达了"
      strong-instruction="轻轻碰一下这条消息"
      auto-label="打开消息"
      @assist="awaken"
    />
  </section>
</template>
