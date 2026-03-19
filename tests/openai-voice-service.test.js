const assert = require("node:assert/strict");

module.exports = async function testOpenAiVoiceService() {
  const requests = [];
  const { createOpenAiVoiceService } = require("../services/openaiVoiceService.js");
  const service = createOpenAiVoiceService({
    apiKey: "test-key",
    fetch: async (url, options) => {
      requests.push({ url, options });

      if (String(url).includes("/audio/transcriptions")) {
        return {
          ok: true,
          json: async () => ({ text: "开始疗程" })
        };
      }

      if (String(url).includes("/responses")) {
        return {
          ok: true,
          json: async () => ({
            output_text:
              "{\"intent\":\"start_therapy\",\"action\":{\"type\":\"start_therapy\"},\"reply\":\"已开始疗程。\"}"
          })
        };
      }

      if (String(url).includes("/audio/speech")) {
        return {
          ok: true,
          arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer
        };
      }

      throw new Error(`Unexpected URL: ${url}`);
    }
  });

  assert.equal(await service.transcribe(Buffer.from([1, 2, 3])), "开始疗程");
  assert.deepEqual(
    await service.generateTurn({
      transcript: "开始疗程",
      context: {
        emotion: "放松",
        playbackState: "stopped",
        sessionSnapshot: { phase: "准备阶段" },
        therapyPlan: { music: "平静音乐" }
      }
    }),
    {
      intent: "start_therapy",
      action: { type: "start_therapy" },
      reply: "已开始疗程。"
    }
  );

  const audio = await service.synthesizeReply("已开始疗程。");
  assert.equal(audio.byteLength, 3);
  assert.equal(requests.length, 3);
};
