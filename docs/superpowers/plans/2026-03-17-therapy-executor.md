# Therapy Executor Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a runtime executor that automatically applies the current therapy plan to mock music and device systems whenever the therapy phase changes.

**Architecture:** Implement `services/therapy_executor.js` as a focused orchestration layer with dependency injection, so it can subscribe to session updates, derive a plan from emotion and phase, and dispatch side effects to `music_system` and `device_controller`. Keep `agents/therapyAgent.js` as the lifecycle entry point that starts and stops the executor with the session.

**Tech Stack:** Node.js, CommonJS, Electron app services, custom Node test runner

---

## Chunk 1: Tests First

### Task 1: Add failing executor tests

**Files:**
- Create: `tests/therapy-executor.test.js`
- Modify: `tests/run-tests.js`

- [ ] **Step 1: Write the failing test for initial execution**

```js
const executor = createTherapyExecutor({...});
executor.start();
assert.deepEqual(calls, [
  ["play", "平静音乐"],
  ["massage", "低"],
  ["light", "暖光"],
  ["aroma", "薰衣草"]
]);
```

- [ ] **Step 2: Write the failing test for phase-change-only execution**

```js
listener({ phase: "准备阶段", remainingSeconds: 899 });
assert.equal(calls.length, 4);
listener({ phase: "进行阶段", remainingSeconds: 600 });
assert.equal(calls.length, 8);
```

- [ ] **Step 3: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because `services/therapy_executor.js` does not exist yet

### Task 2: Add failing therapy agent integration coverage

**Files:**
- Modify: `tests/therapy-agent.test.js`

- [ ] **Step 1: Add assertions for executor lifecycle hooks**
- [ ] **Step 2: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because `therapyAgent` does not start and stop an executor yet

## Chunk 2: Minimal Runtime Implementation

### Task 3: Add mock music system

**Files:**
- Create: `services/music_system.js`

- [ ] **Step 1: Implement `createMusicSystem(logger = console)`**
- [ ] **Step 2: Expose `play(music)` and `stop()`**
- [ ] **Step 3: Keep behavior to simple `console.log` simulation**

### Task 4: Add therapy executor

**Files:**
- Create: `services/therapy_executor.js`
- Modify: `tests/therapy-executor.test.js`

- [ ] **Step 1: Implement `createTherapyExecutor(deps)`**
- [ ] **Step 2: Add `execute(snapshot)`**
- [ ] **Step 3: Add `start()` with immediate execution and single subscription**
- [ ] **Step 4: Add `stop()` with unsubscribe and `musicSystem.stop()`**
- [ ] **Step 5: Run tests**

### Task 5: Connect the executor to therapy agent

**Files:**
- Modify: `agents/therapyAgent.js`
- Modify: `tests/therapy-agent.test.js`

- [ ] **Step 1: Construct the default executor from existing session, emotion, planner, music, and device services**
- [ ] **Step 2: Start the executor during `startTherapy()` after session start**
- [ ] **Step 3: Stop the executor during `stopTherapy()` before session stop**
- [ ] **Step 4: Keep existing public API unchanged**
- [ ] **Step 5: Run tests**

## Chunk 3: Final Verification

### Task 6: Full verification

**Files:**
- Verify: `services/music_system.js`
- Verify: `services/therapy_executor.js`
- Verify: `agents/therapyAgent.js`
- Verify: `tests/therapy-executor.test.js`
- Verify: `tests/therapy-agent.test.js`

- [ ] **Step 1: Run `npm test`**
- [ ] **Step 2: Review output for zero failures**

## Notes

- This workspace is not a Git repository, so commit steps are omitted.
- The current harness does not expose `spawn_agent`, so plan review is replaced with local manual review.
- This harness does not support subagents here, so execution will continue in the current session.
