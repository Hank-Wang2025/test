# Therapy Planner Rules Expansion Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Expand `therapy_planner` from a minimal baseline-plus-special-case implementation into a complete rules table that defines a recommendation for every supported `emotion x phase` combination.

## Scope

This change will update:

- `services/therapyPlanner.js`
- `tests/therapy-planner.test.js`

This change will support:

- explicit recommendations for all supported combinations
- clearer rule maintenance
- stable planner behavior without relying on scattered exceptions

This change will not add:

- new input fields
- new output fields
- persistence
- direct UI changes

## Architecture

Keep the public API unchanged:

- `planTherapy({ emotion, phase })`

Replace the current hybrid rule logic with a full rule table:

```js
RULES[emotion][phase]
```

Normalization still happens first:

- unknown `emotion` falls back to `放松`
- unknown `phase` falls back to `准备阶段`

After normalization, the planner returns a cloned recommendation object from the rule table.

## Supported Inputs

Supported emotions:

- `焦虑`
- `放松`
- `疲劳`

Supported phases:

- `准备阶段`
- `进行阶段`
- `恢复阶段`

## Output Shape

The planner continues to return:

```js
{
  music: "平静音乐",
  massage_level: "低",
  aroma: "薰衣草",
  light: "暖光"
}
```

All keys remain required:

- `music`
- `massage_level`
- `aroma`
- `light`

## Full Rule Table

### 焦虑

- `准备阶段`
  - `平静音乐`
  - `低`
  - `薰衣草`
  - `暖光`
- `进行阶段`
  - `深度放松音乐`
  - `低`
  - `薰衣草`
  - `柔暖光`
- `恢复阶段`
  - `舒缓恢复音乐`
  - `低`
  - `洋甘菊`
  - `柔光`

### 放松

- `准备阶段`
  - `舒缓治愈音乐`
  - `中`
  - `洋甘菊`
  - `柔光`
- `进行阶段`
  - `舒缓治愈音乐`
  - `中`
  - `白茶`
  - `自然光`
- `恢复阶段`
  - `静心恢复音乐`
  - `低`
  - `洋甘菊`
  - `柔光`

### 疲劳

- `准备阶段`
  - `轻唤醒音乐`
  - `中`
  - `柠檬`
  - `晨光`
- `进行阶段`
  - `活力恢复音乐`
  - `中`
  - `柑橘`
  - `明亮暖光`
- `恢复阶段`
  - `舒缓恢复音乐`
  - `低`
  - `洋甘菊`
  - `柔光`

## Design Rationale

This version intentionally chooses explicitness over compactness.

Advantages:

- product behavior is obvious at a glance
- tests can directly assert exact combinations
- future rule edits are isolated to one table
- UI and device integrations receive deterministic outputs

Tradeoff:

- the file is a little more repetitive than a derived rules model

That tradeoff is acceptable here because the supported state space is small and stable.

## Error Handling

The defensive behavior remains:

- invalid `emotion` -> use `放松`
- invalid `phase` -> use `准备阶段`
- missing input object -> use both defaults

## Testing Strategy

Verification should confirm:

- representative combinations across all three emotions
- differences between preparation, active, and recovery recommendations
- exact outputs for key combinations
- fallback behavior for unknown inputs
- output shape remains complete

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
