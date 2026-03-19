const assert = require("node:assert/strict");

module.exports = function testMainProcess() {
  const {
    bringWindowToForeground,
    buildForegroundWindowCommand,
    configureMediaPermissions,
    createMainWindow,
    getMainWindowOptions,
    shouldStartApp
  } = require("../main.js");

  class FakeBrowserWindow {
    constructor(options) {
      this.options = options;
      this.loadedFile = null;
      this.events = new Map();
      this.showCalls = 0;
      this.focusCalls = 0;
      this.moveTopCalls = 0;
      this.alwaysOnTopStates = [];
    }

    loadFile(filePath) {
      this.loadedFile = filePath;
    }

    once(eventName, handler) {
      this.events.set(eventName, handler);
    }

    show() {
      this.showCalls += 1;
    }

    focus() {
      this.focusCalls += 1;
    }

    moveTop() {
      this.moveTopCalls += 1;
    }

    setAlwaysOnTop(value, level) {
      this.alwaysOnTopStates.push({ value, level });
    }

    emit(eventName) {
      const handler = this.events.get(eventName);

      if (handler) {
        handler();
      }
    }
  }

  const options = getMainWindowOptions();
  const activationCalls = [];
  const scheduledActivation = [];
  const window = createMainWindow(FakeBrowserWindow, {
    activateWindow(targetWindow) {
      activationCalls.push(targetWindow);
    },
    scheduleActivation(callback, delay) {
      scheduledActivation.push({ callback, delay });
    }
  });

  assert.equal(options.show, false);
  assert.equal(options.center, true);
  assert.equal(options.webPreferences.contextIsolation, true);
  assert.equal(options.webPreferences.nodeIntegration, false);
  assert.equal(options.webPreferences.sandbox, false);
  assert.equal(shouldStartApp({ versions: { electron: "28.3.3" } }), true);
  assert.equal(shouldStartApp({ versions: {} }), false);
  assert.match(options.webPreferences.preload, /preload\.js$/);
  assert.match(window.loadedFile, /ui[\\\/]index\.html$/);
  assert.equal(window.showCalls, 0);
  assert.equal(window.focusCalls, 0);
  assert.equal(window.events.has("ready-to-show"), true);

  window.emit("ready-to-show");

  assert.equal(window.showCalls, 1);
  assert.equal(window.focusCalls, 1);
  assert.equal(window.moveTopCalls, 1);

  if (process.platform === "win32") {
    assert.deepEqual(window.alwaysOnTopStates, [{ value: true, level: "screen-saver" }]);
    assert.equal(scheduledActivation.length, 4);
    assert.deepEqual(
      scheduledActivation.map((entry) => entry.delay),
      [500, 1200, 2500, 3000]
    );
    assert.deepEqual(activationCalls, []);

    scheduledActivation[0].callback();
    scheduledActivation[1].callback();
    scheduledActivation[2].callback();

    assert.deepEqual(activationCalls, [window, window, window]);

    scheduledActivation[3].callback();

    assert.deepEqual(window.alwaysOnTopStates, [
      { value: true, level: "screen-saver" },
      { value: false, level: undefined }
    ]);

    const nativeHandle = Buffer.alloc(8);
    nativeHandle.writeBigUInt64LE(23993942n, 0);

    const powerShellCalls = [];
    bringWindowToForeground(
      {
        getNativeWindowHandle() {
          return nativeHandle;
        }
      },
      (file, args, options, callback) => {
        powerShellCalls.push({ file, args, options });
        callback(null);
      }
    );

    assert.equal(powerShellCalls.length, 1);
    assert.equal(powerShellCalls[0].file, "powershell.exe");
    assert.deepEqual(powerShellCalls[0].args.slice(0, 2), ["-NoProfile", "-Command"]);
    assert.match(powerShellCalls[0].args[2], /SetForegroundWindow/);
    assert.match(powerShellCalls[0].args[2], /23993942/);
    assert.equal(powerShellCalls[0].options.windowsHide, true);
    assert.match(buildForegroundWindowCommand("23993942"), /BringWindowToTop/);
  }

  let permissionCheckHandler = null;
  let permissionRequestHandler = null;
  configureMediaPermissions({
    setPermissionCheckHandler(handler) {
      permissionCheckHandler = handler;
    },
    setPermissionRequestHandler(handler) {
      permissionRequestHandler = handler;
    }
  });

  assert.equal(typeof permissionCheckHandler, "function");
  assert.equal(typeof permissionRequestHandler, "function");
  assert.equal(
    permissionCheckHandler(
      null,
      "media",
      "app://therapy",
      { isMainFrame: true, mediaType: "audio" }
    ),
    true
  );
  assert.equal(
    permissionCheckHandler(
      null,
      "notifications",
      "app://therapy",
      { isMainFrame: true }
    ),
    false
  );

  let microphonePermissionGranted = null;
  permissionRequestHandler(
    null,
    "media",
    (granted) => {
      microphonePermissionGranted = granted;
    },
    { isMainFrame: true, mediaTypes: ["audio"], requestingUrl: "app://therapy" }
  );
  assert.equal(microphonePermissionGranted, true);

  let notificationPermissionGranted = null;
  permissionRequestHandler(
    null,
    "notifications",
    (granted) => {
      notificationPermissionGranted = granted;
    },
    { isMainFrame: true, requestingUrl: "app://therapy" }
  );
  assert.equal(notificationPermissionGranted, false);
};
