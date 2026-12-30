'use strict';

// The renderer cannot reach the network, so the update check runs here and the
// window only receives the release list. No learner data leaves the machine.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('syntaxUpdates', {
  version: ipcRenderer.sendSync('syntax:version'),
  readReleases: () => ipcRenderer.invoke('syntax:read-releases'),
  openRelease: (url) => ipcRenderer.invoke('syntax:open-release', url),
});
