# Visible State Localization Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Localize the remaining visible English state values in the UI into Chinese while keeping internal state values unchanged.

## Scope

This change will update:

- `ui/index.html`
- `ui/renderer.js`
- related tests

It will localize visible values for:

- app running state
- playback state

This change will not alter:

- internal status values returned by services and agents
- session timing logic
- playback behavior

## Approach

The renderer will map internal values to display strings:

- `idle` -> `待机中`
- `running` -> `运行中`
- `stopped` -> `未播放`
- `playing` -> `播放中`
- `paused` -> `已暂停`

HTML defaults will match these Chinese display values so the page is fully localized before any interactions.

## Testing Strategy

Verification should confirm:

- the initial HTML contains Chinese default visible state text
- renderer display helpers output Chinese labels
- interaction behavior still works while visible values are localized

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
