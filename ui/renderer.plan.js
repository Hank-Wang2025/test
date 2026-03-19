(function createRendererModule(globalScope) {
  const DEFAULT_SESSION_SNAPSHOT = {
    isActive: false,
    phase: "\u51c6\u5907\u9636\u6bb5",
    remainingSeconds: 900,
    status: "\u51c6\u5907\u4e2d",
    totalSeconds: 900
  };
  const DEFAULT_EMOTION = "\u653e\u677e";
  const EMPTY_THERAPY_PLAN = {
    music: "",
    massage_level: "",
    aroma: "",
    light: ""
  };

  function normalizeStatus(status) {
    return status === "running" ? "\u8fd0\u884c\u4e2d" : "\u5f85\u673a\u4e2d";
  }

  function normalizeEmotion(emotion) {
    if (emotion === "\u7126\u8651" || emotion === "\u75b2\u52b3") {
      return emotion;
    }

    return DEFAULT_EMOTION;
  }

  function normalizePlaybackState(state) {
    if (state === "playing") {
      return "\u64ad\u653e\u4e2d";
    }

    if (state === "paused") {
      return "\u5df2\u6682\u505c";
    }

    return "\u672a\u64ad\u653e";
  }

  function formatSessionTime(remainingSeconds) {
    const safeSeconds = Math.max(0, Number(remainingSeconds) || 0);
    const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
    const seconds = String(safeSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function normalizeSessionSnapshot(snapshot = {}) {
    return {
      ...DEFAULT_SESSION_SNAPSHOT,
      ...snapshot,
      remainingSeconds:
        typeof snapshot.remainingSeconds === "number"
          ? Math.max(0, snapshot.remainingSeconds)
          : DEFAULT_SESSION_SNAPSHOT.remainingSeconds
    };
  }

  function normalizeTherapyPlan(plan = {}) {
    return {
      ...EMPTY_THERAPY_PLAN,
      ...plan
    };
  }

  function renderStatus(statusNode, status) {
    statusNode.textContent = normalizeStatus(status);
  }

  function renderEmotion(emotionStateNode, emotion) {
    emotionStateNode.textContent = normalizeEmotion(emotion);
  }

  function renderTherapyPlan(
    { musicPlanNode, massagePlanNode, aromaPlanNode, lightPlanNode },
    plan
  ) {
    const normalizedPlan = normalizeTherapyPlan(plan);
    musicPlanNode.textContent = normalizedPlan.music;
    massagePlanNode.textContent = normalizedPlan.massage_level;
    aromaPlanNode.textContent = normalizedPlan.aroma;
    lightPlanNode.textContent = normalizedPlan.light;
  }

  function renderSessionSnapshot(
    { sessionPhaseNode, sessionStatusNode, sessionTimeNode },
    snapshot
  ) {
    const normalizedSnapshot = normalizeSessionSnapshot(snapshot);

    sessionStatusNode.textContent = normalizedSnapshot.status;
    sessionPhaseNode.textContent = normalizedSnapshot.phase;
    sessionTimeNode.textContent = formatSessionTime(
      normalizedSnapshot.remainingSeconds
    );
  }

  function renderPlaybackStatus(playbackStatusNode, playbackState) {
    playbackStatusNode.textContent = normalizePlaybackState(playbackState);
  }

  function renderPlaybackButtonLabel(playbackButton, playbackState) {
    playbackButton.textContent =
      playbackState === "playing" ? "\u6682\u505c" : "\u64ad\u653e";
  }

  function bindUi({
    startButton,
    stopButton,
    statusNode,
    sessionPhaseNode,
    sessionStatusNode,
    sessionTimeNode,
    api
  }) {
    renderStatus(statusNode, api.getStatus());

    const hasSessionUi =
      sessionPhaseNode && sessionStatusNode && sessionTimeNode;
    const hasSessionApi =
      api &&
      typeof api.getSessionSnapshot === "function" &&
      typeof api.subscribeSession === "function";

    function refreshSessionSnapshot() {
      if (hasSessionUi && hasSessionApi) {
        renderSessionSnapshot(
          {
            sessionPhaseNode,
            sessionStatusNode,
            sessionTimeNode
          },
          api.getSessionSnapshot()
        );
      }
    }

    refreshSessionSnapshot();

    let unsubscribeSession = function noop() {};

    if (hasSessionUi && hasSessionApi) {
      unsubscribeSession = api.subscribeSession((snapshot) => {
        renderSessionSnapshot(
          {
            sessionPhaseNode,
            sessionStatusNode,
            sessionTimeNode
          },
          snapshot
        );
      });
    }

    startButton.addEventListener("click", () => {
      renderStatus(statusNode, api.startTherapy());
      refreshSessionSnapshot();
    });

    stopButton.addEventListener("click", () => {
      renderStatus(statusNode, api.stopTherapy());
      refreshSessionSnapshot();
    });

    return {
      unsubscribeSession
    };
  }

  function bindEmotionUi({
    emotionStateNode,
    anxiousButton,
    relaxedButton,
    fatiguedButton,
    api
  }) {
    const hasEmotionApi =
      api &&
      typeof api.getEmotion === "function" &&
      typeof api.setEmotion === "function" &&
      typeof api.subscribeEmotion === "function";

    function applyEmotion(nextEmotion) {
      renderEmotion(emotionStateNode, nextEmotion);
      return emotionStateNode.textContent;
    }

    function updateEmotion(nextEmotion) {
      if (hasEmotionApi) {
        return applyEmotion(api.setEmotion(nextEmotion));
      }

      return applyEmotion(nextEmotion);
    }

    applyEmotion(hasEmotionApi ? api.getEmotion() : DEFAULT_EMOTION);

    if (anxiousButton) {
      anxiousButton.addEventListener("click", () => {
        updateEmotion("\u7126\u8651");
      });
    }

    if (relaxedButton) {
      relaxedButton.addEventListener("click", () => {
        updateEmotion("\u653e\u677e");
      });
    }

    if (fatiguedButton) {
      fatiguedButton.addEventListener("click", () => {
        updateEmotion("\u75b2\u52b3");
      });
    }

    let unsubscribeEmotion = function noop() {};

    if (hasEmotionApi) {
      unsubscribeEmotion = api.subscribeEmotion((emotion) => {
        applyEmotion(emotion);
      });
    }

    return {
      unsubscribeEmotion
    };
  }

  function bindTherapyPlanUi({
    musicPlanNode,
    massagePlanNode,
    aromaPlanNode,
    lightPlanNode,
    api
  }) {
    const hasPlanApi =
      api &&
      typeof api.getTherapyPlan === "function" &&
      typeof api.subscribeTherapyPlan === "function";

    function applyTherapyPlan(plan) {
      renderTherapyPlan(
        {
          musicPlanNode,
          massagePlanNode,
          aromaPlanNode,
          lightPlanNode
        },
        plan
      );
    }

    applyTherapyPlan(hasPlanApi ? api.getTherapyPlan() : EMPTY_THERAPY_PLAN);

    let unsubscribeTherapyPlan = function noop() {};

    if (hasPlanApi) {
      unsubscribeTherapyPlan = api.subscribeTherapyPlan((plan) => {
        applyTherapyPlan(plan);
      });
    }

    return {
      unsubscribeTherapyPlan
    };
  }

  function bindPlaybackUi({ audio, playbackButton, playbackStatusNode }) {
    let currentPlaybackState = "stopped";

    function applyPlaybackState(nextPlaybackState) {
      currentPlaybackState =
        nextPlaybackState === "playing" || nextPlaybackState === "paused"
          ? nextPlaybackState
          : "stopped";
      renderPlaybackStatus(playbackStatusNode, currentPlaybackState);
      renderPlaybackButtonLabel(playbackButton, currentPlaybackState);
      return currentPlaybackState;
    }

    async function togglePlayback() {
      if (currentPlaybackState === "playing") {
        audio.pause();
        return applyPlaybackState("paused");
      }

      try {
        const playResult = audio.play();

        if (playResult && typeof playResult.then === "function") {
          await playResult;
        }

        return applyPlaybackState("playing");
      } catch (error) {
        return applyPlaybackState("stopped");
      }
    }

    playbackButton.addEventListener("click", () => togglePlayback());
    audio.addEventListener("ended", () => {
      applyPlaybackState("stopped");
    });
    audio.addEventListener("error", () => {
      applyPlaybackState("stopped");
    });

    applyPlaybackState("stopped");
  }

  function bootstrap(documentRef = document, api = globalScope.musicTherapy) {
    const startButton = documentRef.getElementById("start-button");
    const stopButton = documentRef.getElementById("stop-button");
    const statusNode = documentRef.getElementById("status");
    const sessionStatusNode = documentRef.getElementById("session-status");
    const sessionPhaseNode = documentRef.getElementById("session-phase");
    const sessionTimeNode = documentRef.getElementById("session-time");
    const emotionStateNode = documentRef.getElementById("emotion-state");
    const anxiousButton = documentRef.getElementById("emotion-anxious-button");
    const relaxedButton = documentRef.getElementById("emotion-relaxed-button");
    const fatiguedButton = documentRef.getElementById("emotion-fatigued-button");
    const musicPlanNode = documentRef.getElementById("therapy-plan-music");
    const massagePlanNode = documentRef.getElementById("therapy-plan-massage");
    const aromaPlanNode = documentRef.getElementById("therapy-plan-aroma");
    const lightPlanNode = documentRef.getElementById("therapy-plan-light");
    const playbackButton = documentRef.getElementById("playback-button");
    const playbackStatusNode = documentRef.getElementById("playback-status");
    const audio = documentRef.getElementById("therapy-audio");

    if (startButton && stopButton && statusNode && api) {
      bindUi({
        startButton,
        stopButton,
        statusNode,
        sessionPhaseNode,
        sessionStatusNode,
        sessionTimeNode,
        api
      });
    }

    if (
      emotionStateNode &&
      anxiousButton &&
      relaxedButton &&
      fatiguedButton
    ) {
      bindEmotionUi({
        emotionStateNode,
        anxiousButton,
        relaxedButton,
        fatiguedButton,
        api
      });
    }

    if (musicPlanNode && massagePlanNode && aromaPlanNode && lightPlanNode) {
      bindTherapyPlanUi({
        musicPlanNode,
        massagePlanNode,
        aromaPlanNode,
        lightPlanNode,
        api
      });
    }

    if (playbackButton && playbackStatusNode && audio) {
      bindPlaybackUi({ audio, playbackButton, playbackStatusNode });
    }
  }

  const rendererApi = {
    bindEmotionUi,
    bindPlaybackUi,
    bindTherapyPlanUi,
    bindUi,
    bootstrap,
    formatSessionTime,
    normalizeEmotion,
    normalizePlaybackState,
    normalizeSessionSnapshot,
    normalizeStatus,
    normalizeTherapyPlan,
    renderEmotion,
    renderPlaybackButtonLabel,
    renderPlaybackStatus,
    renderSessionSnapshot,
    renderStatus,
    renderTherapyPlan
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = rendererApi;
  }

  globalScope.MusicTherapyRenderer = rendererApi;

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    window.addEventListener("DOMContentLoaded", () => {
      bootstrap(document, window.musicTherapy);
    });
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
