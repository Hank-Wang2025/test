# 技术设计文档：智能按摩椅疗愈系统

## 概述

智能按摩椅疗愈系统（Massage Chair Therapy System）是一套运行于 Electron 桌面应用的智能身心放松解决方案，面向学校心理室或理疗店场所。系统通过语音麦克风与用户进行自然对话，识别情绪状态（开心、焦虑、着急、疲惫），自动生成并执行个性化疗愈方案（按摩强度、背景音乐、香薰、时长），并在会话结束后生成疗愈报告。

系统已有核心模块实现，本设计文档描述各模块的职责边界、接口规范、数据模型及正确性属性，以指导后续开发与测试。

---

## 架构

### 整体架构图

```mermaid
graph TD
    User["用户（麦克风/扬声器）"]
    UI["Electron UI\n(ui/renderer.js)"]
    VTC["VoiceTurnController\n语音轮次控制器"]
    OAI["OpenAI Voice Service\n语音识别 / TTS / 意图解析"]
    VAE["VoiceActionExecutor\n语音动作执行器"]
    EA["EmotionAgent\n情绪代理"]
    TA["TherapyAgent\n疗愈代理"]
    SM["SessionManager\n会话管理器"]
    TP["TherapyPlanner\n疗愈规划器"]
    TE["TherapyExecutor\n疗愈执行器"]
    DC["DeviceController\n设备控制器"]
    DB["DeviceBridge\n设备桥接器"]
    MS["MusicService\n音乐服务"]
    RG["ReportGenerator\n报告生成器（待实现）"]
    FS["文件系统\nJSON 报告持久化"]

    User -->|音频流| VTC
    VTC -->|音频 Buffer| OAI
    OAI -->|转录文本 + 意图 JSON| VTC
    VTC -->|Action| VAE
    VAE -->|setEmotion| EA
    VAE -->|startTherapy / stopTherapy| TA
    TA -->|startSession / stopSession| SM
    TA -->|start / stop| TE
    TE -->|planTherapy| TP
    TE -->|playMood / stop| MS
    TE -->|setMassage / setLight / setAroma| DC
    TA -->|prepareSession / stopSession| DB
    DB -->|setMassage / setLight / setAroma| DC
    SM -->|会话快照| TE
    SM -->|会话数据| RG
    EA -->|情绪状态| TE
    RG -->|JSON 文件| FS
    VTC -->|replyAudio| UI
    UI -->|音频播放| User
```

### 数据流说明

1. 用户说话 → `VoiceTurnController` 接收音频 Buffer
2. 调用 `OpenAI Voice Service` 完成：语音转文字 → 意图解析（返回 action JSON）→ TTS 合成回复
3. `VoiceActionExecutor` 执行 action：设置情绪 / 启停疗程
4. `TherapyAgent` 协调 `SessionManager`、`TherapyExecutor` 完成疗程生命周期
5. `TherapyExecutor` 订阅会话阶段变化，按阶段调用 `TherapyPlanner` 生成方案并驱动设备和音乐
6. 会话结束后 `ReportGenerator` 汇总数据生成 JSON 报告

---

## 组件与接口

### 1. VoiceTurnController

**文件：** `services/voiceTurnController.js`

**职责：** 管理单次语音轮次的完整生命周期：录音 → 转录 → 意图解析 → 动作执行 → TTS 回复。

**接口：**

```typescript
interface VoiceTurnController {
  submitVoiceTurn(
    audioBuffer: Buffer,
    contextOverrides?: object
  ): Promise<VoiceTurnResult>;
}

interface VoiceTurnResult {
  transcript: string;       // 语音转录文本
  intent: string;           // 意图标签
  action: { type: string }; // 执行的动作
  execution: ExecutionResult;
  replyText: string;        // 文字回复
  replyAudio: Buffer | null; // TTS 音频
}
```

**静默检测：** 若转录文本为空，直接返回 `reason: "empty-transcript"`，不调用意图解析。

---

### 2. OpenAI Voice Service

**文件：** `services/openaiVoiceService.js`

**职责：** 封装 OpenAI API 的三个能力：语音转录、意图生成、TTS 合成。

**接口：**

```typescript
interface OpenAiVoiceService {
  transcribe(audioBuffer: Buffer): Promise<string>;
  generateTurn(params: { transcript: string; context: object }): Promise<TurnPayload>;
  synthesizeReply(replyText: string): Promise<Buffer>;
}

interface TurnPayload {
  intent: string;
  action: { type: string };
  reply: string;
}
```

**支持的 action 类型：**
`none` | `start_therapy` | `stop_therapy` | `play_music` | `pause_music` | `set_emotion_anxious` | `set_emotion_relaxed` | `set_emotion_fatigued`

---

### 3. EmotionAgent

**文件：** `emotion_agent.js`

**职责：** 维护当前情绪状态的单例，支持订阅变更通知。

**接口：**

```typescript
interface EmotionAgent {
  getEmotion(): string;
  setEmotion(emotion: string): string;
  normalizeEmotion(emotion: string, fallback?: string): string;
  subscribeEmotion(listener: (emotion: string) => void): () => void;
}
```

**当前支持情绪：** `焦虑` | `放松` | `疲劳`（默认：`放松`）

> **设计决策：** 需求文档要求支持"开心、焦虑、着急、疲惫"四种情绪，现有代码仅支持三种。需扩展 `SUPPORTED_EMOTIONS` 并在 `therapyPlannerRules.js` 中补充对应规则。

---

### 4. TherapyPlanner

**文件：** `services/therapyPlanner.js` + `services/therapyPlannerRules.js`

**职责：** 根据情绪类型和会话阶段生成疗愈配置。

**接口：**

```typescript
interface TherapyPlanner {
  planTherapy(params: { emotion: string; phase: string }): TherapyConfig;
}

interface TherapyConfig {
  mood: string;
  music: string;
  massage_level: "低" | "中" | "高";
  aroma: string;
  light: string;
}
```

**情绪-方案映射（需求 3.2 扩展版）：**

| 情绪 | 按摩强度 | 音乐类型 | 香薰 | 时长 |
|------|---------|---------|------|------|
| 疲惫 | 低 | 舒缓音乐 | 薰衣草 | 30 分钟 |
| 焦虑 | 中低 | 冥想音乐 | 檀香 | 25 分钟 |
| 着急 | 中 | 轻快音乐 | 柠檬 | 15 分钟 |
| 开心 | 中 | 欢快音乐 | 薄荷 | 20 分钟 |

---

### 5. SessionManager

**文件：** `session_manager.js`

**职责：** 管理会话计时器和阶段状态机，向订阅者广播状态变更。

**接口：**

```typescript
interface SessionManager {
  startSession(): SessionState;
  stopSession(): SessionState;
  getSessionState(): SessionState;
  subscribe(listener: (state: SessionState) => void): () => void;
}

interface SessionState {
  isActive: boolean;
  phase: "准备阶段" | "进行阶段" | "恢复阶段";
  remainingSeconds: number;
  status: "准备中" | "进行中" | "结束";
  totalSeconds: number;
}
```

**阶段划分（默认 15 分钟总时长）：**
- `准备阶段`：剩余 > 10 分钟
- `进行阶段`：5 分钟 < 剩余 ≤ 10 分钟
- `恢复阶段`：剩余 ≤ 5 分钟

---

### 6. TherapyExecutor

**文件：** `services/therapy_executor.js`

**职责：** 订阅会话阶段变化，按阶段调用 TherapyPlanner 并驱动设备和音乐。

**接口：**

```typescript
interface TherapyExecutor {
  start(): true | TherapyConfig;
  stop(): boolean;
  execute(snapshot?: SessionState): TherapyConfig;
}
```

---

### 7. DeviceController + DeviceBridge

**文件：** `devices/device_controller.js` + `devices/deviceBridge.js`

**职责：** DeviceController 提供原子设备控制指令；DeviceBridge 提供会话级别的设备编排。

**接口：**

```typescript
interface DeviceController {
  setMassage(level: string): { device: "massage"; level: string };
  setLight(level: string): { device: "light"; level: string };
  setAroma(type: string): { device: "aroma"; type: string };
}

interface DeviceBridge {
  prepareSession(): "device-ready";
  stopSession(): "device-stopped";
}
```

**重试机制（需求 4.4）：** 设备通信失败时，5 秒内重试一次；重试失败后通过 VoiceAssistant 告知用户。

---

### 8. MusicService

**文件：** `services/music_service.js`

**职责：** 根据情绪心情（mood）选取并播放本地音乐。

**接口：**

```typescript
interface MusicService {
  playMood(mood: string): string;
  getMusicForMood(mood: string): string;
  stop(): void;
}
```

**心情-音乐映射：** 7 种心情类型，每种对应一个音乐类别标识。

---

### 9. ReportGenerator（待实现）

**文件：** `services/reportGenerator.js`（新增）

**职责：** 会话结束后汇总数据，生成并持久化 JSON 格式的疗愈报告。

**接口：**

```typescript
interface ReportGenerator {
  generateReport(sessionData: SessionData): TherapyReport;
  serializeReport(report: TherapyReport): string;
  deserializeReport(json: string): TherapyReport;
  saveReport(report: TherapyReport): Promise<string>; // 返回文件路径
}
```

---

## 数据模型

### TherapyReport（疗愈报告）

```typescript
interface TherapyReport {
  sessionId: string;          // 唯一会话 ID（UUID v4）
  startTime: string;          // ISO 8601 格式
  endTime: string;            // ISO 8601 格式
  actualDurationSeconds: number;
  earlyTermination: boolean;  // 是否提前终止
  emotion: {
    type: string;             // 识别到的情绪类型
    confidence: number;       // 0-1 置信度
  };
  therapyPlan: {
    massageLevel: string;
    musicType: string;
    aromaType: string;
    plannedDurationMinutes: number;
  };
  deviceLog: DeviceStatusEntry[];
  reportGeneratedAt: string;  // ISO 8601 格式
}

interface DeviceStatusEntry {
  timestamp: string;
  device: "massage" | "light" | "aroma";
  status: string;
}
```

### SessionData（会话数据，由 SessionManager 维护）

```typescript
interface SessionData {
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  earlyTermination: boolean;
  conversationLog: ConversationEntry[];
  emotionResult: EmotionResult;
  therapyPlan: TherapyConfig;
  deviceStatusLog: DeviceStatusEntry[];
}

interface ConversationEntry {
  timestamp: string;
  role: "user" | "assistant";
  text: string;
}

interface EmotionResult {
  type: string;
  confidence: number;
  scores: Record<string, number>; // 各情绪置信度分值
}
```

### VoiceActionExecutor 支持的 Action 类型

```typescript
type ActionType =
  | "none"
  | "start_therapy"
  | "stop_therapy"
  | "play_music"
  | "pause_music"
  | "set_emotion_anxious"
  | "set_emotion_relaxed"
  | "set_emotion_fatigued";
```

---


## 正确性属性

*属性（Property）是在系统所有合法执行路径上都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

### 属性 1：情绪输出合法性

*对于任意*对话输入（包括单句话语），情绪识别器的输出情绪类型必须属于合法情绪集合（开心、焦虑、着急、疲惫）之一，不得输出集合外的值。

**验证需求：2.1、2.5**

---

### 属性 2：置信度分值范围不变量

*对于任意*情绪识别结果，每种情绪类型对应的置信度分值必须在 [0, 1] 闭区间内，且所有情绪置信度之和应约等于 1.0（允许浮点误差 ±0.01）。

**验证需求：2.2**

---

### 属性 3：情绪传递一致性

*对于任意*情绪识别结果（类型 + 置信度），TherapyPlanner 接收到的情绪参数必须与识别结果中的情绪类型完全一致，不得在传递过程中发生变更或丢失。

**验证需求：2.4**

---

### 属性 4：疗愈方案完整性与规则一致性

*对于任意*合法情绪类型（开心、焦虑、着急、疲惫），`planTherapy` 的输出必须同时满足：
1. 包含 `massageLevel`、`musicType`、`aromaType`、`duration` 四个非空字段
2. 各字段值与需求 3.2 规则表中该情绪对应的配置完全一致

**验证需求：3.1、3.2**

---

### 属性 5：用户自定义参数覆盖

*对于任意*合法的用户覆盖参数（按摩强度或时长），最终生成的疗愈方案中对应字段的值应等于用户指定的值，而非默认推荐值。

**验证需求：3.4**

---

### 属性 6：设备档位映射正确性

*对于任意*合法的按摩强度档位标识（低/中/高），`setMassage` 返回的设备指令中 `level` 字段应与输入档位一致，且 `device` 字段为 `"massage"`。

**验证需求：4.2**

---

### 属性 7：设备状态定时上报

*对于任意*运行中的会话，设备状态日志中相邻两条记录的时间戳差值应在 [25, 35] 秒范围内（允许计时器误差），确保约每 30 秒上报一次。

**验证需求：4.5**

---

### 属性 8：音乐与情绪类别匹配

*对于任意*情绪类型，`playMood` 选取并播放的曲目必须属于该情绪对应的音乐类别；曲目切换或自动续播后，新曲目仍必须属于同一情绪类别。

**验证需求：5.1、5.3、5.5**

---

### 属性 9：音乐库容量约束

*对于任意*情绪类型，本地音乐库中对应类别的曲目数量必须不少于 5 首。

**验证需求：5.2**

---

### 属性 10：会话 ID 唯一性

*对于任意*两次独立的会话启动，生成的会话 ID 必须互不相同（全局唯一）。

**验证需求：6.1**

---

### 属性 11：会话数据完整性

*对于任意*已完成的会话，`SessionManager` 维护的数据记录必须包含：对话内容日志、情绪识别结果、疗愈方案配置、设备状态日志，且均不为空。

**验证需求：6.2**

---

### 属性 12：计时器到期触发会话结束

*对于任意*运行中的会话，当 `remainingSeconds` 归零时，会话状态的 `status` 必须变为 `"结束"`，`isActive` 必须变为 `false`。

**验证需求：6.3**

---

### 属性 13：会话持久化往返

*对于任意*未完成的会话数据，将其序列化到磁盘后重新加载，得到的会话数据对象应与原始对象等价（所有字段值相同）。

**验证需求：6.5**

---

### 属性 14：报告字段完整性

*对于任意*会话数据，`generateReport` 生成的 `TherapyReport` 必须包含：`sessionId`、`startTime`、`endTime`、`actualDurationSeconds`、`emotion.type`、`emotion.confidence`、`therapyPlan`（含四项配置），且所有字段非空。

**验证需求：7.2**

---

### 属性 15：报告文件名规范

*对于任意*疗愈报告，`saveReport` 保存后的文件名必须同时包含该报告的 `sessionId` 和 `reportGeneratedAt` 时间戳字符串。

**验证需求：7.3**

---

### 属性 16：报告序列化往返

*对于任意*有效的 `TherapyReport` 对象，执行 `deserializeReport(serializeReport(report))` 应产生与原始对象字段值完全等价的对象（往返属性）。此属性同时隐含：序列化输出为合法 JSON 字符串，且解析可正确还原所有字段。

**验证需求：8.1、8.2、8.4**

---

### 属性 17：非法 JSON 错误处理

*对于任意*格式非法的 JSON 字符串，`deserializeReport` 必须抛出（或返回）包含具体错误描述的错误信息，而非静默失败或返回部分数据。

**验证需求：8.3**

---

## 错误处理

### 语音识别错误

| 错误场景 | 处理策略 |
|---------|---------|
| 转录文本为空 | 返回 `reason: "empty-transcript"`，提示用户重说 |
| OpenAI API 调用失败 | 捕获异常，返回默认回复"我暂时没理解，请再说一次" |
| TTS 合成失败 | `replyAudio` 返回 `null`，UI 降级为文字显示 |
| 置信度 < 70% | 通过 VoiceAssistant 请求用户重复表述 |

### 情绪识别错误

| 错误场景 | 处理策略 |
|---------|---------|
| 情绪类型不在合法集合 | `normalizeEmotion` 回退到默认情绪（放松） |
| 最高置信度 < 0.5 | 触发追问流程，不立即生成疗愈方案 |

### 设备控制错误

| 错误场景 | 处理策略 |
|---------|---------|
| 设备通信失败 | 5 秒内重试一次 |
| 重试失败 | 通过 VoiceAssistant 告知用户，记录错误日志 |
| 设备状态上报失败 | 记录错误日志，不中断疗程 |

### 音乐服务错误

| 错误场景 | 处理策略 |
|---------|---------|
| 对应情绪曲目数量为零 | 播放默认舒缓音乐曲目 |
| 音乐文件读取失败 | 跳过当前曲目，尝试播放下一首 |

### 报告生成错误

| 错误场景 | 处理策略 |
|---------|---------|
| 非法 JSON 输入 | 抛出包含错误位置描述的异常 |
| 文件写入失败 | 重试一次，失败后记录错误日志并通知管理员 |
| 会话数据不完整 | 使用可用数据生成报告，缺失字段标记为 `null` |

### 系统崩溃恢复

- 会话数据每 30 秒持久化一次到本地文件
- 重启后检测未完成会话文件，自动恢复数据记录
- 恢复后标记会话为"异常终止"状态

---

## 测试策略

### 双轨测试方法

本系统采用单元测试与属性测试相结合的方式，两者互补，共同保证系统正确性：

- **单元测试**：验证具体示例、边界条件和错误处理路径
- **属性测试**：通过随机生成大量输入验证普遍性规律

### 单元测试重点

- 各模块的初始化和默认状态
- 边界条件：空输入、非法输入、零值
- 错误路径：设备失败重试、非法 JSON 解析、空音乐库
- 集成点：VoiceTurnController → VoiceActionExecutor → TherapyAgent 的完整调用链
- 具体示例：静默超时提示、低置信度追问、30 秒自动启动

### 属性测试配置

**测试库：** [fast-check](https://github.com/dubzzz/fast-check)（JavaScript 属性测试库）

**每个属性测试最少运行 100 次迭代。**

每个属性测试必须包含注释标签，格式如下：

```
// Feature: massage-chair-therapy-system, Property {编号}: {属性描述}
```

**属性测试与设计属性对应关系：**

| 属性编号 | 测试文件 | 测试描述 |
|---------|---------|---------|
| 属性 1 | `tests/emotion-agent.test.js` | 任意输入的情绪输出合法性 |
| 属性 2 | `tests/emotion-agent.test.js` | 置信度分值范围 [0,1] |
| 属性 3 | `tests/therapy-planner.test.js` | 情绪传递一致性 |
| 属性 4 | `tests/therapy-planner.test.js` | 方案完整性与规则一致性 |
| 属性 5 | `tests/therapy-planner.test.js` | 用户自定义参数覆盖 |
| 属性 6 | `tests/device-controller.test.js` | 设备档位映射正确性 |
| 属性 7 | `tests/session-manager.test.js` | 设备状态定时上报间隔 |
| 属性 8 | `tests/music-service.test.js` | 音乐与情绪类别匹配 |
| 属性 9 | `tests/music-service.test.js` | 音乐库容量约束 |
| 属性 10 | `tests/session-manager.test.js` | 会话 ID 唯一性 |
| 属性 11 | `tests/session-manager.test.js` | 会话数据完整性 |
| 属性 12 | `tests/session-manager.test.js` | 计时器到期触发结束 |
| 属性 13 | `tests/session-manager.test.js` | 会话持久化往返 |
| 属性 14 | `tests/report-generator.test.js` | 报告字段完整性 |
| 属性 15 | `tests/report-generator.test.js` | 报告文件名规范 |
| 属性 16 | `tests/report-generator.test.js` | 报告序列化往返 |
| 属性 17 | `tests/report-generator.test.js` | 非法 JSON 错误处理 |

### 属性测试示例

```javascript
const fc = require("fast-check");
const { normalizeEmotion, SUPPORTED_EMOTIONS } = require("../emotion_agent");

// Feature: massage-chair-therapy-system, Property 1: 任意输入的情绪输出必须属于合法集合
test("属性 1：情绪输出合法性", () => {
  fc.assert(
    fc.property(fc.string(), (input) => {
      const result = normalizeEmotion(input);
      return SUPPORTED_EMOTIONS.has(result);
    }),
    { numRuns: 100 }
  );
});

// Feature: massage-chair-therapy-system, Property 16: 报告序列化往返
test("属性 16：报告序列化往返", () => {
  fc.assert(
    fc.property(arbitraryTherapyReport(), (report) => {
      const serialized = serializeReport(report);
      const deserialized = deserializeReport(serialized);
      return deepE
qual(report, deserialized);
    }),
    { numRuns: 100 }
  );
});
```
