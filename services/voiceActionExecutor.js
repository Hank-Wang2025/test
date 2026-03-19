const SUPPORTED_ACTIONS = new Set([
  "none",
  "start_therapy",
  "stop_therapy",
  "set_emotion_anxious",
  "set_emotion_relaxed",
  "set_emotion_fatigued",
  "set_emotion_happy",
  "set_emotion_urgent",
  "play_music",
  "pause_music"
]);

const EMOTION_ACTION_MAP = {
  set_emotion_anxious: "焦虑",
  set_emotion_relaxed: "开心",
  set_emotion_fatigued: "疲惫",
  set_emotion_happy: "开心",
  set_emotion_urgent: "着急"
};

function createVoiceActionExecutor({
  therapyApi = {},
  emotionApi = {}
} = {}) {
  async function execute(action = { type: "none" }) {
    if (!action || !SUPPORTED_ACTIONS.has(action.type)) {
      return {
        ok: false,
        executed: "none",
        reason: "unsupported-action"
      };
    }

    if (action.type === "none") {
      return {
        ok: true,
        executed: "none"
      };
    }

    if (action.type === "start_therapy") {
      return {
        ok: true,
        executed: action.type,
        result:
          typeof therapyApi.startTherapy === "function"
            ? therapyApi.startTherapy()
            : null
      };
    }

    if (action.type === "stop_therapy") {
      return {
        ok: true,
        executed: action.type,
        result:
          typeof therapyApi.stopTherapy === "function"
            ? therapyApi.stopTherapy()
            : null
      };
    }

    if (action.type === "play_music" || action.type === "pause_music") {
      return {
        ok: true,
        executed: action.type,
        deferred: true
      };
    }

    const nextEmotion = EMOTION_ACTION_MAP[action.type];

    return {
      ok: true,
      executed: action.type,
      result:
        typeof emotionApi.setEmotion === "function"
          ? emotionApi.setEmotion(nextEmotion)
          : nextEmotion
    };
  }

  return {
    execute
  };
}

module.exports = {
  EMOTION_ACTION_MAP,
  SUPPORTED_ACTIONS,
  createVoiceActionExecutor
};
