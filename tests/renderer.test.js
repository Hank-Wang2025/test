const assert = require("node:assert/strict");

module.exports = async function testRenderer() {
  const {
    bindEmotionUi,
    bindPlaybackUi,
    bindTherapyPlanUi,
    bindUi,
    formatSessionTime,
    normalizeEmotion,
    normalizePlaybackState,
    normalizeStatus,
    renderEmotion,
    renderPlaybackButtonLabel,
    renderPlaybackStatus,
    renderTherapyPlan,
    renderSessionSnapshot,
    renderStatus
  } = require("../ui/renderer.js");

  assert.equal(normalizeStatus("running"), "运行中");
  assert.equal(normalizeStatus("weird"), "待机中");
  assert.equal(formatSessionTime(900), "15:00");
  assert.equal(formatSessionTime(65), "01:05");
  assert.equal(formatSessionTime(-1), "00:00");
  assert.equal(normalizeEmotion("\u7126\u8651"), "\u7126\u8651");
  assert.equal(normalizeEmotion("broken"), "\u653e\u677e");
  assert.equal(normalizePlaybackState("playing"), "播放中");
  assert.equal(normalizePlaybackState("paused"), "已暂停");
  assert.equal(normalizePlaybackState("broken"), "未播放");

  const statusNode = { textContent: "" };
  const sessionStatusNode = { textContent: "" };
  const sessionPhaseNode = { textContent: "" };
  const sessionTimeNode = { textContent: "" };
  const startButton = {};
  const stopButton = {};
  let currentStatus = "idle";
  let sessionSnapshot = {
    phase: "\u51c6\u5907\u9636\u6bb5",
    remainingSeconds: 900,
    status: "\u51c6\u5907\u4e2d"
  };
  let sessionListener = null;

  startButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  stopButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  renderStatus(statusNode, "running");
  assert.equal(statusNode.textContent, "运行中");
  renderSessionSnapshot(
    {
      sessionPhaseNode,
      sessionStatusNode,
      sessionTimeNode
    },
    {
      phase: "\u8fdb\u884c\u9636\u6bb5",
      remainingSeconds: 600,
      status: "\u8fdb\u884c\u4e2d"
    }
  );
  assert.equal(sessionStatusNode.textContent, "\u8fdb\u884c\u4e2d");
  assert.equal(sessionPhaseNode.textContent, "\u8fdb\u884c\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "10:00");

  const emotionStateNode = { textContent: "" };
  const anxiousButton = {};
  const relaxedButton = {};
  const fatiguedButton = {};
  let currentEmotion = "\u653e\u677e";
  let emotionListener = null;

  anxiousButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  relaxedButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  fatiguedButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  renderEmotion(emotionStateNode, "\u75b2\u52b3");
  assert.equal(emotionStateNode.textContent, "\u75b2\u52b3");

  const musicPlanNode = { textContent: "" };
  const massagePlanNode = { textContent: "" };
  const aromaPlanNode = { textContent: "" };
  const lightPlanNode = { textContent: "" };
  let currentPlan = {
    music: "\u5e73\u9759\u97f3\u4e50",
    massage_level: "\u4f4e",
    aroma: "\u85b0\u8863\u8349",
    light: "\u6696\u5149"
  };
  let therapyPlanListener = null;

  renderTherapyPlan(
    {
      musicPlanNode,
      massagePlanNode,
      aromaPlanNode,
      lightPlanNode
    },
    {
      music: "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    }
  );
  assert.equal(musicPlanNode.textContent, "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50");
  assert.equal(massagePlanNode.textContent, "\u4e2d");
  assert.equal(aromaPlanNode.textContent, "\u6d0b\u7518\u83ca");
  assert.equal(lightPlanNode.textContent, "\u67d4\u5149");

  bindTherapyPlanUi({
    musicPlanNode,
    massagePlanNode,
    aromaPlanNode,
    lightPlanNode,
    api: {
      getTherapyPlan() {
        return currentPlan;
      },
      subscribeTherapyPlan(listener) {
        therapyPlanListener = listener;
        return () => {};
      }
    }
  });

  assert.equal(musicPlanNode.textContent, "\u5e73\u9759\u97f3\u4e50");
  assert.equal(massagePlanNode.textContent, "\u4f4e");
  assert.equal(aromaPlanNode.textContent, "\u85b0\u8863\u8349");
  assert.equal(lightPlanNode.textContent, "\u6696\u5149");

  therapyPlanListener({
    music: "\u8212\u7f13\u6062\u590d\u97f3\u4e50",
    massage_level: "\u4f4e",
    aroma: "\u6d0b\u7518\u83ca",
    light: "\u67d4\u5149"
  });
  assert.equal(musicPlanNode.textContent, "\u8212\u7f13\u6062\u590d\u97f3\u4e50");
  assert.equal(massagePlanNode.textContent, "\u4f4e");
  assert.equal(aromaPlanNode.textContent, "\u6d0b\u7518\u83ca");
  assert.equal(lightPlanNode.textContent, "\u67d4\u5149");

  bindEmotionUi({
    emotionStateNode,
    anxiousButton,
    relaxedButton,
    fatiguedButton,
    api: {
      getEmotion() {
        return currentEmotion;
      },
      setEmotion(nextEmotion) {
        currentEmotion = nextEmotion;
        return currentEmotion;
      },
      subscribeEmotion(listener) {
        emotionListener = listener;
        return () => {};
      }
    }
  });

  assert.equal(emotionStateNode.textContent, "\u653e\u677e");
  anxiousButton.click();
  assert.equal(emotionStateNode.textContent, "\u7126\u8651");
  emotionListener("\u75b2\u52b3");
  assert.equal(emotionStateNode.textContent, "\u75b2\u52b3");
  relaxedButton.click();
  assert.equal(emotionStateNode.textContent, "\u653e\u677e");
  anxiousButton.click();
  fatiguedButton.click();
  assert.equal(emotionStateNode.textContent, "\u75b2\u52b3");

  bindUi({
    startButton,
    stopButton,
    statusNode,
    sessionPhaseNode,
    sessionStatusNode,
    sessionTimeNode,
    api: {
      getStatus() {
        return currentStatus;
      },
      getSessionSnapshot() {
        return sessionSnapshot;
      },
      subscribeSession(listener) {
        sessionListener = listener;
        return () => {};
      },
      startTherapy() {
        currentStatus = "running";
        sessionSnapshot = {
          phase: "\u51c6\u5907\u9636\u6bb5",
          remainingSeconds: 900,
          status: "\u8fdb\u884c\u4e2d"
        };
        return currentStatus;
      },
      stopTherapy() {
        currentStatus = "idle";
        sessionSnapshot = {
          phase: "\u6062\u590d\u9636\u6bb5",
          remainingSeconds: 120,
          status: "\u7ed3\u675f"
        };
        return currentStatus;
      }
    }
  });

  assert.equal(statusNode.textContent, "待机中");
  assert.equal(sessionStatusNode.textContent, "\u51c6\u5907\u4e2d");
  assert.equal(sessionPhaseNode.textContent, "\u51c6\u5907\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "15:00");
  startButton.click();
  assert.equal(statusNode.textContent, "运行中");
  assert.equal(sessionStatusNode.textContent, "\u8fdb\u884c\u4e2d");
  assert.equal(sessionTimeNode.textContent, "15:00");
  sessionListener({
    phase: "\u8fdb\u884c\u9636\u6bb5",
    remainingSeconds: 580,
    status: "\u8fdb\u884c\u4e2d"
  });
  assert.equal(sessionPhaseNode.textContent, "\u8fdb\u884c\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "09:40");
  stopButton.click();
  assert.equal(statusNode.textContent, "待机中");
  assert.equal(sessionStatusNode.textContent, "\u7ed3\u675f");
  assert.equal(sessionPhaseNode.textContent, "\u6062\u590d\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "02:00");

  const playbackStatusNode = { textContent: "" };
  const playbackButton = { textContent: "" };
  const playbackAudio = {
    handlers: {},
    pauseCalls: 0,
    playCalls: 0,
    addEventListener(eventName, handler) {
      this.handlers[eventName] = handler;
    },
    async play() {
      this.playCalls += 1;
    },
    pause() {
      this.pauseCalls += 1;
    }
  };

  playbackButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  renderPlaybackStatus(playbackStatusNode, "paused");
  assert.equal(playbackStatusNode.textContent, "已暂停");
  renderPlaybackButtonLabel(playbackButton, "playing");
  assert.equal(playbackButton.textContent, "\u6682\u505c");
  renderPlaybackButtonLabel(playbackButton, "paused");
  assert.equal(playbackButton.textContent, "\u64ad\u653e");

  bindPlaybackUi({
    audio: playbackAudio,
    playbackButton,
    playbackStatusNode
  });

  assert.equal(playbackStatusNode.textContent, "未播放");
  assert.equal(playbackButton.textContent, "\u64ad\u653e");

  await playbackButton.click();
  assert.equal(playbackAudio.playCalls, 1);
  assert.equal(playbackStatusNode.textContent, "播放中");
  assert.equal(playbackButton.textContent, "\u6682\u505c");

  await playbackButton.click();
  assert.equal(playbackAudio.pauseCalls, 1);
  assert.equal(playbackStatusNode.textContent, "已暂停");
  assert.equal(playbackButton.textContent, "\u64ad\u653e");

  playbackAudio.handlers.ended();
  assert.equal(playbackStatusNode.textContent, "未播放");
  assert.equal(playbackButton.textContent, "\u64ad\u653e");

  const failingPlaybackStatusNode = { textContent: "" };
  const failingPlaybackButton = { textContent: "" };
  const failingPlaybackAudio = {
    handlers: {},
    addEventListener(eventName, handler) {
      this.handlers[eventName] = handler;
    },
    async play() {
      throw new Error("missing file");
    },
    pause() {}
  };

  failingPlaybackButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  bindPlaybackUi({
    audio: failingPlaybackAudio,
    playbackButton: failingPlaybackButton,
    playbackStatusNode: failingPlaybackStatusNode
  });

  await failingPlaybackButton.click();
  assert.equal(failingPlaybackStatusNode.textContent, "未播放");
  assert.equal(failingPlaybackButton.textContent, "\u64ad\u653e");
};
