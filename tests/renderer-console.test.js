const assert = require("node:assert/strict");

module.exports = async function testRendererConsole() {
  const {
    bindEmotionUi,
    bindPlaybackUi,
    bindTherapyPlanUi,
    bindUi,
    bindVoiceUi,
    bootstrap,
    createAmbientPlayback,
    calculateSessionProgress,
    formatSessionTime,
    normalizeEmotion,
    normalizePlaybackState,
    normalizeStatus,
    renderEmotion,
    renderPlaybackButtonLabel,
    renderPlaybackStatus,
    renderSessionProgress,
    renderSessionSnapshot,
    renderStatus,
    renderTherapyPlan
  } = require("../ui/renderer.js");

  assert.equal(normalizeStatus("running"), "\u8fd0\u884c\u4e2d");
  assert.equal(normalizeStatus("weird"), "\u5f85\u673a\u4e2d");
  assert.equal(formatSessionTime(900), "15:00");
  assert.equal(formatSessionTime(65), "01:05");
  assert.equal(formatSessionTime(-1), "00:00");
  assert.equal(normalizeEmotion("\u7126\u8651"), "\u7126\u8651");
  assert.equal(normalizeEmotion("broken"), "\u653e\u677e");
  assert.equal(normalizePlaybackState("playing"), "\u64ad\u653e\u4e2d");
  assert.equal(normalizePlaybackState("paused"), "\u5df2\u6682\u505c");
  assert.equal(normalizePlaybackState("broken"), "\u672a\u64ad\u653e");
  assert.equal(
    calculateSessionProgress({ remainingSeconds: 900, totalSeconds: 900 }),
    0
  );
  assert.equal(
    calculateSessionProgress({ remainingSeconds: 450, totalSeconds: 900 }),
    50
  );
  assert.equal(
    calculateSessionProgress({ remainingSeconds: 0, totalSeconds: 900 }),
    100
  );

  const statusNode = { textContent: "" };
  const sessionStatusNode = { textContent: "" };
  const sessionPhaseNode = { textContent: "" };
  const sessionTimeNode = { textContent: "" };
  const sessionProgressValueNode = { textContent: "" };
  const sessionProgressFillNode = { style: {} };
  const startButton = {};
  const stopButton = {};
  let currentStatus = "idle";
  let sessionSnapshot = {
    phase: "\u51c6\u5907\u9636\u6bb5",
    remainingSeconds: 900,
    status: "\u51c6\u5907\u4e2d",
    totalSeconds: 900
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
  assert.equal(statusNode.textContent, "\u8fd0\u884c\u4e2d");
  renderSessionSnapshot(
    {
      sessionPhaseNode,
      sessionStatusNode,
      sessionTimeNode
    },
    {
      phase: "\u8fdb\u884c\u9636\u6bb5",
      remainingSeconds: 600,
      status: "\u8fdb\u884c\u4e2d",
      totalSeconds: 900
    }
  );
  assert.equal(sessionStatusNode.textContent, "\u8fdb\u884c\u4e2d");
  assert.equal(sessionPhaseNode.textContent, "\u8fdb\u884c\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "10:00");
  renderSessionProgress(
    {
      sessionProgressValueNode,
      sessionProgressFillNode
    },
    {
      remainingSeconds: 450,
      totalSeconds: 900
    }
  );
  assert.equal(sessionProgressValueNode.textContent, "50%");
  assert.equal(sessionProgressFillNode.style.width, "50%");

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
  assert.equal(
    musicPlanNode.textContent,
    "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50"
  );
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
  assert.equal(
    musicPlanNode.textContent,
    "\u8212\u7f13\u6062\u590d\u97f3\u4e50"
  );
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
    sessionProgressValueNode,
    sessionProgressFillNode,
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
          status: "\u8fdb\u884c\u4e2d",
          totalSeconds: 900
        };
        return currentStatus;
      },
      stopTherapy() {
        currentStatus = "idle";
        sessionSnapshot = {
          phase: "\u6062\u590d\u9636\u6bb5",
          remainingSeconds: 120,
          status: "\u7ed3\u675f",
          totalSeconds: 900
        };
        return currentStatus;
      }
    }
  });

  assert.equal(statusNode.textContent, "\u5f85\u673a\u4e2d");
  assert.equal(sessionStatusNode.textContent, "\u51c6\u5907\u4e2d");
  assert.equal(sessionPhaseNode.textContent, "\u51c6\u5907\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "15:00");
  assert.equal(sessionProgressValueNode.textContent, "0%");
  assert.equal(sessionProgressFillNode.style.width, "0%");
  startButton.click();
  assert.equal(statusNode.textContent, "\u8fd0\u884c\u4e2d");
  assert.equal(sessionStatusNode.textContent, "\u8fdb\u884c\u4e2d");
  assert.equal(sessionTimeNode.textContent, "15:00");
  sessionListener({
    phase: "\u8fdb\u884c\u9636\u6bb5",
    remainingSeconds: 580,
    status: "\u8fdb\u884c\u4e2d",
    totalSeconds: 900
  });
  assert.equal(sessionPhaseNode.textContent, "\u8fdb\u884c\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "09:40");
  assert.equal(sessionProgressValueNode.textContent, "36%");
  assert.equal(sessionProgressFillNode.style.width, "36%");
  stopButton.click();
  assert.equal(statusNode.textContent, "\u5f85\u673a\u4e2d");
  assert.equal(sessionStatusNode.textContent, "\u7ed3\u675f");
  assert.equal(sessionPhaseNode.textContent, "\u6062\u590d\u9636\u6bb5");
  assert.equal(sessionTimeNode.textContent, "02:00");
  assert.equal(sessionProgressValueNode.textContent, "87%");
  assert.equal(sessionProgressFillNode.style.width, "87%");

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
  assert.equal(playbackStatusNode.textContent, "\u5df2\u6682\u505c");
  renderPlaybackButtonLabel(playbackButton, "playing");
  assert.equal(playbackButton.textContent, "||");
  renderPlaybackButtonLabel(playbackButton, "paused");
  assert.equal(playbackButton.textContent, ">");

  bindPlaybackUi({
    audio: playbackAudio,
    playbackButton,
    playbackStatusNode
  });

  assert.equal(playbackStatusNode.textContent, "\u672a\u64ad\u653e");
  assert.equal(playbackButton.textContent, ">");

  await playbackButton.click();
  assert.equal(playbackAudio.playCalls, 1);
  assert.equal(playbackStatusNode.textContent, "\u64ad\u653e\u4e2d");
  assert.equal(playbackButton.textContent, "||");

  await playbackButton.click();
  assert.equal(playbackAudio.pauseCalls, 1);
  assert.equal(playbackStatusNode.textContent, "\u5df2\u6682\u505c");
  assert.equal(playbackButton.textContent, ">");

  playbackAudio.handlers.ended();
  assert.equal(playbackStatusNode.textContent, "\u672a\u64ad\u653e");
  assert.equal(playbackButton.textContent, ">");

  const failingPlaybackStatusNode = { textContent: "" };
  const failingPlaybackButton = { textContent: "" };
  const fallbackPlayback = {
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
    playbackStatusNode: failingPlaybackStatusNode,
    fallbackPlayback
  });

  await failingPlaybackButton.click();
  assert.equal(fallbackPlayback.playCalls, 1);
  assert.equal(failingPlaybackStatusNode.textContent, "\u64ad\u653e\u4e2d");
  assert.equal(failingPlaybackButton.textContent, "||");
  await failingPlaybackButton.click();
  assert.equal(fallbackPlayback.pauseCalls, 1);
  assert.equal(failingPlaybackStatusNode.textContent, "\u5df2\u6682\u505c");
  assert.equal(failingPlaybackButton.textContent, ">");

  const voiceButton = { textContent: "", disabled: false };
  const voiceStatusNode = { textContent: "" };
  const voiceTranscriptNode = { textContent: "" };
  const voiceReplyNode = { textContent: "" };
  const voiceReplyAudio = {
    currentTime: 9,
    playCalls: 0,
    pauseCalls: 0,
    src: "",
    pause() {
      this.pauseCalls += 1;
    },
    async play() {
      this.playCalls += 1;
    }
  };
  const voiceReplyUrls = [];
  const revokedVoiceReplyUrls = [];
  const recordedChunks = [
    Uint8Array.from([7, 8, 9]).buffer,
    Uint8Array.from([4, 5, 6]).buffer
  ];
  const voiceResponses = [
    {
      transcript: "\u64ad\u653e\u97f3\u4e50",
      intent: "play_music",
      action: { type: "play_music" },
      execution: { ok: true, executed: "play_music", deferred: true },
      replyText: "\u5df2\u5f00\u59cb\u64ad\u653e\u8212\u7f13\u97f3\u4e50\u3002",
      replyAudio: Buffer.from([1, 2, 3])
    },
    {
      transcript: "\u6682\u505c\u97f3\u4e50",
      intent: "pause_music",
      action: { type: "pause_music" },
      execution: { ok: true, executed: "pause_music", deferred: true },
      replyText: "\u5df2\u6682\u505c\u97f3\u4e50\uff0c\u4f60\u53ef\u4ee5\u5148\u8c03\u6574\u547c\u5438\u3002",
      replyAudio: Buffer.from([9, 9, 9])
    }
  ];
  let microphoneRequested = 0;
  let trackStopCalls = 0;
  let recorderStartCalls = 0;
  let recorderStopCalls = 0;
  let submitVoiceTurnCalls = 0;
  let latestVoicePayload = null;
  let playMusicCalls = 0;
  let pauseMusicCalls = 0;

  voiceButton.addEventListener = function addEventListener(eventName, handler) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  function FakeMediaRecorder() {
    this.handlers = {};
  }

  FakeMediaRecorder.prototype.addEventListener = function addEventListener(
    eventName,
    handler
  ) {
    this.handlers[eventName] = handler;
  };

  FakeMediaRecorder.prototype.start = function start() {
    recorderStartCalls += 1;
  };

  FakeMediaRecorder.prototype.stop = function stop() {
    recorderStopCalls += 1;
    this.handlers.dataavailable({
      data: recordedChunks.shift()
    });
    return this.handlers.stop();
  };

  bindVoiceUi({
    voiceButton,
    voiceStatusNode,
    voiceTranscriptNode,
    voiceReplyNode,
    voiceReplyAudio,
    api: {
      async submitVoiceTurn(payload) {
        submitVoiceTurnCalls += 1;
        latestVoicePayload = payload;
        return voiceResponses.shift();
      }
    },
    playbackController: {
      getState() {
        return "paused";
      },
      play() {
        playMusicCalls += 1;
        return "playing";
      },
      pause() {
        pauseMusicCalls += 1;
        return "paused";
      }
    },
    browserApi: {
      MediaRecorder: FakeMediaRecorder,
      URL: {
        createObjectURL(blob) {
          voiceReplyUrls.push(blob);
          return `blob:voice-reply-${voiceReplyUrls.length}`;
        },
        revokeObjectURL(url) {
          revokedVoiceReplyUrls.push(url);
        }
      },
      mediaDevices: {
        async getUserMedia() {
          microphoneRequested += 1;
          return {
            getTracks() {
              return [
                {
                  stop() {
                    trackStopCalls += 1;
                  }
                }
              ];
            }
          };
        }
      }
    }
  });

  assert.equal(voiceStatusNode.textContent, "\u5f85\u547d\u4e2d");
  assert.equal(voiceButton.textContent, "\u8bed\u97f3");
  await voiceButton.click();
  assert.equal(microphoneRequested, 1);
  assert.equal(recorderStartCalls, 1);
  assert.equal(voiceStatusNode.textContent, "\u5f55\u97f3\u4e2d");
  assert.equal(voiceButton.textContent, "\u505c\u6b62");

  await voiceButton.click();
  assert.equal(recorderStopCalls, 1);
  assert.equal(trackStopCalls, 1);
  assert.equal(submitVoiceTurnCalls, 1);
  assert.equal(latestVoicePayload.playbackState, "paused");
  assert.deepEqual(
    Array.from(new Uint8Array(latestVoicePayload.audioBuffer)),
    [7, 8, 9]
  );
  assert.equal(voiceTranscriptNode.textContent, "\u64ad\u653e\u97f3\u4e50");
  assert.equal(
    voiceReplyNode.textContent,
    "\u5df2\u5f00\u59cb\u64ad\u653e\u8212\u7f13\u97f3\u4e50\u3002"
  );
  assert.equal(playMusicCalls, 1);
  assert.equal(pauseMusicCalls, 0);
  assert.equal(voiceReplyAudio.pauseCalls, 1);
  assert.equal(voiceReplyAudio.playCalls, 1);
  assert.equal(voiceReplyAudio.src, "blob:voice-reply-1");
  assert.equal(voiceStatusNode.textContent, "\u5df2\u54cd\u5e94");
  assert.equal(voiceButton.textContent, "\u8bed\u97f3");

  await voiceButton.click();
  await voiceButton.click();
  assert.equal(submitVoiceTurnCalls, 2);
  assert.deepEqual(
    Array.from(new Uint8Array(latestVoicePayload.audioBuffer)),
    [4, 5, 6]
  );
  assert.equal(playMusicCalls, 1);
  assert.equal(pauseMusicCalls, 1);
  assert.deepEqual(revokedVoiceReplyUrls, ["blob:voice-reply-1"]);
  assert.equal(voiceReplyAudio.playCalls, 2);
  assert.equal(voiceReplyAudio.src, "blob:voice-reply-2");
  assert.equal(
    voiceReplyNode.textContent,
    "\u5df2\u6682\u505c\u97f3\u4e50\uff0c\u4f60\u53ef\u4ee5\u5148\u8c03\u6574\u547c\u5438\u3002"
  );

  const failingVoiceButton = { textContent: "", disabled: false };
  const failingVoiceStatusNode = { textContent: "" };
  const failingVoiceTranscriptNode = { textContent: "" };
  const failingVoiceReplyNode = { textContent: "" };
  let failingRecorderStopped = 0;

  failingVoiceButton.addEventListener = function addEventListener(
    eventName,
    handler
  ) {
    if (eventName === "click") {
      this.click = handler;
    }
  };

  function FailingMediaRecorder() {
    this.handlers = {};
  }

  FailingMediaRecorder.prototype.addEventListener = function addEventListener(
    eventName,
    handler
  ) {
    this.handlers[eventName] = handler;
  };

  FailingMediaRecorder.prototype.start = function start() {};

  FailingMediaRecorder.prototype.stop = function stop() {
    failingRecorderStopped += 1;
    this.handlers.dataavailable({
      data: Uint8Array.from([1, 2]).buffer
    });
    return this.handlers.stop();
  };

  bindVoiceUi({
    voiceButton: failingVoiceButton,
    voiceStatusNode: failingVoiceStatusNode,
    voiceTranscriptNode: failingVoiceTranscriptNode,
    voiceReplyNode: failingVoiceReplyNode,
    api: {
      async submitVoiceTurn() {
        throw new Error("provider-down");
      }
    },
    playbackController: {
      getState() {
        return "stopped";
      }
    },
    browserApi: {
      MediaRecorder: FailingMediaRecorder,
      mediaDevices: {
        async getUserMedia() {
          return {
            getTracks() {
              return [
                {
                  stop() {}
                }
              ];
            }
          };
        }
      }
    }
  });

  await failingVoiceButton.click();
  await failingVoiceButton.click();
  assert.equal(failingRecorderStopped, 1);
  assert.equal(failingVoiceStatusNode.textContent, "\u56de\u590d\u5931\u8d25");
  assert.equal(
    failingVoiceReplyNode.textContent,
    "\u8fd9\u6b21\u8bed\u97f3\u5904\u7406\u5931\u8d25\uff0c\u8bf7\u518d\u8bd5\u4e00\u6b21\u3002"
  );
  assert.equal(failingVoiceButton.textContent, "\u8bed\u97f3");

  const ambientPlayback = createAmbientPlayback({
    createAudioContext() {
      return {
        currentTime: 0,
        destination: {},
        resumeCalls: 0,
        createOscillator() {
          return {
            frequency: { value: 0 },
            type: "",
            connect() {},
            start() {},
            stop() {}
          };
        },
        createGain() {
          return {
            gain: {
              value: 0,
              setValueAtTime() {},
              linearRampToValueAtTime() {}
            },
            connect() {}
          };
        },
        resume() {
          this.resumeCalls += 1;
          return Promise.resolve();
        }
      };
    }
  });
  await ambientPlayback.play();
  assert.equal(ambientPlayback.getState(), "playing");
  ambientPlayback.pause();
  assert.equal(ambientPlayback.getState(), "paused");

  const queriedIds = [];
  bootstrap(
    {
      getElementById(elementId) {
        queriedIds.push(elementId);
        return null;
      }
    },
    null
  );
  assert.equal(queriedIds.includes("emotion-state-display"), false);
};
