const DEFAULT_TOTAL_SECONDS = 15 * 60;
const PHASE_DURATION_SECONDS = 5 * 60;
const STATUS_PREPARING = "准备中";
const STATUS_RUNNING = "进行中";
const STATUS_ENDED = "结束";
const PHASE_PREPARING = "准备阶段";
const PHASE_ACTIVE = "进行阶段";
const PHASE_RECOVERY = "恢复阶段";

function createSessionManager(timerApi = {}) {
  const setIntervalFn = timerApi.setInterval || setInterval;
  const clearIntervalFn = timerApi.clearInterval || clearInterval;

  let intervalId = null;
  let state = createInitialState();
  const listeners = new Set();

  function notify() {
    const snapshot = getSessionState();
    for (const listener of listeners) {
      listener(snapshot);
    }
  }

  function transitionTo(nextState) {
    state = nextState;
    notify();
    return getSessionState();
  }

  function stopTimer() {
    if (intervalId !== null) {
      clearIntervalFn(intervalId);
      intervalId = null;
    }
  }

  function tick() {
    if (!state.isActive) {
      return getSessionState();
    }

    const nextRemainingSeconds = Math.max(state.remainingSeconds - 1, 0);
    const hasEnded = nextRemainingSeconds === 0;
    const nextState = createState({
      isActive: !hasEnded,
      remainingSeconds: nextRemainingSeconds,
      status: hasEnded ? STATUS_ENDED : STATUS_RUNNING
    });

    if (hasEnded) {
      stopTimer();
    }

    return transitionTo(nextState);
  }

  function startSession() {
    if (state.isActive) {
      return getSessionState();
    }

    stopTimer();

    state = createState({
      isActive: true,
      remainingSeconds: DEFAULT_TOTAL_SECONDS,
      status: STATUS_RUNNING
    });

    intervalId = setIntervalFn(tick, 1000);
    notify();
    return getSessionState();
  }

  function stopSession() {
    stopTimer();
    return transitionTo(
      createState({
        isActive: false,
        remainingSeconds: state.remainingSeconds,
        status: STATUS_ENDED
      })
    );
  }

  function getSessionState() {
    return { ...state };
  }

  function subscribe(listener) {
    listeners.add(listener);
    return function unsubscribe() {
      listeners.delete(listener);
    };
  }

  return {
    getSessionState,
    startSession,
    stopSession,
    subscribe
  };
}

function createInitialState() {
  return createState({
    isActive: false,
    remainingSeconds: DEFAULT_TOTAL_SECONDS,
    status: STATUS_PREPARING
  });
}

function createState({ isActive, remainingSeconds, status }) {
  const normalizedRemainingSeconds = Math.max(
    0,
    Math.min(DEFAULT_TOTAL_SECONDS, remainingSeconds)
  );

  return {
    isActive: Boolean(isActive),
    phase: getPhaseForRemainingSeconds(normalizedRemainingSeconds),
    remainingSeconds: normalizedRemainingSeconds,
    status: normalizeStatus(status),
    totalSeconds: DEFAULT_TOTAL_SECONDS
  };
}

function normalizeStatus(status) {
  return status === STATUS_RUNNING || status === STATUS_ENDED
    ? status
    : STATUS_PREPARING;
}

function getPhaseForRemainingSeconds(remainingSeconds) {
  if (remainingSeconds <= PHASE_DURATION_SECONDS) {
    return PHASE_RECOVERY;
  }

  if (remainingSeconds <= PHASE_DURATION_SECONDS * 2) {
    return PHASE_ACTIVE;
  }

  return PHASE_PREPARING;
}

module.exports = {
  DEFAULT_TOTAL_SECONDS,
  PHASE_DURATION_SECONDS,
  PHASE_ACTIVE,
  PHASE_PREPARING,
  PHASE_RECOVERY,
  STATUS_ENDED,
  STATUS_PREPARING,
  STATUS_RUNNING,
  createSessionManager,
  getPhaseForRemainingSeconds,
  normalizeStatus
};
