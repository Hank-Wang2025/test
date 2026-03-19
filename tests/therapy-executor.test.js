const assert = require("node:assert/strict");

module.exports = function testTherapyExecutor() {
  const calls = [];
  let currentEmotion = "\u7126\u8651";
  let currentSnapshot = {
    phase: "\u51c6\u5907\u9636\u6bb5",
    remainingSeconds: 900,
    status: "\u8fdb\u884c\u4e2d"
  };
  let activeListener = null;
  const { createTherapyExecutor } = require("../services/therapy_executor.js");
  const executor = createTherapyExecutor({
    getEmotion() {
      return currentEmotion;
    },
    getSessionSnapshot() {
      return currentSnapshot;
    },
    subscribeSession(listener) {
      activeListener = listener;
      return function unsubscribe() {
        calls.push(["unsubscribe"]);
        activeListener = null;
      };
    },
    planTherapy({ emotion, phase }) {
      calls.push(["plan", emotion, phase]);
      return {
        mood: `mood:${emotion}:${phase}`,
        music: `music:${emotion}:${phase}`,
        massage_level: `massage:${phase}`,
        aroma: `aroma:${emotion}`,
        light: `light:${phase}`
      };
    },
    musicService: {
      playMood(mood) {
        calls.push(["playMood", mood]);
      },
      stop() {
        calls.push(["music-stop"]);
      }
    },
    deviceController: {
      setMassage(level) {
        calls.push(["massage", level]);
      },
      setLight(level) {
        calls.push(["light", level]);
      },
      setAroma(type) {
        calls.push(["aroma", type]);
      }
    }
  });

  executor.start();

  assert.deepEqual(calls, [
    ["plan", "\u7126\u8651", "\u51c6\u5907\u9636\u6bb5"],
    ["playMood", "mood:\u7126\u8651:\u51c6\u5907\u9636\u6bb5"],
    ["massage", "massage:\u51c6\u5907\u9636\u6bb5"],
    ["light", "light:\u51c6\u5907\u9636\u6bb5"],
    ["aroma", "aroma:\u7126\u8651"]
  ]);

  activeListener({
    phase: "\u51c6\u5907\u9636\u6bb5",
    remainingSeconds: 899,
    status: "\u8fdb\u884c\u4e2d"
  });

  assert.equal(calls.length, 5);

  currentEmotion = "\u75b2\u52b3";
  currentSnapshot = {
    phase: "\u8fdb\u884c\u9636\u6bb5",
    remainingSeconds: 600,
    status: "\u8fdb\u884c\u4e2d"
  };

  activeListener(currentSnapshot);

  assert.deepEqual(calls.slice(5), [
    ["plan", "\u75b2\u52b3", "\u8fdb\u884c\u9636\u6bb5"],
    ["playMood", "mood:\u75b2\u52b3:\u8fdb\u884c\u9636\u6bb5"],
    ["massage", "massage:\u8fdb\u884c\u9636\u6bb5"],
    ["light", "light:\u8fdb\u884c\u9636\u6bb5"],
    ["aroma", "aroma:\u75b2\u52b3"]
  ]);

  executor.stop();
  assert.deepEqual(calls.slice(10), [["unsubscribe"], ["music-stop"]]);
  assert.equal(activeListener, null);
};
