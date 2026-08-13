# Reply and Finale Enhancement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the reply chapter into seven progressively warmer exchanges and replace the detached finale dialog with an in-universe response-core reveal.

**Architecture:** Keep the existing six-act state machine and derive the reply boundary from story content instead of hard-coded values. Separate “record the seventh reply” from “leave the reply chapter” so the completed galaxy and reveal copy remain visible before transition. Add a deterministic seven-point layout model for `ReplyAct`, extend the existing audio motif, and render the easter-egg state inside `FinaleAct` so the parent no longer creates a separate modal layer.

**Tech Stack:** Vue 3 Composition API, TypeScript, Vitest, CSS animation, Web Audio API, Three.js particle backdrop, Vite, GitHub Pages.

---

## File map

- Modify `src/content/storyContent.ts`: approved seven exchanges and exported reply count.
- Modify `src/experience/experienceMachine.ts`: content-derived reply completion boundary.
- Modify `src/experience/experiencePersistence.ts`: accept the new reply range.
- Create `src/experience/replyLayout.ts`: deterministic positions and visual phases for seven message systems.
- Modify `src/acts/ReplyAct.vue`: dynamic progress, seven-point layout, and phase styling.
- Modify `src/styles/reply.css`: dusk-to-night progression and seven-message spatial treatment.
- Modify `src/audio/AmbientAudio.ts`: seven-note response motif and final response chord.
- Modify `src/audio/SongAudio.ts`: lower the soundtrack to the approved reveal mix.
- Modify `src/components/PrivateUniverseExperience.vue`: dynamic progress, final reply audio cue, and in-act easter-egg state.
- Modify `src/acts/FinaleAct.vue`: embedded three-line core message and replay reset event.
- Modify `src/styles/finale.css`: core wave, dust settling, message reveal, and reduced-motion treatment.
- Modify `src/style.css`: remove obsolete global easter-card styles.
- Modify `tests/content.test.ts`, `tests/experience-machine.test.ts`, `tests/experience-persistence.test.ts`, `tests/audio-director.test.ts`, `tests/song-audio.test.ts`: regression coverage.
- Create `tests/reply-layout.test.ts`: layout stability and phase coverage.

### Task 1: Make the seven-message story the single source of truth

**Files:**
- Modify: `src/content/storyContent.ts`
- Modify: `src/experience/experienceMachine.ts`
- Modify: `src/experience/experiencePersistence.ts`
- Modify: `tests/content.test.ts`
- Modify: `tests/experience-machine.test.ts`
- Modify: `tests/experience-persistence.test.ts`

- [ ] **Step 1: Update tests for the approved content and seven-step boundary**

Replace the reply expectation in `tests/content.test.ts` with:

```ts
expect(storyContent.replies).toEqual([
  { incoming: '在吗？', outgoing: '在。' },
  { incoming: '刚刚看到一个很好玩的。', outgoing: '发来看看。' },
  { incoming: '今天有一点累。', outgoing: '我听着。' },
  { incoming: '心情有点乱。', outgoing: '你慢慢说，我不急。' },
  { incoming: '我又来找你啦。', outgoing: '来吧。' },
  { incoming: '你怎么总能这么快回复？', outgoing: '可能刚好看见了。' },
  { incoming: '睡了吗？', outgoing: '还没，你说。' },
])
expect(replyCount).toBe(7)
```

Import `replyCount` beside `storyContent`. In `tests/experience-machine.test.ts`, import `completeReplies`, run `recordReply` exactly `replyCount` times, and expect `replyIndex: 7` while the act remains `replies`. Assert that `completeReplies(state)` then enters `orbit`, and that calling it before all seven replies returns the same state.

In `tests/experience-persistence.test.ts`, add:

```ts
it('accepts the expanded reply range and rejects values beyond it', () => {
  const valid = { ...createExperience(), act: 'replies' as const, replyIndex: 7 }
  const invalid = { ...valid, replyIndex: 8 }
  expect(restoreExperience(JSON.stringify(valid))).toEqual(valid)
  expect(restoreExperience(JSON.stringify(invalid))).toEqual(createExperience())
})
```

- [ ] **Step 2: Run focused tests and verify the old implementation fails**

Run:

```bash
pnpm vitest run tests/content.test.ts tests/experience-machine.test.ts tests/experience-persistence.test.ts
```

Expected: failures report four replies, `replyIndex: 4`, and rejection of index 7.

- [ ] **Step 3: Add the approved content and export the boundary**

Update `storyContent.replies` to the seven objects above and append:

```ts
export const replyCount = storyContent.replies.length
```

In both state modules import `replyCount` and replace numeric reply limits:

```ts
const replyIndex = Math.min(replyCount, state.replyIndex + 1)
return { ...state, replyIndex }
```

Add the explicit chapter transition:

```ts
export const completeReplies = (state: ExperienceState): ExperienceState =>
  state.act === 'replies' && state.replyIndex === replyCount
    ? { ...state, act: 'orbit' }
    : state
```

```ts
if (!Number.isInteger(value.replyIndex) || value.replyIndex! < 0 || value.replyIndex! > replyCount) {
  return createExperience()
}
```

- [ ] **Step 4: Run focused tests and verify they pass**

Run the Step 2 command.

Expected: three test files pass with no failures.

- [ ] **Step 5: Commit the content and state boundary**

```bash
git add src/content/storyContent.ts src/experience/experienceMachine.ts src/experience/experiencePersistence.ts tests/content.test.ts tests/experience-machine.test.ts tests/experience-persistence.test.ts
git commit -m "feat: expand the reply story to seven moments"
```

### Task 2: Build the deterministic seven-message galaxy

**Files:**
- Create: `src/experience/replyLayout.ts`
- Create: `tests/reply-layout.test.ts`
- Modify: `src/acts/ReplyAct.vue`
- Modify: `src/styles/reply.css`

- [ ] **Step 1: Write layout model tests**

Create `tests/reply-layout.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { replyLayout, replyPhase } from '../src/experience/replyLayout'

describe('reply galaxy layout', () => {
  it('provides seven unique, bounded message positions', () => {
    expect(replyLayout).toHaveLength(7)
    expect(new Set(replyLayout.map(({ x, y }) => `${x}:${y}`)).size).toBe(7)
    expect(replyLayout.every(({ x, y, scale }) => x >= 12 && x <= 88 && y >= 15 && y <= 84 && scale >= 0.82 && scale <= 1)).toBe(true)
  })

  it.each([[0, 'dusk'], [2, 'dusk'], [3, 'near'], [4, 'near'], [5, 'night'], [7, 'night']] as const)(
    'maps reply index %i to %s',
    (index, phase) => expect(replyPhase(index)).toBe(phase),
  )
})
```

- [ ] **Step 2: Run the test and verify the module is missing**

Run: `pnpm vitest run tests/reply-layout.test.ts`

Expected: FAIL because `src/experience/replyLayout.ts` does not exist.

- [ ] **Step 3: Implement the layout model**

Create `src/experience/replyLayout.ts`:

```ts
export const replyLayout = [
  { x: 75, y: 24, scale: 1 },
  { x: 28, y: 29, scale: 0.9 },
  { x: 82, y: 48, scale: 0.88 },
  { x: 18, y: 53, scale: 0.94 },
  { x: 70, y: 70, scale: 0.86 },
  { x: 35, y: 78, scale: 0.9 },
  { x: 50, y: 18, scale: 0.84 },
] as const

export type ReplyPhase = 'dusk' | 'near' | 'night'

export const replyPhase = (index: number): ReplyPhase =>
  index < 3 ? 'dusk' : index < 5 ? 'near' : 'night'
```

- [ ] **Step 4: Refactor `ReplyAct` to use content-derived progress and fixed positions**

Import `computed`, `onBeforeUnmount`, `replyCount`, `replyLayout`, and `replyPhase`. Extend the component event contract to `defineEmits<{ reply: []; complete: [] }>()`, then add:

```ts
const progress = computed(() => props.index / replyCount)
const phase = computed(() => replyPhase(props.index))
const messageStyle = (messageIndex: number) => ({
  '--message-x': `${replyLayout[messageIndex].x}%`,
  '--message-y': `${replyLayout[messageIndex].y}%`,
  '--message-scale': replyLayout[messageIndex].scale,
})
```

Replace the existing index watcher with an immediate watcher so restored `7 / 7` sessions also continue correctly:

```ts
let completeTimer: ReturnType<typeof setTimeout> | undefined

watch(() => props.index, (value) => {
  replyingIndex.value = null
  idleSince.value = Date.now()
  if (completeTimer !== undefined) clearTimeout(completeTimer)
  if (value === replyCount) {
    completeTimer = globalThis.setTimeout(() => emit('complete'), 1800)
  }
}, { immediate: true })

onBeforeUnmount(() => {
  if (completeTimer !== undefined) clearTimeout(completeTimer)
})
```

Apply `phase-${phase}` to the section, bind `--reply-progress` to `progress`, bind each message system to `messageStyle(messageIndex)`, display `{{ index }} / {{ replyCount }}`, set the bar width to `progress * 100`, and replace both `index < 4` checks with `index < replyCount`.

Show the existing reveal copy during that final hold:

```vue
<Transition name="reply-reveal">
  <p v-if="index === replyCount" class="reply-reveal" role="status">
    {{ storyContent.replyReveal }}
  </p>
</Transition>
```

- [ ] **Step 5: Replace four-item rotation CSS with seven-position CSS**

In `src/styles/reply.css`, replace the angle/nth-child transform rules with:

```css
.reply-act { --reply-warmth: 0; transition: background 1.2s ease; }
.reply-act.phase-dusk { background: radial-gradient(ellipse at 50% 48%, #23174485, transparent 58%), linear-gradient(#17132b, #080812); }
.reply-act.phase-near { background: radial-gradient(ellipse at 50% 48%, #3c275e88, transparent 60%), linear-gradient(#100d24, #070711); }
.reply-act.phase-night { background: radial-gradient(ellipse at 50% 48%, #56375c70, transparent 58%), linear-gradient(#090819, #04040b); }
.message-system {
  position: absolute;
  left: var(--message-x);
  top: var(--message-y);
  width: 0;
  height: 0;
  opacity: .16;
  filter: blur(.6px);
  transform: scale(var(--message-scale));
  transition: opacity .65s ease, filter .65s ease, transform .65s ease;
}
.message-system.active,.message-system.completed { opacity: 1; filter: none; }
.message-system.active { transform: scale(calc(var(--message-scale) * 1.04)); }
.reply-reveal { position: absolute; z-index: 7; left: 50%; bottom: 17%; width: min(82%, 330px); margin: 0; color: #f7e9c3; text-align: center; line-height: 1.8; transform: translateX(-50%); text-shadow: 0 0 22px #d2adff; }
```

Add a warm core glow proportional to `--reply-progress` and keep all click targets at least 44 CSS pixels high. Under `prefers-reduced-motion`, disable message scaling and retain opacity-only transitions.

- [ ] **Step 6: Run layout and content tests**

Run:

```bash
pnpm vitest run tests/reply-layout.test.ts tests/content.test.ts tests/experience-machine.test.ts
```

Expected: all tests pass.

- [ ] **Step 7: Commit the reply galaxy**

```bash
git add src/experience/replyLayout.ts src/acts/ReplyAct.vue src/styles/reply.css tests/reply-layout.test.ts
git commit -m "feat: stage seven replies across a changing night"
```

### Task 3: Extend the response motif and dynamic scene progress

**Files:**
- Modify: `src/audio/AmbientAudio.ts`
- Modify: `src/components/PrivateUniverseExperience.vue`
- Modify: `tests/audio-director.test.ts`

- [ ] **Step 1: Add a failing test for seven notes and the final chord**

Extend the audio harness test:

```ts
it('plays seven distinct reply notes and a closing chord', async () => {
  const { oscillator, factory } = createAudioHarness()
  const audio = new AmbientAudio(factory)
  await audio.start()
  for (let index = 0; index < 7; index += 1) audio.instantReply()
  audio.completeReplySequence()
  const frequencies = oscillator.frequency.setValueAtTime.mock.calls.map(([frequency]) => frequency)
  expect(new Set(frequencies.filter((frequency) => frequency >= 600)).size).toBeGreaterThanOrEqual(7)
  expect(frequencies).toEqual(expect.arrayContaining([523.25, 659.25, 783.99]))
})
```

- [ ] **Step 2: Run the test and verify `completeReplySequence` is missing**

Run: `pnpm vitest run tests/audio-director.test.ts`

Expected: TypeScript/test failure because `completeReplySequence` is undefined.

- [ ] **Step 3: Implement the seven-note motif and chord**

Use a seven-value motif:

```ts
private readonly replyMotif = [659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66]
```

Add:

```ts
completeReplySequence() {
  ;[523.25, 659.25, 783.99].forEach((note, index) =>
    this.tone(note, 0.9, 0.035, index * 0.05, index === 0 ? 'triangle' : 'sine'),
  )
}
```

Because `tone()` already no-ops before audio initialization, this method does not create another audio context.

- [ ] **Step 4: Derive UI progress and trigger the chord on the seventh reply**

In `PrivateUniverseExperience.vue`, import `replyCount` and `completeReplies`, replace `replyIndex / 4` with `replyIndex / replyCount`, and update the reply handlers:

```ts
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
```

Wire `@complete="finishReplies"` on `ReplyAct`.

- [ ] **Step 5: Run audio, state, and type checks**

Run:

```bash
pnpm vitest run tests/audio-director.test.ts tests/experience-machine.test.ts
pnpm vue-tsc --noEmit
```

Expected: tests and type check pass.

- [ ] **Step 6: Commit the audio progression**

```bash
git add src/audio/AmbientAudio.ts src/components/PrivateUniverseExperience.vue tests/audio-director.test.ts
git commit -m "feat: complete the seven-note reply motif"
```

### Task 4: Move the hidden message inside the response core

**Files:**
- Modify: `src/acts/FinaleAct.vue`
- Modify: `src/components/PrivateUniverseExperience.vue`
- Modify: `src/audio/SongAudio.ts`
- Modify: `src/styles/finale.css`
- Modify: `src/style.css`
- Modify: `tests/content.test.ts`
- Modify: `tests/song-audio.test.ts`

- [ ] **Step 1: Lock the three-line reveal contract in the content test**

Change the easter-egg assertion to:

```ts
expect(storyContent.easterEggLines).toEqual([
  '我不一定每次都能秒回，',
  '但看到你的消息，',
  '我会尽量认真接住。',
])
```

Do not change `storyContent.ts` yet.

- [ ] **Step 2: Run the content test and verify it fails before the content change**

Run: `pnpm vitest run tests/content.test.ts`

Expected: FAIL because `easterEggLines` does not exist. Apply the content change, rerun, and expect PASS.

Replace the single string in `storyContent.ts` with:

```ts
easterEggLines: [
  '我不一定每次都能秒回，',
  '但看到你的消息，',
  '我会尽量认真接住。',
],
```

- [ ] **Step 3: Add embedded reveal state to `FinaleAct`**

Add a prop and reset event:

```ts
const props = defineProps<{ revealed: boolean }>()
const emit = defineEmits<{
  mode: [mode: ParticleMode]
  coreProgress: [progress: number]
  coreRelease: []
  easterEgg: []
  easterReset: []
  restart: []
}>()
```

In `replayFinale`, emit `easterReset` before resetting elapsed time. In the copy-stage markup, add `message-revealed` when `props.revealed` is true and render:

```vue
<div v-if="released" class="core-release-wave" aria-hidden="true"></div>
<div v-if="revealed" class="core-settling-dust" aria-hidden="true">
  <i v-for="index in 18" :key="index"></i>
</div>
<div v-if="revealed" class="core-message" role="status" aria-live="polite">
  <p v-for="(line, index) in storyContent.easterEggLines" :key="line" :style="{ '--line-index': index }">
    {{ line }}
  </p>
</div>
```

Hide the hold instruction and `InteractionHint` after reveal, while leaving both final action buttons available.

- [ ] **Step 4: Remove the parent modal and pass reveal state into the act**

Render the finale as:

```vue
<FinaleAct
  v-else
  key="finale"
  :revealed="state.easterEggVisible"
  @mode="setMode"
  @core-progress="setCoreProgress"
  @core-release="releaseCore"
  @easter-egg="showEasterEgg"
  @easter-reset="hideEasterEgg"
  @restart="restart"
/>
```

Delete the outer `<Transition name="easter-fade">` dialog block. Keep `showEasterEgg()` ducking the song and `hideEasterEgg()` restoring finale volume.

Update `SongAudio.duckForMessage()` to target `0.11`, approximately 35% of the `0.31` finale volume, and change the expectation in `tests/song-audio.test.ts` from `0.12` to `0.11`.

- [ ] **Step 5: Implement the continuous core reveal styling**

In `src/styles/finale.css`, add:

```css
.core-message {
  position: absolute;
  z-index: 4;
  left: 50%;
  top: 57%;
  width: min(86%, 330px);
  padding: 42px 12px 20px;
  text-align: center;
  transform: translateX(-50%);
  background: radial-gradient(ellipse at center, #100b1dcc 0, #100b1d5c 46%, transparent 74%);
  pointer-events: none;
}
.core-message p {
  margin: 4px 0;
  color: #f5edff;
  font-size: 15px;
  line-height: 1.8;
  opacity: 0;
  text-shadow: 0 0 20px #b990ff, 0 2px 16px #000;
  animation: core-message-in .8s ease forwards;
  animation-delay: calc(var(--line-index) * .46s + .35s);
}
.message-revealed .response-core-trigger { animation: core-afterglow 3.4s ease-in-out infinite; }
.core-settling-dust { position: absolute; z-index: 2; inset: 18% 5% 8%; pointer-events: none; }
.core-settling-dust i { position: absolute; left: 50%; top: 42%; width: 3px; height: 3px; border-radius: 50%; background: #d9c2ff; animation: dust-settle 2.8s ease-out forwards; }
@keyframes core-message-in { to { opacity: 1; transform: translateY(-4px); } }
@keyframes core-afterglow { 50% { transform: scale(1.05); filter: brightness(1.35) drop-shadow(0 0 22px #ffe4a0); } }
@keyframes dust-settle { to { opacity: 0; transform: translate(var(--dust-x), var(--dust-y)) scale(.35); } }
```

Assign deterministic particle endpoints:

```css
.core-settling-dust i:nth-child(1) { --dust-x: -142px; --dust-y: -86px; }
.core-settling-dust i:nth-child(2) { --dust-x: -108px; --dust-y: -122px; }
.core-settling-dust i:nth-child(3) { --dust-x: -61px; --dust-y: -145px; }
.core-settling-dust i:nth-child(4) { --dust-x: -12px; --dust-y: -132px; }
.core-settling-dust i:nth-child(5) { --dust-x: 43px; --dust-y: -151px; }
.core-settling-dust i:nth-child(6) { --dust-x: 91px; --dust-y: -112px; }
.core-settling-dust i:nth-child(7) { --dust-x: 139px; --dust-y: -72px; }
.core-settling-dust i:nth-child(8) { --dust-x: 151px; --dust-y: -9px; }
.core-settling-dust i:nth-child(9) { --dust-x: 128px; --dust-y: 49px; }
.core-settling-dust i:nth-child(10) { --dust-x: 92px; --dust-y: 103px; }
.core-settling-dust i:nth-child(11) { --dust-x: 38px; --dust-y: 142px; }
.core-settling-dust i:nth-child(12) { --dust-x: -18px; --dust-y: 154px; }
.core-settling-dust i:nth-child(13) { --dust-x: -73px; --dust-y: 132px; }
.core-settling-dust i:nth-child(14) { --dust-x: -121px; --dust-y: 96px; }
.core-settling-dust i:nth-child(15) { --dust-x: -154px; --dust-y: 43px; }
.core-settling-dust i:nth-child(16) { --dust-x: -149px; --dust-y: -18px; }
.core-settling-dust i:nth-child(17) { --dust-x: 67px; --dust-y: 71px; }
.core-settling-dust i:nth-child(18) { --dust-x: -54px; --dust-y: 62px; }
@media (prefers-reduced-motion: reduce) {
  .core-settling-dust { display: none; }
  .core-message p { opacity: 1; animation: none; }
}
```

Remove `.easter-layer`, `.easter-card`, and `easter-fade` rules from `src/style.css` after verifying no references remain.

- [ ] **Step 6: Run content tests and compile the Vue templates**

Run:

```bash
pnpm vitest run tests/content.test.ts tests/finale-sequence.test.ts tests/song-audio.test.ts
pnpm vue-tsc --noEmit
```

Expected: tests and type check pass; no `easter-card` reference remains under `src/`.

- [ ] **Step 7: Commit the unified finale**

```bash
git add src/content/storyContent.ts src/acts/FinaleAct.vue src/components/PrivateUniverseExperience.vue src/audio/SongAudio.ts src/styles/finale.css src/style.css tests/content.test.ts tests/song-audio.test.ts
git commit -m "feat: reveal the final message inside the response core"
```

### Task 5: Prevent the later chapters from auto-skipping

**Files:**
- Create: `src/experience/manualProgression.ts`
- Create: `tests/manual-progression.test.ts`
- Modify: `src/acts/OrbitAct.vue`
- Modify: `src/acts/ConfessionAct.vue`
- Modify: `src/acts/DeclarationAct.vue`
- Modify: `src/acts/FinaleAct.vue`
- Modify: `src/experience/finaleSequence.ts`
- Modify: `tests/finale-sequence.test.ts`
- Modify: `src/styles/orbit.css`
- Modify: `src/styles/confession.css`
- Modify: `src/styles/declaration.css`
- Modify: `src/styles/finale.css`

- [ ] **Step 1: Write failing tests for explicit continuation**

Create `tests/manual-progression.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { continuationReadyAt } from '../src/experience/manualProgression'

describe('manual chapter progression', () => {
  it('only exposes continuation after the current reveal has settled', () => {
    expect(continuationReadyAt(699, 700)).toBe(false)
    expect(continuationReadyAt(700, 700)).toBe(true)
    expect(continuationReadyAt(30_000, 700)).toBe(true)
  })
})
```

Replace the elapsed-to-stage table in `tests/finale-sequence.test.ts` with:

```ts
it.each([
  ['collapse', 'flower'],
  ['flower', 'core'],
  ['core', 'copy'],
  ['copy', 'copy'],
] as const)('advances %s to %s only when requested', (stage, next) => {
  expect(nextFinaleStage(stage)).toBe(next)
})

it('marks each finale animation ready without advancing its stage', () => {
  expect(finaleStageReadyAt('collapse', 899)).toBe(false)
  expect(finaleStageReadyAt('collapse', 900)).toBe(true)
  expect(finaleStageReadyAt('flower', 1300)).toBe(true)
  expect(finaleStageReadyAt('core', 1500)).toBe(true)
})
```

- [ ] **Step 2: Run the tests and verify the new APIs are missing**

Run:

```bash
pnpm vitest run tests/manual-progression.test.ts tests/finale-sequence.test.ts
```

Expected: FAIL because `manualProgression`, `nextFinaleStage`, and `finaleStageReadyAt` do not exist.

- [ ] **Step 3: Implement the timing gates without automatic transitions**

Create `src/experience/manualProgression.ts`:

```ts
export const continuationReadyAt = (elapsedMs: number, minimumMs: number) =>
  elapsedMs >= Math.max(0, minimumMs)
```

Replace `finaleStageAt()` in `src/experience/finaleSequence.ts` with:

```ts
const stageMinimumMs: Record<FinaleStage, number> = {
  collapse: 900,
  flower: 1300,
  core: 1500,
  copy: 0,
}

export const finaleStageReadyAt = (stage: FinaleStage, elapsedMs: number) =>
  elapsedMs >= stageMinimumMs[stage]

export const nextFinaleStage = (stage: FinaleStage): FinaleStage =>
  stage === 'collapse' ? 'flower' : stage === 'flower' ? 'core' : 'copy'
```

- [ ] **Step 4: Replace chapter completion timers with explicit buttons**

For `OrbitAct`, keep the reveal animation timer only to set `continueReady`; do not emit `complete` from it. Add a “继续往前” button that emits `complete` once and remains absent until 700 ms after reveal.

For `ConfessionAct`, the fifth star still completes the chain, but its 1,800 ms timer only sets `continueReady`. Add “把这句话说出口”, and emit the final `repair` payload only from that button.

For `DeclarationAct`, sending still reveals `declarationAfter`, but its 1,800 ms timer only sets `continueReady`. Add “看看最后的心意”, and emit `complete` only from that button.

All three continue functions must guard against early and repeated calls:

```ts
function continueStory() {
  if (!continueReady.value || continued.value) return
  continued.value = true
  emit('complete')
}
```

Use the existing chapter-specific event in `ConfessionAct` instead of adding a second completion event.

- [ ] **Step 5: Make the finale a click-driven state machine**

In `FinaleAct`, replace computed `stage = finaleStageAt(elapsed)` with `const stage = ref<FinaleStage>('collapse')` and track elapsed time within the current stage. `tick()` may set `stageReady`, but never changes `stage`.

Replace `jumpTo()` with:

```ts
function continueFinale() {
  if (!stageReady.value || stage.value === 'copy') return
  stage.value = nextFinaleStage(stage.value)
  stageElapsed.value = 0
  stageReady.value = stage.value === 'copy'
}
```

Bind the three existing buttons to `continueFinale`, hide them until `stageReady`, and reset to `collapse` in `replayFinale`. Preserve the existing stage-mode watcher.

- [ ] **Step 6: Style continuation controls and reduced motion**

Use one shared visual class, `.story-continue`, with at least a 44 px hit area, a muted gold border, and a short fade-in. Under `prefers-reduced-motion`, controls become available after the same semantic content is rendered but without motion-dependent delay.

- [ ] **Step 7: Run focused tests and type checking**

Run:

```bash
pnpm vitest run tests/manual-progression.test.ts tests/finale-sequence.test.ts tests/experience-machine.test.ts
pnpm vue-tsc --noEmit
```

Expected: all focused tests and Vue type checking pass.

- [ ] **Step 8: Verify waiting behavior in the browser**

At mobile size, wait at least 8 seconds on each of these completed screens and confirm the chapter/stage does not change: orbit reveal, fifth repaired star, sent declaration, finale collapse, finale flower, and finale core. Click once and confirm exactly one transition occurs.

- [ ] **Step 9: Commit the progression fix**

```bash
git add src/experience/manualProgression.ts src/experience/finaleSequence.ts src/acts/OrbitAct.vue src/acts/ConfessionAct.vue src/acts/DeclarationAct.vue src/acts/FinaleAct.vue src/styles/orbit.css src/styles/confession.css src/styles/declaration.css src/styles/finale.css tests/manual-progression.test.ts tests/finale-sequence.test.ts
git commit -m "fix: keep later story moments under user control"
```

### Task 6: Verify the complete experience and publish

**Files:**
- Modify only if verification exposes a scoped defect.

- [ ] **Step 1: Run the complete automated suite**

Run:

```bash
pnpm test
pnpm run build
```

Expected: all tests pass, Vue type checking passes, and Vite writes `dist/`. The existing bundle-size warning may remain; no new error is acceptable.

- [ ] **Step 2: Run a mobile browser smoke test locally**

Start `pnpm dev --host 127.0.0.1`, open the page at a 390 × 844 viewport, and verify:

1. All seven messages are reachable and only the current message is active.
2. Progress advances from `0 / 7` to `7 / 7` without overlap.
3. The seventh reply holds the completed galaxy and reveal copy, then enters the orbit chapter after about 1.8 seconds.
4. A saved reply index between 0 and 7 restores without reset.
5. Long-press release shows three lines inside the same universe with no modal card.
6. Replay hides the three lines and restores soundtrack level.
7. Reduced-motion mode remains completable.
8. Browser console contains no errors.

- [ ] **Step 3: Commit any verification-only correction**

If Step 2 required a scoped fix, add only the affected files and commit:

```bash
git add -u
git commit -m "fix: polish reply and finale presentation"
```

If no correction was required, do not create an empty commit.

- [ ] **Step 4: Push and wait for GitHub Pages**

Run:

```bash
git push origin main
gh run list --repo yangang01/for-this-moment --workflow "Deploy to GitHub Pages" --limit 1
gh run watch "$(gh run list --repo yangang01/for-this-moment --workflow 'Deploy to GitHub Pages' --limit 1 --json databaseId --jq '.[0].databaseId')" --repo yangang01/for-this-moment --exit-status
```

Expected: build and deploy jobs both conclude `success`.

- [ ] **Step 5: Verify the public deployment**

Open `https://yangang01.github.io/for-this-moment/` in a fresh mobile-sized tab and repeat the first-message, seventh-message, and final long-press checks. Confirm the page and `audio/special-person.mp3` both return HTTP 200 and the browser console has no errors.
