const DEFAULT_EMOTION = "\u653e\u677e";
const DEFAULT_PHASE = "\u51c6\u5907\u9636\u6bb5";

const THERAPY_RULES = {
  // 焦虑 → 中低强度按摩、冥想音乐、檀香香薰、25 分钟
  "\u7126\u8651": {
    "\u51c6\u5907\u9636\u6bb5": {
      mood: "\u5e73\u9759",
      music: "\u51a5\u60f3\u97f3\u4e50",
      massage_level: "\u4e2d\u4f4e",
      aroma: "\u6a80\u9999",
      light: "\u6696\u5149",
      duration: 25
    },
    "\u8fdb\u884c\u9636\u6bb5": {
      mood: "\u6df1\u5ea6\u653e\u677e",
      music: "\u51a5\u60f3\u97f3\u4e50",
      massage_level: "\u4e2d\u4f4e",
      aroma: "\u6a80\u9999",
      light: "\u67d4\u6696\u5149",
      duration: 25
    },
    "\u6062\u590d\u9636\u6bb5": {
      mood: "\u8212\u7f13\u6062\u590d",
      music: "\u51a5\u60f3\u97f3\u4e50",
      massage_level: "\u4e2d\u4f4e",
      aroma: "\u6a80\u9999",
      light: "\u67d4\u5149",
      duration: 25
    }
  },
  // 放松（默认情绪）
  "\u653e\u677e": {
    "\u51c6\u5907\u9636\u6bb5": {
      mood: "\u8212\u7f13\u6cbb\u6108",
      music: "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    },
    "\u8fdb\u884c\u9636\u6bb5": {
      mood: "\u8212\u7f13\u6cbb\u6108",
      music: "\u8212\u7f13\u6cbb\u6108\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u767d\u8336",
      light: "\u81ea\u7136\u5149"
    },
    "\u6062\u590d\u9636\u6bb5": {
      mood: "\u9759\u5fc3\u6062\u590d",
      music: "\u9759\u5fc3\u6062\u590d\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    }
  },
  // 疲劳（旧情绪，保留兼容）
  "\u75b2\u52b3": {
    "\u51c6\u5907\u9636\u6bb5": {
      mood: "\u8f7b\u5524\u9192",
      music: "\u8f7b\u5524\u9192\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u67e0\u6aac",
      light: "\u6668\u5149"
    },
    "\u8fdb\u884c\u9636\u6bb5": {
      mood: "\u6d3b\u529b\u6062\u590d",
      music: "\u6d3b\u529b\u6062\u590d\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u67d1\u6a58",
      light: "\u660e\u4eae\u6696\u5149"
    },
    "\u6062\u590d\u9636\u6bb5": {
      mood: "\u8212\u7f13\u6062\u590d",
      music: "\u8212\u7f13\u6062\u590d\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u6d0b\u7518\u83ca",
      light: "\u67d4\u5149"
    }
  },
  // 疲惫 → 低强度按摩、舒缓音乐、薰衣草香薰、30 分钟
  "\u75b2\u60eb": {
    "\u51c6\u5907\u9636\u6bb5": {
      mood: "\u6df1\u5ea6\u653e\u677e",
      music: "\u8212\u7f13\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u85b0\u8863\u8349",
      light: "\u67d4\u5149",
      duration: 30
    },
    "\u8fdb\u884c\u9636\u6bb5": {
      mood: "\u6df1\u5ea6\u653e\u677e",
      music: "\u8212\u7f13\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u85b0\u8863\u8349",
      light: "\u67d4\u6696\u5149",
      duration: 30
    },
    "\u6062\u590d\u9636\u6bb5": {
      mood: "\u8212\u7f13\u6062\u590d",
      music: "\u8212\u7f13\u97f3\u4e50",
      massage_level: "\u4f4e",
      aroma: "\u85b0\u8863\u8349",
      light: "\u67d4\u5149",
      duration: 30
    }
  },
  // 着急 → 中强度按摩、轻快音乐、柠檬香薰、15 分钟
  "\u7740\u6025": {
    "\u51c6\u5907\u9636\u6bb5": {
      mood: "\u5e73\u9759\u4e0b\u6765",
      music: "\u8f7b\u5feb\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u67e0\u6aac",
      light: "\u6e29\u6696\u5149",
      duration: 15
    },
    "\u8fdb\u884c\u9636\u6bb5": {
      mood: "\u5e73\u9759\u4e0b\u6765",
      music: "\u8f7b\u5feb\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u67e0\u6aac",
      light: "\u6e29\u6696\u5149",
      duration: 15
    },
    "\u6062\u590d\u9636\u6bb5": {
      mood: "\u8212\u7f13\u6062\u590d",
      music: "\u8f7b\u5feb\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u67e0\u6aac",
      light: "\u67d4\u5149",
      duration: 15
    }
  },
  // 开心 → 中强度按摩、欢快音乐、薄荷香薰、20 分钟
  "\u5f00\u5fc3": {
    "\u51c6\u5907\u9636\u6bb5": {
      mood: "\u6d3b\u529b\u6d3b\u8dc3",
      music: "\u6b22\u5feb\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u8584\u8377",
      light: "\u660e\u4eae\u5149",
      duration: 20
    },
    "\u8fdb\u884c\u9636\u6bb5": {
      mood: "\u6d3b\u529b\u6d3b\u8dc3",
      music: "\u6b22\u5feb\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u8584\u8377",
      light: "\u660e\u4eae\u5149",
      duration: 20
    },
    "\u6062\u590d\u9636\u6bb5": {
      mood: "\u8212\u7545\u6109\u60a6",
      music: "\u6b22\u5feb\u97f3\u4e50",
      massage_level: "\u4e2d",
      aroma: "\u8584\u8377",
      light: "\u67d4\u5149",
      duration: 20
    }
  }
};

module.exports = {
  DEFAULT_EMOTION,
  DEFAULT_PHASE,
  THERAPY_RULES
};
