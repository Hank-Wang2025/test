# Visible State Localization Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the remaining visible English state values in the UI with Chinese labels while preserving existing behavior.

**Architecture:** Keep internal state values unchanged and localize only at the renderer and HTML display layer. This limits the change to presentation and avoids ripple effects through services, preload, and agents.

**Tech Stack:** HTML, JavaScript, local custom test runner

---

## Chunk 1: Tests First

### Task 1: Expand tests for localized visible state text

**Files:**
- Modify: `tests/index-html.test.js`
- Modify: `tests/renderer.test.js`

- [ ] **Step 1: Add failing HTML assertions**

Require Chinese default values for:

- `待机中`
- `未播放`

- [ ] **Step 2: Add failing renderer assertions**

Require renderer helpers to display:

- `待机中` / `运行中`
- `未播放` / `播放中` / `已暂停`

- [ ] **Step 3: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because visible values are still English

## Chunk 2: Minimal Implementation

### Task 2: Localize the display layer

**Files:**
- Modify: `ui/index.html`
- Modify: `ui/renderer.js`

- [ ] **Step 1: Update HTML defaults**

Replace visible default state text with Chinese labels while keeping existing ids.

- [ ] **Step 2: Update renderer display helpers**

Map internal values to Chinese display strings without changing internal logic.

- [ ] **Step 3: Run tests**

Run: `npm test`
Expected: all tests pass

## Chunk 3: Final Verification

### Task 3: Re-check runtime safety

**Files:**
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`

- [ ] **Step 1: Verify file presence**

Run: `Get-ChildItem ui\\index.html, ui\\renderer.js`
Expected: both files exist

- [ ] **Step 2: Re-run tests**

Run: `npm test`
Expected: all tests pass
