# Music Service Integration Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `music_service` layer that selects playable music from `therapy_planner` moods and uses it during therapy execution.

**Architecture:** Extend the planner rules to include a `mood` field while preserving the current `music` recommendation text. Implement `services/music_service.js` as a thin mapping layer over `music_system`, then update `therapy_executor` and `therapyAgent` to route playback through the new service.

**Tech Stack:** Node.js, CommonJS, Electron app services, custom Node test runner

---

## Chunk 1: Tests First

### Task 1: Add failing planner and music service tests

**Files:**
- Modify: `tests/therapy-planner.test.js`
- Create: `tests/music-service.test.js`
- Modify: `tests/run-tests.js`

- [ ] **Step 1: Extend planner assertions to require `mood`**
- [ ] **Step 2: Add a failing `music_service` mapping test**
- [ ] **Step 3: Run `npm test` to verify failure**

### Task 2: Add failing executor coverage for mood-driven playback

**Files:**
- Modify: `tests/therapy-executor.test.js`
- Modify: `tests/therapy-agent.test.js`

- [ ] **Step 1: Change executor test to expect `musicService.playMood(plan.mood)`**
- [ ] **Step 2: Keep agent lifecycle assertions intact while allowing injected executor**
- [ ] **Step 3: Run `npm test` to verify failure**

## Chunk 2: Minimal Implementation

### Task 3: Add mood support to therapy planner rules

**Files:**
- Modify: `services/therapyPlannerRules.js`
- Modify: `tests/therapy-planner.test.js`

- [ ] **Step 1: Add `mood` to each rule entry**
- [ ] **Step 2: Preserve existing `music` recommendations**
- [ ] **Step 3: Run tests**

### Task 4: Add music service

**Files:**
- Create: `services/music_service.js`
- Create: `tests/music-service.test.js`

- [ ] **Step 1: Implement mood-to-music mapping**
- [ ] **Step 2: Implement `getMusicForMood(mood)`, `playMood(mood)`, and `stop()`**
- [ ] **Step 3: Run tests**

### Task 5: Rewire executor and agent

**Files:**
- Modify: `services/therapy_executor.js`
- Modify: `agents/therapyAgent.js`
- Modify: `tests/therapy-executor.test.js`
- Modify: `tests/therapy-agent.test.js`

- [ ] **Step 1: Inject `musicService` into the executor**
- [ ] **Step 2: Replace direct `musicSystem.play(...)` with `musicService.playMood(plan.mood)`**
- [ ] **Step 3: Keep `stop()` delegating to the music layer**
- [ ] **Step 4: Run tests**

## Chunk 3: Final Verification

### Task 6: Full verification

**Files:**
- Verify: `services/therapyPlannerRules.js`
- Verify: `services/music_service.js`
- Verify: `services/therapy_executor.js`
- Verify: `agents/therapyAgent.js`

- [ ] **Step 1: Run `npm test`**
- [ ] **Step 2: Confirm zero failures**

## Notes

- This workspace is not a Git repository, so commit steps are omitted.
- The current harness does not expose `spawn_agent`, so plan review is replaced with local manual review.
- This harness does not support subagents here, so execution will continue in the current session.
