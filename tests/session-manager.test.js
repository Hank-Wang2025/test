const assert = require("node:assert/strict");

module.exports = function testSessionManager() {
  const timers = createFakeTimers();
  const { createSessionManager } = require("../session_manager.js");
  const manager = createSessionManager({
    clearInterval: timers.clearInterval,
    setInterval: timers.setInterval
  });
  const updates = [];

  const unsubscribe = manager.subscribe((snapshot) => {
    updates.push(snapshot);
  });

  const initialState = manager.getSessionState();
  assert.equal(initialState.status, "\u51c6\u5907\u4e2d");
  assert.equal(initialState.phase, "\u51c6\u5907\u9636\u6bb5");
  assert.equal(initialState.remainingSeconds, 900);
  assert.equal(initialState.isActive, false);

  const startedState = manager.startSession();
  assert.equal(startedState.status, "\u8fdb\u884c\u4e2d");
  assert.equal(startedState.phase, "\u51c6\u5907\u9636\u6bb5");
  assert.equal(startedState.remainingSeconds, 900);
  assert.equal(startedState.isActive, true);
  assert.equal(timers.getActiveCount(), 1);

  timers.tickMany(300);
  let snapshot = manager.getSessionState();
  assert.equal(snapshot.remainingSeconds, 600);
  assert.equal(snapshot.phase, "\u8fdb\u884c\u9636\u6bb5");
  assert.equal(snapshot.status, "\u8fdb\u884c\u4e2d");

  timers.tickMany(300);
  snapshot = manager.getSessionState();
  assert.equal(snapshot.remainingSeconds, 300);
  assert.equal(snapshot.phase, "\u6062\u590d\u9636\u6bb5");

  timers.tickMany(300);
  snapshot = manager.getSessionState();
  assert.equal(snapshot.remainingSeconds, 0);
  assert.equal(snapshot.status, "\u7ed3\u675f");
  assert.equal(snapshot.phase, "\u6062\u590d\u9636\u6bb5");
  assert.equal(snapshot.isActive, false);
  assert.equal(timers.getActiveCount(), 0);

  const manager2 = createSessionManager({
    clearInterval: timers.clearInterval,
    setInterval: timers.setInterval
  });
  manager2.startSession();
  timers.tickMany(2);
  const stoppedState = manager2.stopSession();
  assert.equal(stoppedState.status, "\u7ed3\u675f");
  assert.equal(stoppedState.isActive, false);
  assert.equal(timers.getActiveCount(), 0);

  assert.ok(updates.length >= 3);
  unsubscribe();
};

function createFakeTimers() {
  let nextId = 1;
  const callbacks = new Map();

  return {
    clearInterval(id) {
      callbacks.delete(id);
    },
    getActiveCount() {
      return callbacks.size;
    },
    setInterval(callback) {
      const id = nextId;
      nextId += 1;
      callbacks.set(id, callback);
      return id;
    },
    tickMany(count) {
      for (let index = 0; index < count; index += 1) {
        for (const callback of [...callbacks.values()]) {
          callback();
        }
      }
    }
  };
}
