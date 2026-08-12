<script setup lang="ts">
import { ref, watch } from 'vue'
import InteractionHint from '../components/InteractionHint.vue'
import { storyContent } from '../content/storyContent'

const props = defineProps<{ index: number }>()
const emit = defineEmits<{ reply: [] }>()
const replyingIndex = ref<number | null>(null)
const idleSince = ref(Date.now())

watch(() => props.index, () => {
  replyingIndex.value = null
  idleSince.value = Date.now()
})

function answer(index: number) {
  if (index !== props.index || replyingIndex.value !== null) return
  replyingIndex.value = index
  navigator.vibrate?.(10)
  globalThis.setTimeout(() => emit('reply'), 760)
}
</script>

<template>
  <section class="act reply-act">
    <p class="act-label">那些被认真接住的消息</p>
    <div class="reply-galaxy" :style="{ '--reply-progress': index / 4 }">
      <div class="central-presence" aria-hidden="true"><i></i><b>✦</b></div>
      <div v-for="(entry, messageIndex) in storyContent.replies" :key="entry.incoming" class="message-system" :class="{ completed: messageIndex < index, active: messageIndex === index, replying: replyingIndex === messageIndex }" :style="{ '--message-index': messageIndex }">
        <button type="button" class="message-planet" :disabled="messageIndex !== index || replyingIndex !== null" :aria-label="`打开消息：${entry.incoming}`" @click="answer(messageIndex)">
          <span>{{ entry.incoming }}</span><small>{{ messageIndex < index ? '已接住' : messageIndex === index ? '等待回应' : '远处的消息' }}</small>
        </button>
        <div v-if="messageIndex < index || replyingIndex === messageIndex" class="orbit-reply" aria-hidden="true"><i></i><span>{{ entry.outgoing }}</span></div>
      </div>
    </div>
    <p class="reply-live" aria-live="polite">{{ replyingIndex === null ? '' : storyContent.replies[replyingIndex].outgoing }}</p>
    <div class="reply-progress"><span>{{ index }} / 4</span><i><b :style="{ width: `${index * 25}%` }"></b></i></div>
    <InteractionHint
      v-if="index < 4 && replyingIndex === null"
      :idle-since="idleSince"
      instruction="一颗消息星正在等你"
      strong-instruction="触碰发光的消息，看看谁会回应"
      auto-label="替我接住"
      @assist="answer(index)"
    />
  </section>
</template>
