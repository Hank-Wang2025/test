const DEFAULT_EMOTION = "\u75b2\u60eb";
const SUPPORTED_EMOTIONS = new Set([
  "\u5f00\u5fc3",
  "\u7126\u8651",
  "\u7740\u6025",
  "\u75b2\u60eb"
]);

let currentEmotion = DEFAULT_EMOTION;
const listeners = new Set();

function normalizeEmotion(nextEmotion, fallbackEmotion = currentEmotion) {
  return SUPPORTED_EMOTIONS.has(nextEmotion)
    ? nextEmotion
    : fallbackEmotion || "\u75b2\u60eb";
}

function getEmotion() {
  return currentEmotion;
}

function setEmotion(nextEmotion) {
  const normalizedEmotion = normalizeEmotion(nextEmotion);

  if (normalizedEmotion === currentEmotion) {
    return currentEmotion;
  }

  currentEmotion = normalizedEmotion;

  listeners.forEach((listener) => {
    listener(currentEmotion);
  });

  return currentEmotion;
}

function subscribeEmotion(listener) {
  if (typeof listener !== "function") {
    return function noop() {};
  }

  listeners.add(listener);

  return function unsubscribeEmotion() {
    listeners.delete(listener);
  };
}

module.exports = {
  DEFAULT_EMOTION,
  SUPPORTED_EMOTIONS,
  getEmotion,
  normalizeEmotion,
  setEmotion,
  subscribeEmotion
};
