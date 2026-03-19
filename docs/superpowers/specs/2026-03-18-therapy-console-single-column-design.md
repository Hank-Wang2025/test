# Therapy Console Single-Column Refinement Design

**Date:** 2026-03-18
**Project Root:** `D:\test`

## Goal

Refine the current therapy console UI from a two-column dashboard into a narrower single-column control cabin that more closely matches the provided reference image.

## Scope

This change will update:

- `ui/index.html`
- `ui/renderer.js`
- console-focused UI tests

This change will add:

- a denser single-column page hierarchy
- icon-like control button labels
- compact bottom summary blocks inside the main console card

This change will not add:

- new data sources
- new Electron APIs
- external icon packs or fonts

## Architecture

Keep all existing behavior and required DOM IDs, but collapse the layout into one main card. The page should no longer read as a left/right dashboard.

The main card should contain:

- top app label and running status
- large therapy title
- current phase card
- progress strip
- remaining time
- circular control row
- compact detail grid with emotion, playback, and therapy plan values

This keeps the runtime logic stable while bringing the visual hierarchy closer to the reference. The renderer should not depend on any removed duplicate display node such as `emotion-state-display`.

## Layout Direction

The refined page should feel:

- narrower
- taller
- more centered
- less like a settings form
- more like a dedicated bedside console

The supporting information should move below the primary control block, not beside it.

## Interaction Notes

- `start-button`, `playback-button`, and `stop-button` stay as the main interactive buttons
- `playback-button` can use icon-like labels instead of full text if renderer logic stays clear
- emotion switching remains visible but should become visually secondary
- the primary emotion readout remains `emotion-state`; no secondary mirrored emotion display is required

## Testing Strategy

Verification should confirm:

- the HTML exposes the single-column console structure
- the renderer still updates session progress and status correctly
- playback label rendering still behaves predictably after the visual change
- bootstrap logic does not query removed layout-only nodes

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
