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

  assert.deepEqual(await executor.execute({ type: "stop_therapy" }), {
    ok: true,
    executed: "stop_therapy",
    result: "idle"
  });
  assert.equal(stopped, 1);

  assert.deepEqual(
    await executor.execute({ type: "set_emotion_anxious" }),
    {
      ok: true,
      executed: "set_emotion_anxious",
      result: "焦虑"
    }
  );
  assert.equal(emotion, "焦虑");

  assert.deepEqual(
    await executor.execute({ type: "set_emotion_happy" }),
    {
      ok: true,
      executed: "set_emotion_happy",
      result: "开心"
    }
  );
  assert.equal(emotion, "开心");

  assert.deepEqual(
    await executor.execute({ type: "set_emotion_urgent" }),
    {
      ok: true,
      executed: "set_emotion_urgent",
      result: "着急"
    }
  );
  assert.equal(emotion, "着急");

  assert.deepEqual(
    await executor.execute({ type: "set_emotion_relaxed" }),
    {
      ok: true,
      executed: "set_emotion_relaxed",
      result: "开心"
    }
  );
  assert.equal(emotion, "开心");

  assert.deepEqual(
    await executor.execute({ type: "set_emotion_fatigued" }),
    {
      ok: true,
      executed: "set_emotion_fatigued",
      result: "疲惫"
    }
  );
  assert.equal(emotion, "疲惫");

  assert.deepEqual(await executor.execute({ type: "play_music" }), {
    ok: true,
    executed: "play_music",
    deferred: true
  });

  assert.deepEqual(await executor.execute({ type: "shell", command: "calc.exe" }), {
    ok: false,
    executed: "none",
    reason: "unsupported-action"
  });
};
