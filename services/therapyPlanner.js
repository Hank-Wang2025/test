const {
  DEFAULT_EMOTION,
  DEFAULT_PHASE,
  THERAPY_RULES
} = require("./therapyPlannerRules.js");

const SUPPORTED_PHASES = new Set(Object.keys(THERAPY_RULES[DEFAULT_EMOTION]));

function normalizeEmotion(emotion) {
  return THERAPY_RULES[emotion] ? emotion : DEFAULT_EMOTION;
}

function normalizePhase(phase) {
  return SUPPORTED_PHASES.has(phase) ? phase : DEFAULT_PHASE;
}

function planTherapy({ emotion, phase } = {}) {
  const normalizedEmotion = normalizeEmotion(emotion);
  const normalizedPhase = normalizePhase(phase);

  return {
    ...THERAPY_RULES[normalizedEmotion][normalizedPhase]
  };
}

module.exports = {
  DEFAULT_EMOTION,
  DEFAULT_PHASE,
  SUPPORTED_PHASES,
  THERAPY_RULES,
  normalizeEmotion,
  normalizePhase,
  planTherapy
};
