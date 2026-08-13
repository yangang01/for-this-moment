# Private Reply Finale Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the overlapping hidden-message overlay with a distinct full-screen private-reply ending that can be collected and reopened without auto-advancing.

**Architecture:** Add a small pure state module for the private-reply lifecycle and keep chapter state in `PrivateUniverseExperience.vue` unchanged. `FinaleAct.vue` will render mutually exclusive public, private, and collected layouts, while `finale.css` owns their responsive presentation and transitions.

**Tech Stack:** Vue 3 Composition API, TypeScript, CSS animations, Vitest, Vite, Playwright browser QA.

---

## File Structure

- Create `src/experience/privateReplyState.ts`: pure private-reply state transitions.
- Create `tests/private-reply-state.test.ts`: lifecycle regression coverage.
- Modify `src/acts/FinaleAct.vue`: mutually exclusive final layouts and collect/reopen actions.
- Modify `src/styles/finale.css`: private reply, collected state, responsive and reduced-motion rules.
- Modify `tests/content.test.ts`: assert the private reply copy and UI label contract.

### Task 1: Private reply lifecycle

**Files:**
- Create: `src/experience/privateReplyState.ts`
- Create: `tests/private-reply-state.test.ts`

- [ ] **Step 1: Write the failing lifecycle test**

```ts
import { describe, expect, it } from 'vitest'
import { collectPrivateReply, createPrivateReplyState, revealPrivateReply, reopenPrivateReply } from '../src/experience/privateReplyState'

describe('private reply state', () => {
  it('reveals once, can be collected, and can be reopened', () => {
    const initial = createPrivateReplyState(false)
    const revealed = revealPrivateReply(initial)
    expect(revealed).toEqual({ revealed: true, collected: false })
    expect(revealPrivateReply(revealed)).toBe(revealed)
    expect(collectPrivateReply(revealed)).toEqual({ revealed: true, collected: true })
    expect(reopenPrivateReply(collectPrivateReply(revealed))).toEqual({ revealed: true, collected: false })
  })
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```bash
NODE_OPTIONS="--require=$PWD/scripts/test-dns.cjs" /Users/yangang/.nvm/versions/node/v22.22.1/bin/node node_modules/vitest/vitest.mjs run tests/private-reply-state.test.ts
```

Expected: FAIL because `src/experience/privateReplyState.ts` does not exist.

- [ ] **Step 3: Implement the minimal state module**

```ts
export interface PrivateReplyState {
  revealed: boolean
  collected: boolean
}

export const createPrivateReplyState = (revealed: boolean): PrivateReplyState => ({
  revealed,
  collected: false,
})

export const revealPrivateReply = (state: PrivateReplyState): PrivateReplyState =>
  state.revealed ? state : { revealed: true, collected: false }

export const collectPrivateReply = (state: PrivateReplyState): PrivateReplyState =>
  !state.revealed || state.collected ? state : { ...state, collected: true }

export const reopenPrivateReply = (state: PrivateReplyState): PrivateReplyState =>
  !state.revealed || !state.collected ? state : { ...state, collected: false }
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Expected: 1 test file and 1 test pass.

- [ ] **Step 5: Commit**

```bash
git add src/experience/privateReplyState.ts tests/private-reply-state.test.ts
git commit -m "test: define private reply finale lifecycle"
```

### Task 2: Mutually exclusive public and private endings

**Files:**
- Modify: `src/acts/FinaleAct.vue`
- Modify: `tests/content.test.ts`

- [ ] **Step 1: Extend the content contract test**

Add assertions for the fixed interface copy:

```ts
expect(storyContent.privateReplyLabel).toBe('只给你看的最后一句')
expect(storyContent.collectReplyLabel).toBe('收好这句话')
expect(storyContent.collectedReplyLabel).toBe('这句话，会留在这里')
```

- [ ] **Step 2: Run the content test and verify RED**

Run the focused `tests/content.test.ts`; expect missing properties.

- [ ] **Step 3: Add the fixed labels to `storyContent.ts`**

```ts
privateReplyLabel: '只给你看的最后一句',
collectReplyLabel: '收好这句话',
collectedReplyLabel: '这句话，会留在这里',
```

- [ ] **Step 4: Replace the overlay with exclusive templates**

In `FinaleAct.vue`:

- create `privateReply` with `createPrivateReplyState(props.revealed)`;
- watch `props.revealed` and call `revealPrivateReply` when it changes to true;
- reset private state in `replayFinale`;
- render public copy only when `!privateReply.revealed`;
- render `.private-reply` when revealed but not collected;
- render `.collected-reply` when collected;
- emit no chapter transition from collect or reopen.

The private layout must contain:

```vue
<div v-if="privateReply.revealed && !privateReply.collected" class="private-reply" role="status" aria-live="polite">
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
<div v-else-if="privateReply.collected" class="collected-reply">
  <button class="collected-star" aria-label="重新打开藏在星光里的话" @click="reopenReply">✦</button>
  <p>{{ storyContent.collectedReplyLabel }}</p>
  <button class="restart-after-collect" @click="emit('restart')">从头开始</button>
</div>
```

- [ ] **Step 5: Run focused tests and typecheck**

Expected: private reply and content tests pass; Vue typecheck exits 0.

- [ ] **Step 6: Commit**

```bash
git add src/acts/FinaleAct.vue src/content/storyContent.ts tests/content.test.ts
git commit -m "feat: separate private reply from public finale"
```

### Task 3: Responsive cinematic styling

**Files:**
- Modify: `src/styles/finale.css`

- [ ] **Step 1: Add exclusive-state layout styles**

Implement:

- `.message-revealed` hides public children without retaining layout space;
- `.private-reply` fills the final act and uses grid rows for star, label, copy, and actions;
- `.private-reply-star` is 62px at `top: 30%` with two restrained rings;
- `.private-reply-copy` occupies the center reading zone with max width 330px;
- `.private-reply-actions` is fixed above `env(safe-area-inset-bottom)`;
- `.collected-reply` centers the breathing star and confirmation line.

- [ ] **Step 2: Add transition and collection animations**

Add keyframes for:

- public content fade-out;
- star lift and settle;
- line reveal at `calc(var(--line-index) * .46s + .35s)`;
- collect beams converging on the star;
- collected-star breathing.

- [ ] **Step 3: Add exact small-screen rules**

For `max-height: 720px`, use a 52px star, tighter line-height, and move the message zone upward. For `max-width: 359px`, use `width: calc(100% - 48px)` and smaller horizontal button padding. Ensure the button zone remains independent of the copy zone.

- [ ] **Step 4: Add reduced-motion rules**

Disable movement and stagger delays for `.private-reply`, `.private-reply-star`, `.private-reply-copy p`, and `.collected-star`; render each at final opacity and transform.

- [ ] **Step 5: Run full automated verification**

Run all Vitest tests, Vue typecheck, `vite build`, and `git diff --check`. Expected: all pass and build emits `dist/index.html` plus hashed CSS/JS assets.

- [ ] **Step 6: Commit**

```bash
git add src/styles/finale.css
git commit -m "style: give the private reply its own finale scene"
```

### Task 4: Browser acceptance and handoff

**Files:**
- No production files unless browser QA exposes a defect.

- [ ] **Step 1: Start the Vite preview**

Run Vite on a free localhost port using Node 22.

- [ ] **Step 2: Verify the normal viewport**

At 390×844, complete the story, hold the final star, and verify:

- public copy is absent after reveal;
- private title, three lines, and two actions are visible;
- no overlaps;
- the state remains unchanged for 8 seconds;
- collecting shows the confirmation state;
- clicking the star reopens the message.

- [ ] **Step 3: Verify compact viewports**

Repeat layout checks at 375×667 and 320×568. Capture screenshots if a layout defect needs comparison.

- [ ] **Step 4: Verify reduced motion**

Emulate `prefers-reduced-motion: reduce`; confirm all final content is immediately readable and interactive.

- [ ] **Step 5: Run final verification and review git state**

Run the full tests, typecheck, build, `git diff --check`, and `git status --short`. Expected: clean worktree and all checks pass.

