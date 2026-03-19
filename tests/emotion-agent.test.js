const assert = require("node:assert/strict");

module.exports = function testEmotionAgent() {
  const modulePath = require.resolve("../emotion_agent.js");
  delete require.cache[modulePath];

  const emotionAgent = require("../emotion_agent.js");
  const seenEmotions = [];
  const unsubscribe = emotionAgent.subscribeEmotion((emotion) => {
    seenEmotions.push(emotion);
  });

  // 默认情绪应为"疲惫"
  assert.equal(emotionAgent.getEmotion(), "\u75b2\u60eb");

  // setEmotion 对新情绪集合正常工作
  assert.equal(emotionAgent.setEmotion("\u7126\u8651"), "\u7126\u8651");
  assert.equal(emotionAgent.getEmotion(), "\u7126\u8651");

  assert.equal(emotionAgent.setEmotion("\u5f00\u5fc3"), "\u5f00\u5fc3");
  assert.equal(emotionAgent.getEmotion(), "\u5f00\u5fc3");

  assert.equal(emotionAgent.setEmotion("\u7740\u6025"), "\u7740\u6025");
  assert.equal(emotionAgent.getEmotion(), "\u7740\u6025");

  assert.equal(emotionAgent.setEmotion("\u75b2\u60eb"), "\u75b2\u60eb");
  assert.equal(emotionAgent.getEmotion(), "\u75b2\u60eb");

  // 订阅者收到了所有变更通知
  assert.deepEqual(seenEmotions, ["\u7126\u8651", "\u5f00\u5fc3", "\u7740\u6025", "\u75b2\u60eb"]);

  // 不支持的情绪应回退，不触发通知
  assert.equal(emotionAgent.setEmotion("unexpected"), "\u75b2\u60eb");
  assert.equal(emotionAgent.getEmotion(), "\u75b2\u60eb");
  assert.deepEqual(seenEmotions, ["\u7126\u8651", "\u5f00\u5fc3", "\u7740\u6025", "\u75b2\u60eb"]);

  // 旧情绪"放松"和"疲劳"不再支持
  assert.equal(emotionAgent.setEmotion("\u653e\u677e"), "\u75b2\u60eb");
  assert.equal(emotionAgent.setEmotion("\u75b2\u52b3"), "\u75b2\u60eb");

  unsubscribe();
};
