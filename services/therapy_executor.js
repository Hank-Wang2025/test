function noop() {}

function createTherapyExecutor({
  getEmotion = function getEmotion() {
    return "";
  },
  getSessionSnapshot = function getSessionSnapshot() {
    return { phase: "" };
  },
  subscribeSession = function subscribeSession() {
    return noop;
  },
  planTherapy = function planTherapy() {
    return {
      mood: "",
      music: "",
      massage_level: "",
      aroma: "",
      light: ""
    };
  },
  musicService = {
    playMood: noop,
    stop: noop
  },
  deviceController = {
    setMassage: noop,
    setLight: noop,
    setAroma: noop
  }
} = {}) {
  let unsubscribeSession = noop;
  let isRunning = false;
  let currentPhase = null;

  function execute(snapshot = getSessionSnapshot()) {
    const normalizedSnapshot = snapshot || getSessionSnapshot();
    const emotion = getEmotion();
    const phase = normalizedSnapshot.phase;
    const plan = planTherapy({ emotion, phase });

    musicService.playMood(plan.mood);
    deviceController.setMassage(plan.massage_level);
    deviceController.setLight(plan.light);
    deviceController.setAroma(plan.aroma);

    currentPhase = phase;
    return plan;
  }

  function handleSessionUpdate(snapshot) {
    if (!snapshot || snapshot.phase === currentPhase) {
      return;
    }

    execute(snapshot);
  }

  function start() {
    if (isRunning) {
      return execute(getSessionSnapshot());
    }

    isRunning = true;
    execute(getSessionSnapshot());
    unsubscribeSession = subscribeSession(handleSessionUpdate);
    return true;
  }

  function stop() {
    if (!isRunning) {
      return false;
    }

    isRunning = false;
    currentPhase = null;
    unsubscribeSession();
    unsubscribeSession = noop;
    musicService.stop();
    return true;
  }

  return {
    execute,
    start,
    stop
  };
}

module.exports = {
  createTherapyExecutor
};
