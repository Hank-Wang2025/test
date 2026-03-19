# Therapy Console Single-Column Refinement Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the current therapy console into a centered single-column control cabin that more closely resembles the supplied visual reference.

**Architecture:** Keep the same renderer data flow and required IDs, but compress the layout into a single main panel with a stacked hierarchy. Update the renderer only where needed for icon-like playback labels and any removed duplicate display nodes, then verify that the page still renders state, progress, therapy plan, emotion, and playback correctly.

**Tech Stack:** HTML, CSS, JavaScript, Electron renderer, CommonJS, custom Node test runner

---

## Chunk 1: Tests First

### Task 1: Tighten HTML and renderer expectations for single-column layout

**Files:**
- Modify: `tests/index-html-console.test.js`
- Modify: `tests/renderer-console.test.js`

- [x] **Step 1: Add failing HTML expectations**

Require:

- a single-column console wrapper
- compact detail grid inside the main card
- no reliance on a side support panel class

- [x] **Step 2: Add failing renderer expectations**

Require:

- icon-like playback labels for play/pause states
- existing progress rendering behavior unchanged

- [x] **Step 3: Run `npm test` to verify failure**

## Chunk 2: Minimal Implementation

### Task 2: Rebuild the page hierarchy into one control cabin

**Files:**
- Modify: `ui/index.html`

- [x] **Step 1: Collapse the layout to a single-column console**
- [x] **Step 2: Keep all required session, emotion, plan, and playback IDs**
- [x] **Step 3: Move secondary information into compact bottom sections**

### Task 3: Align renderer output with the refined console

**Files:**
- Modify: `ui/renderer.js`

- [x] **Step 1: Remove layout-specific duplicate emotion mirroring if no longer needed**
- [x] **Step 2: Switch playback button labels to icon-like states**
- [x] **Step 3: Keep session progress rendering intact**
- [x] **Step 4: Run tests**

## Chunk 3: Verification

### Task 4: Full verification

**Files:**
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`
- Verify: `tests/index-html-console.test.js`
- Verify: `tests/renderer-console.test.js`

- [x] **Step 1: Run `npm test`**
- [x] **Step 2: Run a short `npm start` smoke check**

## Notes

- This workspace is not a Git repository, so commit steps are omitted.
- The current harness does not expose `spawn_agent`, so plan review is replaced with local manual review.
- This harness does not support subagents here, so execution will continue in the current session.
