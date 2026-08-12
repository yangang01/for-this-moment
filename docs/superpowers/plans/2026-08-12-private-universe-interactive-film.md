# Private Universe Interactive Film Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the existing four-screen Qixi prototype into the six-chapter, 4–6 minute, non-holiday interactive film《给此刻的你》with clear guidance, cinematic particles, two visual climaxes, graceful performance fallback, and a complete private-story ending.

**Architecture:** Vue owns the semantic chapter state, accessible interaction surfaces, copy, and fallback UI. A focused Three.js `ParticleUniverse` renders cinematic depth and receives declarative scene cues from `PrivateUniverseExperience`; independent `InteractionHint`, `PerformanceGovernor`, and `AmbientAudio` modules keep guidance, adaptive quality, and sound out of chapter components. Every state transition is expressed as a pure function and tested before visual integration.

**Tech Stack:** Vue 3 Composition API, TypeScript 5, Three.js, Web Audio API, CSS animations, Vite 6, Vitest 4, `vue-tsc`.

---

## Repository note

`/Users/yangang/Desktop/demo/qixi-gift-h5` is not currently a Git repository, so a dedicated worktree and commit checkpoints cannot be created yet. The commit commands below become active after the directory is attached to version control. Until then, each commit step is a review checkpoint only; do not initialize or publish a repository without user approval.

## File map

### Rename or replace

- `src/components/QixiExperience.vue` → `src/components/PrivateUniverseExperience.vue`: top-level director and service wiring.
- `src/content/qixiContent.ts` → `src/content/storyContent.ts`: approved six-chapter copy only.
- `src/style.css`: global frame, cinematic tokens, transitions, reduced-motion and responsive rules.
- `src/repair.css`: delete after its rules move into `src/styles/confession.css`.

### Create

- `src/experience/hintPolicy.ts`: pure 2/5/10-second guidance state.
- `src/experience/PerformanceGovernor.ts`: particle quality tier and frame-rate adaptation.
- `src/experience/CinematicTimeline.ts`: cancellable, visibility-aware timed cue runner.
- `src/acts/OrbitAct.vue`: “总在附近” long-press chapter.
- `src/acts/DeclarationAct.vue`: typed/deleted confession and swipe/tap send chapter.
- `src/components/InteractionHint.vue`: shared escalating instruction UI.
- `src/styles/opening.css`, `reply.css`, `orbit.css`, `confession.css`, `declaration.css`, `finale.css`: chapter-specific visuals.
- `tests/hint-policy.test.ts`, `performance-governor.test.ts`, `timeline.test.ts`: pure service tests.

### Modify

- `src/App.vue`, `src/main.ts`, `index.html`, `package.json`: rename product shell and imports.
- `src/experience/types.ts`, `experienceMachine.ts`: six-chapter semantic state.
- `src/particles/ParticleUniverse.ts`, `pointGenerators.ts`, `src/components/ParticleCanvas.vue`: adaptive cinematic modes and scene cues.
- `src/audio/AmbientAudio.ts`: lifecycle-safe ambience and semantic cues.
- `src/acts/OpeningAct.vue`, `ReplyAct.vue`, `ConfessionAct.vue`, `FinaleAct.vue`: approved interactions and copy.
- `tests/experience-machine.test.ts`, `content.test.ts`, `repair-guidance.test.ts`: new names and requirements.

## Task 1: Remove the holiday identity and lock approved content

**Files:**
- Create: `src/content/storyContent.ts`
- Modify: `src/content/qixiContent.ts` (temporary compatibility re-export)
- Rename: `src/components/QixiExperience.vue` → `src/components/PrivateUniverseExperience.vue`
- Modify: `src/App.vue`
- Modify: `index.html`
- Modify: `package.json`
- Test: `tests/content.test.ts`

- [ ] **Step 1: Replace the content test and make holiday removal executable**

```ts
import { describe, expect, it } from 'vitest'
import { storyContent } from '../src/content/storyContent'

describe('private universe content', () => {
  it('contains the approved six-chapter story without a holiday identity', () => {
    expect(storyContent.title).toBe('给此刻的你')
    expect(storyContent.replies).toHaveLength(4)
    expect(storyContent.deviationLines).toHaveLength(5)
    expect(storyContent.finalLines).toEqual([
      '我不知道我们会走到哪一天。',
      '但至少现在，每一次喜欢你，我都没有敷衍。',
      '永远太远，今天刚好。',
    ])
    const serialized = JSON.stringify(storyContent)
    expect(serialized).not.toMatch(/七夕|QIXI/)
    expect(serialized).not.toContain('TO' + 'DO')
    expect(serialized).not.toContain('T' + 'BD')
  })
})
```

- [ ] **Step 2: Run the test and verify the missing module failure**

Run: `npm test -- tests/content.test.ts`  
Expected: FAIL because `src/content/storyContent.ts` does not exist.

- [ ] **Step 3: Create the approved content module**

```ts
export const storyContent = {
  title: '给此刻的你',
  openingMessage: '在吗？',
  opening: '你发来的消息，我都有认真接住。',
  replies: [
    { incoming: '在吗？', outgoing: '在。' },
    { incoming: '今天有一点累。', outgoing: '我听着。' },
    { incoming: '刚刚看到一个很好玩的。', outgoing: '发来看看。' },
    { incoming: '睡了吗？', outgoing: '还没，陪你一会儿。' },
  ],
  replyReveal: '你以为我只是刚好有空。其实，是因为消息来自你。',
  orbitLines: ['不是每一次都有很多话。', '只是你回头的时候，我总想在附近。'],
  deviationLines: [
    '我以为我只是不高兴。',
    '后来才发现，我会在意你看向谁。',
    '你那时还不知道。',
    '连我自己也不太敢承认。',
    '直到那天，我说了喜欢你。',
  ],
  declaration: '我喜欢你',
  declarationAfter: ['喜欢是真的。', '现实也是真的。'],
  finalLines: [
    '我不知道我们会走到哪一天。',
    '但至少现在，每一次喜欢你，我都没有敷衍。',
    '永远太远，今天刚好。',
  ],
  easterEgg: '你发消息的话，我还是会秒回。',
} as const
```

- [ ] **Step 4: Rename the shell and preserve a temporary content compatibility layer**

Rename `QixiExperience.vue` to `PrivateUniverseExperience.vue`, import it from `src/App.vue`, replace its visible header with `PRIVATE SIGNAL · FOR YOU`, set package name to `private-universe-interactive-film`, and set the document title to `给此刻的你`. Until every chapter is migrated, keep this exact compatibility module so the intermediate build remains valid:

```ts
export { storyContent as qixiContent } from './storyContent'
```

No visible or metadata string may contain `QIXI` or `七夕`.

- [ ] **Step 5: Run the focused test and product-string scan**

Run: `npm test -- tests/content.test.ts && rg -n 'QIXI|七夕' src index.html package.json`  
Expected: test PASS; `rg` exits 1 with no matches.

- [ ] **Step 6: Commit checkpoint**

```bash
git add src/content/storyContent.ts src/content/qixiContent.ts src/App.vue src/components/PrivateUniverseExperience.vue index.html package.json tests/content.test.ts
git commit -m "feat: remove holiday identity from private universe"
```

## Task 2: Expand the experience state machine from four screens to six chapters

**Files:**
- Modify: `src/experience/types.ts`
- Modify: `src/experience/experienceMachine.ts`
- Modify: `tests/experience-machine.test.ts`

- [ ] **Step 1: Write failing tests for the full semantic journey and duplicate protection**

```ts
import { describe, expect, it } from 'vitest'
import {
  beginStory, completeOrbit, createExperience, recordReply,
  repairStar, sendDeclaration, unlockEasterEgg,
} from '../src/experience/experienceMachine'

describe('private universe experience machine', () => {
  it('advances through all six chapters', () => {
    let state = beginStory(createExperience())
    for (let index = 0; index < 4; index += 1) state = recordReply(state)
    state = completeOrbit(state)
    for (let index = 0; index < 5; index += 1) state = repairStar(state)
    state = sendDeclaration(state)
    state = unlockEasterEgg(state)
    expect(state).toMatchObject({
      act: 'finale', replyIndex: 4, repairedStars: 5,
      orbitHeld: true, declarationSent: true, easterEggVisible: true,
    })
  })

  it('ignores duplicate or out-of-chapter events', () => {
    const opening = createExperience()
    expect(recordReply(opening)).toBe(opening)
    const replies = beginStory(opening)
    expect(beginStory(replies)).toBe(replies)
    expect(repairStar(replies)).toBe(replies)
  })
})
```

- [ ] **Step 2: Run the test and verify missing transition failures**

Run: `npm test -- tests/experience-machine.test.ts`  
Expected: FAIL because `completeOrbit` and `sendDeclaration` are not exported.

- [ ] **Step 3: Define the exact state and acts**

```ts
export type Act = 'opening' | 'replies' | 'orbit' | 'confession' | 'declaration' | 'finale'

export type ExperienceState = {
  act: Act
  replyIndex: number
  orbitHeld: boolean
  repairedStars: number
  declarationSent: boolean
  easterEggVisible: boolean
}

export type ParticleMode =
  | 'dormant' | 'messageOrbit' | 'companionOrbit'
  | 'deviation' | 'declaration' | 'starFlower' | 'starlightVessel'
```

- [ ] **Step 4: Implement guarded pure transitions**

```ts
export const createExperience = (): ExperienceState => ({
  act: 'opening', replyIndex: 0, orbitHeld: false,
  repairedStars: 0, declarationSent: false, easterEggVisible: false,
})
export const beginStory = (s: ExperienceState) => s.act === 'opening' ? { ...s, act: 'replies' as const } : s
export const recordReply = (s: ExperienceState) => {
  if (s.act !== 'replies') return s
  const replyIndex = Math.min(4, s.replyIndex + 1)
  return { ...s, replyIndex, act: replyIndex === 4 ? 'orbit' as const : s.act }
}
export const completeOrbit = (s: ExperienceState) => s.act === 'orbit' ? { ...s, orbitHeld: true, act: 'confession' as const } : s
export const repairStar = (s: ExperienceState) => {
  if (s.act !== 'confession') return s
  const repairedStars = Math.min(5, s.repairedStars + 1)
  return { ...s, repairedStars, act: repairedStars === 5 ? 'declaration' as const : s.act }
}
export const sendDeclaration = (s: ExperienceState) => s.act === 'declaration' ? { ...s, declarationSent: true, act: 'finale' as const } : s
export const unlockEasterEgg = (s: ExperienceState) => s.act === 'finale' ? { ...s, easterEggVisible: true } : s
export const closeEasterEgg = (s: ExperienceState) => ({ ...s, easterEggVisible: false })
```

- [ ] **Step 5: Run the state tests**

Run: `npm test -- tests/experience-machine.test.ts`  
Expected: all state-machine tests PASS.

- [ ] **Step 6: Commit checkpoint**

```bash
git add src/experience/types.ts src/experience/experienceMachine.ts tests/experience-machine.test.ts
git commit -m "feat: model six chapter private universe journey"
```

## Task 3: Build shared escalating guidance and a cancellable cinematic timeline

**Files:**
- Create: `src/experience/hintPolicy.ts`
- Create: `src/experience/CinematicTimeline.ts`
- Create: `src/components/InteractionHint.vue`
- Create: `tests/hint-policy.test.ts`
- Create: `tests/timeline.test.ts`

- [ ] **Step 1: Write failing pure tests for 2/5/10-second guidance**

```ts
import { describe, expect, it } from 'vitest'
import { hintLevelAt } from '../src/experience/hintPolicy'

describe('interaction hint policy', () => {
  it.each([[0, 0], [1999, 0], [2000, 1], [5000, 2], [10000, 3]])(
    'maps %i ms to level %i', (elapsed, level) => expect(hintLevelAt(elapsed)).toBe(level),
  )
})
```

- [ ] **Step 2: Write a fake-clock test for cancellation**

```ts
import { describe, expect, it, vi } from 'vitest'
import { CinematicTimeline } from '../src/experience/CinematicTimeline'

describe('cinematic timeline', () => {
  it('cancels pending cues when a chapter exits', () => {
    vi.useFakeTimers()
    const calls: string[] = []
    const timeline = new CinematicTimeline()
    timeline.schedule(500, () => calls.push('late'))
    timeline.cancel()
    vi.advanceTimersByTime(600)
    expect(calls).toEqual([])
    vi.useRealTimers()
  })
})
```

- [ ] **Step 3: Run both tests and verify missing module failures**

Run: `npm test -- tests/hint-policy.test.ts tests/timeline.test.ts`  
Expected: FAIL because both modules are missing.

- [ ] **Step 4: Implement the policy and timeline**

```ts
export const hintLevelAt = (elapsedMs: number): 0 | 1 | 2 | 3 =>
  elapsedMs >= 10_000 ? 3 : elapsedMs >= 5_000 ? 2 : elapsedMs >= 2_000 ? 1 : 0
```

```ts
export class CinematicTimeline {
  private timers = new Set<ReturnType<typeof setTimeout>>()
  schedule(delay: number, cue: () => void) {
    const timer = globalThis.setTimeout(() => { this.timers.delete(timer); cue() }, delay)
    this.timers.add(timer)
    return timer
  }
  cancel() { for (const timer of this.timers) clearTimeout(timer); this.timers.clear() }
}
```

- [ ] **Step 5: Create `InteractionHint.vue`**

The component accepts `idleSince`, `instruction`, `strongInstruction`, and `autoLabel`; samples elapsed time every 250 ms; emits `assist` only when the level-3 button is clicked; resets when `idleSince` changes; clears its interval on unmount. It renders nothing at level 0, one line at level 1, a pulsing arrow at level 2, and an explicit assistance button at level 3.

- [ ] **Step 6: Run focused tests and typecheck**

Run: `npm test -- tests/hint-policy.test.ts tests/timeline.test.ts && npx vue-tsc --noEmit`  
Expected: tests PASS and typecheck exits 0.

- [ ] **Step 7: Commit checkpoint**

```bash
git add src/experience/hintPolicy.ts src/experience/CinematicTimeline.ts src/components/InteractionHint.vue tests/hint-policy.test.ts tests/timeline.test.ts
git commit -m "feat: add cinematic timing and interaction guidance"
```

## Task 4: Add adaptive particle quality and cinematic scene cues

**Files:**
- Create: `src/experience/PerformanceGovernor.ts`
- Modify: `src/particles/pointGenerators.ts`
- Modify: `src/particles/ParticleUniverse.ts`
- Modify: `src/components/ParticleCanvas.vue`
- Test: `tests/performance-governor.test.ts`
- Test: `tests/experience-machine.test.ts`

- [ ] **Step 1: Write the failing quality-tier test**

```ts
import { describe, expect, it } from 'vitest'
import { PerformanceGovernor } from '../src/experience/PerformanceGovernor'

describe('performance governor', () => {
  it('degrades quality after sustained slow frames without removing content', () => {
    const governor = new PerformanceGovernor('high')
    for (let frame = 0; frame < 120; frame += 1) governor.recordFrame(35)
    expect(governor.tier).toBe('medium')
    expect(governor.particleCount).toBe(8000)
    for (let frame = 0; frame < 120; frame += 1) governor.recordFrame(42)
    expect(governor.tier).toBe('low')
    expect(governor.particleCount).toBe(4000)
  })
})
```

- [ ] **Step 2: Run the test and verify the missing module failure**

Run: `npm test -- tests/performance-governor.test.ts`  
Expected: FAIL because `PerformanceGovernor` is missing.

- [ ] **Step 3: Implement stable tier thresholds**

```ts
export type QualityTier = 'high' | 'medium' | 'low'
const COUNTS: Record<QualityTier, number> = { high: 16000, medium: 8000, low: 4000 }
export class PerformanceGovernor {
  private slowFrames = 0
  constructor(public tier: QualityTier = 'high') {}
  get particleCount() { return COUNTS[this.tier] }
  get postProcessing() { return this.tier === 'high' }
  recordFrame(frameMs: number) {
    this.slowFrames = frameMs > 28 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 2)
    if (this.slowFrames < 120) return false
    this.slowFrames = 0
    this.tier = this.tier === 'high' ? 'medium' : 'low'
    return true
  }
}
```

- [ ] **Step 4: Extend point generators with deterministic scene shapes**

Add finite generators for dormant depth layers, four message orbits, companion dual orbit, deviation fragments, declaration beam, star flower, and starlight vessel. Every generator accepts `(count, random = Math.random)` and returns exactly `count * 3` finite floats; extend the existing generator test to assert every mode.

- [ ] **Step 5: Refactor `ParticleUniverse` around scene cues**

Replace the fixed `PARTICLE_COUNT = 1400` with governor-driven counts. Add `setMode(mode)`, `setProgress(0..1)`, `setFrozen(boolean)`, and `burst(origin)` methods. Render three point layers with different sizes and rotation speeds; rebuild geometry only when the quality tier changes; pause rendering on `document.hidden`; dispose every geometry, texture, material, observer, and listener.

- [ ] **Step 6: Make `ParticleCanvas` expose semantic props**

Use props `{ mode, progress, frozen }`; watch each property; catch WebGL construction failure and keep `.particle-fallback` active. Do not expose Three.js objects to Vue chapters.

- [ ] **Step 7: Run particle and quality tests**

Run: `npm test -- tests/performance-governor.test.ts tests/experience-machine.test.ts && npx vue-tsc --noEmit`  
Expected: tests PASS and typecheck exits 0.

- [ ] **Step 8: Commit checkpoint**

```bash
git add src/experience/PerformanceGovernor.ts src/particles src/components/ParticleCanvas.vue tests/performance-governor.test.ts tests/experience-machine.test.ts
git commit -m "feat: add adaptive cinematic particle universe"
```

## Task 5: Rebuild audio as semantic, lifecycle-safe cues

**Files:**
- Modify: `src/audio/AmbientAudio.ts`
- Create: `tests/audio-director.test.ts`

- [ ] **Step 1: Write a test using an injected audio-context factory**

```ts
import { describe, expect, it, vi } from 'vitest'
import { AmbientAudio, type AudioContextLike } from '../src/audio/AmbientAudio'

describe('ambient audio', () => {
  it('does not create a context before the first user gesture', async () => {
    const gain = {
      gain: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn().mockReturnThis(), disconnect: vi.fn(),
    }
    const oscillator = {
      type: 'sine', frequency: { value: 0, setValueAtTime: vi.fn() },
      connect: vi.fn(() => gain), start: vi.fn(), stop: vi.fn(),
      addEventListener: vi.fn(), disconnect: vi.fn(),
    }
    const context = {
      state: 'running', currentTime: 0, destination: {},
      createGain: vi.fn(() => gain), createOscillator: vi.fn(() => oscillator),
      resume: vi.fn(), close: vi.fn(),
    } as unknown as AudioContextLike
    const factory = vi.fn(() => context)
    const audio = new AmbientAudio(factory)
    audio.setMuted(false)
    expect(factory).not.toHaveBeenCalled()
    await audio.start()
    expect(factory).toHaveBeenCalledOnce()
  })
})
```

- [ ] **Step 2: Run the test and verify constructor incompatibility**

Run: `npm test -- tests/audio-director.test.ts`  
Expected: FAIL because `AmbientAudio` does not accept a factory.

- [ ] **Step 3: Refactor the service**

Export an `AudioContextLike` interface containing the context methods used by the service, then use `constructor(private readonly createContext: () => AudioContextLike = () => new AudioContext())`. Preserve `start`, `setMuted`, and `dispose`; add semantic cues `messageArrive`, `instantReply`, `orbitFreeze`, `deviation`, `starLocked(index)`, `declarationSent`, `flowerBloom`, and `vesselFill`. Each cue creates short-lived oscillators/gains that disconnect after `ended`; `dispose` clears scheduled timers and closes the context once.

- [ ] **Step 4: Run the audio test and typecheck**

Run: `npm test -- tests/audio-director.test.ts && npx vue-tsc --noEmit`  
Expected: PASS and exit 0.

- [ ] **Step 5: Commit checkpoint**

```bash
git add src/audio/AmbientAudio.ts tests/audio-director.test.ts
git commit -m "feat: add semantic cinematic audio cues"
```

## Task 6: Rebuild the “消息抵达” opening and instant-reply chapters

**Files:**
- Modify: `src/acts/OpeningAct.vue`
- Modify: `src/acts/ReplyAct.vue`
- Create: `src/styles/opening.css`
- Create: `src/styles/reply.css`
- Modify: `src/components/PrivateUniverseExperience.vue`

- [ ] **Step 1: Write component-facing acceptance assertions in `tests/content.test.ts`**

Assert the opening message is `在吗？`, the title is `给此刻的你`, and all four incoming/outgoing pairs exist in order. Run the test before changing components and retain a passing content baseline.

- [ ] **Step 2: Rebuild `OpeningAct` as message awakening**

Render a single accessible message button before the title. First activation sets a guarded `awakening` state, emits `awaken`, triggers a 700 ms ripple, then emits `complete`. Add `InteractionHint` with “轻轻碰一下这条消息” and a level-3 “打开消息” action. Do not use swipe as the primary opening gesture.

- [ ] **Step 3: Rebuild `ReplyAct` as four persistent message planets**

Render all four messages in one spatial field rather than one replacement card. Only the next unread planet is enabled; answering it emits `reply`; completed planets retain a visible orbit ring. Add an explicit `aria-live="polite"` reply region and use `InteractionHint` to focus the next unread message.

- [ ] **Step 4: Add chapter-specific cinematic CSS**

Opening begins nearly black with one message glow. Reply planets use three depth scales, perspective translate, persistent orbit strokes, and cumulative trails. Under reduced motion, remove parallax and use opacity/scale transitions only.

- [ ] **Step 5: Wire scene progress in the director**

Map opening to `dormant`, replies to `messageOrbit`, and reply progress to `replyIndex / 4`. Invoke `messageArrive` on entry and `instantReply` once per successful reply.

- [ ] **Step 6: Run tests, typecheck, and a focused build**

Run: `npm test -- tests/content.test.ts tests/experience-machine.test.ts && npm run build`  
Expected: tests PASS; typecheck and Vite build exit 0.

- [ ] **Step 7: Commit checkpoint**

```bash
git add src/acts/OpeningAct.vue src/acts/ReplyAct.vue src/styles/opening.css src/styles/reply.css src/components/PrivateUniverseExperience.vue
git commit -m "feat: create message awakening and instant reply galaxy"
```

## Task 7: Add the “always nearby” time-freeze chapter

**Files:**
- Create: `src/acts/OrbitAct.vue`
- Create: `src/styles/orbit.css`
- Modify: `src/components/PrivateUniverseExperience.vue`
- Modify: `tests/experience-machine.test.ts`

- [ ] **Step 1: Add a state test that requires an intentional completed hold**

Assert `completeOrbit` is the only transition from `orbit` to `confession`, and repeated completion returns the same confession state without changing counters.

- [ ] **Step 2: Build `OrbitAct.vue` with pointer-safe hold progress**

Use `requestAnimationFrame` to measure a 1.4-second hold. On pointer down emit `freeze(true)`; on early pointer up emit `freeze(false)` and reset progress; at completion reveal both approved orbit lines, emit `complete` once, and restore motion after 900 ms. Provide a level-3 “替我停住这一刻” button that completes the hold accessibly.

- [ ] **Step 3: Render two independent orbits**

The central star and companion light must remain visually separate. Use a progress ring around the hold target and a stationary-star class while frozen; no merging or ownership metaphor.

- [ ] **Step 4: Wire director cues**

Map the chapter to `companionOrbit`, pass `frozen` to `ParticleCanvas`, invoke `orbitFreeze` once, and transition through `completeOrbit` after the reveal.

- [ ] **Step 5: Run focused tests and build**

Run: `npm test -- tests/experience-machine.test.ts && npm run build`  
Expected: PASS and build exit 0.

- [ ] **Step 6: Commit checkpoint**

```bash
git add src/acts/OrbitAct.vue src/styles/orbit.css src/components/PrivateUniverseExperience.vue tests/experience-machine.test.ts
git commit -m "feat: add companion orbit time freeze chapter"
```

## Task 8: Turn star repair into the first visual climax

**Files:**
- Modify: `src/acts/ConfessionAct.vue`
- Create: `src/styles/confession.css`
- Delete: `src/repair.css`
- Modify: `src/experience/repairGuidance.ts`
- Modify: `tests/repair-guidance.test.ts`

- [ ] **Step 1: Expand the repair test with revealed copy and completion state**

```ts
expect(getRepairGuidance(3)).toMatchObject({ progress: '3 / 5', revealedLineCount: 3 })
expect(getRepairGuidance(5)).toEqual({
  progress: '5 / 5', instruction: '星轨恢复了', complete: true, revealedLineCount: 5,
})
```

- [ ] **Step 2: Run the focused test and verify the new field failure**

Run: `npm test -- tests/repair-guidance.test.ts`  
Expected: FAIL because `revealedLineCount` is absent.

- [ ] **Step 3: Extend the pure guidance result**

Return `{ progress, instruction, complete, revealedLineCount: count }` for every count after clamping it to 0–5.

- [ ] **Step 4: Refactor repair interaction feedback**

Track pointer start coordinates, treat movement under 6 px as a tap, magnetically interpolate the star during the last 80 px, and accept a drop within 46 px. A successful lock emits `{ index, completedCount }`; failed drops preserve position briefly, show a directional line, then animate the star back. Clear every timeout on unmount.

- [ ] **Step 5: Reveal one approved line per repair**

Render `storyContent.deviationLines.slice(0, fixedCount)` in an `aria-live` stack. Keep the newest line prominent and fade older lines into the background. On the fifth repair, lock input, run the five-point chain burst for 1.8 seconds, then emit chapter completion once.

- [ ] **Step 6: Replace temporary repair CSS with cinematic deviation CSS**

Add chromatic aberration pseudo-layers, broken orbit segments, white draggable stars, warm-gold numbered targets, magnetic trail, lock shockwave, and reduced-motion fallbacks. Import `styles/confession.css` and remove `repair.css`.

- [ ] **Step 7: Run repair tests and build**

Run: `npm test -- tests/repair-guidance.test.ts tests/experience-machine.test.ts && npm run build`  
Expected: PASS and build exit 0.

- [ ] **Step 8: Commit checkpoint**

```bash
git add src/acts/ConfessionAct.vue src/styles/confession.css src/experience/repairGuidance.ts tests/repair-guidance.test.ts src/main.ts
git rm src/repair.css
git commit -m "feat: create cinematic star deviation climax"
```

## Task 9: Add the typed confession and swipe-to-send chapter

**Files:**
- Create: `src/acts/DeclarationAct.vue`
- Create: `src/experience/declarationSequence.ts`
- Create: `src/styles/declaration.css`
- Create: `tests/declaration-sequence.test.ts`
- Modify: `src/components/PrivateUniverseExperience.vue`

- [ ] **Step 1: Write a deterministic sequence test**

```ts
import { describe, expect, it } from 'vitest'
import { declarationFrameAt } from '../src/experience/declarationSequence'

describe('declaration typing sequence', () => {
  it('types, hesitates, deletes, and finally resolves to the approved sentence', () => {
    expect(declarationFrameAt(0)).toBe('')
    expect(declarationFrameAt(900)).toBe('我好像有点')
    expect(declarationFrameAt(1700)).toBe('我好像')
    expect(declarationFrameAt(3200)).toBe('我喜欢你')
  })
})
```

- [ ] **Step 2: Run the test and verify the missing module failure**

Run: `npm test -- tests/declaration-sequence.test.ts`  
Expected: FAIL because the module is missing.

- [ ] **Step 3: Implement the deterministic frame function**

Use an ordered array of `{ at, text }` frames covering 0, 450, 900, 1300, 1700, 2250, 2700, and 3200 ms; return the last frame whose `at <= elapsed`. The final frame must be `我喜欢你`.

- [ ] **Step 4: Build `DeclarationAct.vue`**

Drive the text with `requestAnimationFrame` and the pure frame function. Enable sending only after the final frame. Record pointer start/end and accept an upward swipe of at least 48 px; the visible send button invokes the same guarded function. Emit `sent` once, reveal `喜欢是真的。现实也是真的。`, and complete after 1.8 seconds.

- [ ] **Step 5: Add restrained declaration visuals**

Suppress most particles and color effects. Keep a blinking cursor, low-frequency halo, upward gold send beam, and two separate stars approaching on independent paths. Add reduced-motion fade equivalents.

- [ ] **Step 6: Wire state, particles, and audio**

Map to `declaration`, call `sendDeclaration`, set particle mode `declaration`, and invoke `declarationSent` exactly once.

- [ ] **Step 7: Run tests and build**

Run: `npm test -- tests/declaration-sequence.test.ts tests/experience-machine.test.ts && npm run build`  
Expected: PASS and build exit 0.

- [ ] **Step 8: Commit checkpoint**

```bash
git add src/acts/DeclarationAct.vue src/experience/declarationSequence.ts src/styles/declaration.css src/components/PrivateUniverseExperience.vue tests/declaration-sequence.test.ts
git commit -m "feat: add restrained confession sending chapter"
```

## Task 10: Rebuild the finale as particle flower, starlight vessel, and hidden letter

**Files:**
- Modify: `src/acts/FinaleAct.vue`
- Create: `src/experience/finaleSequence.ts`
- Create: `src/styles/finale.css`
- Create: `tests/finale-sequence.test.ts`
- Modify: `src/components/PrivateUniverseExperience.vue`

- [ ] **Step 1: Write the finale timing test**

```ts
import { describe, expect, it } from 'vitest'
import { finaleStageAt } from '../src/experience/finaleSequence'

describe('finale sequence', () => {
  it.each([[0, 'collapse'], [900, 'flower'], [3300, 'vessel'], [6100, 'copy']])(
    'maps %i ms to %s', (elapsed, stage) => expect(finaleStageAt(elapsed)).toBe(stage),
  )
})
```

- [ ] **Step 2: Run the test and verify the missing module failure**

Run: `npm test -- tests/finale-sequence.test.ts`  
Expected: FAIL because the module is missing.

- [ ] **Step 3: Implement the pure stage mapper**

```ts
export type FinaleStage = 'collapse' | 'flower' | 'vessel' | 'copy'
export const finaleStageAt = (ms: number): FinaleStage =>
  ms >= 6100 ? 'copy' : ms >= 3300 ? 'vessel' : ms >= 900 ? 'flower' : 'collapse'
```

- [ ] **Step 4: Rebuild `FinaleAct` with a visibility-safe timeline**

Use one elapsed clock, pause it while the document is hidden, and derive the stage through `finaleStageAt`. Emit `mode('starFlower')` and `mode('starlightVessel')` at stage boundaries exactly once. Provide “继续看” and “直接看最后的话” controls that advance elapsed time rather than creating parallel timers.

- [ ] **Step 5: Implement final copy and the accessible long-press egg**

Reveal the three approved lines sequentially. Require a 1.5-second hold on the vessel/light point, visualize progress, emit `easterEgg` once, and provide the level-3 assistance button “打开藏在星光里的话”. Add “再看一次结尾” and “从头开始” semantic buttons.

- [ ] **Step 6: Build the second visual climax**

CSS provides the transparent vessel silhouette and DOM fallback; Three.js provides collapse, star-flower morph, falling light fluid, and stored message fragments. Reduced-motion mode cuts directly between flower, vessel, and copy with 600 ms fades.

- [ ] **Step 7: Run finale tests and build**

Run: `npm test -- tests/finale-sequence.test.ts tests/experience-machine.test.ts && npm run build`  
Expected: PASS and build exit 0.

- [ ] **Step 8: Commit checkpoint**

```bash
git add src/acts/FinaleAct.vue src/experience/finaleSequence.ts src/styles/finale.css src/components/PrivateUniverseExperience.vue tests/finale-sequence.test.ts
git commit -m "feat: build particle flower and starlight vessel finale"
```

## Task 11: Integrate the director, global cinematic frame, and recovery behavior

**Files:**
- Modify: `src/components/PrivateUniverseExperience.vue`
- Modify: `src/App.vue`
- Modify: `src/components/ProgressDots.vue`
- Modify: `src/components/SoundToggle.vue`
- Modify: `src/style.css`
- Modify: `src/main.ts`
- Delete: `src/content/qixiContent.ts`
- Create: `src/experience/experiencePersistence.ts`
- Create: `tests/experience-persistence.test.ts`

- [ ] **Step 1: Write persistence validation tests**

```ts
import { describe, expect, it } from 'vitest'
import { createExperience } from '../src/experience/experienceMachine'
import { restoreExperience } from '../src/experience/experiencePersistence'

describe('experience persistence', () => {
  it('rejects invalid or obsolete stored state', () => {
    expect(restoreExperience('{bad json')).toEqual(createExperience())
    expect(restoreExperience(JSON.stringify({ act: 'unknown' }))).toEqual(createExperience())
  })
  it('restores a valid six-chapter state', () => {
    const state = { ...createExperience(), act: 'confession' as const, replyIndex: 4, orbitHeld: true }
    expect(restoreExperience(JSON.stringify(state))).toEqual(state)
  })
})
```

- [ ] **Step 2: Run the persistence test and verify the missing module failure**

Run: `npm test -- tests/experience-persistence.test.ts`  
Expected: FAIL because `experiencePersistence.ts` is missing.

- [ ] **Step 3: Implement strict restoration**

```ts
import { createExperience } from './experienceMachine'
import type { Act, ExperienceState } from './types'
const acts: Act[] = ['opening', 'replies', 'orbit', 'confession', 'declaration', 'finale']
export function restoreExperience(raw: string | null): ExperienceState {
  if (!raw) return createExperience()
  try {
    const value = JSON.parse(raw) as Partial<ExperienceState>
    if (!value.act || !acts.includes(value.act)) return createExperience()
    if (!Number.isInteger(value.replyIndex) || value.replyIndex! < 0 || value.replyIndex! > 4) return createExperience()
    if (!Number.isInteger(value.repairedStars) || value.repairedStars! < 0 || value.repairedStars! > 5) return createExperience()
    if (typeof value.orbitHeld !== 'boolean' || typeof value.declarationSent !== 'boolean' || typeof value.easterEggVisible !== 'boolean') return createExperience()
    return value as ExperienceState
  } catch { return createExperience() }
}
```

- [ ] **Step 4: Map every act to one particle mode and one progress index**

Use exhaustive records:

```ts
const modeByAct: Record<Act, ParticleMode> = {
  opening: 'dormant', replies: 'messageOrbit', orbit: 'companionOrbit',
  confession: 'deviation', declaration: 'declaration', finale: 'starFlower',
}
const actNumber: Record<Act, number> = {
  opening: 1, replies: 2, orbit: 3, confession: 4, declaration: 5, finale: 6,
}
```

- [ ] **Step 5: Wire all semantic events through guarded handlers**

`PrivateUniverseExperience` owns the state ref, audio instance, particle mode/progress/frozen refs, and restart function. It renders exactly one chapter in a keyed `Transition`; chapter handlers call pure state functions first and invoke one semantic sound/particle cue only when state actually changes.

- [ ] **Step 6: Add lifecycle recovery**

On `visibilitychange`, pause audio and visual clocks; on return, resume only after audio has been unlocked. Store current chapter counters in `sessionStorage` after each state change; validate the stored shape and fall back to `createExperience()` on invalid JSON. Rotation must not reset state.

- [ ] **Step 7: Rebuild global frame and progress**

Replace visible `QIXI · FOR YOU` with `PRIVATE SIGNAL · FOR YOU`. Use six discreet progress marks with accessible chapter text. Keep sound control in the safe area. Add global aurora, film grain, vignette, desktop phone frame, portrait-first layout, `prefers-reduced-motion`, and landscape guidance.

- [ ] **Step 8: Remove obsolete compatibility imports**

Replace all `qixiContent` imports with `storyContent`, delete the compatibility file `src/content/qixiContent.ts`, remove old four-act names, and verify no holiday identity remains.

- [ ] **Step 9: Run full automated verification**

Run: `npm test && npx vue-tsc --noEmit && npm run build && rg -n 'QIXI|七夕|qixiContent|QixiExperience' src index.html package.json`  
Expected: all tests PASS; typecheck/build exit 0; `rg` exits 1 with no matches.

- [ ] **Step 10: Commit checkpoint**

```bash
git add src/App.vue src/main.ts src/components src/experience/experiencePersistence.ts src/style.css tests/experience-persistence.test.ts
git rm src/content/qixiContent.ts
git commit -m "feat: integrate six chapter private universe film"
```

## Task 12: Perform device-size visual QA and complete-flow acceptance

**Files:**
- Modify: `src/style.css`
- Modify: `src/styles/opening.css`
- Modify: `src/styles/reply.css`
- Modify: `src/styles/orbit.css`
- Modify: `src/styles/confession.css`
- Modify: `src/styles/declaration.css`
- Modify: `src/styles/finale.css`
- Create: `docs/qa/private-universe-acceptance.md`

- [ ] **Step 1: Start a production-equivalent local preview**

Run: `npm run build && npm run dev -- --host 127.0.0.1 --port 5175`  
Expected: Vite reports a reachable local URL and no runtime compilation errors.

- [ ] **Step 2: Complete the journey at four viewports**

Check 390×844 in iPhone Safari, 375×667 in the微信内置浏览器, 360×800 in Android Chrome, and desktop 1440×900. At each size verify opening start, four replies, time hold, five repairs, declaration send, finale, easter egg, sound toggle, and restart.

- [ ] **Step 3: Verify assistance paths**

At every interactive chapter wait 2, 5, and 10 seconds. Confirm escalating instructions appear, do not cover important copy, and the level-3 assistance action completes the same guarded event as the gesture.

- [ ] **Step 4: Verify fallback paths**

Test reduced motion, muted audio, disabled vibration, hidden-tab return, landscape rotation, and WebGL failure. Confirm the full story remains readable and completable without resetting progress.

- [ ] **Step 5: Record objective QA results**

Create `docs/qa/private-universe-acceptance.md` containing a table with columns `Viewport`, `Full flow`, `Hints`, `Reduced motion`, `Visibility resume`, `Notes`. Use only `PASS` or a concrete defect description in result cells.

- [ ] **Step 6: Re-run the final verification gate**

Run: `npm test && npx vue-tsc --noEmit && npm run build`  
Expected: zero failed tests, typecheck exit 0, build exit 0. Treat Vite chunk-size messages as warnings only if the experience loads and the main chunk remains under the agreed deployment limit.

- [ ] **Step 7: Commit checkpoint**

```bash
git add docs/qa/private-universe-acceptance.md src
git commit -m "test: verify private universe experience across devices"
```

## Completion definition

Implementation is complete only when all twelve tasks are checked, the six-chapter journey can be finished without guessing, both climax scenes have working reduced-motion fallbacks, the product contains no visible holiday identity, the acceptance document has no unresolved defects, and the final test/typecheck/build command exits successfully.
