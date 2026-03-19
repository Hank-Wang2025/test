# Session Manager Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a standalone `session_manager.js` module that manages a 15-minute therapy session countdown, 5-minute phase transitions, and current session status.

**Architecture:** The module will encapsulate session state and timer lifecycle in one place and expose a small API for start, stop, snapshot reads, and subscriptions. Timer dependencies will be injectable so tests can drive time progression deterministically without real waiting.

**Tech Stack:** Node.js, JavaScript, local custom test runner

---

## Chunk 1: Tests First

### Task 1: Add failing tests for session timing behavior

**Files:**
- Create: `tests/session-manager.test.js`
- Modify: `tests/run-tests.js`

- [ ] **Step 1: Write the failing session manager test**

Cover:

- initial snapshot is `准备中`
- initial phase is `准备阶段`
- initial countdown is `900`
- `startSession()` changes status to `进行中`
- phase changes at `600` and `300` seconds
- countdown reaches `0` and ends with `结束`
- `stopSession()` ends the session early
- subscribers receive updates

- [ ] **Step 2: Register the new test file**

Update `tests/run-tests.js` so the new session manager test runs with the existing suite.

- [ ] **Step 3: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because `session_manager.js` does not exist yet

## Chunk 2: Minimal Implementation

### Task 2: Create `session_manager.js`

**Files:**
- Create: `session_manager.js`

- [ ] **Step 1: Implement session state helpers**

Add:

- total session seconds constant `900`
- phase duration constant `300`
- status normalization
- phase calculation from remaining seconds
- snapshot creation

- [ ] **Step 2: Implement timer lifecycle**

Add:

- `startSession()`
- `stopSession()`
- internal interval scheduling
- no duplicate intervals when already running

- [ ] **Step 3: Implement subscriptions**

Add:

- `subscribe(listener)`
- unsubscribe function
- notification on start, tick, phase change, and stop/end

- [ ] **Step 4: Support timer injection for tests**

Allow injected `setInterval` and `clearInterval` implementations through a factory or constructor-style API.

- [ ] **Step 5: Run tests to verify pass**

Run: `npm test`
Expected: all tests pass

## Chunk 3: Smoke Verification

### Task 3: Final verification

**Files:**
- Verify: `session_manager.js`
- Verify: `tests/session-manager.test.js`

- [ ] **Step 1: Verify file presence**

Run: `Get-ChildItem session_manager.js, tests\\session-manager.test.js`
Expected: both files exist

- [ ] **Step 2: Re-run full tests**

Run: `npm test`
Expected: all tests pass

## Environment Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The harness does not expose `spawn_agent`, so plan review is handled by local manual review in-session.
