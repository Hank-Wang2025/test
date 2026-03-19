# Therapy Console UI Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the Electron page into a dark therapy-console layout similar to the provided reference while preserving the existing interactive behavior.

**Architecture:** Keep the current renderer APIs and DOM IDs wherever possible, add only the minimal new nodes needed for progress rendering, and reshape the page through a new layout hierarchy and CSS theme. Extend the renderer with small helpers for progress calculation and rendering, then verify that session, emotion, therapy plan, and playback flows still behave correctly.

**Tech Stack:** HTML, CSS, JavaScript, Electron renderer, CommonJS, custom Node test runner

---

## Chunk 1: Tests First

### Task 1: Add failing HTML and renderer expectations

**Files:**
- Modify: `tests/index-html.test.js`
- Modify: `tests/renderer.test.js`

- [ ] **Step 1: Add HTML assertions for the new console structure**

Require:

- progress display node
- progress fill node
- console headline text
- new control cluster wrapper

- [ ] **Step 2: Add renderer assertions for progress helpers**

Require:

- progress percentage calculation
- progress text rendering
- progress bar width rendering

- [ ] **Step 3: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because the current UI has no progress-rendering helpers or new console nodes

## Chunk 2: Minimal Implementation

### Task 2: Rebuild the page structure and visual system

**Files:**
- Modify: `ui/index.html`

- [ ] **Step 1: Replace the current soft-light layout with a dark console layout**
- [ ] **Step 2: Keep required IDs for status, session, emotion, plan, playback, and controls**
- [ ] **Step 3: Add progress nodes and a console-oriented layout hierarchy**

### Task 3: Extend renderer for progress rendering

**Files:**
- Modify: `ui/renderer.js`
- Modify: `tests/renderer.test.js`

- [ ] **Step 1: Add progress normalization and rendering helpers**
- [ ] **Step 2: Update session binding to refresh progress with session changes**
- [ ] **Step 3: Preserve existing playback, emotion, and plan bindings**
- [ ] **Step 4: Run tests**

## Chunk 3: Verification

### Task 4: Full verification

**Files:**
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`
- Verify: `tests/index-html.test.js`
- Verify: `tests/renderer.test.js`

- [ ] **Step 1: Run `npm test`**
- [ ] **Step 2: Run a short `npm start` smoke check**

## Notes

- This workspace is not a Git repository, so commit steps are omitted.
- The current harness does not expose `spawn_agent`, so plan review is replaced with local manual review.
- This harness does not support subagents here, so execution will continue in the current session.
