# Therapy Planner Rules Config Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Extract `therapy_planner` rule data into a separate editable configuration module so future recommendation updates do not require touching planner logic.

## Scope

This change will update:

- `services/therapyPlanner.js`
- planner-related tests as needed

This change will add:

- `services/therapyPlannerRules.js`

This change will support:

- storing planner rules in one dedicated file
- keeping planner logic focused on normalization and lookup
- easier future maintenance of recommendation content

This change will not add:

- new planner inputs
- new planner outputs
- UI changes
- persistence
- runtime editing

## Architecture

Split the current implementation into:

1. `services/therapyPlannerRules.js`
   - exports static rule data and defaults
2. `services/therapyPlanner.js`
   - imports the rule data
   - normalizes inputs
   - returns a cloned recommendation object

Recommended exports from `services/therapyPlannerRules.js`:

- `DEFAULT_EMOTION`
- `DEFAULT_PHASE`
- `THERAPY_RULES`

Recommended exports kept in `services/therapyPlanner.js`:

- `normalizeEmotion()`
- `normalizePhase()`
- `planTherapy()`

## Why JS Config Instead Of JSON

This design intentionally uses a JavaScript module instead of JSON.

Advantages:

- supports comments if rules need explanation later
- keeps unicode text and nested objects easy to maintain
- avoids JSON-only editing friction
- preserves the current CommonJS module style used in the project

Tradeoff:

- the config file is executable code rather than pure data

That tradeoff is acceptable here because the file is still static and local.

## Data Shape

`THERAPY_RULES` remains a normalized two-dimensional rule table:

```js
THERAPY_RULES[emotion][phase]
```

Each leaf keeps the same shape:

```js
{
  music: "平静音乐",
  massage_level: "低",
  aroma: "薰衣草",
  light: "暖光"
}
```

## Logic Boundaries

`therapyPlannerRules.js` responsibilities:

- define the defaults
- define the complete rule table

`therapyPlanner.js` responsibilities:

- validate and normalize `emotion`
- validate and normalize `phase`
- select the normalized rule entry
- return a cloned object so callers cannot mutate the source config

This keeps content and behavior clearly separated.

## Testing Strategy

Verification should confirm:

- `planTherapy()` still returns the same outputs as before
- fallback behavior for unknown `emotion` and `phase` remains unchanged
- callers still receive a full `{ music, massage_level, aroma, light }` object

Tests should stay focused on the public planner API rather than tightly coupling to the config file internals.

## Migration Impact

Expected downstream impact is low because:

- `planTherapy()` does not change
- preload and UI code already consume the planner through the existing API
- no calling code should need to be updated

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
