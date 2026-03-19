const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_TRANSCRIPTION_MODEL = "gpt-4o-mini-transcribe";
const DEFAULT_TEXT_MODEL = "gpt-5-mini";
const DEFAULT_TTS_MODEL = "gpt-4o-mini-tts";
const DEFAULT_TTS_VOICE = "alloy";

function getGlobalFetch() {
  if (typeof fetch !== "function") {
    throw new Error("missing-fetch");
  }

  return fetch;
}

function buildHeaders(apiKey, extraHeaders = {}) {
  return {
    Authorization: `Bearer ${apiKey}`,
    ...extraHeaders
  };
}

function buildMultipartAudioBody(audioBuffer, filename = "voice-turn.webm") {
  if (typeof FormData === "undefined" || typeof Blob === "undefined") {
    throw new Error("missing-formdata-support");
  }

  const formData = new FormData();
  formData.append("file", new Blob([audioBuffer]), filename);
  formData.append("model", DEFAULT_TRANSCRIPTION_MODEL);
  return formData;
}

async function parseJsonResponse(response) {
  if (!response.ok) {
    throw new Error(`openai-request-failed:${response.status || "unknown"}`);
  }

  return response.json();
}

function parseTurnPayload(payload = {}) {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return JSON.parse(payload.output_text);
  }

  const outputItem = Array.isArray(payload.output) ? payload.output[0] : null;
  const contentItem =
    outputItem && Array.isArray(outputItem.content) ? outputItem.content[0] : null;
  const candidateText =
    contentItem &&
    (contentItem.text ||
      contentItem.output_text ||
      contentItem.value);

  if (typeof candidateText === "string" && candidateText.trim()) {
    return JSON.parse(candidateText);
  }

  throw new Error("invalid-openai-turn-payload");
}

function createOpenAiVoiceService({
  apiKey = process.env.OPENAI_API_KEY,
  fetch: fetchImpl = getGlobalFetch(),
  baseUrl = DEFAULT_BASE_URL
} = {}) {
  if (!apiKey) {
    throw new Error("missing-openai-api-key");
  }

  async function transcribe(audioBuffer) {
    const response = await fetchImpl(`${baseUrl}/audio/transcriptions`, {
      method: "POST",
      headers: buildHeaders(apiKey),
      body: buildMultipartAudioBody(audioBuffer)
    });
    const payload = await parseJsonResponse(response);
    return payload.text || "";
  }

  async function generateTurn({ transcript, context }) {
    const response = await fetchImpl(`${baseUrl}/responses`, {
      method: "POST",
      headers: buildHeaders(apiKey, {
        "Content-Type": "application/json"
      }),
      body: JSON.stringify({
        model: DEFAULT_TEXT_MODEL,
        input: [
          {
            role: "system",
            content:
              "You are a calm therapy console assistant. Return only JSON with intent, action, and reply. Allowed action types: none, start_therapy, stop_therapy, play_music, pause_music, set_emotion_anxious, set_emotion_relaxed, set_emotion_fatigued, set_emotion_happy, set_emotion_urgent."
          },
          {
            role: "user",
            content: JSON.stringify({
              transcript,
              context
            })
          }
        ]
      })
    });
    const payload = await parseJsonResponse(response);
    return parseTurnPayload(payload);
  }

  async function synthesizeReply(replyText) {
    const response = await fetchImpl(`${baseUrl}/audio/speech`, {
      method: "POST",
      headers: buildHeaders(apiKey, {
        "Content-Type": "application/json"
      }),
      body: JSON.stringify({
        model: DEFAULT_TTS_MODEL,
        voice: DEFAULT_TTS_VOICE,
        input: replyText
      })
    });

    if (!response.ok) {
      throw new Error(`openai-request-failed:${response.status || "unknown"}`);
    }

    return Buffer.from(await response.arrayBuffer());
  }

  return {
    generateTurn,
    synthesizeReply,
    transcribe
  };
}

module.exports = {
  DEFAULT_BASE_URL,
  DEFAULT_TEXT_MODEL,
  DEFAULT_TRANSCRIPTION_MODEL,
  DEFAULT_TTS_MODEL,
  DEFAULT_TTS_VOICE,
  createOpenAiVoiceService,
  parseTurnPayload
};
