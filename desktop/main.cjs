// EconLander — Electron wrap.
// The live/ folder is the one itch hosts; nothing is copied or forked.
// Opus twins are unpacked from the asar (see package.json build.asarUnpack).
const { app, BrowserWindow, Menu, shell, session, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const LIVE = path.join(__dirname, '..', 'live');
const PROBE = process.env.BLL_PROBE === '1';

// file:// cannot fetch, so the latent MIDI cabinet is resolved in the main
// process and returned as base64. Only the MIDI folder is reachable.
ipcMain.handle('read-midi', (_event, rel) => {
  if (typeof rel !== 'string' || !rel.startsWith('assets/midi/') || !rel.endsWith('.mid')) return null;
  const abs = path.resolve(LIVE, rel);
  if (!abs.startsWith(path.resolve(LIVE) + path.sep)) return null;
  try { return fs.readFileSync(abs).toString('base64'); } catch { return null; }
});

if (PROBE) {
  // Agent/probe runs must never touch the author's real saves.
  app.setPath('userData', path.join(require('os').tmpdir(), `bll-agent-${process.pid}`));
}

const single = app.requestSingleInstanceLock();
if (!single) app.quit();

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#05070a',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      backgroundThrottling: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(LIVE, 'index.html'));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12' && !app.isPackaged) win.webContents.toggleDevTools();
  });
}

app.whenReady().then(() => {
  session.defaultSession.webRequest.onBeforeRequest((details, cb) => {
    const u = details.url;
    if (PROBE && /^https?:/i.test(u)) return cb({ cancel: true });
    cb({});
  });
  createWindow();
});
app.on('second-instance', () => {
  const w = BrowserWindow.getAllWindows()[0];
  if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
