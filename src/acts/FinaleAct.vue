<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import InteractionHint from '../components/InteractionHint.vue'
import { storyContent } from '../content/storyContent'
import { finaleStageReadyAt, nextFinaleStage, responseCoreHoldProgress, responseCoreState, type FinaleStage } from '../experience/finaleSequence'
import { collectPrivateReply, createPrivateReplyState, revealPrivateReply, reopenPrivateReply } from '../experience/privateReplyState'
import type { ParticleMode } from '../experience/types'

const props = defineProps<{ revealed: boolean }>()
const emit = defineEmits<{
  mode: [mode: ParticleMode]
  coreProgress: [progress: number]
  coreRelease: []
  easterEgg: []
  easterReset: []
  restart: []
}>()
const stage = ref<FinaleStage>('collapse')
const stageElapsed = ref(0)
const stageReady = ref(false)
const holdProgress = ref(0)
const released = ref(false)
const privateReply = ref(createPrivateReplyState(props.revealed))
const idleSince = ref(Date.now())
const coreState = computed(() => responseCoreState(holdProgress.value))
const emittedStages = new Set<FinaleStage>()
let frame = 0
let holdFrame = 0
let lastFrame = 0
let releaseTimer = 0

function tick(now: number) {
  if (!lastFrame) lastFrame = now
  if (!document.hidden && stage.value !== 'copy') {
    stageElapsed.value += Math.min(80, now - lastFrame)
    const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (reducedMotion || finaleStageReadyAt(stage.value, stageElapsed.value)) stageReady.value = true
  }
  lastFrame = now
  frame = requestAnimationFrame(tick)
}

function continueFinale() {
  if (!stageReady.value || stage.value === 'copy') return
  stage.value = nextFinaleStage(stage.value)
  stageElapsed.value = 0
  stageReady.value = stage.value === 'copy'
}

function holdTick(start: number) {
  holdProgress.value = responseCoreHoldProgress(performance.now() - start)
  emit('coreProgress', holdProgress.value)
  if (holdProgress.value >= 1) {
    released.value = true
    cancelAnimationFrame(holdFrame)
    emit('coreRelease')
    releaseTimer = window.setTimeout(() => emit('easterEgg'), 520)
    return
  }
  holdFrame = requestAnimationFrame(() => holdTick(start))
}

function startHold() {
  if (released.value) return
  cancelHold()
  holdFrame = requestAnimationFrame(() => holdTick(performance.now()))
}
function cancelHold() {
  cancelAnimationFrame(holdFrame)
  if (released.value) return
  holdProgress.value = 0
  emit('coreProgress', 0)
}
function revealEasterEgg() {
  released.value = true
  holdProgress.value = 1
  emit('coreProgress', 1)
  emit('coreRelease')
  releaseTimer = window.setTimeout(() => emit('easterEgg'), 520)
}
function replayFinale() {
  emit('easterReset')
  stage.value = 'collapse'
  stageElapsed.value = 0
  stageReady.value = false
  released.value = false
  privateReply.value = createPrivateReplyState(false)
  holdProgress.value = 0
  emit('coreProgress', 0)
  emittedStages.clear()
  idleSince.value = Date.now()
}

function collectReply() {
  privateReply.value = collectPrivateReply(privateReply.value)
}

function reopenReply() {
  privateReply.value = reopenPrivateReply(privateReply.value)
}

watch(() => props.revealed, (value) => {
  privateReply.value = value
    ? revealPrivateReply(privateReply.value)
    : createPrivateReplyState(false)
})

watch(stage, (value) => {
  if (emittedStages.has(value)) return
  emittedStages.add(value)
  if (value === 'flower') emit('mode', 'starFlower')
  if (value === 'core') emit('mode', 'responseCore')
  if (value === 'copy') idleSince.value = Date.now()
})

onMounted(() => {
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  cancelHold()
  clearTimeout(releaseTimer)
})
</script>

<template>
  <section class="act finale-act" :class="`stage-${stage}`">
    <Transition name="finale-fade" mode="out-in">
      <div v-if="stage === 'collapse'" key="collapse" class="collapse-stage">
        <div class="collapse-core" aria-hidden="true"><i v-for="index in 8" :key="index"></i></div>
        <p>那些被接住的消息<br><strong>正在回到同一个地方</strong></p>
        <button v-if="stageReady" class="story-continue" @click="continueFinale">让它绽放</button>
      </div>
      <div v-else-if="stage === 'flower'" key="flower" class="flower-stage">
        <div class="cinematic-flower" aria-hidden="true"><i v-for="index in 18" :key="index"></i><b>✦</b></div>
        <p>不是节日才会盛开<br><strong>是因为这些心意，终于有了形状</strong></p>
        <button v-if="stageReady" class="story-continue" @click="continueFinale">接住这些星光</button>
      </div>
      <div v-else-if="stage === 'core'" key="core" class="core-stage">
        <div class="response-core-scene" aria-hidden="true">
          <div class="core-orbit orbit-one"></div><div class="core-orbit orbit-two"></div><div class="core-orbit orbit-three"></div>
          <div class="response-core"><i></i><b>✦</b></div>
          <div class="core-fragments"><span>在。</span><span>我听着。</span><span>陪你一会儿。</span></div>
        </div>
        <p>沿途的每一次回应<br><strong>正在成为同一束光</strong></p>
        <button v-if="stageReady" class="story-continue" @click="continueFinale">看最后的话</button>
      </div>
      <div v-else key="copy" class="final-copy" :class="[`core-${coreState}`, { 'message-revealed': privateReply.revealed, 'message-collected': privateReply.collected }]" :style="{ '--core-scale': 1 + holdProgress * 0.18, '--core-glow': 0.45 + holdProgress * 0.55, '--core-speed': `${3.8 - holdProgress * 2.2}s` }">
        <div v-if="!privateReply.revealed" class="public-finale">
          <p v-for="(line, index) in storyContent.finalLines" :key="line" :style="{ animationDelay: `${index * 0.72}s` }" :class="{ hero: index === 2 }">{{ line }}</p>
          <small>{{ storyContent.signature }}</small>
          <div v-if="released" class="core-release-wave" aria-hidden="true"></div>
          <button class="brightest-star response-core-trigger" :style="{ '--hold': `${holdProgress * 360}deg` }" aria-label="长按这颗为你亮着的星查看隐藏留言" @pointerdown="startHold" @pointerup="cancelHold" @pointerleave="cancelHold" @pointercancel="cancelHold"><i></i><span>✦</span></button>
          <span class="hold-tip">长按这颗为你亮着的星</span>
          <div class="final-actions"><button @click="replayFinale">再看一次结尾</button><button @click="emit('restart')">从头开始</button></div>
          <InteractionHint :idle-since="idleSince" instruction="星光里还藏着一句话" strong-instruction="长按这颗为你亮着的星" auto-label="打开藏在星光里的话" @assist="revealEasterEgg" />
        </div>
        <div v-else-if="!privateReply.collected" class="private-reply" role="status" aria-live="polite">
          <div class="private-reply-star" aria-hidden="true"><i></i><span>✦</span></div>
          <small>{{ storyContent.privateReplyLabel }}</small>
          <div class="private-reply-copy">
            <p v-for="(line, index) in storyContent.easterEggLines" :key="line" :style="{ '--line-index': index }" :class="{ emphasis: index === 2 }">{{ line }}</p>
          </div>
          <div class="private-reply-actions">
            <button @click="collectReply">{{ storyContent.collectReplyLabel }}</button>
            <button @click="emit('restart')">从头开始</button>
          </div>
        </div>
        <div v-else class="collected-reply">
          <div class="collecting-beams" aria-hidden="true"><i v-for="index in 3" :key="index"></i></div>
          <button class="collected-star" aria-label="重新打开藏在星光里的话" @click="reopenReply">✦</button>
          <p>{{ storyContent.collectedReplyLabel }}</p>
          <button class="restart-after-collect" @click="emit('restart')">从头开始</button>
        </div>
      </div>
    </Transition>
  </section>
</template>
