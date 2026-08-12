# Response Star Core and Procedural Score Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the unrelated starlight cup with a story-driven response star core, soften the final promise, enrich star effects, and turn the minimal oscillator bed into an original procedural cinematic score.

**Architecture:** Keep Vue responsible for finale timing, accessible interaction, copy, and hold progress. Extend the existing Three.js particle mode system with a `responseCore` target and make accumulated progress influence color, motion, and brightness. Expand `AmbientAudio` behind its existing public API so the experience can build a procedural score without external audio assets.

**Tech Stack:** Vue 3, TypeScript, Three.js, Web Audio API, CSS animation, Vitest, Vite

---

## File map

- `src/content/storyContent.ts`: approved final signature and hidden line.
- `src/experience/finaleSequence.ts`: rename the cup-specific stage to the response-core stage.
- `src/experience/types.ts`: replace the cup-specific particle mode.
- `src/particles/pointGenerators.ts`: generate layered orbital shell and warm core points.
- `src/particles/ParticleUniverse.ts`: render response-core colors, motion, accumulation, and burst energy.
- `src/acts/FinaleAct.vue`: render the response-core sequence and expose hold progress to the particle scene.
- `src/components/PrivateUniverseExperience.vue`: route finale progress and semantic audio cues.
- `src/audio/AmbientAudio.ts`: generate the evolving ambient harmony, melodic reply notes, star-core build, and release.
- `src/styles/finale.css`: replace vessel styling with cinematic core, orbit, wave, fragment, and reduced-motion styling.
- `tests/content.test.ts`: lock the honest promise and signature.
- `tests/finale-sequence.test.ts`: lock renamed stage boundaries and hold-progress calculation.
- `tests/point-generators.test.ts`: lock response-core geometry characteristics.
- `tests/audio-director.test.ts`: lock first-gesture behavior and score/core cue scheduling.

### Task 1: Lock the honest ending copy

**Files:**
- Modify: `tests/content.test.ts`
- Modify: `src/content/storyContent.ts`

- [ ] **Step 1: Write the failing content assertions**

Add exact assertions:

```ts
expect(storyContent.signature).toBe('来自那个一直想认真回应你的人')
expect(storyContent.easterEgg).toBe('我不一定每次都能秒回，但看到你的消息，我会尽量认真接住。')
```

- [ ] **Step 2: Run the focused test and verify the old absolute promise fails**

Run: `npm test -- tests/content.test.ts`

Expected: FAIL because the current signature and hidden line still promise continued instant replies.

- [ ] **Step 3: Replace both strings in `storyContent.ts`**

```ts
signature: '来自那个一直想认真回应你的人',
easterEgg: '我不一定每次都能秒回，但看到你的消息，我会尽量认真接住。',
```

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `npm test -- tests/content.test.ts`

Expected: PASS.

### Task 2: Rename and test the response-core finale stage

**Files:**
- Modify: `tests/finale-sequence.test.ts`
- Modify: `src/experience/finaleSequence.ts`

- [ ] **Step 1: Change the stage expectation and add a pure hold helper test**

```ts
import { finaleStageAt, responseCoreHoldProgress } from '../src/experience/finaleSequence'

expect(finaleStageAt(3300)).toBe('core')
expect(responseCoreHoldProgress(750, 1500)).toBe(0.5)
expect(responseCoreHoldProgress(1800, 1500)).toBe(1)
```

- [ ] **Step 2: Run the focused test and verify the missing API fails**

Run: `npm test -- tests/finale-sequence.test.ts`

Expected: FAIL because `core` and `responseCoreHoldProgress` do not exist.

- [ ] **Step 3: Implement the renamed stage and clamped helper**

```ts
export type FinaleStage = 'collapse' | 'flower' | 'core' | 'copy'

export const responseCoreHoldProgress = (elapsedMs: number, durationMs = 1500) =>
  Math.max(0, Math.min(1, elapsedMs / durationMs))
```

Update `finaleStageAt()` so 3300–6099ms maps to `core`.

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `npm test -- tests/finale-sequence.test.ts`

Expected: PASS.

### Task 3: Generate response-core particle geometry

**Files:**
- Create: `tests/point-generators.test.ts`
- Modify: `src/particles/pointGenerators.ts`
- Modify: `src/experience/types.ts`
- Modify: `src/particles/ParticleUniverse.ts`

- [ ] **Step 1: Write a deterministic failing geometry test**

```ts
import { createResponseCorePoints } from '../src/particles/pointGenerators'

it('mixes a dense inner core with wider orbital points', () => {
  const points = createResponseCorePoints(120, () => 0.5)
  const radii = Array.from({ length: 120 }, (_, index) =>
    Math.hypot(points[index * 3], points[index * 3 + 1]))
  expect(Math.min(...radii)).toBeLessThan(0.8)
  expect(Math.max(...radii)).toBeGreaterThan(3)
})
```

- [ ] **Step 2: Run the focused test and verify the generator is missing**

Run: `npm test -- tests/point-generators.test.ts`

Expected: FAIL because `createResponseCorePoints` is not exported.

- [ ] **Step 3: Implement a 42% warm core plus three elliptical orbit lanes**

```ts
export function createResponseCorePoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  const coreCount = Math.floor(count * 0.42)
  for (let index = 0; index < count; index += 1) {
    const offset = index * 3
    if (index < coreCount) {
      const radius = Math.cbrt((index + 1) / Math.max(1, coreCount)) * 1.15
      const angle = index * 2.39996
      points[offset] = Math.cos(angle) * radius
      points[offset + 1] = Math.sin(angle) * radius
      points[offset + 2] = (random() - 0.5) * 1.1
      continue
    }
    const lane = index % 3
    const angle = ((index - coreCount) / Math.max(1, count - coreCount)) * Math.PI * 12 + lane * 0.7
    const radius = 2.7 + lane * 0.7
    points[offset] = Math.cos(angle) * radius
    points[offset + 1] = Math.sin(angle) * radius * (0.48 + lane * 0.06)
    points[offset + 2] = Math.sin(angle * 0.6) * (0.5 + lane * 0.2)
  }
  return points
}
```

Replace `starlightVessel` with `responseCore` in `ParticleMode`, target routing, and finale color routing. Increase response-core rotation and apply the existing burst energy when the hold finishes.

- [ ] **Step 4: Run geometry and full unit tests**

Run: `npm test -- tests/point-generators.test.ts`

Expected: PASS.

Run: `npm test`

Expected: all tests PASS.

### Task 4: Replace the cup markup with the response-core interaction

**Files:**
- Modify: `src/acts/FinaleAct.vue`
- Modify: `src/components/PrivateUniverseExperience.vue`
- Modify: `src/styles/finale.css`

- [ ] **Step 1: Add component-level semantics to existing finale tests**

Extend `tests/finale-sequence.test.ts` with pure helpers for the hold label and core-state class so behavior is testable without a DOM renderer:

```ts
expect(responseCoreState(0)).toBe('idle')
expect(responseCoreState(0.5)).toBe('charging')
expect(responseCoreState(1)).toBe('released')
```

- [ ] **Step 2: Run the focused test and verify `responseCoreState` is missing**

Run: `npm test -- tests/finale-sequence.test.ts`

Expected: FAIL because the state helper does not exist.

- [ ] **Step 3: Implement the pure state helper and response-core markup**

Use `responseCoreHoldProgress()` in `holdTick()`. Emit `mode: responseCore` at the `core` stage. Render:

```vue
<div class="response-core-scene" aria-hidden="true">
  <div class="core-orbit orbit-one"></div>
  <div class="core-orbit orbit-two"></div>
  <div class="core-orbit orbit-three"></div>
  <div class="response-core"><i></i><b>✦</b></div>
  <div class="core-fragments"><span>在。</span><span>我听着。</span><span>陪你一会儿。</span></div>
</div>
```

Change the final button label to `长按这颗为你亮着的星`, bind `--hold-progress`, and emit a `core-progress` value while holding so the scene and score build together.

- [ ] **Step 4: Replace vessel CSS with layered orbits and reduced-motion fallbacks**

Create styles for `.response-core-scene`, `.core-orbit`, `.response-core`, `.core-fragments`, `.core-release-wave`, charging states, and mobile height constraints. Remove `.starlight-vessel`, `.vessel-rim`, `.light-liquid`, and vessel-specific keyframes.

- [ ] **Step 5: Run tests, type checking, and the build**

Run: `npm test`

Expected: all tests PASS.

Run: `npx vue-tsc --noEmit`

Expected: exit 0.

Run: `npm run build`

Expected: exit 0; the existing bundle-size warning is acceptable.

### Task 5: Expand the procedural score

**Files:**
- Modify: `tests/audio-director.test.ts`
- Modify: `src/audio/AmbientAudio.ts`
- Modify: `src/components/PrivateUniverseExperience.vue`

- [ ] **Step 1: Add failing tests for score scheduling and core intensity**

Extend the fake context with `createBiquadFilter()` and oscillator-frequency ramp spies. Assert that `start()` schedules at least three harmonic voices, `instantReply()` advances a reply-note sequence, and `setCoreIntensity(1)` schedules a rising tone without creating another audio context.

- [ ] **Step 2: Run the focused audio test and verify the new score API fails**

Run: `npm test -- tests/audio-director.test.ts`

Expected: FAIL because `setCoreIntensity` and the expanded score layers do not exist.

- [ ] **Step 3: Implement the original procedural score**

Add low drone, fifth, soft high pad, and sparse bell/piano-like envelopes. Keep master output conservative. Use a fixed reply motif `[659.25, 783.99, 880, 987.77]`, a deviation low pulse, a reduced declaration texture, a response-core major-sixth harmony, and a release chord. Expose:

```ts
setCoreIntensity(value: number): void
responseCoreGather(): void
responseCoreRelease(): void
```

Clamp intensity to 0–1, cancel timers on dispose, and preserve first-gesture, mute, pause, and visibility behavior.

- [ ] **Step 4: Wire semantic finale events to the score**

Call `responseCoreGather()` when particle mode becomes `responseCore`, forward hold progress to `setCoreIntensity()`, and call `responseCoreRelease()` before opening the hidden message.

- [ ] **Step 5: Run focused and full tests**

Run: `npm test -- tests/audio-director.test.ts`

Expected: PASS.

Run: `npm test`

Expected: all tests PASS.

### Task 6: Verify the complete experience

**Files:**
- Modify: `docs/qa/private-universe-acceptance.md`

- [ ] **Step 1: Run automated verification from a clean command invocation**

Run: `npm test && npx vue-tsc --noEmit && npm run build`

Expected: all tests PASS and both type checking and build exit 0.

- [ ] **Step 2: Scan for removed product concepts**

Run: `rg -n "starlightVessel|starlight-vessel|vessel-stage|vesselFill|星空容器|星空杯|依然会秒回|还是会秒回" src tests`

Expected: no matches.

- [ ] **Step 3: Run the local preview and visually inspect the flow**

Open the experience at phone sizes 390×844, 375×667, and 360×800. Verify the core stays unobscured, all prompts identify the next action, early release feels neutral, full hold emits the release wave and honest hidden line, sound toggle remains available, and reduced-motion behavior is legible.

- [ ] **Step 4: Record fresh QA evidence**

Append the commands, counts, viewport results, remaining build warning, and any accepted limitations to `docs/qa/private-universe-acceptance.md`.

