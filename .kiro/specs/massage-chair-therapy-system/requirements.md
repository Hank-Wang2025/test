# 需求文档

## 简介

智能按摩椅疗愈系统（Massage Chair Therapy System）是一套面向学校心理室或理疗店场所的智能化身心放松解决方案。系统通过语音麦克风与用户进行自然对话，识别用户的情绪状态，并据此自动推荐并控制按摩强度、背景音乐、香薰浓度和疗程时长，最终生成一份个性化的疗愈报告。

## 词汇表

- **系统（System）**：智能按摩椅疗愈系统整体
- **语音助手（Voice_Assistant）**：负责与用户进行语音对话的模块
- **情绪识别器（Emotion_Recognizer）**：分析对话内容并识别用户情绪类型的模块
- **疗愈规划器（Therapy_Planner）**：根据情绪类型生成疗愈方案的模块
- **设备控制器（Device_Controller）**：控制按摩椅硬件、香薰设备的模块
- **音乐服务（Music_Service）**：管理和播放本地音乐的模块
- **会话管理器（Session_Manager）**：管理一次完整疗愈会话生命周期的模块
- **报告生成器（Report_Generator）**：在会话结束后生成疗愈报告的模块
- **用户（User）**：使用按摩椅的学生、教职工或理疗店顾客
- **情绪类型**：系统支持识别的四种情绪：开心、焦虑、着急、疲惫
- **疗愈方案（Therapy_Plan）**：包含按摩强度、音乐曲目、香薰类型、疗程时长的完整配置
- **疗愈报告（Therapy_Report）**：会话结束后生成的包含情绪状态、疗愈方案和反馈的文档

---

## 需求

### 需求 1：语音对话采集

**用户故事：** 作为用户，我希望通过语音与系统自然对话，以便系统能够了解我当前的情绪和需求。

#### 验收标准

1. THE Voice_Assistant SHALL 在用户就座后主动发起语音问候，引导用户描述当前状态。
2. WHEN 用户通过麦克风说话时，THE Voice_Assistant SHALL 在 2 秒内完成语音识别并生成文字转录。
3. WHILE 对话进行中，THE Voice_Assistant SHALL 保持上下文连贯，支持多轮对话（不少于 3 轮）。
4. IF 麦克风输入超过 10 秒无声音，THEN THE Voice_Assistant SHALL 以语音提示用户是否需要帮助。
5. IF 语音识别置信度低于 70%，THEN THE Voice_Assistant SHALL 以语音请求用户重复表述。

---

### 需求 2：情绪识别

**用户故事：** 作为系统，我希望准确识别用户的情绪类型，以便为用户推荐最合适的疗愈方案。

#### 验收标准

1. WHEN 对话内容采集完成后，THE Emotion_Recognizer SHALL 将用户情绪分类为以下四种类型之一：开心、焦虑、着急、疲惫。
2. THE Emotion_Recognizer SHALL 为每种情绪类型输出一个 0 到 1 之间的置信度分值。
3. IF 最高置信度分值低于 0.5，THEN THE Emotion_Recognizer SHALL 通过 Voice_Assistant 向用户追问以获取更多信息。
4. WHEN 情绪识别完成后，THE Emotion_Recognizer SHALL 将识别结果和置信度传递给 Therapy_Planner。
5. THE Emotion_Recognizer SHALL 支持从单句话语（如"我很累"）中识别情绪，无需多轮对话。

---

### 需求 3：疗愈方案推荐

**用户故事：** 作为用户，我希望系统根据我的情绪自动推荐个性化的疗愈配置，以便获得最适合当前状态的放松体验。

#### 验收标准

1. WHEN 情绪类型确定后，THE Therapy_Planner SHALL 生成包含按摩强度、音乐曲目、香薰类型和疗程时长的完整 Therapy_Plan。
2. THE Therapy_Planner SHALL 按照以下默认映射规则生成方案：
   - 疲惫 → 低强度按摩、舒缓音乐、薰衣草香薰、30 分钟
   - 焦虑 → 中低强度按摩、冥想音乐、檀香香薰、25 分钟
   - 着急 → 中强度按摩、轻快音乐、柠檬香薰、15 分钟
   - 开心 → 中强度按摩、欢快音乐、薄荷香薰、20 分钟
3. WHEN Therapy_Plan 生成后，THE Voice_Assistant SHALL 向用户朗读推荐方案并询问是否确认。
4. WHERE 用户希望自定义参数，THE Therapy_Planner SHALL 允许用户通过语音调整按摩强度、时长中的任意一项。
5. IF 用户在 30 秒内未确认方案，THEN THE System SHALL 自动按推荐方案启动疗程。

---

### 需求 4：设备控制

**用户故事：** 作为系统，我希望精确控制按摩椅和香薰设备，以便将疗愈方案准确执行。

#### 验收标准

1. WHEN Therapy_Plan 确认后，THE Device_Controller SHALL 在 3 秒内将按摩椅调整至指定强度档位。
2. THE Device_Controller SHALL 支持按摩强度的三个档位：低（1-3 级）、中（4-6 级）、高（7-9 级）。
3. WHEN 疗程启动时，THE Device_Controller SHALL 同步启动香薰设备并设置对应香薰类型。
4. IF 设备通信失败，THEN THE Device_Controller SHALL 在 5 秒内重试一次，并在重试失败后通过 Voice_Assistant 告知用户。
5. WHILE 疗程进行中，THE Device_Controller SHALL 每 30 秒向 Session_Manager 上报设备运行状态。

---

### 需求 5：音乐播放

**用户故事：** 作为用户，我希望在疗程中播放与情绪匹配的本地音乐，以便增强放松效果。

#### 验收标准

1. WHEN 疗程启动时，THE Music_Service SHALL 从本地音乐库中选取与情绪类型匹配的曲目并开始播放。
2. THE Music_Service SHALL 支持本地音乐库的分类管理，每种情绪类型对应至少 5 首曲目。
3. WHILE 疗程进行中，THE Music_Service SHALL 在当前曲目结束后自动播放同类别的下一首曲目。
4. IF 本地音乐库中对应情绪类型的曲目数量为零，THEN THE Music_Service SHALL 播放默认舒缓音乐曲目。
5. WHERE 用户提出更换音乐，THE Music_Service SHALL 通过语音指令切换至同类别的下一首曲目。

---

### 需求 6：会话生命周期管理

**用户故事：** 作为系统，我希望完整管理一次疗愈会话的全生命周期，以便确保数据完整性和流程可追溯。

#### 验收标准

1. THE Session_Manager SHALL 在用户就座触发时创建一个唯一会话 ID，并记录会话开始时间。
2. WHILE 会话进行中，THE Session_Manager SHALL 持续记录对话内容、情绪识别结果、疗愈方案和设备状态。
3. WHEN 疗程计时结束时，THE Session_Manager SHALL 自动触发会话结束流程。
4. WHERE 用户提前结束会话，THE Session_Manager SHALL 记录实际结束时间并标记为提前终止。
5. IF 系统发生意外断电或崩溃，THEN THE Session_Manager SHALL 在重启后恢复最近一次未完成会话的数据记录。

---

### 需求 7：疗愈报告生成

**用户故事：** 作为用户或场所管理员，我希望在会话结束后获得一份疗愈报告，以便了解本次疗愈的效果和情绪状态。

#### 验收标准

1. WHEN 会话结束后，THE Report_Generator SHALL 在 10 秒内生成一份 Therapy_Report。
2. THE Report_Generator SHALL 在 Therapy_Report 中包含以下内容：会话时间、识别到的情绪类型及置信度、执行的疗愈方案、实际疗程时长。
3. THE Report_Generator SHALL 将 Therapy_Report 以 JSON 格式持久化存储，文件名包含会话 ID 和时间戳。
4. WHERE 场所配置了打印设备，THE Report_Generator SHALL 支持将 Therapy_Report 以可读格式输出打印。
5. WHEN Therapy_Report 生成后，THE Voice_Assistant SHALL 向用户朗读报告摘要（情绪类型和疗程时长）。

---

### 需求 8：报告数据解析与序列化

**用户故事：** 作为开发者，我希望系统能够可靠地序列化和解析疗愈报告数据，以便确保数据在存储和传输过程中的完整性。

#### 验收标准

1. WHEN 一份有效的 Therapy_Report 对象生成后，THE Report_Generator SHALL 将其序列化为合法的 JSON 字符串。
2. WHEN 一个合法的 JSON 字符串提供给解析器时，THE Report_Generator SHALL 将其解析还原为等价的 Therapy_Report 对象。
3. IF 提供的 JSON 字符串格式非法，THEN THE Report_Generator SHALL 返回包含具体错误位置的描述性错误信息。
4. FOR ALL 有效的 Therapy_Report 对象，序列化后再解析 SHALL 产生与原始对象等价的对象（往返属性）。
