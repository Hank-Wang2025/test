# Therapy Console UI Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Redesign the Electron UI so it feels like a focused therapy control console, visually similar to the provided reference: dark ambient background, centered vertical control panel, prominent phase and timer display, and compact media-style controls.

## Scope

This change will update:

- `ui/index.html`
- `ui/renderer.js`
- existing renderer and HTML tests

This change will add:

- a new progress display derived from the session timer
- a more intentional control layout
- stronger visual grouping for session state, emotion, and therapy recommendation

This change will not add:

- new business logic for therapy execution
- new preload APIs
- real design assets or icon libraries

## Architecture

Keep the existing DOM IDs and renderer bindings where practical so the current runtime logic and tests remain stable. Reorganize the markup into a console-style layout instead of stacked form sections.

The visual structure will center around one main card:

- top status headline
- current phase card
- progress area
- large remaining time display
- compact control cluster

Below or beside that main card, keep the existing emotion and therapy recommendation information in supporting panels. This preserves the full feature set while shifting attention to the live therapy state.

## Layout

### Main Console

The main console should visually echo the reference:

- dark navy layered background
- rounded high-contrast panel with soft cyan highlights
- bright central title such as `疗愈进行中`
- large phase label and countdown
- progress bar with percentage text

### Supporting Panels

The UI still needs to expose:

- app running status
- current emotion
- therapy recommendation
- audio playback status

These should be presented as secondary cards or compact information strips, not as the primary focus.

### Controls

The existing `start-button`, `playback-button`, and `stop-button` should remain visible but be restyled as circular media-like controls. The emotion buttons should become smaller pills or chips so they support the page without dominating it.

## Data Flow

No new data sources are required.

The renderer should derive:

- progress percentage from `remainingSeconds` and `totalSeconds`
- formatted timer text from the existing session snapshot
- current phase and session status from the existing subscription flow

## Error Handling

- if session data is partial, progress should fall back safely
- if plan or emotion APIs are missing, the page should still render a stable shell
- if audio play fails, the playback area should still show a stopped state

## Testing Strategy

Verification should confirm:

- the HTML contains the new console-oriented sections and progress nodes
- renderer can compute and render session progress
- existing session, emotion, therapy plan, and playback behavior still works after the layout change

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
