# Therapy Planner Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Add a `therapy_planner` module that accepts the current `emotion` and therapy `phase`, then returns a mock therapy recommendation with:

- `music`
- `massage_level`
- `aroma`
- `light`

## Scope

This change will add:

- `services/therapyPlanner.js`
- planner tests under `tests/`

This change will support:

- planning a therapy recommendation from emotion and phase
- stable output for known inputs
- safe fallback behavior for unknown inputs
- keeping planning logic separate from session state and UI state

This change will not add:

- device control
- playback automation
- direct UI rendering
- persistence

## Architecture

`services/therapyPlanner.js` will be a pure rules module.

It will expose:

- `planTherapy({ emotion, phase })`

The planner will use a two-layer rules model:

1. emotion rules define the base recommendation
2. phase rules adjust the base recommendation for the current stage

This keeps the implementation simple while avoiding a large hard-coded matrix for every `emotion x phase` combination.

## Inputs

Supported emotions:

- `焦虑`
- `放松`
- `疲劳`

Supported phases:

- `准备阶段`
- `进行阶段`
- `恢复阶段`

Unknown emotion values will fall back to `放松`.  
Unknown phase values will fall back to `准备阶段`.

## Output Shape

The planner will always return:

```js
{
  music: "平静音乐",
  massage_level: "低",
  aroma: "薰衣草",
  light: "暖光"
}
```

All keys are always present.

## Rule Model

Base emotion rules:

- `焦虑` -> `平静音乐` + `低` + `薰衣草` + `暖光`
- `放松` -> `舒缓治愈音乐` + `中` + `洋甘菊` + `柔光`
- `疲劳` -> `轻唤醒音乐` + `中` + `柠檬` + `晨光`

Phase adjustments:

- `准备阶段`
  - keep the base recommendation stable and gentle
- `进行阶段`
  - allow the base recommendation to stay at its intended intensity
- `恢复阶段`
  - soften the recommendation toward calming output

Concrete adjustment guidance:

- recovery should never increase massage intensity
- recovery can shift music toward softer output
- recovery light should avoid harsh brightness

## Example Behavior

- `emotion=焦虑`, `phase=准备阶段`
  - returns `平静音乐 + 低按摩 + 薰衣草 + 暖光`
- `emotion=疲劳`, `phase=进行阶段`
  - can keep a more activating recommendation than recovery
- `emotion=疲劳`, `phase=恢复阶段`
  - should become less stimulating than the active phase

## Error Handling

This version uses defensive normalization only:

- invalid `emotion` falls back to `放松`
- invalid `phase` falls back to `准备阶段`
- missing input object is handled safely through defaults

## Testing Strategy

Verification should confirm:

- each supported emotion returns the expected base recommendation
- phase adjustments are applied predictably
- unknown emotion and phase values fall back safely
- output shape is always complete

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
