const emotionAgent = require("../emotion_agent.js");
const { createSessionManager } = require("../session_manager.js");
const deviceBridge = require("../devices/deviceBridge.js");
const deviceController = require("../devices/device_controller.js");
const musicService = require("../services/music_service.js");
const sessionService = require("../services/sessionService.js");
const therapyPlanner = require("../services/therapyPlanner.js");
const { createTherapyExecutor } = require("../services/therapy_executor.js");

function createTherapyAgent({
  sessionManager = createSessionManager(),
  deviceBridge: bridge = deviceBridge,
  sessionService: service = sessionService,
  executor = createTherapyExecutor({
    getEmotion() {
      return emotionAgent.getEmotion();
    },
    getSessionSnapshot() {
      return sessionManager.getSessionState();
    },
    subscribeSession(listener) {
      return sessionManager.subscribe(listener);
    },
    planTherapy: therapyPlanner.planTherapy,
    musicService,
    deviceController
  })
} = {}) {
  function getCurrentStatus() {
    return service.getStatus();
  }

  function getSessionSnapshot() {
    return sessionManager.getSessionState();
  }

  function subscribeSession(listener) {
    return sessionManager.subscribe(listener);
  }

  function startTherapy() {
    bridge.prepareSession();
    sessionManager.startSession();
    executor.start();
    return service.setStatus("running");
  }

  function stopTherapy() {
    executor.stop();
    bridge.stopSession();
    sessionManager.stopSession();
    return service.setStatus("idle");
  }

  return {
    getCurrentStatus,
    getSessionSnapshot,
    startTherapy,
    stopTherapy,
    subscribeSession
  };
}

const defaultAgent = createTherapyAgent();

module.exports = {
  createTherapyAgent,
  getCurrentStatus: defaultAgent.getCurrentStatus,
  getSessionSnapshot: defaultAgent.getSessionSnapshot,
  startTherapy: defaultAgent.startTherapy,
  stopTherapy: defaultAgent.stopTherapy,
  subscribeSession: defaultAgent.subscribeSession
};
