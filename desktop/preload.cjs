// The game stays a browser game. This only tells it which audio twin to ask
// for: the Electron wrap unpacks .opus from the asar, the web zip ships .ogg.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('__DPS_DESKTOP__', true);
// The lazy MIDI manifest uses paths relative to live/. Chromium refuses to
// fetch file: URLs, so the wrap resolves those bytes through the main process.
// The handler accepts only assets/midi/*.mid; nothing outside live/ is exposed.
contextBridge.exposeInMainWorld('econlander', {
  readMidi: (rel) => ipcRenderer.invoke('read-midi', rel),
});
