// Minimal preload script. Expose safe APIs here if needed.
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  platform: process.platform,
});
