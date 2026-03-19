# Session Manager UI Integration Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect `session_manager.js` to the therapy controls and render session status, phase, and countdown in the Electron UI.

**Architecture:** Keep `session_manager.js` as the single timing source, wire it through `therapyAgent.js` and `preload.js`, and let the renderer subscribe to snapshots for display updates. Preserve the existing start/stop and playback behaviors while extending the UI with a small session information block.

**Tech Stack:** Node.js, Electron preload bridge, HTML, JavaScript, local custom test runner

---

## Chunk 1: Tests First

### Task 1: Add failing integration tests

**Files:**
- Modify: `tests/therapy-agent.test.js`
- Modify: `tests/preload.test.js`
- Modify: `tests/renderer.test.js`
- Modify: `tests/index-html.test.js`

- [ ] **Step 1: Extend the therapy agent test**

Add assertions that:

- `getSessionSnapshot()` returns the session manager snapshot
- `subscribeSession(listener)` registers for session updates
- `startTherapy()` moves the session into `进行中`
- `stopTherapy()` moves the session to `结束`

- [ ] **Step 2: Extend the preload test**

Add assertions that the preload API exposes:

- `getSessionSnapshot()`
- `subscribeSession(listener)`

- [ ] **Step 3: Extend the renderer test**

Add assertions that the renderer can:

- format remaining seconds as `MM:SS`
- render session status, phase, and time nodes
- subscribe to session updates and refresh the UI

- [ ] **Step 4: Extend the HTML test**

Add assertions that `ui/index.html` contains:

- session status node
- session phase node
- session timer node

- [ ] **Step 5: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because the integration points and UI session block do not exist yet

## Chunk 2: Minimal Implementation

### Task 2: Wire session manager into the app

**Files:**
- Modify: `agents/therapyAgent.js`
- Modify: `preload.js`

- [ ] **Step 1: Extend `therapyAgent.js`**

Add:

- a single session manager instance
- `getSessionSnapshot()`
- `subscribeSession(listener)`
- session manager start and stop calls inside `startTherapy()` and `stopTherapy()`

- [ ] **Step 2: Extend `preload.js`**

Expose:

- `getSessionSnapshot()`
- `subscribeSession(listener)`

- [ ] **Step 3: Run tests**

Run: `npm test`
Expected: agent and preload tests pass while renderer and HTML tests may still fail

### Task 3: Render session information in the UI

**Files:**
- Modify: `ui/index.html`
- Modify: `ui/renderer.js`

- [ ] **Step 1: Extend `ui/index.html`**

Add a session information block with nodes for:

- session status
- current phase
- remaining time

- [ ] **Step 2: Extend `ui/renderer.js`**

Add:

- session time formatting helper
- session snapshot renderer
- session subscription binding
- integration with the existing therapy buttons so start and stop refresh the session display immediately

- [ ] **Step 3: Run tests**

Run: `npm test`
Expected: all tests pass

## Chunk 3: Verification

### Task 4: Final verification

**Files:**
- Verify: `agents/therapyAgent.js`
- Verify: `preload.js`
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`

- [ ] **Step 1: Verify file presence**

Run: `Get-ChildItem agents\\therapyAgent.js, preload.js, ui\\index.html, ui\\renderer.js`
Expected: all files exist

- [ ] **Step 2: Re-run tests**

Run: `npm test`
Expected: all tests pass

## Environment Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The harness does not expose `spawn_agent`, so plan review is handled by local manual review in-session.
