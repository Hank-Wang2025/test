# 实施计划：智能按摩椅疗愈系统

## 概述

基于需求文档和设计文档，将系统扩展为支持四种情绪（开心、焦虑、着急、疲惫），新增报告生成器模块，并完善会话数据持久化能力。所有模块使用 JavaScript 实现，属性测试使用 fast-check。

## 任务

- [x] 1. 扩展 EmotionAgent 支持四种情绪
  - 修改 `emotion_agent.js`，将 `SUPPORTED_EMOTIONS` 从三种（焦虑、放松、疲劳）替换为四种：开心、焦虑、着急、疲惫
  - 更新 `normalizeEmotion` 的默认回退值为合适的情绪（如"疲惫"）
  - 确保 `setEmotion` 和 `getEmotion` 对新情绪集合正常工作
  - _需求：2.1、2.5_

  - [ ]* 1.1 为 EmotionAgent 编写属性测试（属性 1）
    - **属性 1：情绪输出合法性**
    - 对任意字符串输入，`normalizeEmotion` 的输出必须属于 `{开心, 焦虑, 着急, 疲惫}` 集合
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 1: 任意输入的情绪输出必须属于合法集合`
    - 修改 `tests/emotion-agent.test.js`，使用 `fc.string()` 生成任意输入，运行 100 次迭代
    - **验证需求：2.1、2.5**

  - [ ]* 1.2 为 EmotionAgent 编写属性测试（属性 2）
    - **属性 2：置信度分值范围不变量**
    - 对任意情绪识别结果，每种情绪置信度必须在 [0, 1] 内，且总和约等于 1.0（误差 ±0.01）
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 2: 置信度分值范围 [0,1] 且总和约为 1`
    - 修改 `tests/emotion-agent.test.js`，使用 `fc.record` 生成四种情绪的置信度组合
    - **验证需求：2.2**

- [x] 2. 扩展 TherapyPlannerRules 添加新情绪规则
  - 修改 `services/therapyPlannerRules.js`，为四种情绪补充完整映射规则：
    - 疲惫 → 低强度按摩、舒缓音乐、薰衣草香薰、30 分钟
    - 焦虑 → 中低强度按摩、冥想音乐、檀香香薰、25 分钟
    - 着急 → 中强度按摩、轻快音乐、柠檬香薰、15 分钟
    - 开心 → 中强度按摩、欢快音乐、薄荷香薰、20 分钟
  - 确保 `therapyPlanner.js` 中的 `planTherapy` 能正确使用新规则
  - _需求：3.1、3.2_

  - [ ]* 2.1 为 TherapyPlanner 编写属性测试（属性 3）
    - **属性 3：情绪传递一致性**
    - 对任意合法情绪类型，`planTherapy` 接收到的情绪参数与输入完全一致
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 3: 情绪传递一致性`
    - 修改 `tests/therapy-planner.test.js`，使用 `fc.constantFrom('开心','焦虑','着急','疲惫')` 生成输入
    - **验证需求：2.4**

  - [ ]* 2.2 为 TherapyPlanner 编写属性测试（属性 4）
    - **属性 4：疗愈方案完整性与规则一致性**
    - 对任意合法情绪，`planTherapy` 输出必须包含 `massageLevel`、`musicType`、`aromaType`、`duration` 四个非空字段，且值与规则表一致
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 4: 方案完整性与规则一致性`
    - 修改 `tests/therapy-planner.test.js`，验证每种情绪对应的字段值
    - **验证需求：3.1、3.2**

  - [ ]* 2.3 为 TherapyPlanner 编写属性测试（属性 5）
    - **属性 5：用户自定义参数覆盖**
    - 对任意合法的用户覆盖参数（按摩强度或时长），最终方案中对应字段等于用户指定值
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 5: 用户自定义参数覆盖`
    - 修改 `tests/therapy-planner.test.js`，使用 `fc.record` 生成覆盖参数
    - **验证需求：3.4**

- [x] 3. 扩展 VoiceActionExecutor 支持新情绪 action 类型
  - 修改 `services/voiceActionExecutor.js`，新增以下 action 类型的处理逻辑：
    - `set_emotion_happy`（开心）
    - `set_emotion_urgent`（着急）
  - 保留现有 `set_emotion_anxious`、`set_emotion_relaxed`、`set_emotion_fatigued` 的处理
  - 将 `set_emotion_relaxed` 映射更新为与新情绪集合一致（如映射到"开心"或移除）
  - 更新 `services/openaiVoiceService.js` 中 `supportedActionTypes` 列表，加入新 action 类型
  - _需求：2.1、2.4_

- [x] 4. 检查点 —— 确保情绪相关模块测试全部通过
  - 确保所有测试通过，如有疑问请向用户确认。

- [-] 5. 新增 ReportGenerator 模块
  - 创建 `services/reportGenerator.js`，实现以下接口：
    - `generateReport(sessionData)` → 返回 `TherapyReport` 对象，包含所有必填字段
    - `serializeReport(report)` → 返回合法 JSON 字符串
    - `deserializeReport(json)` → 解析 JSON 还原为 `TherapyReport` 对象；非法 JSON 时抛出含错误描述的异常
    - `saveReport(report)` → 将报告写入文件，文件名格式为 `{sessionId}_{timestamp}.json`，返回文件路径
  - 数据模型参照设计文档中的 `TherapyReport` 接口定义
  - _需求：7.1、7.2、7.3、8.1、8.2、8.3_

  - [ ]* 5.1 为 ReportGenerator 编写属性测试（属性 14）
    - **属性 14：报告字段完整性**
    - 对任意会话数据，`generateReport` 输出必须包含所有必填字段且非空
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 14: 报告字段完整性`
    - 创建 `tests/report-generator.test.js`，使用 `fc.record` 生成任意合法 `SessionData`
    - **验证需求：7.2**

  - [ ]* 5.2 为 ReportGenerator 编写属性测试（属性 15）
    - **属性 15：报告文件名规范**
    - 对任意疗愈报告，`saveReport` 保存的文件名必须同时包含 `sessionId` 和 `reportGeneratedAt` 时间戳
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 15: 报告文件名规范`
    - 在 `tests/report-generator.test.js` 中添加，使用 `fc.uuid()` 和 `fc.date()` 生成测试数据
    - **验证需求：7.3**

  - [ ]* 5.3 为 ReportGenerator 编写属性测试（属性 16）
    - **属性 16：报告序列化往返**
    - 对任意有效 `TherapyReport`，`deserializeReport(serializeReport(report))` 应产生与原始对象等价的对象
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 16: 报告序列化往返`
    - 在 `tests/report-generator.test.js` 中添加，使用 `arbitraryTherapyReport()` 生成任意报告
    - **验证需求：8.1、8.2、8.4**

  - [ ]* 5.4 为 ReportGenerator 编写属性测试（属性 17）
    - **属性 17：非法 JSON 错误处理**
    - 对任意格式非法的 JSON 字符串，`deserializeReport` 必须抛出含具体错误描述的异常
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 17: 非法 JSON 错误处理`
    - 在 `tests/report-generator.test.js` 中添加，使用 `fc.string()` 过滤掉合法 JSON 生成非法输入
    - **验证需求：8.3**

- [~] 6. 扩展 SessionManager 支持会话数据持久化
  - 修改 `session_manager.js`，新增以下能力：
    - 生成唯一会话 ID（UUID v4）并在 `startSession` 时记录开始时间
    - 维护 `SessionData` 对象（对话日志、情绪结果、疗愈方案、设备状态日志）
    - 每 30 秒将会话数据序列化写入本地文件（崩溃恢复用）
    - 重启时检测未完成会话文件并恢复数据，标记为"异常终止"
    - `stopSession` 时记录实际结束时间，支持提前终止标记
  - _需求：6.1、6.2、6.4、6.5_

  - [ ]* 6.1 为 SessionManager 编写属性测试（属性 10）
    - **属性 10：会话 ID 唯一性**
    - 对任意两次独立的会话启动，生成的会话 ID 必须互不相同
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 10: 会话 ID 唯一性`
    - 修改 `tests/session-manager.test.js`，使用 `fc.array` 生成多次启动场景
    - **验证需求：6.1**

  - [ ]* 6.2 为 SessionManager 编写属性测试（属性 11）
    - **属性 11：会话数据完整性**
    - 对任意已完成的会话，数据记录必须包含对话日志、情绪结果、疗愈方案、设备状态日志，且均不为空
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 11: 会话数据完整性`
    - 修改 `tests/session-manager.test.js`，验证 `getSessionData()` 返回的完整性
    - **验证需求：6.2**

  - [ ]* 6.3 为 SessionManager 编写属性测试（属性 12）
    - **属性 12：计时器到期触发会话结束**
    - 对任意运行中的会话，当 `remainingSeconds` 归零时，`status` 必须变为"结束"，`isActive` 必须变为 `false`
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 12: 计时器到期触发会话结束`
    - 修改 `tests/session-manager.test.js`，使用 `fc.integer` 生成不同总时长场景
    - **验证需求：6.3**

  - [ ]* 6.4 为 SessionManager 编写属性测试（属性 13）
    - **属性 13：会话持久化往返**
    - 对任意未完成的会话数据，序列化到磁盘后重新加载，得到的对象应与原始对象等价
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 13: 会话持久化往返`
    - 修改 `tests/session-manager.test.js`，使用 `fc.record` 生成任意会话数据
    - **验证需求：6.5**

- [~] 7. 为 DeviceController 和 MusicService 补充属性测试
  - [ ]* 7.1 为 DeviceController 编写属性测试（属性 6）
    - **属性 6：设备档位映射正确性**
    - 对任意合法按摩强度档位（低/中/高），`setMassage` 返回的 `level` 与输入一致，`device` 为 `"massage"`
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 6: 设备档位映射正确性`
    - 修改 `tests/device-controller.test.js`，使用 `fc.constantFrom('低','中','高')` 生成输入
    - **验证需求：4.2**

  - [ ]* 7.2 为 SessionManager 编写属性测试（属性 7）
    - **属性 7：设备状态定时上报间隔**
    - 对任意运行中的会话，设备状态日志相邻两条记录的时间戳差值应在 [25, 35] 秒范围内
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 7: 设备状态定时上报间隔`
    - 修改 `tests/session-manager.test.js`，模拟多次上报并验证时间间隔
    - **验证需求：4.5**

  - [ ]* 7.3 为 MusicService 编写属性测试（属性 8）
    - **属性 8：音乐与情绪类别匹配**
    - 对任意情绪类型，`playMood` 选取的曲目必须属于该情绪对应的音乐类别
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 8: 音乐与情绪类别匹配`
    - 修改 `tests/music-service.test.js`，使用 `fc.constantFrom` 生成情绪输入
    - **验证需求：5.1、5.3、5.5**

  - [ ]* 7.4 为 MusicService 编写属性测试（属性 9）
    - **属性 9：音乐库容量约束**
    - 对任意情绪类型，本地音乐库中对应类别的曲目数量不少于 5 首
    - 注释标签：`// Feature: massage-chair-therapy-system, Property 9: 音乐库容量约束`
    - 修改 `tests/music-service.test.js`，验证每种情绪的曲目列表长度
    - **验证需求：5.2**

- [~] 8. 将 ReportGenerator 集成到 TherapyAgent 和 SessionManager 流程中
  - 修改 `agents/therapyAgent.js`，在会话结束时调用 `ReportGenerator.generateReport` 并触发 `saveReport`
  - 修改 `session_manager.js`，在 `stopSession` 时将完整 `SessionData` 传递给 `ReportGenerator`
  - 确保报告生成后 `VoiceActionExecutor` 能触发语音朗读报告摘要（情绪类型和疗程时长）
  - _需求：7.1、7.5_

- [~] 9. 最终检查点 —— 确保所有测试通过
  - 确保所有测试通过，如有疑问请向用户确认。

## 备注

- 标有 `*` 的子任务为可选项，可跳过以加快 MVP 进度
- 每个任务均引用具体需求条款以保证可追溯性
- 属性测试使用 fast-check，每个属性最少运行 100 次迭代
- 检查点任务确保增量验证，避免集成阶段出现大量问题
