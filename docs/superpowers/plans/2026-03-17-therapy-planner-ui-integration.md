# Therapy Planner UI Integration Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Surface the current therapy recommendation in the Electron UI and keep it synchronized with emotion and session phase changes.

**Architecture:** Derive the recommendation in `preload.js` by combining current emotion, current session phase, and `services/therapyPlanner.js`. Render the resulting plan in a dedicated UI section through small renderer helpers and subscriptions.

**Tech Stack:** Node.js, CommonJS, Electron preload bridge, HTML, JavaScript, custom test runner

---

## Chunk 1: Tests First

### Task 1: Add failing UI integration tests

**Files:**
- Modify: `tests/preload.test.js`
- Modify: `tests/renderer.test.js`
- Modify: `tests/index-html.test.js`

- [ ] **Step 1: Extend preload coverage**

Require:

- `getTherapyPlan()`
- `subscribeTherapyPlan(listener)`

- [ ] **Step 2: Extend renderer coverage**

Require:

- plan rendering helper
- plan subscription binding

- [ ] **Step 3: Extend HTML coverage**

Require:

- visible therapy recommendation section
- nodes for music, massage, aroma, and light

- [ ] **Step 4: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because the preload bridge and UI plan rendering do not exist yet

## Chunk 2: Minimal Implementation

### Task 2: Add preload-derived plan methods

**Files:**
- Modify: `preload.js`

- [ ] **Step 1: Import the planner service**
- [ ] **Step 2: Expose `getTherapyPlan()`**
- [ ] **Step 3: Expose `subscribeTherapyPlan(listener)`**
- [ ] **Step 4: Run tests**

### Task 3: Render the recommendation in the UI

**Files:**
- Modify: `ui/index.html`
- Modify: `ui/renderer.js`

- [ ] **Step 1: Add the recommendation section markup**
- [ ] **Step 2: Add renderer helpers and subscription hookup**
- [ ] **Step 3: Run tests**

## Chunk 3: Verification

### Task 4: Final verification

**Files:**
- Verify: `preload.js`
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`

- [ ] **Step 1: Re-run `npm test`**
- [ ] **Step 2: Run a short `npm start` smoke check**

## Notes

- This workspace is not a Git repository, so commit steps are omitted.
- The current harness does not expose `spawn_agent`, so plan review is replaced with local manual review.
