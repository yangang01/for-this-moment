<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import OpeningAct from '../acts/OpeningAct.vue'
import ReplyAct from '../acts/ReplyAct.vue'
import OrbitAct from '../acts/OrbitAct.vue'
import ConfessionAct from '../acts/ConfessionAct.vue'
import DeclarationAct from '../acts/DeclarationAct.vue'
import FinaleAct from '../acts/FinaleAct.vue'
import ParticleCanvas from './ParticleCanvas.vue'
import ProgressDots from './ProgressDots.vue'
import SoundToggle from './SoundToggle.vue'
import {
  beginStory,
  closeEasterEgg,
  completeOrbit,
  completeReplies,
  createExperience,
  recordReply,
  repairStar,
  sendDeclaration,
  unlockEasterEgg,
} from '../experience/experienceMachine'
import { restoreExperience } from '../experience/experiencePersistence'
import type { Act, ParticleMode } from '../experience/types'
import { replyCount, storyContent } from '../content/storyContent'
import { AmbientAudio } from '../audio/AmbientAudio'
import { SongAudio } from '../audio/SongAudio'

const STORAGE_KEY = 'private-universe-progress-v1'
const modeByAct: Record<Act, ParticleMode> = {
  opening: 'dormant',
  replies: 'messageOrbit',
  orbit: 'companionOrbit',
  confession: 'deviation',
  declaration: 'declaration',
  finale: 'starFlower',
}
const numberByAct: Record<Act, number> = {
  opening: 1,
  replies: 2,
  orbit: 3,
  confession: 4,
  declaration: 5,
  finale: 6,
}

const restored = typeof sessionStorage === 'undefined' ? createExperience() : restoreExperience(sessionStorage.getItem(STORAGE_KEY))
const state = ref(restored)
const particleMode = ref<ParticleMode>(modeByAct[restored.act])
const muted = ref(false)
const audioStarted = ref(false)
const frozen = ref(false)
const particleIntensity = ref(0.88)
const audio = new AmbientAudio()
const song = new SongAudio('./audio/special-person.mp3')
const actNumber = computed(() => numberByAct[state.value.act])
const sceneProgress = computed(() => {
  if (state.value.act === 'replies') return state.value.replyIndex / replyCount
  if (state.value.act === 'confession') return state.value.repairedStars / 5
  if (state.value.act === 'opening') return 0
  return 1
})

watch(state, (value) => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
})

async function ensureAudio() {
  if (audioStarted.value) return
  audioStarted.value = true
  await audio.start()
  audio.setMuted(muted.value)
  song.setMuted(muted.value)
  if (state.value.act === 'confession' || state.value.act === 'declaration' || state.value.act === 'finale') {
    await song.enterConfession()
    audio.setBackingLevel(0.55)
    if (state.value.act === 'declaration') { song.enterDeclaration(); audio.setBackingLevel(0.4) }
    if (state.value.act === 'finale') { song.enterFinale(); audio.setBackingLevel(0.3) }
  }
}
function begin() { state.value = beginStory(state.value); particleMode.value = 'messageOrbit'; audio.messageArrive() }
function reply() {
  const completing = state.value.act === 'replies' && state.value.replyIndex === replyCount - 1
  audio.instantReply()
  state.value = recordReply(state.value)
  if (completing) audio.completeReplySequence()
}
function finishReplies() {
  state.value = completeReplies(state.value)
  particleMode.value = 'companionOrbit'
}
function freezeUniverse(value: boolean) { if (value && !frozen.value) audio.orbitFreeze(); frozen.value = value }
function finishOrbit() {
  state.value = completeOrbit(state.value)
  particleMode.value = 'deviation'
  audio.deviation()
  audio.setBackingLevel(0.55)
  void song.enterConfession()
}
function lockStar(payload: { index: number }) { audio.starLocked(payload.index) }
function repair() {
  const finishing = state.value.repairedStars === 4
  state.value = repairStar(state.value)
  if (finishing) {
    particleMode.value = 'declaration'
    audio.setBackingLevel(0.4)
    song.enterDeclaration()
  }
}
function declarationSent() { audio.declarationSent() }
function finishDeclaration() {
  state.value = sendDeclaration(state.value)
  particleMode.value = 'starFlower'
  audio.setBackingLevel(0.3)
  song.enterFinale()
}
function setMode(mode: ParticleMode) {
  particleMode.value = mode
  if (mode === 'starFlower') audio.flowerBloom()
  if (mode === 'responseCore') audio.responseCoreGather()
}
function setCoreProgress(progress: number) {
  const clamped = Math.max(0, Math.min(1, progress))
  particleIntensity.value = 0.88 + clamped * 0.12
  audio.setCoreIntensity(clamped)
}
function releaseCore() { audio.responseCoreRelease() }
function toggleSound() { muted.value = !muted.value; audio.setMuted(muted.value); song.setMuted(muted.value) }
function showEasterEgg() { state.value = unlockEasterEgg(state.value); audio.sparkle(); song.duckForMessage() }
function hideEasterEgg() { state.value = closeEasterEgg(state.value); song.restoreFinale() }
function restart() {
  state.value = createExperience()
  particleMode.value = 'dormant'
  particleIntensity.value = 0.88
  frozen.value = false
  song.restart()
  audio.setBackingLevel(1)
  sessionStorage.removeItem(STORAGE_KEY)
}
async function visibilityChange() {
  if (document.hidden) { await audio.pause(); song.pause() }
  else if (audioStarted.value) { await audio.start(); await song.resume() }
}

onMounted(() => document.addEventListener('visibilitychange', visibilityChange))
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', visibilityChange)
  audio.dispose()
  song.dispose()
})
</script>

<template>
  <main class="qixi-experience private-universe" @pointerdown.once="ensureAudio">
    <ParticleCanvas :mode="particleMode" :progress="sceneProgress" :frozen="frozen" :intensity="particleIntensity" />
    <div class="aurora"></div><div class="grain"></div><div class="cinematic-vignette"></div><div class="lens-flare"></div>
    <header class="experience-header"><span>PRIVATE SIGNAL · FOR YOU</span><SoundToggle :muted="muted" @toggle="toggleSound" /></header>
    <ProgressDots :current="actNumber" />
    <Transition name="act-shift" mode="out-in">
      <OpeningAct v-if="state.act === 'opening'" key="opening" @complete="begin" />
      <ReplyAct v-else-if="state.act === 'replies'" key="replies" :index="state.replyIndex" @reply="reply" @complete="finishReplies" />
      <OrbitAct v-else-if="state.act === 'orbit'" key="orbit" @freeze="freezeUniverse" @complete="finishOrbit" />
      <ConfessionAct v-else-if="state.act === 'confession'" key="confession" @lock="lockStar" @repair="repair" />
      <DeclarationAct v-else-if="state.act === 'declaration'" key="declaration" @sent="declarationSent" @complete="finishDeclaration" />
      <FinaleAct v-else key="finale" @mode="setMode" @core-progress="setCoreProgress" @core-release="releaseCore" @easter-egg="showEasterEgg" @restart="restart" />
    </Transition>
    <Transition name="easter-fade">
      <div v-if="state.easterEggVisible" class="easter-layer" role="dialog" aria-modal="true" aria-label="隐藏在星光里的话">
        <div class="easter-card"><span>隐藏在星光里的话</span><p>{{ storyContent.easterEgg }}</p><button @click="hideEasterEgg">收好这句话</button></div>
      </div>
    </Transition>
    <div class="landscape-hint">把手机竖起来，星光会更完整</div>
  </main>
</template>
