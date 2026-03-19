function createVoiceTurnController({
  openAiVoiceService,
  actionExecutor,
  getContext = function getContext() {
    return {};
  }
} = {}) {
  async function submitVoiceTurn(audioBuffer, contextOverrides = {}) {
    const transcript = await openAiVoiceService.transcribe(audioBuffer);

    if (!transcript || !String(transcript).trim()) {
      return {
        transcript: "",
        intent: "none",
        action: { type: "none" },
        execution: {
          ok: false,
          executed: "none",
          reason: "empty-transcript"
        },
        replyText: "我暂时没听清，请再说一次。",
        replyAudio: null
      };
    }

    let turn;

    try {
      turn = await openAiVoiceService.generateTurn({
        transcript,
        context: getContext(contextOverrides)
      });
    } catch (error) {
      turn = {
        intent: "none",
        action: { type: "none" },
        reply: "我暂时没理解，请再说一次。"
      };
    }

    const safeAction =
      turn &&
      turn.action &&
      typeof turn.action.type === "string"
        ? turn.action
        : { type: "none" };

    let execution;

    try {
      execution = await actionExecutor.execute(safeAction);
    } catch (error) {
      execution = {
        ok: false,
        executed: "none",
        reason: "action-execution-failed"
      };
    }

    let replyAudio = null;

    try {
      replyAudio = await openAiVoiceService.synthesizeReply(turn.reply);
    } catch (error) {
      replyAudio = null;
    }

    return {
      transcript,
      intent: turn.intent || "none",
      action: safeAction,
      execution,
      replyText: turn.reply || "我暂时没理解，请再说一次。",
      replyAudio
    };
  }

  return {
    submitVoiceTurn
  };
}

module.exports = {
  createVoiceTurnController
};
