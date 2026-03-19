const assert = require("node:assert/strict");

module.exports = function testTherapyAgent() {
  const sessionService = require("../services/sessionService.js");
  const {
    createTherapyAgent,
    getCurrentStatus,
    getSessionSnapshot,
    subscribeSession,
    startTherapy,
    stopTherapy
  } = require("../agents/therapyAgent.js");
  const updates = [];

  sessionService.resetStatus();
  const unsubscribe = subscribeSession((snapshot) => {
    updates.push(snapshot);
  });

  assert.equal(getCurrentStatus(), "idle");
  assert.equal(getSessionSnapshot().status, "\u51c6\u5907\u4e2d");
  assert.equal(getSessionSnapshot().phase, "\u51c6\u5907\u9636\u6bb5");
  assert.equal(getSessionSnapshot().remainingSeconds, 900);
  assert.equal(startTherapy(), "running");
  assert.equal(getCurrentStatus(), "running");
  assert.equal(getSessionSnapshot().status, "\u8fdb\u884c\u4e2d");
  assert.equal(stopTherapy(), "idle");
  assert.equal(getCurrentStatus(), "idle");
  assert.equal(getSessionSnapshot().status, "\u7ed3\u675f");
  assert.ok(updates.length >= 2);

  unsubscribe();

  let fakeStatus = "idle";
  const lifecycleCalls = [];
  const therapyAgent = createTherapyAgent({
    deviceBridge: {
      prepareSession() {
        lifecycleCalls.push("device-ready");
        return "device-ready";
      },
      stopSession() {
        lifecycleCalls.push("device-stopped");
        return "device-stopped";
      }
    },
    sessionManager: {
      getSessionState() {
        return {
          phase: "\u51c6\u5907\u9636\u6bb5",
          remainingSeconds: 900,
          status: "\u51c6\u5907\u4e2d",
          totalSeconds: 900
        };
      },
      startSession() {
        lifecycleCalls.push("session-started");
      },
      stopSession() {
        lifecycleCalls.push("session-stopped");
      },
      subscribe() {
        return function noop() {};
      }
    },
    sessionService: {
      getStatus() {
        return fakeStatus;
      },
      setStatus(nextStatus) {
        fakeStatus = nextStatus;
        lifecycleCalls.push(`status:${nextStatus}`);
        return fakeStatus;
      }
    },
    executor: {
      start() {
        lifecycleCalls.push("executor-started");
      },
      stop() {
        lifecycleCalls.push("executor-stopped");
      }
    }
  });

  assert.equal(typeof createTherapyAgent, "function");
  assert.equal(therapyAgent.startTherapy(), "running");
  assert.equal(therapyAgent.stopTherapy(), "idle");
  assert.deepEqual(lifecycleCalls, [
    "device-ready",
    "session-started",
    "executor-started",
    "status:running",
    "executor-stopped",
    "device-stopped",
    "session-stopped",
    "status:idle"
  ]);
};
