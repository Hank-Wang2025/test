# Therapy Planner UI Integration Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Display the current therapy recommendation in the Electron UI using the existing `therapy_planner` service.

## Scope

This change will update:

- `preload.js`
- `ui/index.html`
- `ui/renderer.js`
- existing UI-facing tests

This change will add:

- a visible therapy recommendation section
- preload bridge methods for reading and subscribing to the current plan
- renderer logic to render and refresh the plan

This change will not add:

- device automation
- new planner rules
- session logic changes

## Architecture

Keep the planner service pure and derive the current recommendation inside the preload bridge.

`preload.js` will combine:

- current emotion from `emotion_agent`
- current phase from `therapyAgent.getSessionSnapshot()`
- recommendation from `services/therapyPlanner.js`

It will expose:

- `getTherapyPlan()`
- `subscribeTherapyPlan(listener)`

`ui/renderer.js` will render the plan and subscribe to updates.  
`ui/index.html` will show a new "疗程建议" section with four recommendation fields.

## UI Behavior

The page will display:

- `音乐`
- `按摩`
- `香薰`
- `灯光`

The recommendation updates when:

- the emotion changes
- the session phase changes

## Error Handling

- if planner bridging is missing, the UI should not crash
- plan rendering should tolerate partial or missing values with safe defaults

## Testing Strategy

Verification should confirm:

- preload exposes plan getters/subscriptions
- renderer renders initial plan and reacts to plan updates
- HTML contains the new recommendation section and nodes

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
