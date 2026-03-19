/**
 * ReportGenerator 测试
 * 包含单元测试和属性测试（属性 14、15、16、17）
 */

const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

module.exports = async function testReportGenerator() {
  // 动态引入 fast-check（可选依赖）
  let fc;
  try {
    fc = require("fast-check");
  } catch {
    fc = null;
  }

  const {
    generateReport,
    serializeReport,
    deserializeReport,
    saveReport,
    REPORTS_DIR
  } = require("../services/reportGenerator.js");

  // ─── 单元测试 ───────────────────────────────────────────────

  // 基础 generateReport 测试
  const sampleSessionData = {
    sessionId: "test-session-001",
    startTime: new Date("2024-01-01T10:00:00.000Z"),
    endTime: new Date("2024-01-01T10:25:00.000Z"),
    earlyTermination: false,
    emotionResult: { type: "焦虑", confidence: 0.85 },
    therapyPlan: {
      massageLevel: "中低",
      musicType: "冥想音乐",
      aromaType: "檀香",
      plannedDurationMinutes: 25
    },
    deviceStatusLog: [
      { timestamp: "2024-01-01T10:00:30.000Z", device: "massage", status: "running" }
    ],
    conversationLog: []
  };

  const report = generateReport(sampleSessionData);

  // 验证必填字段存在且非空
  assert.ok(report.sessionId, "sessionId 不应为空");
  assert.ok(report.startTime, "startTime 不应为空");
  assert.ok(report.endTime, "endTime 不应为空");
  assert.ok(typeof report.actualDurationSeconds === "number", "actualDurationSeconds 应为数字");
  assert.ok(report.emotion, "emotion 不应为空");
  assert.ok(report.emotion.type, "emotion.type 不应为空");
  assert.ok(typeof report.emotion.confidence === "number", "emotion.confidence 应为数字");
  assert.ok(report.therapyPlan, "therapyPlan 不应为空");
  assert.ok(report.therapyPlan.massageLevel, "therapyPlan.massageLevel 不应为空");
  assert.ok(report.therapyPlan.musicType, "therapyPlan.musicType 不应为空");
  assert.ok(report.therapyPlan.aromaType, "therapyPlan.aromaType 不应为空");
  assert.ok(report.reportGeneratedAt, "reportGeneratedAt 不应为空");

  // 验证时长计算正确（25分钟 = 1500秒）
  assert.equal(report.actualDurationSeconds, 1500);
  assert.equal(report.earlyTermination, false);
  assert.equal(report.emotion.type, "焦虑");
  assert.equal(report.emotion.confidence, 0.85);

  // 序列化测试
  const json = serializeReport(report);
  assert.equal(typeof json, "string", "序列化结果应为字符串");
  // 验证是合法 JSON
  const parsed = JSON.parse(json);
  assert.equal(parsed.sessionId, report.sessionId);

  // 反序列化测试
  const deserialized = deserializeReport(json);
  assert.equal(deserialized.sessionId, report.sessionId);
  assert.equal(deserialized.emotion.type, report.emotion.type);
  assert.equal(deserialized.actualDurationSeconds, report.actualDurationSeconds);

  // 非法 JSON 应抛出异常
  assert.throws(
    () => deserializeReport("{invalid json}"),
    (err) => {
      assert.ok(err.message.includes("反序列化失败"), "错误信息应包含描述");
      return true;
    }
  );

  assert.throws(
    () => deserializeReport("not json at all!!!"),
    (err) => {
      assert.ok(err.message.includes("反序列化失败"), "错误信息应包含描述");
      return true;
    }
  );

  // 非字符串输入应抛出异常
  assert.throws(
    () => deserializeReport(null),
    (err) => {
      assert.ok(err.message.includes("反序列化失败"), "错误信息应包含描述");
      return true;
    }
  );

  // saveReport 测试
  const savedPath = await saveReport(report);
  assert.ok(typeof savedPath === "string", "saveReport 应返回文件路径字符串");
  assert.ok(fs.existsSync(savedPath), "报告文件应已写入磁盘");
  // 验证文件名包含 sessionId 和时间戳
  const fileName = path.basename(savedPath);
  assert.ok(
    fileName.includes(report.sessionId),
    `文件名应包含 sessionId，实际文件名：${fileName}`
  );
  assert.ok(
    fileName.endsWith(".json"),
    "文件名应以 .json 结尾"
  );
  // 清理测试文件
  fs.unlinkSync(savedPath);

  // ─── 属性测试（如果 fast-check 可用）────────────────────────

  if (!fc) {
    // fast-check 不可用时跳过属性测试
    return;
  }

  // 任意合法 SessionData 生成器
  const arbitrarySessionData = () =>
    fc.record({
      sessionId: fc.uuid(),
      startTime: fc.date({ min: new Date("2020-01-01"), max: new Date("2030-01-01") }),
      endTime: fc.date({ min: new Date("2020-01-01"), max: new Date("2030-12-31") }),
      earlyTermination: fc.boolean(),
      emotionResult: fc.record({
        type: fc.constantFrom("开心", "焦虑", "着急", "疲惫"),
        confidence: fc.float({ min: 0, max: 1, noNaN: true })
      }),
      therapyPlan: fc.record({
        massageLevel: fc.constantFrom("低", "中低", "中", "高"),
        musicType: fc.constantFrom("舒缓音乐", "冥想音乐", "轻快音乐", "欢快音乐"),
        aromaType: fc.constantFrom("薰衣草", "檀香", "柠檬", "薄荷"),
        plannedDurationMinutes: fc.integer({ min: 10, max: 60 })
      }),
      deviceStatusLog: fc.array(
        fc.record({
          timestamp: fc.date().map((d) => d.toISOString()),
          device: fc.constantFrom("massage", "light", "aroma"),
          status: fc.string({ minLength: 1, maxLength: 20 })
        }),
        { maxLength: 5 }
      ),
      conversationLog: fc.constant([])
    });

  // 任意合法 TherapyReport 生成器
  const arbitraryTherapyReport = () =>
    fc.record({
      sessionId: fc.uuid(),
      startTime: fc.date({ min: new Date("2020-01-01"), max: new Date("2030-01-01") })
        .map((d) => d.toISOString()),
      endTime: fc.date({ min: new Date("2020-01-01"), max: new Date("2030-12-31") })
        .map((d) => d.toISOString()),
      actualDurationSeconds: fc.integer({ min: 0, max: 7200 }),
      earlyTermination: fc.boolean(),
      emotion: fc.record({
        type: fc.constantFrom("开心", "焦虑", "着急", "疲惫"),
        confidence: fc.float({ min: 0, max: 1, noNaN: true })
      }),
      therapyPlan: fc.record({
        massageLevel: fc.constantFrom("低", "中低", "中", "高"),
        musicType: fc.constantFrom("舒缓音乐", "冥想音乐", "轻快音乐", "欢快音乐"),
        aromaType: fc.constantFrom("薰衣草", "檀香", "柠檬", "薄荷"),
        plannedDurationMinutes: fc.integer({ min: 10, max: 60 })
      }),
      deviceLog: fc.array(
        fc.record({
          timestamp: fc.date().map((d) => d.toISOString()),
          device: fc.constantFrom("massage", "light", "aroma"),
          status: fc.string({ minLength: 1, maxLength: 20 })
        }),
        { maxLength: 5 }
      ),
      reportGeneratedAt: fc.date({ min: new Date("2020-01-01"), max: new Date("2030-12-31") })
        .map((d) => d.toISOString())
    });

  // Feature: massage-chair-therapy-system, Property 14: 报告字段完整性
  fc.assert(
    fc.property(arbitrarySessionData(), (sessionData) => {
      const r = generateReport(sessionData);
      // 所有必填字段必须存在且非空
      return (
        typeof r.sessionId === "string" &&
        typeof r.startTime === "string" && r.startTime.length > 0 &&
        typeof r.endTime === "string" && r.endTime.length > 0 &&
        typeof r.actualDurationSeconds === "number" &&
        r.emotion !== null && r.emotion !== undefined &&
        typeof r.emotion.type === "string" && r.emotion.type.length > 0 &&
        typeof r.emotion.confidence === "number" &&
        r.therapyPlan !== null && r.therapyPlan !== undefined &&
        typeof r.therapyPlan.massageLevel === "string" && r.therapyPlan.massageLevel.length > 0 &&
        typeof r.therapyPlan.musicType === "string" && r.therapyPlan.musicType.length > 0 &&
        typeof r.therapyPlan.aromaType === "string" && r.therapyPlan.aromaType.length > 0 &&
        typeof r.reportGeneratedAt === "string" && r.reportGeneratedAt.length > 0
      );
    }),
    { numRuns: 100 }
  );

  // Feature: massage-chair-therapy-system, Property 15: 报告文件名规范
  await fc.assert(
    fc.asyncProperty(arbitraryTherapyReport(), async (r) => {
      const savedPath = await saveReport(r);
      const fileName = path.basename(savedPath);
      // 文件名必须包含 sessionId 和 reportGeneratedAt 时间戳
      const timestampPart = r.reportGeneratedAt.replace(/[:.]/g, "-");
      const hasSessionId = fileName.includes(r.sessionId);
      const hasTimestamp = fileName.includes(timestampPart);
      // 清理测试文件
      try { fs.unlinkSync(savedPath); } catch { /* 忽略清理错误 */ }
      return hasSessionId && hasTimestamp;
    }),
    { numRuns: 100 }
  );

  // Feature: massage-chair-therapy-system, Property 16: 报告序列化往返
  fc.assert(
    fc.property(arbitraryTherapyReport(), (r) => {
      const serialized = serializeReport(r);
      const deserialized = deserializeReport(serialized);
      // 往返后所有字段值应与原始对象等价
      return (
        deserialized.sessionId === r.sessionId &&
        deserialized.startTime === r.startTime &&
        deserialized.endTime === r.endTime &&
        deserialized.actualDurationSeconds === r.actualDurationSeconds &&
        deserialized.earlyTermination === r.earlyTermination &&
        deserialized.emotion.type === r.emotion.type &&
        deserialized.therapyPlan.massageLevel === r.therapyPlan.massageLevel &&
        deserialized.reportGeneratedAt === r.reportGeneratedAt
      );
    }),
    { numRuns: 100 }
  );

  // Feature: massage-chair-therapy-system, Property 17: 非法 JSON 错误处理
  fc.assert(
    fc.property(
      fc.string().filter((s) => {
        // 过滤掉合法 JSON 字符串
        try {
          const v = JSON.parse(s);
          // 排除合法的对象（非数组、非null）
          if (v !== null && typeof v === "object" && !Array.isArray(v)) return false;
          return true; // 合法但非对象的 JSON 也应抛出异常
        } catch {
          return true; // 非法 JSON，保留
        }
      }),
      (invalidJson) => {
        let threw = false;
        let errorHasDescription = false;
        try {
          deserializeReport(invalidJson);
        } catch (err) {
          threw = true;
          errorHasDescription = typeof err.message === "string" && err.message.length > 0;
        }
        return threw && errorHasDescription;
      }
    ),
    { numRuns: 100 }
  );
};
