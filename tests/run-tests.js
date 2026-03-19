const tests = [
  {
    name: "main process creates a safe Electron window",
    file: "./main.test.js"
  },
  {
    name: "preload exposes the music therapy API",
    file: "./preload.test.js"
  },
  {
    name: "session service manages idle and running states",
    file: "./session-service.test.js"
  },
  {
    name: "therapy agent delegates start and stop actions",
    file: "./therapy-agent.test.js"
  },
  {
    name: "therapy executor reacts to phase changes",
    file: "./therapy-executor.test.js"
  },
  {
    name: "music service maps moods to music playback",
    file: "./music-service.test.js"
  },
  {
    name: "voice action executor only allows safe actions",
    file: "./voice-action-executor.test.js"
  },
  {
    name: "openai voice service normalizes provider responses",
    file: "./openai-voice-service.test.js"
  },
  {
    name: "voice turn controller completes one full voice turn",
    file: "./voice-turn-controller.test.js"
  },
  {
    name: "device controller simulates device commands",
    file: "./device-controller.test.js"
  },
  {
    name: "device bridge coordinates simulated hardware state",
    file: "./device-bridge.test.js"
  },
  {
    name: "therapy planner maps emotion and phase to recommendations",
    file: "./therapy-planner.test.js"
  },
  {
    name: "emotion agent switches mock emotion states",
    file: "./emotion-agent.test.js"
  },
  {
    name: "renderer updates the visible UI state",
    file: "./renderer-console.test.js"
  },
  {
    name: "session manager tracks countdown and phase transitions",
    file: "./session-manager.test.js"
  },
  {
    name: "report generator creates and persists therapy reports",
    file: "./report-generator.test.js"
  },
  {
    name: "index.html contains the required controls",
    file: "./index-html-console.test.js"
  }
];

async function run() {
  let failures = 0;

  for (const test of tests) {
    try {
      await require(test.file)();
      console.log(`PASS ${test.name}`);
    } catch (error) {
      failures += 1;
      console.error(`FAIL ${test.name}`);
      console.error(error);
    }
  }

  if (failures > 0) {
    console.error(`\n${failures} test(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log(`\n${tests.length} test(s) passed.`);
  }
}

run();
