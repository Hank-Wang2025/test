# Music Therapy Electron App Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local Electron desktop app that opens a window with `开始疗程` and `停止` buttons and shows a current status of `idle` or `running`.

**Architecture:** The app uses a small Electron shell with `main.js` and `preload.js` at the root, and splits app logic into `ui/`, `agents/`, `services/`, and `devices/`. The UI triggers agent actions, the agent updates the in-memory session service, and the renderer reflects the current state without introducing unnecessary IPC complexity.

**Tech Stack:** Node.js, Electron, HTML, JavaScript

---

## Chunk 1: Scaffold and Test Harness

### Task 1: Create the project manifest

**Files:**
- Create: `package.json`

- [ ] **Step 1: Write the manifest**

Create `package.json` with:

- `name` set to `music-therapy-electron-app`
- `main` set to `main.js`
- script `start` running `electron .`
- script `test` running `node tests/run-tests.js`
- dependency on `electron`

- [ ] **Step 2: Verify the manifest content**

Run: `Get-Content package.json`
Expected: JSON includes `main`, `scripts.start`, `scripts.test`, and `dependencies.electron`

### Task 2: Create the lightweight local test runner

**Files:**
- Create: `tests/run-tests.js`

- [ ] **Step 1: Write the local test runner**

Create a small Node script that loads each test module, executes it serially, prints `PASS` or `FAIL`, and exits with code `1` on any failure.

- [ ] **Step 2: Verify the test runner exists**

Run: `Get-ChildItem tests\\run-tests.js`
Expected: file exists

## Chunk 2: Write Failing Tests First

### Task 3: Add tests for app structure and state logic

**Files:**
- Create: `tests/main.test.js`
- Create: `tests/preload.test.js`
- Create: `tests/renderer.test.js`
- Create: `tests/session-service.test.js`
- Create: `tests/therapy-agent.test.js`
- Create: `tests/index-html.test.js`

- [ ] **Step 1: Write the failing main-process test**

Test `main.js` exports a window factory or window options that:

- set `contextIsolation: true`
- set `nodeIntegration: false`
- point preload to `preload.js`
- load `ui/index.html`

- [ ] **Step 2: Write the failing preload test**

Test `preload.js` exposes an API name such as `musicTherapy` with methods for:

- `getStatus()`
- `startTherapy()`
- `stopTherapy()`

- [ ] **Step 3: Write the failing session service test**

Test `services/sessionService.js`:

- starts in `idle`
- changes to `running` after a setter call
- changes back to `idle`

- [ ] **Step 4: Write the failing agent test**

Test `agents/therapyAgent.js` delegates to the session service and returns the updated state for start and stop.

- [ ] **Step 5: Write the failing renderer test**

Test `ui/renderer.js`:

- renders the initial status into the page
- binds the `开始疗程` button to change status to `running`
- binds the `停止` button to change status to `idle`
- falls back to `idle` for unexpected values

- [ ] **Step 6: Write the failing HTML structure test**

Test `ui/index.html` contains:

- a `开始疗程` button
- a `停止` button
- a status display node
- a script tag loading `renderer.js`

- [ ] **Step 7: Run tests to verify they fail for missing files**

Run: `npm test`
Expected: FAIL because implementation files do not exist yet

## Chunk 3: Minimal Implementation

### Task 4: Build the Electron shell

**Files:**
- Create: `main.js`
- Create: `preload.js`

- [ ] **Step 1: Implement `main.js`**

Add:

- Electron app startup
- browser window creation
- safe web preferences
- loading `ui/index.html`
- standard activate and window-all-closed lifecycle handling
- exported helpers needed by tests

- [ ] **Step 2: Implement `preload.js`**

Expose a minimal bridge that wraps the therapy agent methods and current status getter.

- [ ] **Step 3: Run tests**

Run: `npm test`
Expected: some tests still fail because UI and domain modules are not complete yet

### Task 5: Build state and action modules

**Files:**
- Create: `services/sessionService.js`
- Create: `agents/therapyAgent.js`
- Create: `devices/deviceBridge.js`

- [ ] **Step 1: Implement `services/sessionService.js`**

Add:

- in-memory status variable
- `getStatus()`
- `setStatus(nextStatus)` with `idle` fallback for unknown values

- [ ] **Step 2: Implement `agents/therapyAgent.js`**

Add:

- `startTherapy()` setting status to `running`
- `stopTherapy()` setting status to `idle`
- `getCurrentStatus()`

- [ ] **Step 3: Implement `devices/deviceBridge.js`**

Add a no-op placeholder module describing future device connection boundary.

- [ ] **Step 4: Run tests**

Run: `npm test`
Expected: shell and domain tests pass; renderer and HTML tests may still fail

### Task 6: Build the UI

**Files:**
- Create: `ui/index.html`
- Create: `ui/renderer.js`

- [ ] **Step 1: Implement `ui/index.html`**

Add:

- app title
- `开始疗程` button
- `停止` button
- status display node
- script reference to `renderer.js`

- [ ] **Step 2: Implement `ui/renderer.js`**

Add:

- DOM lookup helpers
- initial render using preload API
- button click handlers
- state refresh after start and stop
- fallback to `idle` if state is unexpected
- exported functions for direct test coverage

- [ ] **Step 3: Run tests**

Run: `npm test`
Expected: all tests pass

## Chunk 4: Smoke Verification

### Task 7: Install dependencies and launch the app

**Files:**
- Verify: `package.json`
- Verify: `main.js`
- Verify: `preload.js`
- Verify: `ui/index.html`
- Verify: `ui/renderer.js`
- Verify: `agents/therapyAgent.js`
- Verify: `services/sessionService.js`
- Verify: `devices/deviceBridge.js`

- [ ] **Step 1: Install Electron**

Run: `npm install`
Expected: Electron installs successfully

- [ ] **Step 2: Launch the app**

Run: `npm start`
Expected: Electron opens a window without startup errors

- [ ] **Step 3: Verify visible behavior**

Check the opened app window:

- initial status shows `idle`
- clicking `开始疗程` changes status to `running`
- clicking `停止` changes status to `idle`

- [ ] **Step 4: Final file presence check**

Run: `Get-ChildItem package.json, main.js, preload.js, ui, agents, services, devices, tests`
Expected: required files and directories exist

## Environment Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The harness does not expose `spawn_agent`, so chunk review is handled by local manual review in-session.
