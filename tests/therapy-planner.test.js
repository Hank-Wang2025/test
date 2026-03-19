const assert = require("node:assert/strict");

module.exports = function testTherapyPlanner() {
  const {
    DEFAULT_EMOTION,
    DEFAULT_PHASE,
    THERAPY_RULES
  } = require("../services/therapyPlannerRules.js");
  const { planTherapy } = require("../services/therapyPlanner.js");

  assert.equal(DEFAULT_EMOTION, "\u653e\u677e");
  assert.equal(DEFAULT_PHASE, "\u51c6\u5907\u9636\u6bb5");
  assert.deepEqual(THERAPY_RULES[DEFAULT_EMOTION][DEFAULT_PHASE], {
    mood: "\u8212\u7f13\u6cbb\u6108",
    music: "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
    massage_level: "\u4e2d",
    aroma: "\u6d0b\u7518\u83ca",
    light: "\u67d4\u5149"
  });

  assert.deepEqual(
    planTherapy({
      emotion: "\u7126\u8651",
      phase: "\u51c6\u5907\u9636\u6bb5"
    }),
    {
      mood: "\u5e73\u9759",
      music: "\u5e73\u9759\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u85b0\u8863\u8349",
      light: "\u6696\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u7126\u8651",
      phase: "\u8fdb\u884c\u9636\u6bb5"
    }),
    {
      mood: "\u6df1\u5ea6\u653e\u677e",
      music: "\u6df1\u5ea6\u653e\u677e\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u85b0\u8863\u8349",
      light: "\u67d4\u6696\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u7126\u8651",
      phase: "\u6062\u590d\u9636\u6bb5"
    }),
    {
      mood: "\u8212\u7f13\u6062\u590d",
      music: "\u8212\u7f13\u6062\u590d\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u653e\u677e",
      phase: "\u51c6\u5907\u9636\u6bb5"
    }),
    {
      mood: "\u8212\u7f13\u6cbb\u6108",
      music: "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u653e\u677e",
      phase: "\u8fdb\u884c\u9636\u6bb5"
    }),
    {
      mood: "\u8212\u7f13\u6cbb\u6108",
      music: "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u767d\u8336",
      light: "\u81ea\u7136\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u653e\u677e",
      phase: "\u6062\u590d\u9636\u6bb5"
    }),
    {
      mood: "\u9759\u5fc3\u6062\u590d",
      music: "\u9759\u5fc3\u6062\u590d\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u75b2\u52b3",
      phase: "\u51c6\u5907\u9636\u6bb5"
    }),
    {
      mood: "\u8f7b\u5524\u9192",
      music: "\u8f7b\u5524\u9192\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u67e0\u6aac",
      light: "\u6668\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u75b2\u52b3",
      phase: "\u8fdb\u884c\u9636\u6bb5"
    }),
    {
      mood: "\u6d3b\u529b\u6062\u590d",
      music: "\u6d3b\u529b\u6062\u590d\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u67d1\u6a58",
      light: "\u660e\u4eae\u6696\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u75b2\u52b3",
      phase: "\u6062\u590d\u9636\u6bb5"
    }),
    {
      mood: "\u8212\u7f13\u6062\u590d",
      music: "\u8212\u7f13\u6062\u590d\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "unknown",
      phase: "\u8fdb\u884c\u9636\u6bb5"
    }),
    {
      mood: "\u8212\u7f13\u6cbb\u6108",
      music: "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u767d\u8336",
      light: "\u81ea\u7136\u5149"
    }
  );

  assert.deepEqual(
    planTherapy({
      emotion: "\u7126\u8651",
      phase: "unknown"
    }),
    {
      mood: "\u5e73\u9759",
      music: "\u5e73\u9759\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u85b0\u8863\u8349",
      light: "\u6696\u5149"
    }
  );

  const result = planTherapy();

  assert.deepEqual(Object.keys(result).sort(), [
    "aroma",
    "light",
    "massage_level",
    "mood",
    "music"
  ]);
};
