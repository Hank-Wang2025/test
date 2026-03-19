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
  assert.equal(result.intent, "start_therapy");
  assert.deepEqual(result.action, { type: "start_therapy" });
  assert.deepEqual(result.execution, {
    ok: true,
    executed: "start_therapy",
    result: "running"
  });
  assert.equal(result.replyText, "已开始疗程，先跟着节奏慢慢呼吸。");
  assert.equal(result.replyAudio.byteLength, 4);
};
