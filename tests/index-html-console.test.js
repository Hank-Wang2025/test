const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

module.exports = function testIndexHtmlConsole() {
  const html = fs.readFileSync(
    path.join(__dirname, "..", "ui", "index.html"),
    "utf8"
  );

  assert.match(html, /\u97f3\u4e50\u7597\u6108\u7cfb\u7edf/);
  assert.match(html, /\u7597\u6108\u8fdb\u884c\u4e2d/);
  assert.match(html, /\u8fd0\u884c\u72b6\u6001/);
  assert.match(html, /\u5f53\u524d\u9636\u6bb5/);
  assert.match(html, /\u603b\u4f53\u8fdb\u5ea6/);
  assert.match(html, /\u5269\u4f59\u65f6\u95f4/);
  assert.match(html, /\u97f3\u4e50\u72b6\u6001/);
  assert.match(html, /\u5f85\u673a\u4e2d/);
  assert.match(html, /\u672a\u64ad\u653e/);
  assert.match(html, /id="start-button"/);
  assert.match(html, /id="stop-button"/);
  assert.match(html, /id="emotion-state"/);
  assert.match(html, /id="emotion-anxious-button"/);
  assert.match(html, /id="emotion-relaxed-button"/);
  assert.match(html, /id="emotion-fatigued-button"/);
  assert.match(html, /id="status"/);
  assert.match(html, /id="session-status"/);
  assert.match(html, /id="session-phase"/);
  assert.match(html, /id="session-time"/);
  assert.match(html, /id="session-progress-value"/);
  assert.match(html, /id="session-progress-fill"/);
  assert.match(html, /id="therapy-plan-music"/);
  assert.match(html, /id="therapy-plan-massage"/);
  assert.match(html, /id="therapy-plan-aroma"/);
  assert.match(html, /id="therapy-plan-light"/);
  assert.match(html, /id="playback-button"/);
  assert.match(html, /id="playback-status"/);
  assert.match(html, /id="voice-button"/);
  assert.match(html, /id="voice-status"/);
  assert.match(html, /id="voice-transcript"/);
  assert.match(html, /id="voice-reply"/);
  assert.match(html, /id="voice-reply-audio"/);
  assert.match(html, /id="therapy-audio"/);
  assert.match(html, /\.\.\/music\/test\.mp3/);
  assert.match(html, /\u6309\u4e00\u6b21\u5f00\u59cb\u5f55\u97f3/);
  assert.match(html, /\u518d\u6309\u4e00\u6b21\u7ed3\u675f/);
  assert.match(html, /\u60c5\u7eea\u72b6\u6001/);
  assert.match(html, /\u5f53\u524d\u60c5\u7eea/);
  assert.match(html, /\u7597\u7a0b\u5efa\u8bae/);
  assert.match(html, /\u97f3\u4e50/);
  assert.match(html, /\u6309\u6469/);
  assert.match(html, /\u9999\u85b0/);
  assert.match(html, /\u706f\u5149/);
  assert.match(html, /\u7126\u8651/);
  assert.match(html, /\u653e\u677e/);
  assert.match(html, /\u75b2\u52b3/);
  assert.match(html, /console-controls/);
  assert.match(html, /console-cabin/);
  assert.match(html, /console-details/);
  assert.doesNotMatch(html, /support-panel/);
  assert.match(html, /renderer\.js/);
};
