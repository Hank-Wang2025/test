# OpenAI Voice Turn Implementation Plan

> **For agentic workers:** REQUIRED: Use $subagent-driven-development (if subagents available) or $executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current local rule-based voice helper with an OpenAI-backed half-duplex voice turn flow that can transcribe one utterance, choose one safe local action, and play back one spoken reply.

**Architecture:** Keep OpenAI calls on the local Node/Electron side, expose a narrow voice-turn bridge through `preload.js`, and keep the renderer focused on recording, displaying turn state, and applying playback-only actions locally. Build the feature with TDD in three layers: backend orchestration, preload bridge, and renderer interaction.

**Tech Stack:** Electron, CommonJS, browser `MediaRecorder`, OpenAI HTTP APIs, custom Node test runner, HTML/CSS/JavaScript

---

## File Map

**Create:**
- `services/openaiVoiceService.js` - wraps OpenAI transcription, text decision, and TTS calls
- `services/voiceActionExecutor.js` - validates safe actions and executes therapy/emotion actions
- `services/voiceTurnController.js` - orchestrates one voice turn from audio input to final payload
- `tests/openai-voice-service.test.js` - unit tests for OpenAI request/response normalization
- `tests/voice-action-executor.test.js` - unit tests for action whitelist and execution
- `tests/voice-turn-controller.test.js` - integration-style tests for one full voice turn

**Modify:**
- `preload.js` - expose `submitVoiceTurn()` and wire the controller into the renderer-safe bridge
- `ui/renderer.js` - replace Web Speech API recognition flow with `MediaRecorder` turn capture and preload submission
- `ui/index.html` - keep voice panel IDs and update helper copy for press-to-talk behavior
- `tests/preload.test.js` - add voice bridge expectations
- `tests/renderer-console.test.js` - replace current local voice tests with recorder/submission flow
- `tests/run-tests.js` - register new test files

**Verify:**
- `main.js` - current microphone permission handler remains sufficient for the renderer capture flow

---

## Chunk 1: Voice Backend Core

### Task 1: Add failing tests for safe voice action execution

**Files:**
- Create: `tests/voice-action-executor.test.js`
- Modify: `tests/run-tests.js`

- [ ] **Step 1: Write the failing executor test**

Use a test like:

```js
const assert = require("node:assert/strict");

module.exports = async function testVoiceActionExecutor() {
  const { createVoiceActionExecutor } = require("../services/voiceActionExecutor.js");
  let started = 0;
  let stopped = 0;
  let emotion = "放松";
  const executor = createVoiceActionExecutor({
    therapyApi: {
      startTherapy() {
        started += 1;
        return "running";
      },
      stopTherapy() {
        stopped += 1;
        return "idle";
      }
    },
    emotionApi: {
      setEmotion(nextEmotion) {
        emotion = nextEmotion;
        return emotion;
      }
    }
  });

  assert.deepEqual(await executor.execute({ type: "start_therapy" }), {
    ok: true,
    executed: "start_therapy",
    result: "running"
  });
  assert.equal(started, 1);
  assert.deepEqual(await executor.execute({ type: "shell", command: "calc.exe" }), {
    ok: false,
    executed: "none",
    reason: "unsupported-action"
  });
};
```

- [ ] **Step 2: Register the new test in `tests/run-tests.js`**

Add:

```js
{
  name: "voice action executor only allows safe actions",
  file: "./voice-action-executor.test.js"
}
```

- [ ] **Step 3: Run the new test to verify failure**

Run:

```bash
node -e "Promise.resolve(require('./tests/voice-action-executor.test.js')()).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: FAIL because `../services/voiceActionExecutor.js` does not exist yet.

### Task 2: Implement the voice action executor

**Files:**
- Create: `services/voiceActionExecutor.js`
- Test: `tests/voice-action-executor.test.js`

- [ ] **Step 1: Write the minimal executor implementation**

Start with:

```js
const SUPPORTED_ACTIONS = new Set([
  "none",
  "start_therapy",
  "stop_therapy",
  "set_emotion_anxious",
  "set_emotion_relaxed",
  "set_emotion_fatigued",
  "play_music",
  "pause_music"
]);

function createVoiceActionExecutor({ therapyApi, emotionApi } = {}) {
  async function execute(action = { type: "none" }) {
    if (!SUPPORTED_ACTIONS.has(action.type)) {
      return { ok: false, executed: "none", reason: "unsupported-action" };
    }
    // map safe actions here
  }

  return { execute };
}

module.exports = { SUPPORTED_ACTIONS, createVoiceActionExecutor };
```

- [ ] **Step 2: Keep playback actions non-executing in this file**

Return a validated pass-through shape for:

```js
{ ok: true, executed: "play_music", deferred: true }
```

and

```js
{ ok: true, executed: "pause_music", deferred: true }
```

because the actual audio elements live in the renderer.

- [ ] **Step 3: Run the executor test to verify it passes**

Run:

```bash
node -e "Promise.resolve(require('./tests/voice-action-executor.test.js')()).then(()=>console.log('PASS voice-action-executor')).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: PASS.

### Task 3: Add failing tests for the OpenAI voice service

**Files:**
- Create: `tests/openai-voice-service.test.js`
- Modify: `tests/run-tests.js`

- [ ] **Step 1: Write the failing OpenAI service test**

Use a fetch-stubbed test like:

```js
const assert = require("node:assert/strict");

module.exports = async function testOpenAiVoiceService() {
  const requests = [];
  const { createOpenAiVoiceService } = require("../services/openaiVoiceService.js");
  const service = createOpenAiVoiceService({
    apiKey: "test-key",
    fetch: async (url, options) => {
      requests.push({ url, options });
      if (String(url).includes("/audio/transcriptions")) {
        return { ok: true, json: async () => ({ text: "开始疗程" }) };
      }
      if (String(url).includes("/responses")) {
        return {
          ok: true,
          json: async () => ({
            output_text: "{\"intent\":\"start_therapy\",\"action\":{\"type\":\"start_therapy\"},\"reply\":\"已开始疗程。\"}"
          })
        };
      }
      return {
        ok: true,
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer
      };
    }
  });

  assert.equal(await service.transcribe(Buffer.from([1, 2, 3])), "开始疗程");
  assert.deepEqual(await service.generateTurn({ transcript: "开始疗程", context: {} }), {
    intent: "start_therapy",
    action: { type: "start_therapy" },
    reply: "已开始疗程。"
  });
  const audio = await service.synthesizeReply("已开始疗程。");
  assert.equal(audio.byteLength, 3);
};
```

- [ ] **Step 2: Register the new test in `tests/run-tests.js`**

Add:

```js
{
  name: "openai voice service normalizes provider responses",
  file: "./openai-voice-service.test.js"
}
```

- [ ] **Step 3: Run the new test to verify failure**

Run:

```bash
node -e "Promise.resolve(require('./tests/openai-voice-service.test.js')()).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: FAIL because `../services/openaiVoiceService.js` does not exist yet.

### Task 4: Implement the OpenAI voice service

**Files:**
- Create: `services/openaiVoiceService.js`
- Test: `tests/openai-voice-service.test.js`

- [ ] **Step 1: Implement service construction with dependency injection**

Start with:

```js
function createOpenAiVoiceService({
  apiKey = process.env.OPENAI_API_KEY,
  fetch: fetchImpl = fetch,
  baseUrl = "https://api.openai.com/v1"
} = {}) {
  if (!apiKey) {
    throw new Error("missing-openai-api-key");
  }
  // return transcribe / generateTurn / synthesizeReply
}
```

- [ ] **Step 2: Implement transcription and text-generation helpers**

Require:

- transcription via `gpt-4o-mini-transcribe`
- text decision via `gpt-5-mini`
- TTS via `gpt-4o-mini-tts`

The text-generation helper must parse only the expected JSON contract and throw a safe parse error on malformed output.

- [ ] **Step 3: Run the OpenAI service test to verify it passes**

Run:

```bash
node -e "Promise.resolve(require('./tests/openai-voice-service.test.js')()).then(()=>console.log('PASS openai-voice-service')).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: PASS.

### Task 5: Add failing tests for one full voice turn

**Files:**
- Create: `tests/voice-turn-controller.test.js`
- Modify: `tests/run-tests.js`

- [ ] **Step 1: Write the failing controller test**

Use a test like:

```js
const assert = require("node:assert/strict");

module.exports = async function testVoiceTurnController() {
  const { createVoiceTurnController } = require("../services/voiceTurnController.js");
  const controller = createVoiceTurnController({
    openAiVoiceService: {
      async transcribe() {
        return "开始疗程";
      },
      async generateTurn() {
        return {
          intent: "start_therapy",
          action: { type: "start_therapy" },
          reply: "已开始疗程，先跟着节奏慢慢呼吸。"
        };
      },
      async synthesizeReply() {
        return Buffer.from([1, 2, 3, 4]);
      }
    },
    actionExecutor: {
      async execute(action) {
        return { ok: true, executed: action.type, result: "running" };
      }
    },
    getContext() {
      return {
        status: "idle",
        emotion: "放松",
        sessionSnapshot: { phase: "准备阶段" },
        therapyPlan: { music: "平静音乐" },
        playbackState: "stopped"
      };
    }
  });

  const result = await controller.submitVoiceTurn(Buffer.from([9, 9, 9]));
  assert.equal(result.transcript, "开始疗程");
  assert.equal(result.action.type, "start_therapy");
  assert.equal(result.execution.executed, "start_therapy");
  assert.equal(result.replyText, "已开始疗程，先跟着节奏慢慢呼吸。");
  assert.equal(result.replyAudio.byteLength, 4);
};
```

- [ ] **Step 2: Register the new test in `tests/run-tests.js`**

Add:

```js
{
  name: "voice turn controller completes one full voice turn",
  file: "./voice-turn-controller.test.js"
}
```

- [ ] **Step 3: Run the new test to verify failure**

Run:

```bash
node -e "Promise.resolve(require('./tests/voice-turn-controller.test.js')()).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: FAIL because `../services/voiceTurnController.js` does not exist yet.

### Task 6: Implement the voice turn controller

**Files:**
- Create: `services/voiceTurnController.js`
- Test: `tests/voice-turn-controller.test.js`

- [ ] **Step 1: Implement the controller shell**

Start with:

```js
function createVoiceTurnController({
  openAiVoiceService,
  actionExecutor,
  getContext
} = {}) {
  async function submitVoiceTurn(audioBuffer) {
    const transcript = await openAiVoiceService.transcribe(audioBuffer);
    const context = getContext();
    const turn = await openAiVoiceService.generateTurn({ transcript, context });
    const execution = await actionExecutor.execute(turn.action);
    const replyAudio = await openAiVoiceService.synthesizeReply(turn.reply);
    return {
      transcript,
      intent: turn.intent,
      action: turn.action,
      execution,
      replyText: turn.reply,
      replyAudio
    };
  }

  return { submitVoiceTurn };
}
```

- [ ] **Step 2: Add fallback handling before moving on**

Handle:

- missing/empty transcript
- malformed model action payload
- action executor failure
- TTS failure that still returns `replyText`

- [ ] **Step 3: Run the controller test to verify it passes**

Run:

```bash
node -e "Promise.resolve(require('./tests/voice-turn-controller.test.js')()).then(()=>console.log('PASS voice-turn-controller')).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: PASS.

## Chunk 2: Preload Bridge

### Task 7: Add failing preload tests for the voice-turn bridge

**Files:**
- Modify: `tests/preload.test.js`

- [ ] **Step 1: Add a failing voice bridge expectation**

Extend the existing preload test to require:

```js
let submittedAudio = null;
const api = createApi(
  fakeAgent,
  fakeEmotion,
  fakePlanner,
  {
    async submitVoiceTurn(audioBuffer) {
      submittedAudio = audioBuffer;
      return {
        transcript: "开始疗程",
        action: { type: "start_therapy" },
        execution: { ok: true, executed: "start_therapy" },
        replyText: "已开始疗程。",
        replyAudio: Buffer.from([1, 2, 3])
      };
    }
  }
);

assert.equal(typeof api.submitVoiceTurn, "function");
const result = await api.submitVoiceTurn(Buffer.from([1, 2]));
assert.equal(submittedAudio.length, 2);
assert.equal(result.replyText, "已开始疗程。");
```

- [ ] **Step 2: Run the preload test to verify failure**

Run:

```bash
node -e "Promise.resolve(require('./tests/preload.test.js')()).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: FAIL because `createApi()` does not yet expose `submitVoiceTurn`.

### Task 8: Implement the preload voice bridge

**Files:**
- Modify: `preload.js`
- Test: `tests/preload.test.js`

- [ ] **Step 1: Construct the voice controller inside `createApi()`**

Inject a controller dependency:

```js
function createApi(agent, emotion, planner, voiceController = createVoiceTurnController(...)) {
  return {
    // existing API
    async submitVoiceTurn(audioBuffer) {
      return voiceController.submitVoiceTurn(audioBuffer);
    }
  };
}
```

- [ ] **Step 2: Build `getContext()` from existing local state providers**

Use:

- `agent.getCurrentStatus()`
- `getSessionSnapshot()`
- `getEmotion()`
- `getTherapyPlan()`

This keeps the voice controller’s context aligned with current UI state.

- [ ] **Step 3: Run the preload test to verify it passes**

Run:

```bash
node -e "Promise.resolve(require('./tests/preload.test.js')()).then(()=>console.log('PASS preload')).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: PASS.

## Chunk 3: Renderer Voice Turn UI

### Task 9: Add failing renderer tests for press-to-talk capture flow

**Files:**
- Modify: `tests/renderer-console.test.js`

- [ ] **Step 1: Replace the current local speech-recognition path with a recorder/submission test**

Require behavior like:

```js
let submittedVoiceBlob = null;
const mediaRecorderEvents = {};
function FakeMediaRecorder() {
  return {
    startCalls: 0,
    stopCalls: 0,
    addEventListener(name, handler) {
      mediaRecorderEvents[name] = handler;
    },
    start() {
      this.startCalls += 1;
    },
    stop() {
      this.stopCalls += 1;
      mediaRecorderEvents.dataavailable({ data: { arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer } });
      mediaRecorderEvents.stop();
    }
  };
}

bindVoiceUi({
  voiceButton,
  voiceStatusNode,
  voiceTranscriptNode,
  voiceReplyNode,
  api: {
    async submitVoiceTurn(audioBuffer) {
      submittedVoiceBlob = audioBuffer;
      return {
        transcript: "开始疗程",
        action: { type: "play_music" },
        execution: { ok: true, executed: "play_music", deferred: true },
        replyText: "已开始音乐。",
        replyAudio: Buffer.from([1, 2, 3])
      };
    }
  },
  playbackController,
  browserApi: {
    mediaDevices: { async getUserMedia() { return fakeStream; } },
    MediaRecorder: FakeMediaRecorder,
    URL: { createObjectURL() { return "blob:test"; } }
  }
});
```

- [ ] **Step 2: Assert renderer-side playback actions still execute locally**

Require:

- `play_music` triggers `playbackController.play()`
- `pause_music` triggers `playbackController.pause()`
- non-playback actions do not duplicate local side effects

- [ ] **Step 3: Run the renderer test to verify failure**

Run:

```bash
node -e "Promise.resolve(require('./tests/renderer-console.test.js')()).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: FAIL because `bindVoiceUi()` still depends on local `SpeechRecognition`.

### Task 10: Implement the renderer-side voice turn flow

**Files:**
- Modify: `ui/renderer.js`
- Modify: `ui/index.html`
- Test: `tests/renderer-console.test.js`
- Test: `tests/index-html-console.test.js`

- [ ] **Step 1: Replace speech recognition with `MediaRecorder`**

Implement the new voice entry points:

```js
async function startVoiceCapture() {
  const stream = await browserApi.mediaDevices.getUserMedia({ audio: true });
  const recorder = new browserApi.MediaRecorder(stream);
  // collect chunks and finalize one utterance
}
```

- [ ] **Step 2: Submit audio to `api.submitVoiceTurn()` and render result state**

Render:

- `录音中`
- `识别中`
- `处理中`
- `已响应`

and update:

- `voice-transcript`
- `voice-reply`

- [ ] **Step 3: Apply playback-only actions locally**

Handle:

```js
if (result.action.type === "play_music") {
  await playbackController.play();
}
```

and:

```js
if (result.action.type === "pause_music") {
  playbackController.pause();
}
```

- [ ] **Step 4: Play reply audio from returned bytes**

Use a browser-safe conversion path:

```js
const blob = new Blob([replyAudio], { type: "audio/mpeg" });
const url = browserApi.URL.createObjectURL(blob);
replyAudioElement.src = url;
await replyAudioElement.play();
```

- [ ] **Step 5: Update `ui/index.html` helper copy for press-to-talk**

Keep existing IDs, but change the default hint text so it describes recording one utterance instead of ongoing local speech recognition.

- [ ] **Step 6: Run the renderer and HTML tests to verify they pass**

Run:

```bash
node -e "Promise.resolve(require('./tests/renderer-console.test.js')()).then(()=>console.log('PASS renderer-console')).catch((error)=>{console.error(error);process.exit(1);})"
```

Run:

```bash
node -e "Promise.resolve(require('./tests/index-html-console.test.js')()).then(()=>console.log('PASS index-html-console')).catch((error)=>{console.error(error);process.exit(1);})"
```

Expected: both PASS.

## Chunk 4: Full Verification

### Task 11: Register and run the full suite

**Files:**
- Modify: `tests/run-tests.js`
- Verify: `tests/openai-voice-service.test.js`
- Verify: `tests/voice-action-executor.test.js`
- Verify: `tests/voice-turn-controller.test.js`
- Verify: `tests/preload.test.js`
- Verify: `tests/renderer-console.test.js`

- [ ] **Step 1: Ensure all new tests are in `tests/run-tests.js`**

The final list must include:

- `voice action executor only allows safe actions`
- `openai voice service normalizes provider responses`
- `voice turn controller completes one full voice turn`

- [ ] **Step 2: Run `npm test`**

Run:

```bash
npm test
```

Expected: all legacy tests plus the new voice tests PASS.

- [ ] **Step 3: Run a manual UI smoke check with no API key**

Run:

```bash
npm start
```

Manual expectation:

- the app opens
- pressing the voice button does not crash the UI
- the voice area shows a safe failure such as missing API key or unavailable service

- [ ] **Step 4: Run a manual UI smoke check with a valid `OPENAI_API_KEY`**

Manual expectation:

- say `开始疗程`
- say `播放音乐`
- say `我有点焦虑`
- transcript, action, and reply all update visibly

## Notes

- This workspace is not a Git repository, so commit steps are omitted.
- The harness does not expose subagents unless the user explicitly asks for delegation, so plan review is local manual review here.
- The current `main.js` microphone permission work is already present; implementation should reuse it and only change `main.js` if a concrete gap appears during TDD.
- Playback actions are validated in backend orchestration but executed in the renderer because the actual audio element and fallback ambient playback live there.

