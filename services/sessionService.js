const VALID_STATUSES = new Set(["idle", "running"]);

let currentStatus = "idle";

function normalizeStatus(nextStatus) {
  return VALID_STATUSES.has(nextStatus) ? nextStatus : "idle";
}

function getStatus() {
  return currentStatus;
}

function setStatus(nextStatus) {
  currentStatus = normalizeStatus(nextStatus);
  return currentStatus;
}

function resetStatus() {
  currentStatus = "idle";
  return currentStatus;
}

module.exports = {
  getStatus,
  normalizeStatus,
  resetStatus,
  setStatus
};
