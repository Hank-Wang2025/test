# Therapy Planner Rules Expansion Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand `therapy_planner` so every supported `emotion x phase` combination returns an explicit recommendation without relying on ad-hoc special cases.

**Architecture:** Keep the existing `planTherapy({ emotion, phase })` API and replace the current hybrid logic with a normalized lookup into a full rules table. Tests will assert exact outputs for the expanded matrix and preserve fallback behavior for unknown inputs.

**Tech Stack:** Node.js, CommonJS modules, custom test runner

---

## Chunk 1: Tests First

### Task 1: Expand planner tests to cover the full rule table

**Files:**
- Modify: `tests/therapy-planner.test.js`
- Reference: `docs/superpowers/specs/2026-03-17-therapy-planner-rules-expansion-design.md`

- [ ] **Step 1: Write failing tests for the new combinations**

Cover exact outputs for:

- `焦虑 + 进行阶段`
- `焦虑 + 恢复阶段`
- `放松 + 准备阶段`
- `放松 + 进行阶段`
- `放松 + 恢复阶段`
- `疲劳 + 准备阶段`
- `疲劳 + 进行阶段`
- `疲劳 + 恢复阶段`

Keep the existing fallback assertions for unknown inputs.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because the current planner still returns the old baseline/special-case outputs

## Chunk 2: Minimal Implementation

### Task 2: Replace the planner logic with a full rule table

**Files:**
- Modify: `services/therapyPlanner.js`
- Test: `tests/therapy-planner.test.js`

- [ ] **Step 1: Define explicit normalized rule data**

Replace the old `BASE_PLANS` plus `applyPhaseAdjustment` model with a complete table:

```js
const THERAPY_RULES = {
  "焦虑": {
    "准备阶段": { music: "平静音乐", massage_level: "低", aroma: "薰衣草", light: "暖光" },
    "进行阶段": { music: "深度放松音乐", massage_level: "低", aroma: "薰衣草", light: "柔暖光" },
    "恢复阶段": { music: "舒缓恢复音乐", massage_level: "低", aroma: "洋甘菊", light: "柔光" }
  },
  "放松": {
    "准备阶段": { music: "舒缓治愈音乐", massage_level: "中", aroma: "洋甘菊", light: "柔光" },
    "进行阶段": { music: "舒缓治愈音乐", massage_level: "中", aroma: "白茶", light: "自然光" },
    "恢复阶段": { music: "静心恢复音乐", massage_level: "低", aroma: "洋甘菊", light: "柔光" }
  },
  "疲劳": {
    "准备阶段": { music: "轻唤醒音乐", massage_level: "中", aroma: "柠檬", light: "晨光" },
    "进行阶段": { music: "活力恢复音乐", massage_level: "中", aroma: "柑橘", light: "明亮暖光" },
    "恢复阶段": { music: "舒缓恢复音乐", massage_level: "低", aroma: "洋甘菊", light: "柔光" }
  }
};
```

- [ ] **Step 2: Keep normalization and return cloning**

Use:

- `normalizeEmotion()`
- `normalizePhase()`
- `planTherapy()`

`planTherapy()` should return a cloned object from the normalized rule table.

- [ ] **Step 3: Remove obsolete special-case logic**

Delete the old:

- `BASE_PLANS`
- `getBasePlan()`
- `applyPhaseAdjustment()`

Only keep exports that still make sense for the new structure.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS with the expanded planner coverage

## Chunk 3: Verification

### Task 3: Final verification

**Files:**
- Verify: `services/therapyPlanner.js`
- Verify: `tests/therapy-planner.test.js`

- [ ] **Step 1: Confirm the target files exist**

Run: `Get-ChildItem services\\therapyPlanner.js, tests\\therapy-planner.test.js`
Expected: both files exist

- [ ] **Step 2: Re-run the full test suite**

Run: `npm test`
Expected: all tests pass

- [ ] **Step 3: Optional startup smoke check**

Run: `npm start`
Expected: the Electron app still launches successfully because the planner API shape did not change

## Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The current harness does not expose `spawn_agent`, so the normal plan review loop is replaced with local manual review in this session.
