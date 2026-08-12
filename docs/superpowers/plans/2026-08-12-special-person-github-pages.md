# Special Person Soundtrack and GitHub Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Blend the supplied MP3 into the existing procedural score, then publish the verified static experience through a new public GitHub Pages repository.

**Architecture:** A focused `SongAudio` controller owns HTML audio playback, fades, mute, visibility pause, restart, and stage-specific target volume. `PrivateUniverseExperience` continues directing semantic story events and coordinates `SongAudio` with `AmbientAudio`. GitHub Actions builds the Vite app and deploys `dist` through the official Pages actions.

**Tech Stack:** Vue 3, TypeScript, HTMLAudioElement, Web Audio API, Vitest, Vite, GitHub Actions, GitHub Pages

---

### Task 1: Build and test the song controller

**Files:**
- Create: `tests/song-audio.test.ts`
- Create: `src/audio/SongAudio.ts`

- [ ] Write failing tests for no autoplay, stage fade targets, mute, pause/resume, and restart.
- [ ] Run the focused test and confirm failure because `SongAudio` is missing.
- [ ] Implement the smallest controller that passes those tests.
- [ ] Run the focused and complete test suites.

### Task 2: Integrate the supplied audio asset

**Files:**
- Move: `方大同 - 特别的人.mp3` to `public/audio/special-person.mp3`
- Modify: `src/components/PrivateUniverseExperience.vue`
- Modify: `src/audio/AmbientAudio.ts`

- [ ] Start the song at the transition into偏航 with a conservative volume and selected offset.
- [ ] Increase its target through说出口 and终章, lower procedural master volume under vocals, and duck the song beneath the hidden message.
- [ ] Route the existing sound toggle, background visibility, restart, and dispose behavior to both audio controllers.
- [ ] Run tests, type checking, and production build.

### Task 3: Add GitHub Pages delivery

**Files:**
- Create: `.github/workflows/deploy-pages.yml`
- Create or Modify: `.gitignore`
- Modify: `README.md`

- [ ] Add a Pages Actions workflow using Node 22, pnpm, `pnpm build`, `upload-pages-artifact`, and `deploy-pages`.
- [ ] Document local commands, public URL, audio-rights requirement, and deployment behavior.
- [ ] Verify the build output contains the MP3 and relative asset paths work under a repository subpath.

### Task 4: Publish and verify

- [ ] Initialize Git, create a local commit, create public repository `yangang01/for-this-moment`, and push `main`.
- [ ] Enable Pages with GitHub Actions and wait for the deployment workflow.
- [ ] Open the public URL, verify phone layout, sound playback after user gesture, complete flow, and console status.
- [ ] Record final URL and verification evidence.
