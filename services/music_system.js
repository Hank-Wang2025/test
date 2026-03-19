function createMusicSystem(logger = console) {
  function play(music) {
    const result = {
      action: "play",
      music
    };

    logger.log(`[music] play -> ${music}`);
    return result;
  }

  function stop() {
    const result = {
      action: "stop"
    };

    logger.log("[music] stop");
    return result;
  }

  return {
    play,
    stop
  };
}

const defaultMusicSystem = createMusicSystem();

module.exports = {
  createMusicSystem,
  play: defaultMusicSystem.play,
  stop: defaultMusicSystem.stop
};
