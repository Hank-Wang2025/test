function createDeviceController(logger = console) {
  function writeLog(message) {
    logger.log(message);
  }

  function setMassage(level) {
    const result = {
      device: "massage",
      level
    };

    writeLog(`[device] massage -> ${level}`);
    return result;
  }

  function setLight(level) {
    const result = {
      device: "light",
      level
    };

    writeLog(`[device] light -> ${level}`);
    return result;
  }

  function setAroma(type) {
    const result = {
      device: "aroma",
      type
    };

    writeLog(`[device] aroma -> ${type}`);
    return result;
  }

  return {
    setMassage,
    setLight,
    setAroma
  };
}

const defaultController = createDeviceController();

module.exports = {
  createDeviceController,
  setMassage: defaultController.setMassage,
  setLight: defaultController.setLight,
  setAroma: defaultController.setAroma
};
