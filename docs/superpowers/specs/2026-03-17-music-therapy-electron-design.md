# Music Therapy Electron App Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Create a minimal Electron desktop application with a modular folder structure that opens a window, shows two control buttons, and displays the current session state as `idle` or `running`.

## Scope

The application will include these module directories:

- `ui/`
- `agents/`
- `services/`
- `devices/`

The first version will support:

- launching an Electron window
- rendering a page with the buttons `开始疗程` and `停止`
- displaying current status text
- switching status between `idle` and `running` through button clicks

This version will not include:

- real device integration
- persistent storage
- background therapy logic
- IPC-heavy orchestration beyond a minimal preload bridge

## Architecture

This app uses a lightweight layered structure that preserves future expansion points without overbuilding the initial version.

- `main.js` creates the Electron window and loads the UI entry page
- `preload.js` exposes a minimal API surface to the renderer
- `ui/` contains the visible interface and renderer-side event binding
- `agents/therapyAgent.js` models user actions such as start and stop
- `services/sessionService.js` holds the current in-memory session state
- `devices/deviceBridge.js` is a placeholder boundary for future hardware or device work

## Data Flow

1. App launches and `main.js` opens the window
2. `ui/index.html` renders the controls and current state label
3. `ui/renderer.js` binds click handlers to the two buttons
4. Clicking `开始疗程` calls the agent start action
5. The agent updates session state through the service to `running`
6. The UI reads the updated state and re-renders status text
7. Clicking `停止` follows the same path and returns state to `idle`

## File Responsibilities

- `package.json`: defines Electron dependency and start script
- `main.js`: Electron lifecycle and window creation
- `preload.js`: safe bridge from preload to renderer
- `ui/index.html`: app layout and visible controls
- `ui/renderer.js`: button events and status rendering
- `agents/therapyAgent.js`: action-level interface for start and stop requests
- `services/sessionService.js`: source of truth for current state
- `devices/deviceBridge.js`: no-op placeholder for future device-facing logic

## UI Behavior

The page shows:

- one button labeled `开始疗程`
- one button labeled `停止`
- one status display showing either `idle` or `running`

The initial state is `idle`.

Behavior rules:

- clicking `开始疗程` sets the state to `running`
- clicking `停止` sets the state to `idle`
- if an unexpected value appears, the renderer falls back to `idle`

## Security Posture

The Electron window will keep renderer access constrained:

- `contextIsolation: true`
- `nodeIntegration: false`

The renderer will interact with application logic only through the preload bridge or local imported browser-safe modules used by the page.

## Error Handling

This minimal version uses simple defensive behavior:

- unknown session values render as `idle`
- device module does not perform real side effects
- no custom error dialog is required for the first scaffold

## Verification Strategy

Verification should confirm:

- Electron starts successfully
- the app window opens
- the page contains both required buttons
- the initial status is `idle`
- clicking `开始疗程` changes status to `running`
- clicking `停止` changes status back to `idle`

## Environment Notes

This workspace is currently not a Git repository, so the design document cannot be committed here.

The current harness also does not expose `spawn_agent`, so the normal subagent-based spec review loop must be replaced with local manual review in this session.
