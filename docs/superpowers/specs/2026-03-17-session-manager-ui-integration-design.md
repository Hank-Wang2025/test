# Session Manager UI Integration Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Integrate `session_manager.js` into the existing therapy flow so the app can start and stop a 15-minute session from the existing therapy controls and display the current session status, phase, and countdown in the UI.

## Scope

This change will update:

- `agents/therapyAgent.js`
- `preload.js`
- `ui/index.html`
- `ui/renderer.js`

This change will support:

- starting the session manager when therapy starts
- stopping the session manager when therapy stops
- exposing current session snapshots to the renderer
- subscribing to session changes from the renderer
- displaying session status, phase, and remaining time

This change will not add:

- persistence
- background scheduling beyond the existing in-memory timer
- main-process orchestration
- changes to playback controls beyond preserving current behavior

## Architecture

`therapyAgent.js` will become the integration point between the existing simple running state and the new session manager.

- `therapyAgent.js` will hold a single session manager instance
- `startTherapy()` will prepare the device, mark the simple app state as `running`, and start the session manager
- `stopTherapy()` will stop the device, mark the simple app state as `idle`, and end the session manager
- `preload.js` will expose session snapshot and subscription methods to the renderer
- `ui/renderer.js` will render session information and subscribe to session updates

## Data Flow

1. The page loads and the renderer requests the current session snapshot
2. The UI displays the initial session state
3. The user clicks the existing therapy start button
4. The renderer calls the preload API
5. The preload API calls `therapyAgent.startTherapy()`
6. The agent starts the session manager
7. The session manager emits periodic snapshots
8. The renderer receives updates and refreshes session status, phase, and countdown
9. The user clicks the therapy stop button
10. The renderer calls `therapyAgent.stopTherapy()` through preload
11. The agent stops the session manager and the UI refreshes to the ended state

## UI Behavior

The page will show a session information block with:

- session status
- current phase
- remaining time

Display rules:

- before start: `准备中`, `准备阶段`, `15:00`
- after start: `进行中` with a ticking countdown
- at 10:00 remaining: phase becomes `进行阶段`
- at 05:00 remaining: phase becomes `恢复阶段`
- at 00:00 or manual stop: status becomes `结束`

## Error Handling

This version uses lightweight defensive behavior:

- if the preload session API is unavailable, the renderer skips session binding without crashing
- if subscriptions are unavailable, the renderer still renders the latest direct snapshot
- repeated start requests do not create duplicate timers because session manager already guards that path

## Testing Strategy

Verification should confirm:

- `therapyAgent` exposes current session snapshot and subscription access
- starting therapy also starts the session manager
- stopping therapy ends the session manager
- the renderer can render session status, phase, and remaining time
- the renderer updates session display when a subscription callback fires

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
