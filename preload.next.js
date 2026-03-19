const therapyAgent = require("./agents/therapyAgent.js");
const emotionAgent = require("./emotion_agent.js");
const therapyPlanner = require("./services/therapyPlanner.js");

function createApi(
  agent = therapyAgent,
  emotion = emotionAgent,
  planner = therapyPlanner
) {
  function getSessionSnapshot() {
    if (typeof agent.getSessionSnapshot === "function") {
      return agent.getSessionSnapshot();
    }

    return {
      isActive: false,
      phase: "\u51c6\u5907\u9636\u6bb5",
      remainingSeconds: 900,
      status: "\u51c6\u5907\u4e2d",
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

    return "\u653e\u677e";
  }

  function setEmotion(nextEmotion) {
    if (emotion && typeof emotion.setEmotion === "function") {
      return emotion.setEmotion(nextEmotion);
    }

    if (emotion && typeof emotion.getEmotion === "function") {
      return emotion.getEmotion();
    }

    return "\u653e\u677e";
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

    const unsubscribeSession = subscribeSession(() => {
      listener(getTherapyPlan());
    });
    const unsubscribeEmotion = subscribeEmotion(() => {
      listener(getTherapyPlan());
    });

    return function unsubscribePlan() {
      unsubscribeSession();
      unsubscribeEmotion();
    };
  }

  return {
    getStatus() {
      return agent.getCurrentStatus();
    },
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
  exposeBridge,
  shouldBootstrapPreload
};
