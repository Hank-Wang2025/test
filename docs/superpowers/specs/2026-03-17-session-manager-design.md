# Session Manager Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Create a standalone `session_manager.js` module that manages a 15-minute therapy session with countdown tracking, 5-minute phase transitions, and current session status reporting.

## Scope

This change will add:

- `session_manager.js`

The module will support:

- starting a 15-minute session
- stopping a session early
- tracking remaining seconds
- changing phase every 5 minutes
- exposing current session status
- notifying subscribers when state changes

This change will not add:

- direct DOM rendering
- persistence
- background process scheduling
- IPC integration

## Architecture

`session_manager.js` will be a pure session-timing module with its own internal state and timer lifecycle.

It will expose:

- `startSession()`
- `stopSession()`
- `getSessionState()`
- `subscribe(listener)`

It will optionally support injected timer functions for testing so countdown behavior can be verified without waiting for real time to pass.

## State Model

The session state will include:

- `status`
- `phase`
- `remainingSeconds`
- `totalSeconds`
- `isActive`

Status values:

- `准备中`
- `进行中`
- `结束`

Phase values:

- `准备阶段`
- `进行阶段`
- `恢复阶段`

## Timing Rules

- total session length is `900` seconds
- each phase lasts `300` seconds
- phase mapping:
  - `900` to `601` seconds: `准备阶段`
  - `600` to `301` seconds: `进行阶段`
  - `300` to `1` seconds: `恢复阶段`
  - `0` seconds: session ends

Lifecycle behavior:

- before start, the state is ready with `status = 准备中`
- after `startSession()`, `status = 进行中`
- when the countdown reaches `0`, `status = 结束` and the timer stops
- calling `stopSession()` early also sets `status = 结束` and stops the timer

## Data Flow

1. Consumer creates or imports the session manager
2. Consumer reads initial state through `getSessionState()`
3. Consumer calls `startSession()`
4. Internal timer decrements `remainingSeconds`
5. The manager recalculates phase every tick
6. Subscribers receive updated snapshots on state changes
7. At zero seconds or on manual stop, the session becomes `结束`

## Error Handling

This version uses defensive but minimal behavior:

- repeated `startSession()` while already active does not create duplicate timers
- repeated `stopSession()` after end is safe
- returned state is always normalized to valid status and phase values

## Testing Strategy

Verification should confirm:

- initial state is `准备中` with `900` seconds
- starting a session switches status to `进行中`
- the phase changes at 600 and 300 seconds
- the session ends at zero seconds
- stopping a session early marks it `结束`
- subscribers are notified when state changes

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
