const { execFile } = require("node:child_process");
const path = require("node:path");

const WINDOW_ACTIVATION_DELAYS_MS = [500, 1200, 2500];
const WINDOW_TOPMOST_RELEASE_DELAY_MS = 3000;

function isMicrophonePermission(permission, details = {}) {
  if (permission !== "media") {
    return false;
  }

  if (Array.isArray(details.mediaTypes)) {
    return details.mediaTypes.includes("audio");
  }

  return details.mediaType === "audio";
}

function configureMediaPermissions(session) {
  if (!session) {
    return null;
  }

  if (typeof session.setPermissionCheckHandler === "function") {
    session.setPermissionCheckHandler((webContents, permission, origin, details) =>
      isMicrophonePermission(permission, details)
    );
  }

  if (typeof session.setPermissionRequestHandler === "function") {
    session.setPermissionRequestHandler(
      (webContents, permission, callback, details) => {
        callback(isMicrophonePermission(permission, details));
      }
    );
  }

  return session;
}

function getMainWindowOptions() {
  return {
    width: 1000,
    height: 720,
    center: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  };
}

function readNativeWindowHandle(window) {
  if (!window || typeof window.getNativeWindowHandle !== "function") {
    return null;
  }

  const handleBuffer = window.getNativeWindowHandle();

  if (!Buffer.isBuffer(handleBuffer) || handleBuffer.length === 0) {
    return null;
  }

  if (handleBuffer.length >= 8) {
    return handleBuffer.readBigUInt64LE(0).toString();
  }

  return handleBuffer.readUInt32LE(0).toString();
}

function buildForegroundWindowCommand(handleValue) {
  return [
    "$signature = @'",
    "using System;",
    "using System.Runtime.InteropServices;",
    "public static class Win32WindowActivator {",
    "  [DllImport(\"user32.dll\")] public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);",
    "  [DllImport(\"user32.dll\")] public static extern bool BringWindowToTop(IntPtr hWnd);",
    "  [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr hWnd);",
    "}",
    "'@",
    "Add-Type $signature",
    `$handle = [intptr]${handleValue}`,
    "[void][Win32WindowActivator]::ShowWindowAsync($handle, 9)",
    "[void][Win32WindowActivator]::BringWindowToTop($handle)",
    "[void][Win32WindowActivator]::SetForegroundWindow($handle)"
  ].join("; ");
}

function bringWindowToForeground(window, runCommand = execFile) {
  if (process.platform !== "win32") {
    return;
  }

  const handleValue = readNativeWindowHandle(window);

  if (!handleValue) {
    return;
  }

  runCommand(
    "powershell.exe",
    ["-NoProfile", "-Command", buildForegroundWindowCommand(handleValue)],
    { windowsHide: true },
    () => {}
  );
}

function revealMainWindow(
  window,
  activateWindow = bringWindowToForeground,
  scheduleActivation = setTimeout
) {
  window.show();
  window.moveTop();
  window.focus();

  if (process.platform === "win32") {
    window.setAlwaysOnTop(true, "screen-saver");

    for (const delay of WINDOW_ACTIVATION_DELAYS_MS) {
      scheduleActivation(() => {
        activateWindow(window);
      }, delay);
    }

    scheduleActivation(() => {
      window.setAlwaysOnTop(false);
    }, WINDOW_TOPMOST_RELEASE_DELAY_MS);
  }
}

function createMainWindow(BrowserWindow, options = {}) {
  const {
    activateWindow = bringWindowToForeground,
    scheduleActivation = setTimeout
  } = options;
  const window = new BrowserWindow(getMainWindowOptions());
  configureMediaPermissions(window.webContents && window.webContents.session);
  window.once("ready-to-show", () => {
    revealMainWindow(window, activateWindow, scheduleActivation);
  });
  window.loadFile(path.join(__dirname, "ui", "index.html"));
  return window;
}

function startApp(electron = require("electron")) {
  const { app, BrowserWindow } = electron;

  app.whenReady().then(() => {
    createMainWindow(BrowserWindow);

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow(BrowserWindow);
      }
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit();
    }
  });
}

function shouldStartApp(runtimeProcess = process) {
  return Boolean(
    runtimeProcess &&
      runtimeProcess.versions &&
      runtimeProcess.versions.electron
  );
}

if (shouldStartApp()) {
  startApp();
}

module.exports = {
  bringWindowToForeground,
  buildForegroundWindowCommand,
  configureMediaPermissions,
  createMainWindow,
  getMainWindowOptions,
  isMicrophonePermission,
  revealMainWindow,
  shouldStartApp,
  startApp
};
