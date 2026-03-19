const deviceController = require("./device_controller.js");

function createDeviceBridge(controller = deviceController) {
  function prepareSession() {
    controller.setMassage("medium");
    controller.setLight("soft");
    controller.setAroma("chamomile");
    return "device-ready";
  }

  function stopSession() {
    controller.setMassage("off");
    controller.setLight("off");
    controller.setAroma("none");
    return "device-stopped";
  }

  return {
    prepareSession,
    stopSession
  };
}

const defaultBridge = createDeviceBridge();

module.exports = {
  createDeviceBridge,
  prepareSession: defaultBridge.prepareSession,
  stopSession: defaultBridge.stopSession
};
