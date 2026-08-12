<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import InteractionHint from '../components/InteractionHint.vue'
import { replyCount, storyContent } from '../content/storyContent'
import { replyLayout, replyPhase } from '../experience/replyLayout'

const props = defineProps<{ index: number }>()
const emit = defineEmits<{ reply: []; complete: [] }>()
const replyingIndex = ref<number | null>(null)
const idleSince = ref(Date.now())
const progress = computed(() => props.index / replyCount)
const phase = computed(() => replyPhase(props.index))
let completeTimer: ReturnType<typeof setTimeout> | undefined

watch(() => props.index, (value) => {
  replyingIndex.value = null
  idleSince.value = Date.now()
  if (completeTimer !== undefined) clearTimeout(completeTimer)
  if (value === replyCount) completeTimer = globalThis.setTimeout(() => emit('complete'), 1800)
}, { immediate: true })

const messageStyle = (messageIndex: number) => ({
  '--message-x': `${replyLayout[messageIndex].x}%`,
  '--message-y': `${replyLayout[messageIndex].y}%`,
  '--message-scale': replyLayout[messageIndex].scale,
})

function answer(index: number) {
  if (index !== props.index || replyingIndex.value !== null) return
  replyingIndex.value = index
  navigator.vibrate?.(10)
  globalThis.setTimeout(() => emit('reply'), 760)
}

onBeforeUnmount(() => {
  if (completeTimer !== undefined) clearTimeout(completeTimer)
})
</script>

<template>
  <section class="act reply-act" :class="`phase-${phase}`">
    <p class="act-label">那些被认真接住的消息</p>
    <div class="reply-galaxy" :style="{ '--reply-progress': progress }">
      <div class="central-presence" aria-hidden="true"><i></i><b>✦</b></div>
      <div v-for="(entry, messageIndex) in storyContent.replies" :key="entry.incoming" class="message-system" :class="{ completed: messageIndex < index, active: messageIndex === index, replying: replyingIndex === messageIndex }" :style="messageStyle(messageIndex)">
        <button type="button" class="message-planet" :disabled="messageIndex !== index || replyingIndex !== null" :aria-label="`打开消息：${entry.incoming}`" @click="answer(messageIndex)">
          <span>{{ entry.incoming }}</span><small>{{ messageIndex < index ? '已接住' : messageIndex === index ? '等待回应' : '远处的消息' }}</small>
        </button>
        <div v-if="messageIndex < index || replyingIndex === messageIndex" class="orbit-reply" aria-hidden="true"><i></i><span>{{ entry.outgoing }}</span></div>
      </div>
    </div>
    <Transition name="reply-reveal">
      <p v-if="index === replyCount" class="reply-reveal" role="status">{{ storyContent.replyReveal }}</p>
    </Transition>
    <p class="reply-live" aria-live="polite">{{ replyingIndex === null ? '' : storyContent.replies[replyingIndex].outgoing }}</p>
    <div class="reply-progress"><span>{{ index }} / {{ replyCount }}</span><i><b :style="{ width: `${progress * 100}%` }"></b></i></div>
    <InteractionHint
      v-if="index < replyCount && replyingIndex === null"
      :idle-since="idleSince"
      instruction="一颗消息星正在等你"
      strong-instruction="触碰发光的消息，看看谁会回应"
      auto-label="替我接住"
      @assist="answer(index)"
    />
  </section>
</template>
