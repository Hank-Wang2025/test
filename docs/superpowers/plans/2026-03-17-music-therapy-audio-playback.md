# Music Therapy Audio Playback Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a single playback toggle button to the Electron UI that plays or pauses `music/test.mp3` and shows the current playback status.

**Architecture:** Keep audio playback entirely inside the renderer using a local HTML `<audio>` element. Update the UI structure in `ui/index.html`, and extend `ui/renderer.js` with small, testable helpers that render playback state, toggle the audio element, and recover to `stopped` when playback ends or fails.

**Tech Stack:** Electron renderer, HTML, JavaScript, local Node-based tests

---

## Chunk 1: Tests First

### Task 1: Expand tests for playback UI and logic

**Files:**
- Modify: `tests/index-html.test.js`
- Modify: `tests/renderer.test.js`

- [ ] **Step 1: Write the failing HTML assertions**

Extend `tests/index-html.test.js` to require:

- a playback button
- a playback status node
- an audio element
- the `music/test.mp3` source path

- [ ] **Step 2: Write the failing renderer assertions**

Extend `tests/renderer.test.js` to verify:

- playback state normalizes to `stopped`, `playing`, or `paused`
- playback status text renders correctly
- the playback button label changes between `播放` and `暂停`
- clicking the playback button starts playback from `stopped`
- clicking it again pauses playback
- an `ended` event resets the state to `stopped`
- a rejected `play()` call falls back to `stopped`

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: playback-related assertions fail because the UI and renderer do not support audio yet

## Chunk 2: Minimal Playback Implementation

### Task 2: Add playback markup

**Files:**
- Modify: `ui/index.html`

- [ ] **Step 1: Add playback controls to the page**

Update `ui/index.html` to include:

- one playback toggle button
- one playback status display
- one `<audio>` element pointing at `../music/test.mp3`

- [ ] **Step 2: Keep existing therapy controls intact**

Ensure the original therapy status and start/stop buttons remain visible and unchanged in behavior.

### Task 3: Add playback logic

**Files:**
- Modify: `ui/renderer.js`

- [ ] **Step 1: Implement playback state helpers**

Add helpers that:

- normalize playback state
- render playback state text
- render playback button label

- [ ] **Step 2: Implement playback binding**

Add logic that:

- binds the playback button to toggle `audio.play()` and `audio.pause()`
- sets state to `playing` after successful play
- sets state to `paused` after pause
- resets state to `stopped` on `ended`
- resets state to `stopped` if `play()` rejects

- [ ] **Step 3: Keep renderer testability**

Export the new playback helpers so the local Node tests can call them directly.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: all tests pass, including the new playback assertions

## Chunk 3: Smoke Verification

### Task 4: Verify runtime behavior

**Files:**
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`

- [ ] **Step 1: Verify file presence**

Run: `Get-ChildItem ui\\index.html, ui\\renderer.js`
Expected: both files exist

- [ ] **Step 2: Verify the configured audio path exists if available**

Run: `Test-Path music\\test.mp3`
Expected: if `True`, full playback can be manually verified; if `False`, code wiring is still verifiable but actual audio output remains blocked by the missing file

- [ ] **Step 3: Run tests again before completion**

Run: `npm test`
Expected: all tests pass

## Environment Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The harness does not expose `spawn_agent`, so plan review is handled by local manual review in-session.
- The current workspace does not yet contain `music/test.mp3`, so runtime playback verification depends on that file being added later.
