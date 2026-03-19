# Therapy Planner Rules Config Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extract `therapy_planner` rule data into a dedicated configuration module while preserving the existing planner API and behavior.

**Architecture:** Move the defaults and `THERAPY_RULES` table into `services/therapyPlannerRules.js`, then keep `services/therapyPlanner.js` as a thin normalization and lookup layer. Anchor the refactor with a failing test that requires the new rules module, then verify the existing planner behavior still passes unchanged.

**Tech Stack:** Node.js, CommonJS modules, custom test runner

---

## Chunk 1: Tests First

### Task 1: Add failing coverage for the extracted rules module

**Files:**
- Modify: `tests/therapy-planner.test.js`

- [ ] **Step 1: Extend the planner test to require the new rules module**

Add assertions for:

- `DEFAULT_EMOTION`
- `DEFAULT_PHASE`
- `THERAPY_RULES[DEFAULT_EMOTION][DEFAULT_PHASE]`

Keep the existing `planTherapy()` behavior assertions intact.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test`
Expected: FAIL because `services/therapyPlannerRules.js` does not exist yet

## Chunk 2: Minimal Implementation

### Task 2: Extract the rules into a config module

**Files:**
- Create: `services/therapyPlannerRules.js`
- Modify: `services/therapyPlanner.js`

- [ ] **Step 1: Create the rules config module**

Export:

- `DEFAULT_EMOTION`
- `DEFAULT_PHASE`
- `THERAPY_RULES`

- [ ] **Step 2: Update the planner logic to import the config**

Keep:

- `normalizeEmotion()`
- `normalizePhase()`
- `planTherapy()`

Return a cloned rule object after normalized lookup.

- [ ] **Step 3: Preserve current behavior**

Do not change:

- planner input shape
- planner output shape
- planner fallback behavior

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS with the new rules-module assertion included

## Chunk 3: Verification

### Task 3: Final verification

**Files:**
- Verify: `services/therapyPlannerRules.js`
- Verify: `services/therapyPlanner.js`
- Verify: `tests/therapy-planner.test.js`

- [ ] **Step 1: Confirm target files exist**

Run: `Get-ChildItem services\\therapyPlannerRules.js, services\\therapyPlanner.js, tests\\therapy-planner.test.js`
Expected: all files exist

- [ ] **Step 2: Re-run the full test suite**

Run: `npm test`
Expected: all tests pass

- [ ] **Step 3: Optional app smoke check**

Run: `npm start`
Expected: Electron still launches because planner behavior is unchanged

## Notes

- This workspace is not a Git repository, so commit steps are intentionally omitted.
- The current harness does not expose `spawn_agent`, so the normal plan review loop is replaced with local manual review in this session.
