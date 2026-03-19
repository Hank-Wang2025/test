# Therapy Planner Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a pure rules-based `therapy_planner` service that maps `emotion` and `phase` to a therapy recommendation containing `music`, `massage_level`, `aroma`, and `light`.

**Architecture:** Implement the planner as a standalone service in `services/therapyPlanner.js` so it stays decoupled from UI, session orchestration, and devices. Use base rules per emotion plus light phase adjustments so the logic remains easy to extend without hard-coding every combination.

**Tech Stack:** Node.js, CommonJS modules, custom test runner, Electron project structure

---

## Chunk 1: Tests First

### Task 1: Add failing planner coverage

**Files:**
- Create: `tests/therapy-planner.test.js`
- Modify: `tests/run-tests.js`
- Reference: `docs/superpowers/specs/2026-03-17-therapy-planner-design.md`

- [ ] **Step 1: Write the failing planner test**

Cover:

- `焦虑 + 准备阶段` returns `平静音乐 / 低 / 薰衣草 / 暖光`
- `放松 + 进行阶段` returns the relaxed baseline recommendation
- `疲劳 + 恢复阶段` becomes softer than the active-stage fatigued recommendation
- unknown `emotion` falls back to `放松`
- unknown `phase` falls back to `准备阶段`
- output always includes `music`, `massage_level`, `aroma`, and `light`

- [ ] **Step 2: Register the new test file**

Update `tests/run-tests.js` so the planner suite runs with the existing tests.

- [ ] **Step 3: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because `services/therapyPlanner.js` does not exist yet

## Chunk 2: Minimal Implementation

### Task 2: Implement the planner service

**Files:**
- Create: `services/therapyPlanner.js`
- Test: `tests/therapy-planner.test.js`

- [ ] **Step 1: Implement the base rule map**

Create a focused rules module with:

```js
const DEFAULT_EMOTION = "放松";
const DEFAULT_PHASE = "准备阶段";

function planTherapy({ emotion, phase } = {}) {
  // normalize inputs
  // select base plan by emotion
  // adjust by phase
  // return full output object
}
```

Base emotion rules:

```js
{
  "焦虑": { music: "平静音乐", massage_level: "低", aroma: "薰衣草", light: "暖光" },
  "放松": { music: "舒缓治愈音乐", massage_level: "中", aroma: "洋甘菊", light: "柔光" },
  "疲劳": { music: "轻唤醒音乐", massage_level: "中", aroma: "柠檬", light: "晨光" }
}
```

- [ ] **Step 2: Add phase adjustments**

Keep adjustments minimal and deterministic:

- `准备阶段`: return the base plan unchanged
- `进行阶段`: return the base plan unchanged
- `恢复阶段`: soften the output

Suggested recovery adjustment:

```js
if (normalizedPhase === "恢复阶段" && normalizedEmotion === "疲劳") {
  return {
    music: "舒缓恢复音乐",
    massage_level: "低",
    aroma: "洋甘菊",
    light: "柔光"
  };
}
```

For other recovery cases, keep or gently soften without increasing stimulation.

- [ ] **Step 3: Export the service API**

Export:

```js
module.exports = {
  DEFAULT_EMOTION,
  DEFAULT_PHASE,
  planTherapy
};
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS with the new planner test included

## Chunk 3: Verification

### Task 3: Final verification

**Files:**
- Verify: `services/therapyPlanner.js`
- Verify: `tests/therapy-planner.test.js`
- Verify: `tests/run-tests.js`

- [ ] **Step 1: Confirm file presence**

Run: `Get-ChildItem services\\therapyPlanner.js, tests\\therapy-planner.test.js`
Expected: both files exist

- [ ] **Step 2: Re-run the full test suite**

Run: `npm test`
Expected: all tests pass

- [ ] **Step 3: Manual requirement check**

Confirm that the implementation satisfies:

- input includes `emotion` and `phase`
- output includes `music`, `massage_level`, `aroma`, and `light`
- `焦虑` maps to `平静音乐 + 低按摩 + 薰衣草 + 暖光`
- unknown inputs fall back safely

## Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The current harness does not expose `spawn_agent`, so the normal plan review loop is replaced with local manual review in this session.
