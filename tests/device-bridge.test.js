const assert = require("node:assert/strict");

module.exports = function testDeviceBridge() {
  const calls = [];
  const controller = {
    setMassage(level) {
      calls.push(["massage", level]);
      return { device: "massage", level };
    },
    setLight(level) {
      calls.push(["light", level]);
      return { device: "light", level };
    },
    setAroma(type) {
      calls.push(["aroma", type]);
      return { device: "aroma", type };
    }
  };
  const {
    createDeviceBridge,
    prepareSession,
    stopSession
  } = require("../devices/deviceBridge.js");
  const bridge = createDeviceBridge(controller);

  assert.equal(typeof createDeviceBridge, "function");
  assert.equal(typeof prepareSession, "function");
  assert.equal(typeof stopSession, "function");

  assert.equal(bridge.prepareSession(), "device-ready");
  assert.equal(bridge.stopSession(), "device-stopped");
  assert.deepEqual(calls, [
    ["massage", "medium"],
    ["light", "soft"],
    ["aroma", "chamomile"],
    ["massage", "off"],
    ["light", "off"],
    ["aroma", "none"]
  ]);
};
