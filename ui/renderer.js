(function createRendererModule(globalScope) {
  const DEFAULT_SESSION_SNAPSHOT = {
    isActive: false,
    phase: "\u51c6\u5907\u9636\u6bb5",
    remainingSeconds: 900,
    status: "\u51c6\u5907\u4e2d",
    totalSeconds: 900
  };
  const DEFAULT_EMOTION = "\u653e\u677e";
  const EMPTY_THERAPY_PLAN = {
    music: "",
    massage_level: "",
    aroma: "",
    light: ""
  };

  function normalizeStatus(status) {
    return status === "running" ? "\u8fd0\u884c\u4e2d" : "\u5f85\u673a\u4e2d";
  }

  function normalizeEmotion(emotion) {
    if (emotion === "\u7126\u8651" || emotion === "\u75b2\u52b3") {
      return emotion;
    }

    return DEFAULT_EMOTION;
  }

  function normalizePlaybackState(state) {
    if (state === "playing") {
      return "\u64ad\u653e\u4e2d";
    }

    if (state === "paused") {
      return "\u5df2\u6682\u505c";
    }

    return "\u672a\u64ad\u653e";
  }

  function formatSessionTime(remainingSeconds) {
    const safeSeconds = Math.max(0, Number(remainingSeconds) || 0);
    const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
    const seconds = String(safeSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function calculateSessionProgress(snapshot = {}) {
    const totalSeconds = Math.max(0, Number(snapshot.totalSeconds) || 0);
    const remainingSeconds = Math.max(0, Number(snapshot.remainingSeconds) || 0);

    if (totalSeconds <= 0) {
      return 0;
    }

    return Math.max(
      0,
      Math.min(
        100,
        Math.round(((totalSeconds - remainingSeconds) / totalSeconds) * 100)
      )
    );
  }

  function normalizeSessionSnapshot(snapshot = {}) {
    return {
      ...DEFAULT_SESSION_SNAPSHOT,
      ...snapshot,
      remainingSeconds:
        typeof snapshot.remainingSeconds === "number"
          ? Math.max(0, snapshot.remainingSeconds)
          : DEFAULT_SESSION_SNAPSHOT.remainingSeconds,
      totalSeconds:
        typeof snapshot.totalSeconds === "number" && snapshot.totalSeconds > 0
          ? snapshot.totalSeconds
          : DEFAULT_SESSION_SNAPSHOT.totalSeconds
    };
  }

  function normalizeTherapyPlan(plan = {}) {
    return {
      ...EMPTY_THERAPY_PLAN,
      ...plan
    };
  }

  function renderStatus(statusNode, status) {
    statusNode.textContent = normalizeStatus(status);
  }

  function renderEmotion(emotionStateNode, emotion) {
    emotionStateNode.textContent = normalizeEmotion(emotion);
  }

  function renderTherapyPlan(
    { musicPlanNode, massagePlanNode, aromaPlanNode, lightPlanNode },
    plan
  ) {
    const normalizedPlan = normalizeTherapyPlan(plan);
    musicPlanNode.textContent = normalizedPlan.music;
    massagePlanNode.textContent = normalizedPlan.massage_level;
    aromaPlanNode.textContent = normalizedPlan.aroma;
    lightPlanNode.textContent = normalizedPlan.light;
  }

  function renderSessionSnapshot(
    { sessionPhaseNode, sessionStatusNode, sessionTimeNode },
    snapshot
  ) {
    const normalizedSnapshot = normalizeSessionSnapshot(snapshot);

    sessionStatusNode.textContent = normalizedSnapshot.status;
    sessionPhaseNode.textContent = normalizedSnapshot.phase;
    sessionTimeNode.textContent = formatSessionTime(
      normalizedSnapshot.remainingSeconds
    );
  }

  function renderSessionProgress(
    { sessionProgressValueNode, sessionProgressFillNode },
    snapshot
  ) {
    const progress = calculateSessionProgress(normalizeSessionSnapshot(snapshot));

    if (sessionProgressValueNode) {
      sessionProgressValueNode.textContent = `${progress}%`;
    }

    if (sessionProgressFillNode && sessionProgressFillNode.style) {
      sessionProgressFillNode.style.width = `${progress}%`;
    }
  }

  function renderPlaybackStatus(playbackStatusNode, playbackState) {
    playbackStatusNode.textContent = normalizePlaybackState(playbackState);
  }

  function renderPlaybackButtonLabel(playbackButton, playbackState) {
    playbackButton.textContent =
      playbackState === "playing" ? "||" : ">";
  }

  function buildVoiceResponse({
    transcript = "",
    emotion = DEFAULT_EMOTION,
    sessionSnapshot = DEFAULT_SESSION_SNAPSHOT,
    therapyPlan = EMPTY_THERAPY_PLAN,
    playbackState = "stopped"
  } = {}) {
    const normalizedTranscript = String(transcript).trim();
    const normalizedEmotion = normalizeEmotion(emotion);
    const normalizedSnapshot = normalizeSessionSnapshot(sessionSnapshot);
    const normalizedPlan = normalizeTherapyPlan(therapyPlan);

    if (
      /暂停音乐|先暂停|停一下音乐|别放音乐/.test(normalizedTranscript) &&
      playbackState === "playing"
    ) {
      return {
        action: { type: "pause-playback" },
        reply: "已暂停音乐，你可以先调整一下呼吸节奏。"
      };
    }

    if (/播放音乐|继续音乐|放点音乐/.test(normalizedTranscript)) {
      return {
        action: { type: "play-playback" },
        reply: `已开始音乐，当前推荐是${normalizedPlan.music || "舒缓音乐"}。`
      };
    }

    if (/停止疗程|结束疗程|停止治疗|结束治疗/.test(normalizedTranscript)) {
      return {
        action: { type: "stop-therapy" },
        reply: "已停止当前疗程，先休息一下，有需要时再继续。"
      };
    }

    if (/开始疗程|启动疗程|开始治疗|启动治疗/.test(normalizedTranscript)) {
      return {
        action: { type: "start-therapy" },
        reply: "已开始疗程，先跟着节奏慢慢呼吸。"
      };
    }

    if (/焦虑|紧张|不安/.test(normalizedTranscript)) {
      return {
        action: { type: "set-emotion", emotion: "焦虑" },
        reply: `我已经把你的状态调整为焦虑，建议先听${normalizedPlan.music || "舒缓音乐"}。`
      };
    }

    if (/疲劳|累|困|乏/.test(normalizedTranscript)) {
      return {
        action: { type: "set-emotion", emotion: "疲劳" },
        reply: "我已记录你现在偏疲劳，接下来会给你更轻缓的疗愈节奏。"
      };
    }

    if (/放松|平静|还好|稳定/.test(normalizedTranscript)) {
      return {
        action: { type: "set-emotion", emotion: "放松" },
        reply: "收到，我会保持当前平稳节奏，继续陪你放松下来。"
      };
    }

    return {
      action: { type: "speak-only" },
      reply: `当前处于${normalizedSnapshot.phase}，你的状态偏${normalizedEmotion}，建议音乐是${normalizedPlan.music || "舒缓音乐"}。`
    };
  }

  function extractTranscript(resultEvent = {}) {
    return Array.from(resultEvent.results || [])
      .map((result) => {
        const firstAlternative = result && result[0];
        return firstAlternative && firstAlternative.transcript
          ? firstAlternative.transcript
          : "";
      })
      .join("")
      .trim();
  }

  function speakText(browserApi, text) {
    if (
      !text ||
      !browserApi ||
      !browserApi.speechSynthesis ||
      typeof browserApi.speechSynthesis.speak !== "function" ||
      typeof browserApi.SpeechSynthesisUtterance !== "function"
    ) {
      return false;
    }

    if (typeof browserApi.speechSynthesis.cancel === "function") {
      browserApi.speechSynthesis.cancel();
    }

    const utterance = new browserApi.SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN";
    browserApi.speechSynthesis.speak(utterance);
    return true;
  }

  function applyVoiceAction(action, { api, playbackController }) {
    if (!action || !action.type) {
      return null;
    }

    if (action.type === "start-therapy" && api && typeof api.startTherapy === "function") {
      return api.startTherapy();
    }

    if (action.type === "stop-therapy" && api && typeof api.stopTherapy === "function") {
      return api.stopTherapy();
    }

    if (
      action.type === "set-emotion" &&
      action.emotion &&
      api &&
      typeof api.setEmotion === "function"
    ) {
      return api.setEmotion(action.emotion);
    }

    if (
      action.type === "play-playback" &&
      playbackController &&
      typeof playbackController.play === "function"
    ) {
      return playbackController.play();
    }

    if (
      action.type === "pause-playback" &&
      playbackController &&
      typeof playbackController.pause === "function"
    ) {
      return playbackController.pause();
    }

    return null;
  }

  async function requestMicrophoneAccess(browserApi) {
    if (
      !browserApi ||
      !browserApi.mediaDevices ||
      typeof browserApi.mediaDevices.getUserMedia !== "function"
    ) {
      throw new Error("microphone-unavailable");
    }

    const stream = await browserApi.mediaDevices.getUserMedia({ audio: true });

    if (stream && typeof stream.getTracks === "function") {
      stream.getTracks().forEach((track) => {
        if (track && typeof track.stop === "function") {
          track.stop();
        }
      });
    }

    return true;
  }

  function getSpeechRecognitionConstructor(browserApi) {
    if (!browserApi) {
      return null;
    }

    return browserApi.SpeechRecognition || browserApi.webkitSpeechRecognition || null;
  }

  function createAmbientPlayback({ createAudioContext } = {}) {
    let audioContext = null;
    let oscillators = [];
    let gainNode = null;
    let playbackState = "stopped";
    const listeners = {
      ended: new Set(),
      error: new Set()
    };

    function getAudioContext() {
      if (!audioContext && typeof createAudioContext === "function") {
        audioContext = createAudioContext();
      }

      return audioContext;
    }

    function clearNodes(nextState) {
      oscillators.forEach((oscillator) => {
        if (oscillator && typeof oscillator.stop === "function") {
          try {
            oscillator.stop();
          } catch (error) {}
        }
      });
      oscillators = [];

      if (gainNode && typeof gainNode.disconnect === "function") {
        try {
          gainNode.disconnect();
        } catch (error) {}
      }

      gainNode = null;
      playbackState = nextState;
    }

    return {
      addEventListener(eventName, handler) {
        if (listeners[eventName] && typeof handler === "function") {
          listeners[eventName].add(handler);
        }
      },
      getState() {
        return playbackState;
      },
      async play() {
        const context = getAudioContext();

        if (!context) {
          throw new Error("ambient-audio-unavailable");
        }

        if (typeof context.resume === "function") {
          await context.resume();
        }

        clearNodes("paused");

        gainNode = context.createGain();
        gainNode.connect(context.destination);

        if (gainNode.gain && typeof gainNode.gain.setValueAtTime === "function") {
          gainNode.gain.setValueAtTime(0.0001, context.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.025, context.currentTime + 0.6);
        } else if (gainNode.gain) {
          gainNode.gain.value = 0.025;
        }

        oscillators = [174.61, 220, 261.63].map((frequency) => {
          const oscillator = context.createOscillator();
          oscillator.type = "sine";
          oscillator.frequency.value = frequency;
          oscillator.connect(gainNode);
          oscillator.start();
          return oscillator;
        });

        playbackState = "playing";
        return playbackState;
      },
      pause() {
        clearNodes("paused");
        return playbackState;
      }
    };
  }

  function supportsVoiceTurn(browserApi) {
    return Boolean(
      browserApi &&
        typeof browserApi.MediaRecorder === "function" &&
        browserApi.mediaDevices &&
        typeof browserApi.mediaDevices.getUserMedia === "function"
    );
  }

  function stopMediaStream(stream) {
    if (!stream || typeof stream.getTracks !== "function") {
      return;
    }

    stream.getTracks().forEach((track) => {
      if (track && typeof track.stop === "function") {
        track.stop();
      }
    });
  }

  async function toArrayBuffer(data) {
    if (!data) {
      return null;
    }

    if (data instanceof ArrayBuffer) {
      return data.slice(0);
    }

    if (ArrayBuffer.isView(data)) {
      return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
    }

    if (typeof data.arrayBuffer === "function") {
      return data.arrayBuffer();
    }

    return null;
  }

  async function joinAudioChunks(chunks) {
    const audioParts = await Promise.all(
      (chunks || []).map((chunk) => toArrayBuffer(chunk))
    );
    const validParts = audioParts.filter(
      (part) => part && typeof part.byteLength === "number" && part.byteLength > 0
    );

    if (validParts.length === 0) {
      return null;
    }

    const totalBytes = validParts.reduce(
      (sum, part) => sum + part.byteLength,
      0
    );
    const merged = new Uint8Array(totalBytes);
    let offset = 0;

    validParts.forEach((part) => {
      const view = new Uint8Array(part);
      merged.set(view, offset);
      offset += view.byteLength;
    });

    return merged.buffer;
  }

  function createVoiceReplyPlayer(voiceReplyAudio, browserApi) {
    let currentReplyUrl = null;

    async function play(replyAudio) {
      if (
        !voiceReplyAudio ||
        !replyAudio ||
        !browserApi ||
        !browserApi.URL ||
        typeof browserApi.URL.createObjectURL !== "function"
      ) {
        return false;
      }

      const replyAudioBuffer = await toArrayBuffer(replyAudio);

      if (!replyAudioBuffer || replyAudioBuffer.byteLength === 0) {
        return false;
      }

      if (
        currentReplyUrl &&
        typeof browserApi.URL.revokeObjectURL === "function"
      ) {
        browserApi.URL.revokeObjectURL(currentReplyUrl);
      }

      if (typeof voiceReplyAudio.pause === "function") {
        voiceReplyAudio.pause();
      }

      if (typeof voiceReplyAudio.currentTime === "number") {
        voiceReplyAudio.currentTime = 0;
      }

      const ReplyBlob =
        (browserApi && browserApi.Blob) ||
        (typeof Blob === "function" ? Blob : null);

      if (!ReplyBlob) {
        return false;
      }

      currentReplyUrl = browserApi.URL.createObjectURL(
        new ReplyBlob([replyAudioBuffer], { type: "audio/mpeg" })
      );
      voiceReplyAudio.src = currentReplyUrl;

      if (typeof voiceReplyAudio.play === "function") {
        const playResult = voiceReplyAudio.play();

        if (playResult && typeof playResult.then === "function") {
          await playResult;
        }
      }

      return true;
    }

    return {
      play
    };
  }

  async function applyDeferredVoiceAction(result, playbackController) {
    if (
      !result ||
      !result.execution ||
      !result.execution.deferred ||
      !result.action ||
      !playbackController
    ) {
      return null;
    }

    if (
      result.action.type === "play_music" &&
      typeof playbackController.play === "function"
    ) {
      return playbackController.play();
    }

    if (
      result.action.type === "pause_music" &&
      typeof playbackController.pause === "function"
    ) {
      return playbackController.pause();
    }

    return null;
  }

  function bindVoiceUi({
    voiceButton,
    voiceStatusNode,
    voiceTranscriptNode,
    voiceReplyNode,
    voiceReplyAudio,
    api,
    playbackController,
    browserApi = globalScope
  }) {
    const READY_STATUS = "待命中";
    const RECORDING_STATUS = "录音中";
    const PROCESSING_STATUS = "处理中";
    const RESPONDED_STATUS = "已响应";
    const UNSUPPORTED_STATUS = "当前环境不支持语音录音";
    const MICROPHONE_UNAVAILABLE_STATUS = "麦克风不可用";
    const REPLY_FAILED_STATUS = "回复失败";
    const FALLBACK_REPLY_TEXT = "这次语音处理失败，请再试一次。";
    let mode = "idle";
    let recorder = null;
    let stream = null;
    let audioChunks = [];
    let pendingStopPromise = Promise.resolve(false);
    let resolveStopPromise = null;
    const replyPlayer = createVoiceReplyPlayer(voiceReplyAudio, browserApi);

    function setButtonLabel() {
      if (voiceButton) {
        voiceButton.textContent = mode === "recording" ? "停止" : "语音";
      }
    }

    function setStatus(text) {
      if (voiceStatusNode) {
        voiceStatusNode.textContent = text;
      }
    }

    function setTranscript(text) {
      if (voiceTranscriptNode) {
        voiceTranscriptNode.textContent = text;
      }
    }

    function setReply(text) {
      if (voiceReplyNode) {
        voiceReplyNode.textContent = text;
      }
    }

    function resetToIdle(statusText) {
      mode = "idle";
      recorder = null;
      stopMediaStream(stream);
      stream = null;
      setButtonLabel();

      if (statusText) {
        setStatus(statusText);
      }
    }

    async function processVoiceTurn() {
      const audioBuffer = await joinAudioChunks(audioChunks);
      audioChunks = [];

      if (!audioBuffer || audioBuffer.byteLength === 0) {
        setTranscript("未识别到语音内容");
        setReply(FALLBACK_REPLY_TEXT);
        resetToIdle(REPLY_FAILED_STATUS);
        return false;
      }

      if (!api || typeof api.submitVoiceTurn !== "function") {
        setReply(FALLBACK_REPLY_TEXT);
        resetToIdle(REPLY_FAILED_STATUS);
        return false;
      }

      setStatus(PROCESSING_STATUS);

      try {
        const result = await api.submitVoiceTurn({
          audioBuffer,
          playbackState:
            playbackController && typeof playbackController.getState === "function"
              ? playbackController.getState()
              : "stopped"
        });

        setTranscript(
          result && result.transcript ? result.transcript : "未识别到语音内容"
        );
        setReply(result && result.replyText ? result.replyText : "");
        await applyDeferredVoiceAction(result, playbackController);
        await replyPlayer.play(result ? result.replyAudio : null);
        resetToIdle(RESPONDED_STATUS);
        return true;
      } catch (error) {
        setReply(FALLBACK_REPLY_TEXT);
        resetToIdle(REPLY_FAILED_STATUS);
        return false;
      }
    }

    function createRecorder(nextStream) {
      const nextRecorder = new browserApi.MediaRecorder(nextStream);
      audioChunks = [];
      pendingStopPromise = new Promise((resolve) => {
        resolveStopPromise = resolve;
      });

      nextRecorder.addEventListener("dataavailable", (event) => {
        if (event && event.data) {
          audioChunks.push(event.data);
        }
      });
      nextRecorder.addEventListener("stop", async () => {
        const result = await processVoiceTurn();

        if (resolveStopPromise) {
          resolveStopPromise(result);
          resolveStopPromise = null;
        }
      });
      nextRecorder.addEventListener("error", () => {
        audioChunks = [];
        setReply(FALLBACK_REPLY_TEXT);
        resetToIdle(REPLY_FAILED_STATUS);

        if (resolveStopPromise) {
          resolveStopPromise(false);
          resolveStopPromise = null;
        }
      });

      return nextRecorder;
    }

    async function startListening() {
      if (!supportsVoiceTurn(browserApi)) {
        setStatus(UNSUPPORTED_STATUS);
        return false;
      }

      if (mode !== "idle") {
        return false;
      }

      setStatus("请求麦克风中");

      try {
        stream = await browserApi.mediaDevices.getUserMedia({ audio: true });
        recorder = createRecorder(stream);
        mode = "recording";
        setButtonLabel();
        setStatus(RECORDING_STATUS);
        recorder.start();
        return true;
      } catch (error) {
        resetToIdle(MICROPHONE_UNAVAILABLE_STATUS);
        return false;
      }
    }

    function stopListening() {
      if (mode !== "recording" || !recorder || typeof recorder.stop !== "function") {
        return Promise.resolve(false);
      }

      mode = "processing";
      setButtonLabel();
      setStatus(PROCESSING_STATUS);
      recorder.stop();
      return pendingStopPromise;
    }

    if (voiceButton) {
      voiceButton.addEventListener("click", async () => {
        if (mode === "recording") {
          return stopListening();
        }

        if (mode === "processing") {
          return false;
        }

        return startListening();
      });
    }

    setButtonLabel();
    setStatus(supportsVoiceTurn(browserApi) ? READY_STATUS : UNSUPPORTED_STATUS);

    if (!supportsVoiceTurn(browserApi) && voiceButton) {
      voiceButton.disabled = true;
    }

    return {
      startListening,
      stopListening
    };
  }

  function bindUi({
    startButton,
    stopButton,
    statusNode,
    sessionPhaseNode,
    sessionStatusNode,
    sessionTimeNode,
    sessionProgressValueNode,
    sessionProgressFillNode,
    api
  }) {
    renderStatus(statusNode, api.getStatus());

    const hasSessionUi =
      sessionPhaseNode && sessionStatusNode && sessionTimeNode;
    const hasSessionApi =
      api &&
      typeof api.getSessionSnapshot === "function" &&
      typeof api.subscribeSession === "function";

    function refreshSessionSnapshot() {
      if (hasSessionUi && hasSessionApi) {
        const snapshot = api.getSessionSnapshot();
        renderSessionSnapshot(
          {
            sessionPhaseNode,
            sessionStatusNode,
            sessionTimeNode
          },
          snapshot
        );
        renderSessionProgress(
          {
            sessionProgressValueNode,
            sessionProgressFillNode
          },
          snapshot
        );
      }
    }

    refreshSessionSnapshot();

    let unsubscribeSession = function noop() {};

    if (hasSessionUi && hasSessionApi) {
      unsubscribeSession = api.subscribeSession((snapshot) => {
        renderSessionSnapshot(
          {
            sessionPhaseNode,
            sessionStatusNode,
            sessionTimeNode
          },
          snapshot
        );
        renderSessionProgress(
          {
            sessionProgressValueNode,
            sessionProgressFillNode
          },
          snapshot
        );
      });
    }

    startButton.addEventListener("click", () => {
      renderStatus(statusNode, api.startTherapy());
      refreshSessionSnapshot();
    });

    stopButton.addEventListener("click", () => {
      renderStatus(statusNode, api.stopTherapy());
      refreshSessionSnapshot();
    });

    return {
      unsubscribeSession
    };
  }

  function bindEmotionUi({
    emotionStateNode,
    anxiousButton,
    relaxedButton,
    fatiguedButton,
    api
  }) {
    const hasEmotionApi =
      api &&
      typeof api.getEmotion === "function" &&
      typeof api.setEmotion === "function" &&
      typeof api.subscribeEmotion === "function";

    function applyEmotion(nextEmotion) {
      renderEmotion(emotionStateNode, nextEmotion);
      return emotionStateNode.textContent;
    }

    function updateEmotion(nextEmotion) {
      if (hasEmotionApi) {
        return applyEmotion(api.setEmotion(nextEmotion));
      }

      return applyEmotion(nextEmotion);
    }

    applyEmotion(hasEmotionApi ? api.getEmotion() : DEFAULT_EMOTION);

    if (anxiousButton) {
      anxiousButton.addEventListener("click", () => {
        updateEmotion("\u7126\u8651");
      });
    }

    if (relaxedButton) {
      relaxedButton.addEventListener("click", () => {
        updateEmotion("\u653e\u677e");
      });
    }

    if (fatiguedButton) {
      fatiguedButton.addEventListener("click", () => {
        updateEmotion("\u75b2\u52b3");
      });
    }

    let unsubscribeEmotion = function noop() {};

    if (hasEmotionApi) {
      unsubscribeEmotion = api.subscribeEmotion((emotion) => {
        applyEmotion(emotion);
      });
    }

    return {
      unsubscribeEmotion
    };
  }

  function bindTherapyPlanUi({
    musicPlanNode,
    massagePlanNode,
    aromaPlanNode,
    lightPlanNode,
    api
  }) {
    const hasPlanApi =
      api &&
      typeof api.getTherapyPlan === "function" &&
      typeof api.subscribeTherapyPlan === "function";

    function applyTherapyPlan(plan) {
      renderTherapyPlan(
        {
          musicPlanNode,
          massagePlanNode,
          aromaPlanNode,
          lightPlanNode
        },
        plan
      );
    }

    applyTherapyPlan(hasPlanApi ? api.getTherapyPlan() : EMPTY_THERAPY_PLAN);

    let unsubscribeTherapyPlan = function noop() {};

    if (hasPlanApi) {
      unsubscribeTherapyPlan = api.subscribeTherapyPlan((plan) => {
        applyTherapyPlan(plan);
      });
    }

    return {
      unsubscribeTherapyPlan
    };
  }

  function bindPlaybackUi({
    audio,
    playbackButton,
    playbackStatusNode,
    fallbackPlayback
  }) {
    let currentPlaybackState = "stopped";
    let activePlayback = audio;

    function applyPlaybackState(nextPlaybackState) {
      currentPlaybackState =
        nextPlaybackState === "playing" || nextPlaybackState === "paused"
          ? nextPlaybackState
          : "stopped";
      renderPlaybackStatus(playbackStatusNode, currentPlaybackState);
      renderPlaybackButtonLabel(playbackButton, currentPlaybackState);
      return currentPlaybackState;
    }

    function getState() {
      return currentPlaybackState;
    }

    function pausePlayback() {
      if (activePlayback && typeof activePlayback.pause === "function") {
        activePlayback.pause();
      }

      if (currentPlaybackState !== "stopped") {
        return applyPlaybackState("paused");
      }

      return currentPlaybackState;
    }

    async function playPlayback() {
      try {
        const playResult = audio.play();

        if (playResult && typeof playResult.then === "function") {
          await playResult;
        }

        activePlayback = audio;
        return applyPlaybackState("playing");
      } catch (error) {
        if (fallbackPlayback && typeof fallbackPlayback.play === "function") {
          const fallbackResult = fallbackPlayback.play();

          if (fallbackResult && typeof fallbackResult.then === "function") {
            await fallbackResult;
          }

          activePlayback = fallbackPlayback;
          return applyPlaybackState("playing");
        }

        return applyPlaybackState("stopped");
      }
    }

    async function togglePlayback() {
      if (currentPlaybackState === "playing") {
        return pausePlayback();
      }

      return playPlayback();
    }

    playbackButton.addEventListener("click", () => togglePlayback());
    audio.addEventListener("ended", () => {
      activePlayback = audio;
      applyPlaybackState("stopped");
    });
    audio.addEventListener("error", () => {
      if (activePlayback === audio) {
        applyPlaybackState("stopped");
      }
    });

    if (fallbackPlayback && typeof fallbackPlayback.addEventListener === "function") {
      fallbackPlayback.addEventListener("ended", () => {
        activePlayback = audio;
        applyPlaybackState("stopped");
      });
      fallbackPlayback.addEventListener("error", () => {
        if (activePlayback === fallbackPlayback) {
          applyPlaybackState("stopped");
        }
      });
    }

    applyPlaybackState("stopped");

    return {
      getState,
      pause: pausePlayback,
      play: playPlayback,
      togglePlayback
    };
  }

  function bootstrap(documentRef = document, api = globalScope.musicTherapy) {
    const startButton = documentRef.getElementById("start-button");
    const stopButton = documentRef.getElementById("stop-button");
    const statusNode = documentRef.getElementById("status");
    const sessionStatusNode = documentRef.getElementById("session-status");
    const sessionPhaseNode = documentRef.getElementById("session-phase");
    const sessionTimeNode = documentRef.getElementById("session-time");
    const sessionProgressValueNode = documentRef.getElementById(
      "session-progress-value"
    );
    const sessionProgressFillNode = documentRef.getElementById(
      "session-progress-fill"
    );
    const emotionStateNode = documentRef.getElementById("emotion-state");
    const anxiousButton = documentRef.getElementById("emotion-anxious-button");
    const relaxedButton = documentRef.getElementById("emotion-relaxed-button");
    const fatiguedButton = documentRef.getElementById("emotion-fatigued-button");
    const musicPlanNode = documentRef.getElementById("therapy-plan-music");
    const massagePlanNode = documentRef.getElementById("therapy-plan-massage");
    const aromaPlanNode = documentRef.getElementById("therapy-plan-aroma");
    const lightPlanNode = documentRef.getElementById("therapy-plan-light");
    const playbackButton = documentRef.getElementById("playback-button");
    const playbackStatusNode = documentRef.getElementById("playback-status");
    const voiceButton = documentRef.getElementById("voice-button");
    const voiceStatusNode = documentRef.getElementById("voice-status");
    const voiceTranscriptNode = documentRef.getElementById("voice-transcript");
    const voiceReplyNode = documentRef.getElementById("voice-reply");
    const voiceReplyAudio = documentRef.getElementById("voice-reply-audio");
    const audio = documentRef.getElementById("therapy-audio");
    const AudioContext =
      globalScope.AudioContext || globalScope.webkitAudioContext || null;
    const fallbackPlayback = AudioContext
      ? createAmbientPlayback({
          createAudioContext() {
            return new AudioContext();
          }
        })
      : null;
    let playbackController = null;

    if (startButton && stopButton && statusNode && api) {
      bindUi({
        startButton,
        stopButton,
        statusNode,
        sessionPhaseNode,
        sessionStatusNode,
        sessionTimeNode,
        sessionProgressValueNode,
        sessionProgressFillNode,
        api
      });
    }

    if (
      emotionStateNode &&
      anxiousButton &&
      relaxedButton &&
      fatiguedButton
    ) {
      bindEmotionUi({
        emotionStateNode,
        anxiousButton,
        relaxedButton,
        fatiguedButton,
        api
      });
    }

    if (musicPlanNode && massagePlanNode && aromaPlanNode && lightPlanNode) {
      bindTherapyPlanUi({
        musicPlanNode,
        massagePlanNode,
        aromaPlanNode,
        lightPlanNode,
        api
      });
    }

    if (playbackButton && playbackStatusNode && audio) {
      playbackController = bindPlaybackUi({
        audio,
        playbackButton,
        playbackStatusNode,
        fallbackPlayback
      });
    }

    if (voiceButton && voiceStatusNode && voiceTranscriptNode && voiceReplyNode) {
      bindVoiceUi({
        voiceButton,
        voiceStatusNode,
        voiceTranscriptNode,
        voiceReplyNode,
        voiceReplyAudio,
        api,
        playbackController,
        browserApi: globalScope
      });
    }
  }

  const rendererApi = {
    buildVoiceResponse,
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
    normalizeSessionSnapshot,
    normalizeStatus,
    normalizeTherapyPlan,
    renderEmotion,
    renderPlaybackButtonLabel,
    renderPlaybackStatus,
    renderSessionProgress,
    renderSessionSnapshot,
    renderStatus,
    renderTherapyPlan
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = rendererApi;
  }

  globalScope.MusicTherapyRenderer = rendererApi;

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    window.addEventListener("DOMContentLoaded", () => {
      bootstrap(document, window.musicTherapy);
    });
  }
})(typeof globalThis !== "undefined" ? globalThis : window);

