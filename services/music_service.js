const musicSystem = require("./music_system.js");

const DEFAULT_MOOD = "\u8212\u7f13\u6cbb\u6108";
const MOOD_MUSIC_MAP = {
  "\u5e73\u9759": "\u5e73\u9759\u97f3\u4e50",
  "\u6df1\u5ea6\u653e\u677e": "\u6df1\u5ea6\u653e\u677e\u97f3\u4e50",
  "\u8212\u7f13\u6062\u590d": "\u8212\u7f13\u6062\u590d\u97f3\u4e50",
  "\u8212\u7f13\u6cbb\u6108": "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
  "\u9759\u5fc3\u6062\u590d": "\u9759\u5fc3\u6062\u590d\u97f3\u4e50",
  "\u8f7b\u5524\u9192": "\u8f7b\u5524\u9192\u97f3\u4e50",
  "\u6d3b\u529b\u6062\u590d": "\u6d3b\u529b\u6062\u590d\u97f3\u4e50"
};

function normalizeMood(mood) {
  return MOOD_MUSIC_MAP[mood] ? mood : DEFAULT_MOOD;
}

function getMusicForMood(mood) {
  return MOOD_MUSIC_MAP[normalizeMood(mood)];
}

function createMusicService(system = musicSystem) {
  function playMood(mood) {
    const music = getMusicForMood(mood);
    system.play(music);
    return music;
  }

  function stop() {
    return system.stop();
  }

  return {
    getMusicForMood,
    playMood,
    stop
  };
}

const defaultMusicService = createMusicService();

module.exports = {
  DEFAULT_MOOD,
  MOOD_MUSIC_MAP,
  createMusicService,
  getMusicForMood,
  normalizeMood,
  playMood: defaultMusicService.playMood,
  stop: defaultMusicService.stop
};
