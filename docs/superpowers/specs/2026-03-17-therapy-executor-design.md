# Therapy Executor Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Add a runtime `therapy_executor` that automatically reacts to therapy phase changes by reading the current emotion, planning the current recommendation, and applying it to mock music and device systems.

## Scope

This change will update:

- `agents/therapyAgent.js`
- existing tests for therapy lifecycle behavior

This change will add:

- `services/therapy_executor.js`
- `services/music_system.js`
- executor-focused tests

This change will not add:

- real hardware integrations
- real music playback control from the executor
- renderer or preload API changes

## Architecture

Keep `services/therapyPlanner.js` as a pure rules service and add a dedicated runtime orchestration layer in `services/therapy_executor.js`.

`therapy_executor` will depend on injected functions and services:

- `getEmotion()`
- `getSessionSnapshot()`
- `subscribeSession(listener)`
- `planTherapy({ emotion, phase })`
- `musicSystem`
- `deviceController`

It will expose:

- `start()`
- `stop()`
- `execute(snapshot)`

`agents/therapyAgent.js` will remain the lifecycle entry point. It will start the session manager, then start the executor so the current phase is applied immediately. It will stop the executor before stopping the session.

## Runtime Behavior

On executor start:

1. read current emotion
2. read current session phase
3. call `planTherapy({ emotion, phase })`
4. call `musicSystem.play(plan.music)`
5. call `deviceController.setMassage(plan.massage_level)`
6. call `deviceController.setLight(plan.light)`
7. call `deviceController.setAroma(plan.aroma)`

After startup, the executor subscribes to session updates and re-executes only when `snapshot.phase` changes. This prevents duplicate commands on every countdown tick.

On executor stop:

- unsubscribe from session updates
- call `musicSystem.stop()`

## Error Handling

- missing dependencies should degrade safely to no-op functions
- repeated `start()` calls should not create duplicate subscriptions
- repeated `stop()` calls should be safe
- executor logic should not infer recommendations itself; planning stays in `therapy_planner`

## Testing Strategy

Verification should confirm:

- executor runs once on `start()`
- executor does not re-run when only remaining time changes
- executor re-runs when phase changes
- executor stops listening after `stop()`
- therapy agent starts and stops the executor as part of the therapy lifecycle

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
