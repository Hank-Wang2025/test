/**
 * ReportGenerator - 疗愈报告生成器
 * 负责生成、序列化、反序列化和持久化疗愈报告
 */

const fs = require("fs");
const path = require("path");

// 报告存储目录
const REPORTS_DIR = path.join(process.cwd(), "reports");

/**
 * 根据会话数据生成疗愈报告对象
 * @param {object} sessionData - 会话数据（SessionData 结构）
 * @returns {object} TherapyReport 对象
 */
function generateReport(sessionData) {
  const now = new Date();
  const startTime = sessionData.startTime instanceof Date
    ? sessionData.startTime
    : new Date(sessionData.startTime || now);
  const endTime = sessionData.endTime instanceof Date
    ? sessionData.endTime
    : new Date(sessionData.endTime || now);

  // 计算实际疗程时长（秒）
  const actualDurationSeconds = Math.round((endTime - startTime) / 1000);

  // 提取情绪结果
  const emotionResult = sessionData.emotionResult || {};
  const therapyPlan = sessionData.therapyPlan || {};

  return {
    sessionId: sessionData.sessionId || "",
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    actualDurationSeconds: Math.max(0, actualDurationSeconds),
    earlyTermination: Boolean(sessionData.earlyTermination),
    emotion: {
      type: emotionResult.type || "",
      confidence: typeof emotionResult.confidence === "number"
        ? emotionResult.confidence
        : 0
    },
    therapyPlan: {
      massageLevel: therapyPlan.massageLevel || therapyPlan.massage_level || "",
      musicType: therapyPlan.musicType || therapyPlan.music || "",
      aromaType: therapyPlan.aromaType || therapyPlan.aroma || "",
      plannedDurationMinutes: therapyPlan.plannedDurationMinutes || therapyPlan.duration || 0
    },
    deviceLog: Array.isArray(sessionData.deviceStatusLog)
      ? sessionData.deviceStatusLog
      : [],
    reportGeneratedAt: now.toISOString()
  };
}

/**
 * 将疗愈报告序列化为 JSON 字符串
 * @param {object} report - TherapyReport 对象
 * @returns {string} 合法的 JSON 字符串
 */
function serializeReport(report) {
  return JSON.stringify(report, null, 2);
}

/**
 * 将 JSON 字符串解析还原为 TherapyReport 对象
 * 非法 JSON 时抛出含错误描述的异常
 * @param {string} json - JSON 字符串
 * @returns {object} TherapyReport 对象
 */
function deserializeReport(json) {
  if (typeof json !== "string") {
    throw new Error(
      `反序列化失败：输入必须为字符串，实际类型为 ${typeof json}`
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch (err) {
    throw new Error(
      `反序列化失败：JSON 格式非法 —— ${err.message}`
    );
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(
      "反序列化失败：JSON 解析结果不是有效的对象"
    );
  }

  return parsed;
}

/**
 * 将疗愈报告写入文件
 * 文件名格式：{sessionId}_{timestamp}.json
 * @param {object} report - TherapyReport 对象
 * @returns {Promise<string>} 文件路径
 */
async function saveReport(report) {
  // 确保报告目录存在
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }

  // 生成文件名：sessionId + reportGeneratedAt 时间戳（去除特殊字符）
  const timestamp = (report.reportGeneratedAt || new Date().toISOString())
    .replace(/[:.]/g, "-");
  const sessionId = report.sessionId || "unknown";
  const fileName = `${sessionId}_${timestamp}.json`;
  const filePath = path.join(REPORTS_DIR, fileName);

  const json = serializeReport(report);

  await fs.promises.writeFile(filePath, json, "utf-8");

  return filePath;
}

module.exports = {
  generateReport,
  serializeReport,
  deserializeReport,
  saveReport,
  REPORTS_DIR
};
