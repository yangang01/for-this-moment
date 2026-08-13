<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import InteractionHint from '../components/InteractionHint.vue'
import { storyContent } from '../content/storyContent'
import { getRepairGuidance } from '../experience/repairGuidance'

type RepairPayload = { index: number; completedCount: number }
const emit = defineEmits<{ lock: [payload: RepairPayload]; repair: [payload: RepairPayload] }>()
const board = ref<HTMLElement | null>(null)
const complete = ref(false)
const continueReady = ref(false)
const continued = ref(false)
const pendingCompletion = ref<RepairPayload | null>(null)
const active = ref<number | null>(null)
const miss = ref(false)
const returning = ref<number | null>(null)
const lockedIndex = ref<number | null>(null)
const idleSince = ref(Date.now())
const pointerStart = reactive({ x: 0, y: 0 })
const stars = reactive([
  { x: 12, y: 24, ox: 12, oy: 24, tx: 30, ty: 38, fixed: false },
  { x: 80, y: 18, ox: 80, oy: 18, tx: 70, ty: 38, fixed: false },
  { x: 18, y: 72, ox: 18, oy: 72, tx: 24, ty: 62, fixed: false },
  { x: 76, y: 76, ox: 76, oy: 76, tx: 76, ty: 62, fixed: false },
  { x: 52, y: 15, ox: 52, oy: 15, tx: 50, ty: 72, fixed: false },
])
const timers = new Set<ReturnType<typeof setTimeout>>()
const fixedCount = computed(() => stars.filter((item) => item.fixed).length)
const guidance = computed(() => getRepairGuidance(fixedCount.value))
const revealedLines = computed(() => storyContent.deviationLines.slice(0, guidance.value.revealedLineCount))

function later(delay: number, task: () => void) {
  const timer = globalThis.setTimeout(() => { timers.delete(timer); task() }, delay)
  timers.add(timer)
}

function down(index: number, event: PointerEvent) {
  if (stars[index].fixed || complete.value) return
  active.value = index
  miss.value = false
  returning.value = null
  pointerStart.x = event.clientX
  pointerStart.y = event.clientY
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function move(event: PointerEvent) {
  if (active.value === null || !board.value) return
  const rect = board.value.getBoundingClientRect()
  const star = stars[active.value]
  let x = ((event.clientX - rect.left) / rect.width) * 100
  let y = ((event.clientY - rect.top) / rect.height) * 100
  const distance = Math.hypot((x - star.tx) * rect.width / 100, (y - star.ty) * rect.height / 100)
  if (distance < 80) {
    const magnet = (1 - distance / 80) * 0.42
    x += (star.tx - x) * magnet
    y += (star.ty - y) * magnet
  }
  star.x = x
  star.y = y
}

function up(event?: PointerEvent) {
  if (active.value === null || !board.value) return
  const index = active.value
  active.value = null
  const star = stars[index]
  const rect = board.value.getBoundingClientRect()
  const dropDistance = Math.hypot((star.x - star.tx) * rect.width / 100, (star.y - star.ty) * rect.height / 100)
  const pointerDistance = event ? Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) : 0
  if (dropDistance <= 46 || pointerDistance <= 6) { lockStar(index); return }
  miss.value = true
  returning.value = index
  later(180, () => { star.x = star.ox; star.y = star.oy })
  later(980, () => { returning.value = null; miss.value = false; idleSince.value = Date.now() })
}

function lockStar(index: number) {
  const star = stars[index]
  if (star.fixed || complete.value) return
  star.x = star.tx
  star.y = star.ty
  star.fixed = true
  lockedIndex.value = index
  idleSince.value = Date.now()
  navigator.vibrate?.([10, 25, 14])
  const payload = { index, completedCount: fixedCount.value }
  emit('lock', payload)
  later(620, () => { lockedIndex.value = null })
  if (payload.completedCount < 5) emit('repair', payload)
  else {
    complete.value = true
    pendingCompletion.value = payload
    const settleDelay = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1800
    later(settleDelay, () => { continueReady.value = true })
  }
}

function continueStory() {
  if (!continueReady.value || continued.value || !pendingCompletion.value) return
  continued.value = true
  emit('repair', pendingCompletion.value)
}

function assist() {
  const next = stars.findIndex((star) => !star.fixed)
  if (next >= 0) lockStar(next)
}

onBeforeUnmount(() => {
  for (const timer of timers) clearTimeout(timer)
  timers.clear()
})
</script>

<template>
  <section class="act confession-act" :class="{ complete }">
    <div class="deviation-glitch" aria-hidden="true"></div>
    <p class="act-label">有一颗星，突然偏离了轨道</p>
    <div class="repair-guide">
      <strong>{{ guidance.progress }}</strong>
      <span>{{ guidance.instruction }}</span>
      <small>白色是失序星 · 金色是它原来的位置</small>
    </div>
    <div ref="board" class="repair-board" @pointermove="move" @pointerup="up" @pointercancel="up">
      <div class="target-orbit broken"><i v-for="segment in 5" :key="segment"></i></div>
      <i v-for="(star, index) in stars" :key="`target-${index}`" class="target" :class="{ filled: star.fixed, locking: lockedIndex === index }" :style="{ left: `${star.tx}%`, top: `${star.ty}%` }"><b>{{ star.fixed ? '✓' : index + 1 }}</b></i>
      <button v-for="(star, index) in stars" :key="`star-${index}`" class="repair-star" :class="{ fixed: star.fixed, dragging: active === index, returning: returning === index }" :style="{ left: `${star.x}%`, top: `${star.y}%` }" :aria-label="`拖动第 ${index + 1} 颗白色星星到金色光圈；也可轻点自动归位`" @pointerdown="down(index, $event)">✦</button>
    </div>
    <div class="deviation-copy" aria-live="polite">
      <p v-for="(line, index) in revealedLines" :key="line" :class="{ newest: index === revealedLines.length - 1 }">{{ line }}</p>
    </div>
    <p v-if="miss" class="repair-miss">沿着亮起的方向再靠近一点</p>
    <div v-if="complete" class="repair-chain" aria-hidden="true"><i v-for="index in 5" :key="index"></i></div>
    <button v-if="continueReady" type="button" class="story-continue confession-continue" :disabled="continued" @click="continueStory">把这句话说出口</button>
    <InteractionHint v-if="!complete && active === null" :idle-since="idleSince" instruction="星轨正在等待修复" strong-instruction="拖动白色星星，靠近金色编号" auto-label="送回一颗星" @assist="assist" />
  </section>
</template>
