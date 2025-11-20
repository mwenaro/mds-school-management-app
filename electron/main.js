const { app, BrowserWindow } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  const startUrl = process.env.ELECTRON_START_URL || (app.isPackaged ? `file://${path.join(__dirname, '..', 'out', 'index.html')}` : "http://localhost:3000");
  if (startUrl.startsWith("file://")) {
    win.loadURL(startUrl);
  } else {
    win.loadURL(startUrl);
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") app.quit();
});
