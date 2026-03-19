# OpenAI Voice Turn Design

**Date:** 2026-03-18  
**Project Root:** `D:\test`

## Goal

Add an OpenAI-backed voice companion to the Electron therapy console so the user can press a voice button, speak one utterance, and receive:

- recognized text
- a natural spoken reply
- a safe, structured local action when appropriate

This version is explicitly **half-duplex**: one press, one utterance, one reply.

## Scope

This change will add or update:

- `ui/index.html`
- `ui/renderer.js`
- `preload.js`
- `main.js`
- `services/openaiVoiceService.js`
- `services/voiceTurnController.js`
- `services/voiceActionExecutor.js`
- console-focused tests

This change will support:

- microphone capture for a single voice turn
- upload of captured audio from renderer to local Node/Electron code
- OpenAI transcription, structured intent/action generation, and TTS reply synthesis
- local execution of a small action whitelist
- visible transcript, reply text, and voice state in the UI

This change will not add:

- always-on listening
- barge-in or interruptible duplex conversation
- arbitrary tool execution from model output
- cloud persistence of voice logs
- user account or multi-user session management

## Product Decision

The interaction mode is:

- `press once to talk`
- `release or press again to stop`
- process one utterance
- execute at most one safe local action
- play one spoken reply

This is intentionally narrower than full realtime conversation. The application already coordinates therapy state, emotion state, and music playback. A half-duplex voice turn is the lowest-risk way to add voice control without introducing unstable conversational timing, repeated actions, or unclear UI state.

## Recommended OpenAI Architecture

Use a **three-stage local orchestration flow** instead of direct browser-to-model realtime streaming:

1. Transcription: `gpt-4o-mini-transcribe`
2. Text reasoning and action selection: `gpt-5-mini`
3. Speech synthesis: `gpt-4o-mini-tts`

Why this is the recommended path:

- it matches the approved half-duplex interaction
- it keeps action execution fully local and inspectable
- it isolates failure modes by stage
- it is easier to test than a direct realtime voice session

The design intentionally avoids making the renderer talk directly to OpenAI. The renderer stays thin; local Node-side services own API communication, action validation, and orchestration.

## External References

This design is aligned to current official OpenAI docs:

- Realtime API browser guidance recommends `WebRTC` for browser voice cases, but that is not the chosen first implementation here because the product requirement is half-duplex, not continuous conversation
- `gpt-realtime-1.5` is the current best voice model for audio in and audio out, but is reserved as a future upgrade path
- `gpt-4o-mini-transcribe` is used for STT
- `gpt-4o-mini-tts` is used for TTS

## High-Level Architecture

The system is split into five bounded modules:

### 1. Renderer Voice UI

Lives in `ui/renderer.js` and `ui/index.html`.

Responsibilities:

- display voice button and status
- capture one audio turn from the microphone
- submit captured audio through preload
- render transcript, reply text, and error states
- play returned reply audio

Non-responsibilities:

- no OpenAI API calls
- no therapy action decisions
- no direct Node access

### 2. Preload Voice Bridge

Lives in `preload.js`.

Responsibilities:

- expose a narrow, safe voice API to the renderer
- convert renderer-friendly payloads into calls to local Node-side services
- emit state updates back to the renderer when needed

Expected public surface:

- `submitVoiceTurn(audioPayload)`
- `subscribeVoiceState(listener)` if live state updates are needed

### 3. OpenAI Voice Service

Lives in `services/openaiVoiceService.js`.

Responsibilities:

- call OpenAI transcription
- call OpenAI text reasoning
- call OpenAI TTS
- normalize raw provider responses into stable local shapes

Non-responsibilities:

- no UI updates
- no local therapy state mutation
- no direct renderer coupling

### 4. Voice Turn Controller

Lives in `services/voiceTurnController.js`.

Responsibilities:

- orchestrate one complete voice turn
- fetch current local app context
- call transcription
- build the model prompt and request structured output
- invoke action execution through a separate executor
- request reply audio after the text reply is finalized

This is the main orchestration boundary for one user utterance.

### 5. Voice Action Executor

Lives in `services/voiceActionExecutor.js`.

Responsibilities:

- validate requested action against a fixed whitelist
- map safe actions to existing local APIs
- return execution results without exposing arbitrary command execution

This file is the security boundary between model output and local side effects.

## Data Flow

One complete voice turn flows like this:

1. User presses the voice button
2. Renderer captures microphone input for one utterance
3. Renderer sends audio data through preload
4. `voiceTurnController` receives the audio payload
5. `openaiVoiceService.transcribe()` returns transcript text
6. `voiceTurnController` gathers current local context:
   - therapy status
   - session phase
   - playback state
   - current emotion
   - current therapy plan
7. `openaiVoiceService.generateTurn()` returns structured JSON with:
   - `intent`
   - `action`
   - `reply`
8. `voiceActionExecutor.execute()` validates and runs the action
9. `openaiVoiceService.synthesizeReply()` returns reply audio
10. Renderer shows:
    - recognized text
    - action outcome
    - reply text
11. Renderer plays reply audio

## Structured Output Contract

The text model must not return free-form action instructions. It must return a constrained object.

Expected response shape:

```json
{
  "intent": "start_therapy",
  "action": {
    "type": "start_therapy"
  },
  "reply": "已开始疗程，先跟着节奏慢慢呼吸。"
}
```

Allowed action values:

- `none`
- `start_therapy`
- `stop_therapy`
- `play_music`
- `pause_music`
- `set_emotion_anxious`
- `set_emotion_relaxed`
- `set_emotion_fatigued`

Any unknown action must be treated as `none`.

## Prompting Rules

The model prompt for action generation must make these constraints explicit:

- it is operating inside a local therapy console
- it may only choose from the allowed action set
- if the utterance is ambiguous, it should choose `none`
- it should prefer a calm, brief, supportive reply
- it should not invent device state or promise actions that were not executed

The text model should receive current local context as structured fields, not as loosely formatted prose.

## UI Behavior

The visible voice area should show:

- current voice state
- recognized transcript
- latest reply text
- whether the current turn failed

Suggested state sequence:

- `待命中`
- `录音中`
- `识别中`
- `处理中`
- `已响应`
- `麦克风不可用`
- `转写失败`
- `回复失败`

Only one voice turn should be active at a time.

If a user tries to start another turn while the current one is still processing, the UI should ignore the second request or show a brief busy state.

## Error Handling

Failures are handled per stage.

### Microphone Failure

- Do not submit any request
- Show `麦克风不可用`
- Do not mutate therapy state

### Transcription Failure

- Show a retryable error
- Preserve prior therapy state
- Do not execute any action

### Text Reasoning Failure

- Do not execute any action
- Return a safe fallback reply such as `我暂时没理解，请再说一次`
- TTS may still synthesize the fallback reply if available

### TTS Failure

- Still render the reply text
- Skip reply audio playback
- Do not mark the turn as a therapy failure

### Action Execution Failure

- The reply text must not claim success if the action failed
- The execution result should be reflected in the final displayed state
- Unknown or invalid actions must be ignored safely

## Security and Safety Constraints

Model output must never map directly to arbitrary local commands.

Required protections:

- strict action whitelist
- strict parameter enum validation
- no shell execution from model output
- no filesystem mutation from model output
- no external URL opening from model output
- no hidden actions outside the declared schema

The OpenAI API key must remain on the local Node/Electron side and must not be exposed to the renderer.

## Configuration

Expected environment variable:

- `OPENAI_API_KEY`

Optional future config:

- model overrides for STT, text, and TTS
- reply voice selection
- timeout tuning

This first version should keep configuration minimal.

## Testing Strategy

### Unit Tests

Cover:

- transcript to structured action mapping
- whitelist enforcement
- fallback behavior on invalid model output
- response shaping for the renderer

### Integration Tests

Cover:

- one full voice turn from audio submission to final result object
- successful action execution for allowed actions
- no-op behavior for invalid actions
- TTS failure preserving reply text

### Renderer Tests

Cover:

- voice state changes in the UI
- transcript and reply rendering
- busy-state behavior during processing
- playback of returned reply audio

### Manual Verification

Minimum acceptance scenarios:

- say `开始疗程`
- say `停止疗程`
- say `播放音乐`
- say `暂停音乐`
- say `我有点焦虑`
- deny microphone permission
- run with missing or invalid `OPENAI_API_KEY`

## Migration Path

This design keeps a clean upgrade path to OpenAI realtime voice in the future.

If later we want:

- continuous listening
- interruption support
- lower latency speech-to-speech conversation

then the current boundaries still help:

- `renderer voice ui` can swap capture mode
- `voiceTurnController` can be replaced by a session controller
- `voiceActionExecutor` can remain unchanged

The action safety boundary should survive any future migration to `Realtime API`.

## Environment Notes

- This workspace is not a Git repository, so commit steps are omitted.
- The current session can write the spec locally, but cannot rely on Git history.
- The current developer constraints do not permit spawning review subagents unless the user explicitly asks for delegation, so spec review in this session is local manual review only.

