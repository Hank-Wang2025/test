const assert = require("node:assert/strict");

module.exports = function testDeviceController() {
  const logs = [];
  const logger = {
    log(...args) {
      logs.push(args.join(" "));
    }
  };
  const {
    createDeviceController,
    setAroma,
    setLight,
    setMassage
  } = require("../devices/device_controller.js");
  const deviceController = createDeviceController(logger);

  assert.equal(typeof createDeviceController, "function");
  assert.equal(typeof setMassage, "function");
  assert.equal(typeof setLight, "function");
  assert.equal(typeof setAroma, "function");

  assert.deepEqual(deviceController.setMassage("low"), {
    device: "massage",
    level: "low"
  });
  assert.deepEqual(deviceController.setLight("warm"), {
    device: "light",
    level: "warm"
  });
  assert.deepEqual(deviceController.setAroma("lavender"), {
    device: "aroma",
    type: "lavender"
  });

  assert.deepEqual(logs, [
    "[device] massage -> low",
    "[device] light -> warm",
    "[device] aroma -> lavender"
  ]);
};
