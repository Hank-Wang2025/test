# Music Service Integration Design

**Date:** 2026-03-17
**Project Root:** `D:\test`

## Goal

Integrate a dedicated `music_service` so therapy execution uses a `mood` from `therapy_planner` to choose and play the corresponding music through the existing `music_system`.

## Scope

This change will update:

- `services/therapyPlannerRules.js`
- `services/therapy_executor.js`
- `agents/therapyAgent.js`
- existing tests for therapy planning and execution

This change will add:

- `services/music_service.js`
- music-service focused tests

This change will not add:

- real audio file switching
- renderer UI changes
- preload API changes

## Architecture

Keep `therapy_planner` as the source of therapy recommendations, but extend each rule to include a `mood` field in addition to the existing `music`, `massage_level`, `aroma`, and `light`.

Add `services/music_service.js` as the layer between planning and playback:

- `getMusicForMood(mood)`
- `playMood(mood)`
- `stop()`

`music_service` will own the mapping from `mood` to the actual music name passed to `music_system.play(...)`.

`therapy_executor` will stop calling `music_system` directly. Instead it will:

1. read `emotion`
2. read current `phase`
3. call `planTherapy({ emotion, phase })`
4. call `musicService.playMood(plan.mood)`
5. apply device settings from the plan

## Data Model

Each therapy plan will now include:

- `mood`
- `music`
- `massage_level`
- `aroma`
- `light`

The new `mood` field is the playback selection input. The existing `music` field remains the user-facing recommendation text already used in the UI.

## Mood Mapping

The default mapping stays simple and local:

- `平静` -> `平静音乐`
- `深度放松` -> `深度放松音乐`
- `舒缓恢复` -> `舒缓恢复音乐`
- `舒缓治愈` -> `舒缓治愈音乐`
- `静心恢复` -> `静心恢复音乐`
- `轻唤醒` -> `轻唤醒音乐`
- `活力恢复` -> `活力恢复音乐`

Unknown moods should fall back safely to the default relaxed mapping.

## Error Handling

- unknown `mood` falls back to a default music selection
- `music_service.stop()` delegates to `music_system.stop()`
- existing UI rendering should continue working because the existing `music` field stays unchanged

## Testing Strategy

Verification should confirm:

- planner returns `mood` for supported combinations
- `music_service` maps mood to music consistently
- executor calls `musicService.playMood(plan.mood)` instead of `music_system.play(plan.music)`
- agent wiring still starts and stops the executor correctly

## Environment Notes

- This workspace is not a Git repository, so the design document cannot be committed here.
- The current harness does not expose `spawn_agent`, so the normal spec review loop is replaced with local manual review in this session.
