# Soothing UI Copy And Style Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Refine the existing Electron interface into a more soothing, healing-oriented Chinese UI while keeping all current therapy, session, and playback behaviors intact.

## Scope

This change will update:

- `ui/index.html`
- `ui/renderer.js`

This change will improve:

- page title and supporting copy
- full Chinese UI labels
- softer visual hierarchy and spacing
- session and playback sections with more calming presentation

This change will not add:

- new business logic
- persistent settings
- new controls beyond the existing ones

## Visual Direction

The UI will shift from a mixed Chinese-English utility panel to a calm wellness-oriented surface.

Design cues:

- soft neutral background with low-contrast blue-green accents
- warm and reassuring copy
- gentler section grouping instead of plain stacked rows
- clearer distinction between key status values and secondary labels

## Copy Direction

The page will use full Chinese copy:

- title: `音乐疗愈系统`
- subtitle: a short supportive line guiding the user into a calm session
- labels:
  - `运行状态`
  - `疗程状态`
  - `当前阶段`
  - `剩余时间`
  - `音乐状态`
- button labels:
  - `开始疗程`
  - `停止疗程`
  - `播放`
  - `暂停`

## Layout

The page will keep a single-card structure but split content into softer sections:

- header section with title and subtitle
- session information section
- therapy control section
- music section

The session information section should visually emphasize:

- current state
- current phase
- remaining time

## Styling Rules

- avoid harsh warning colors unless truly necessary
- use rounded cards and soft shadows
- keep motion minimal
- preserve readability on desktop widths already supported by the app

## Testing Strategy

Verification should confirm:

- the HTML contains the new Chinese heading and supportive subtitle
- the main labels are all Chinese
- existing button ids and session ids still exist
- renderer behavior remains compatible with the updated UI structure

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
