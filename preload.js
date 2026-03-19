const therapyAgent = require("./agents/therapyAgent.js");
const emotionAgent = require("./emotion_agent.js");
const therapyPlanner = require("./services/therapyPlanner.js");
const { createOpenAiVoiceService } = require("./services/openaiVoiceService.js");
const { createVoiceActionExecutor } = require("./services/voiceActionExecutor.js");
const { createVoiceTurnController } = require("./services/voiceTurnController.js");

function toBuffer(value) {
  if (Buffer.isBuffer(value)) {
    return value;
  }

  if (value instanceof Uint8Array) {
    return Buffer.from(value);
  }

  if (value instanceof ArrayBuffer) {
    return Buffer.from(new Uint8Array(value));
  }

  return null;
}

function normalizeVoiceTurnInput(input) {
  if (
    input &&
    typeof input === "object" &&
    !Buffer.isBuffer(input) &&
    !(input instanceof Uint8Array) &&
    !(input instanceof ArrayBuffer)
  ) {
    return {
      audioBuffer: toBuffer(input.audioBuffer),
      contextOverrides: {
        playbackState: input.playbackState || "stopped"
      }
    };
  }

  return {
    audioBuffer: toBuffer(input),
    contextOverrides: {}
  };
}

function createUnavailableVoiceController(error) {
  const reason =
    error && typeof error.message === "string"
      ? error.message
      : "voice-service-unavailable";

  return {
    async submitVoiceTurn() {
      return {
        transcript: "",
        intent: "none",
        action: { type: "none" },
        execution: {
          ok: false,
          executed: "none",
          reason
        },
        replyText:
          reason === "missing-openai-api-key"
            ? "语音服务尚未配置 OPENAI_API_KEY。"
            : "语音服务暂时不可用。",
        replyAudio: null
      };
    }
  };
}

function createApi(
  agent = therapyAgent,
  emotion = emotionAgent,
  planner = therapyPlanner,
  voiceController = null
) {
  function getSessionSnapshot() {
    if (typeof agent.getSessionSnapshot === "function") {
      return agent.getSessionSnapshot();
    }

    return {
      isActive: false,
      phase: "准备阶段",
      remainingSeconds: 900,
      status: "准备中",
      totalSeconds: 900
    };
  }

  function subscribeSession(listener) {
    if (
      typeof listener === "function" &&
      typeof agent.subscribeSession === "function"
    ) {
      return agent.subscribeSession(listener);
    }

    return function noop() {};
  }

  function getEmotion() {
    if (emotion && typeof emotion.getEmotion === "function") {
      return emotion.getEmotion();
    }

    return "放松";
  }

  function setEmotion(nextEmotion) {
    if (emotion && typeof emotion.setEmotion === "function") {
      return emotion.setEmotion(nextEmotion);
    }

    if (emotion && typeof emotion.getEmotion === "function") {
      return emotion.getEmotion();
    }

    return "放松";
  }

  function subscribeEmotion(listener) {
    if (
      typeof listener === "function" &&
      emotion &&
      typeof emotion.subscribeEmotion === "function"
    ) {
      return emotion.subscribeEmotion(listener);
    }

    return function noop() {};
  }

  function getTherapyPlan() {
    if (planner && typeof planner.planTherapy === "function") {
      return planner.planTherapy({
        emotion: getEmotion(),
        phase: getSessionSnapshot().phase
      });
    }

    return {
      music: "",
      massage_level: "",
      aroma: "",
      light: ""
    };
  }

  function subscribeTherapyPlan(listener) {
    if (typeof listener !== "function") {
      return function noop() {};
    }

    let currentPlanEmotion = getEmotion();
    let currentPlanSession = getSessionSnapshot();

    function notify() {
      listener(
        planner.planTherapy({
          emotion: currentPlanEmotion,
          phase: currentPlanSession.phase
        })
      );
    }

    const unsubscribeSession = subscribeSession((snapshot) => {
      currentPlanSession = snapshot || getSessionSnapshot();
      notify();
    });
    const unsubscribeEmotion = subscribeEmotion((nextEmotion) => {
      currentPlanEmotion = nextEmotion || getEmotion();
      notify();
    });

    return function unsubscribePlan() {
      unsubscribeSession();
      unsubscribeEmotion();
    };
  }

  function getStatus() {
    return typeof agent.getCurrentStatus === "function"
      ? agent.getCurrentStatus()
      : "idle";
  }

  function getVoiceContext(contextOverrides = {}) {
    return {
      status: getStatus(),
      emotion: getEmotion(),
      sessionSnapshot: getSessionSnapshot(),
      therapyPlan: getTherapyPlan(),
      playbackState: contextOverrides.playbackState || "stopped"
    };
  }

  let resolvedVoiceController = voiceController;

  function buildDefaultVoiceController() {
    try {
      return createVoiceTurnController({
        openAiVoiceService: createOpenAiVoiceService(),
        actionExecutor: createVoiceActionExecutor({
          therapyApi: {
            startTherapy() {
              return typeof agent.startTherapy === "function"
                ? agent.startTherapy()
                : null;
            },
            stopTherapy() {
              return typeof agent.stopTherapy === "function"
                ? agent.stopTherapy()
                : null;
            }
          },
          emotionApi: {
            setEmotion
          }
        }),
        getContext: getVoiceContext
      });
    } catch (error) {
      return createUnavailableVoiceController(error);
    }
  }

  function getVoiceController() {
    if (!resolvedVoiceController) {
      resolvedVoiceController = buildDefaultVoiceController();
    }

    return resolvedVoiceController;
  }

  return {
    getStatus,
    getSessionSnapshot,
    subscribeSession,
    getEmotion,
    setEmotion,
    subscribeEmotion,
    getTherapyPlan,
    subscribeTherapyPlan,
    startTherapy() {
      return agent.startTherapy();
    },
    stopTherapy() {
      return agent.stopTherapy();
    },
    async submitVoiceTurn(input) {
      const normalizedInput = normalizeVoiceTurnInput(input);

      if (!normalizedInput.audioBuffer) {
        return {
          transcript: "",
          intent: "none",
          action: { type: "none" },
          execution: {
            ok: false,
            executed: "none",
            reason: "invalid-audio-buffer"
          },
          replyText: "这次没有收到有效录音，请再试一次。",
          replyAudio: null
        };
      }

      return getVoiceController().submitVoiceTurn(
        normalizedInput.audioBuffer,
        normalizedInput.contextOverrides
      );
    }
  };
}

function exposeBridge(contextBridge, api = createApi()) {
  contextBridge.exposeInMainWorld("musicTherapy", api);
}

function bootstrapPreload(electron = require("electron")) {
  exposeBridge(electron.contextBridge, createApi());
}

function shouldBootstrapPreload(runtimeProcess = process) {
  return Boolean(
    runtimeProcess &&
      runtimeProcess.versions &&
      runtimeProcess.versions.electron
  );
}

if (shouldBootstrapPreload()) {
  bootstrapPreload();
}

module.exports = {
  bootstrapPreload,
  createApi,
  createUnavailableVoiceController,
  exposeBridge,
  normalizeVoiceTurnInput,
  shouldBootstrapPreload
};
