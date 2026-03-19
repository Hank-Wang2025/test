const assert = require("node:assert/strict");

module.exports = function testMusicService() {
  const calls = [];
  const {
    DEFAULT_MOOD,
    createMusicService,
    getMusicForMood
  } = require("../services/music_service.js");
  const musicService = createMusicService({
    play(music) {
      calls.push(["play", music]);
      return music;
    },
    stop() {
      calls.push(["stop"]);
      return "stopped";
    }
  });

  assert.equal(DEFAULT_MOOD, "\u8212\u7f13\u6cbb\u6108");
  assert.equal(getMusicForMood("\u5e73\u9759"), "\u5e73\u9759\u97f3\u4e50");
  assert.equal(
    getMusicForMood("unknown"),
    "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50"
  );
  assert.equal(
    musicService.playMood("\u6d3b\u529b\u6062\u590d"),
    "\u6d3b\u529b\u6062\u590d\u97f3\u4e50"
  );
  assert.equal(musicService.stop(), "stopped");
  assert.deepEqual(calls, [
    ["play", "\u6d3b\u529b\u6062\u590d\u97f3\u4e50"],
    ["stop"]
  ]);
};
