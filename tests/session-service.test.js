const assert = require("node:assert/strict");

module.exports = function testSessionService() {
  const {
    getStatus,
    setStatus,
    resetStatus
  } = require("../services/sessionService.js");

  resetStatus();
  assert.equal(getStatus(), "idle");
  assert.equal(setStatus("running"), "running");
  assert.equal(getStatus(), "running");
  assert.equal(setStatus("idle"), "idle");
  assert.equal(getStatus(), "idle");
  assert.equal(setStatus("unexpected"), "idle");
  assert.equal(getStatus(), "idle");
};
