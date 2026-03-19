const assert = require("node:assert/strict");

module.exports = async function testPreload() {
  const {
    createApi,
    exposeBridge,
    shouldBootstrapPreload
  } = require("../preload.js");
  const calls = [];
  let emotionListener = null;
  let sessionListener = null;
  let submittedAudio = null;
  let currentSessionSnapshot = {
    phase: "\u51c6\u5907\u9636\u6bb5",
    remainingSeconds: 900,
    status: "\u51c6\u5907\u4e2d"
  };
  let currentEmotionValue = "\u653e\u677e";
  const api = createApi(
    {
      getCurrentStatus() {
        return "idle";
      },
      getSessionSnapshot() {
        return currentSessionSnapshot;
      },
      subscribeSession(listener) {
        sessionListener = listener;
        return () => {};
      },
      startTherapy() {
        return "running";
      },
      stopTherapy() {
        return "idle";
      }
    },
    {
      getEmotion() {
        return currentEmotionValue;
      },
      setEmotion(nextEmotion) {
        currentEmotionValue = nextEmotion;
        return currentEmotionValue;
      },
      subscribeEmotion(listener) {
        emotionListener = listener;
        return () => {};
      }
    },
    {
      planTherapy({ emotion, phase }) {
        return {
          music: `music:${emotion}`,
          massage_level: `massage:${phase}`,
          aroma: "\u85b0\u8863\u8349",
          light: "\u6696\u5149"
        };
      }
    },
    {
      async submitVoiceTurn(audioBuffer) {
        submittedAudio = audioBuffer;
        return {
          transcript: "\u5f00\u59cb\u7597\u7a0b",
          action: { type: "start_therapy" },
          execution: { ok: true, executed: "start_therapy" },
          replyText: "\u5df2\u5f00\u59cb\u7597\u7a0b\u3002",
          replyAudio: Buffer.from([1, 2, 3])
        };
      }
    }
  );

  exposeBridge(
    {
      exposeInMainWorld(name, value) {
        calls.push([name, value]);
      }
    },
    api
  );

  assert.equal(typeof api.getStatus, "function");
  assert.equal(typeof api.getSessionSnapshot, "function");
  assert.equal(typeof api.subscribeSession, "function");
  assert.equal(typeof api.getEmotion, "function");
  assert.equal(typeof api.setEmotion, "function");
  assert.equal(typeof api.subscribeEmotion, "function");
  assert.equal(typeof api.getTherapyPlan, "function");
  assert.equal(typeof api.subscribeTherapyPlan, "function");
  assert.equal(typeof api.startTherapy, "function");
  assert.equal(typeof api.stopTherapy, "function");
  assert.equal(typeof api.submitVoiceTurn, "function");
  assert.equal(api.getStatus(), "idle");
  assert.equal(api.getSessionSnapshot().status, "\u51c6\u5907\u4e2d");
  assert.equal(api.getEmotion(), "\u653e\u677e");
  assert.equal(api.setEmotion("\u7126\u8651"), "\u7126\u8651");

  let currentEmotion = "";
  api.subscribeEmotion((emotion) => {
    currentEmotion = emotion;
  });
  emotionListener("\u75b2\u52b3");
  assert.equal(currentEmotion, "\u75b2\u52b3");
  assert.deepEqual(api.getTherapyPlan(), {
    music: "music:\u7126\u8651",
    massage_level: "massage:\u51c6\u5907\u9636\u6bb5",
    aroma: "\u85b0\u8863\u8349",
    light: "\u6696\u5149"
  });

  let currentPlan = null;
  api.subscribeTherapyPlan((plan) => {
    currentPlan = plan;
  });
  emotionListener("\u75b2\u52b3");
  assert.deepEqual(currentPlan, {
    music: "music:\u75b2\u52b3",
    massage_level: "massage:\u51c6\u5907\u9636\u6bb5",
    aroma: "\u85b0\u8863\u8349",
    light: "\u6696\u5149"
  });
  currentSessionSnapshot = {
    phase: "\u6062\u590d\u9636\u6bb5",
    remainingSeconds: 120,
    status: "\u8fdb\u884c\u4e2d"
  };
  sessionListener(currentSessionSnapshot);
  assert.deepEqual(currentPlan, {
    music: "music:\u75b2\u52b3",
    massage_level: "massage:\u6062\u590d\u9636\u6bb5",
    aroma: "\u85b0\u8863\u8349",
    light: "\u6696\u5149"
  });

  assert.equal(api.startTherapy(), "running");
  assert.equal(api.stopTherapy(), "idle");
  const voiceResult = await api.submitVoiceTurn(Buffer.from([1, 2]));
  assert.equal(submittedAudio.length, 2);
  assert.equal(voiceResult.replyText, "\u5df2\u5f00\u59cb\u7597\u7a0b\u3002");
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "musicTherapy");
  assert.equal(shouldBootstrapPreload({ versions: { electron: "37.0.0" } }), true);
  assert.equal(shouldBootstrapPreload({ versions: {} }), false);
};
