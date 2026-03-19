# Soothing UI Copy And Style Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the existing Electron UI into a calmer full-Chinese interface without changing the current therapy, session, or playback functionality.

**Architecture:** Keep the current DOM ids and renderer bindings stable, and focus the change on `ui/index.html` for structure, copy, and styling. Only touch `ui/renderer.js` if necessary to align visible text defaults with the updated Chinese interface.

**Tech Stack:** HTML, CSS, JavaScript, local custom test runner

---

## Chunk 1: Tests First

### Task 1: Extend HTML expectations for the new Chinese UI

**Files:**
- Modify: `tests/index-html.test.js`

- [ ] **Step 1: Add failing assertions for the Chinese heading and subtitle**

Require:

- `音乐疗愈系统`
- a calming subtitle line in Chinese

- [ ] **Step 2: Add failing assertions for the main Chinese labels**

Require:

- `运行状态`
- `疗程状态`
- `当前阶段`
- `剩余时间`
- `音乐状态`

- [ ] **Step 3: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because the current HTML still contains mixed English labels and older copy

## Chunk 2: Minimal Implementation

### Task 2: Update the UI copy and style

**Files:**
- Modify: `ui/index.html`
- Modify: `ui/renderer.js`

- [ ] **Step 1: Rework `ui/index.html`**

Update:

- title text
- subtitle text
- section labels
- softer card styling and spacing

Keep:

- existing ids
- existing buttons
- existing audio element

- [ ] **Step 2: Align `ui/renderer.js` only if needed**

If visible default strings or label rendering still use older text forms, normalize them to the new interface style without changing behavior.

- [ ] **Step 3: Run tests to verify pass**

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

- [ ] **Step 2: Re-run test suite**

Run: `npm test`
Expected: all tests pass

## Environment Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The harness does not expose `spawn_agent`, so plan review is handled by local manual review in-session.
