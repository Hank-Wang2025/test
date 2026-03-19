# Emotion Agent Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a mock-backed `emotion_agent` with UI buttons for `焦虑`, `放松`, and `疲劳`, and show the current emotion in the Electron interface.

**Architecture:** Keep emotion state isolated in a standalone agent, expose it through `preload.js`, and render it in the existing UI via small renderer helpers. The change stays presentation-focused and does not alter therapy/session logic.

**Tech Stack:** Node.js, Electron preload bridge, HTML, JavaScript, local custom test runner

---

## Chunk 1: Tests First

### Task 1: Add failing emotion tests

**Files:**
- Create: `tests/emotion-agent.test.js`
- Modify: `tests/run-tests.js`
- Modify: `tests/preload.test.js`
- Modify: `tests/renderer.test.js`
- Modify: `tests/index-html.test.js`

- [ ] **Step 1: Write the failing emotion agent test**

Require:

- default emotion is `放松`
- `setEmotion()` updates to `焦虑` and `疲劳`
- subscribers receive updates

- [ ] **Step 2: Register the new test file**

Update `tests/run-tests.js` so the new test runs with the existing suite.

- [ ] **Step 3: Extend preload and renderer tests**

Require:

- preload exposes `getEmotion`, `setEmotion`, and `subscribeEmotion`
- renderer can render the current emotion and bind the three emotion buttons

- [ ] **Step 4: Extend HTML test**

Require:

- an emotion section
- current emotion node
- buttons for `焦虑`, `放松`, and `疲劳`

- [ ] **Step 5: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because the emotion agent and UI bindings do not exist yet

## Chunk 2: Minimal Implementation

### Task 2: Create the emotion agent and bridge

**Files:**
- Create: `emotion_agent.js`
- Modify: `preload.js`

- [ ] **Step 1: Implement `emotion_agent.js`**

Add:

- default mock emotion state
- `getEmotion()`
- `setEmotion(nextEmotion)`
- `subscribeEmotion(listener)`

- [ ] **Step 2: Extend `preload.js`**

Expose:

- `getEmotion()`
- `setEmotion()`
- `subscribeEmotion()`

- [ ] **Step 3: Run tests**

Run: `npm test`
Expected: emotion agent and preload tests pass while renderer and HTML tests may still fail

### Task 3: Render emotion controls in the UI

**Files:**
- Modify: `ui/index.html`
- Modify: `ui/renderer.js`

- [ ] **Step 1: Extend `ui/index.html`**

Add:

- current emotion display
- three buttons for `焦虑`, `放松`, and `疲劳`

- [ ] **Step 2: Extend `ui/renderer.js`**

Add:

- emotion display renderer
- emotion button binding
- subscription hookup for emotion updates

- [ ] **Step 3: Run tests**

Run: `npm test`
Expected: all tests pass

## Chunk 3: Verification

### Task 4: Final verification

**Files:**
- Verify: `emotion_agent.js`
- Verify: `preload.js`
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`

- [ ] **Step 1: Verify file presence**

Run: `Get-ChildItem emotion_agent.js, preload.js, ui\\index.html, ui\\renderer.js`
Expected: all files exist

- [ ] **Step 2: Re-run tests**

Run: `npm test`
Expected: all tests pass
