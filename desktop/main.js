// Clearwell desktop: runs the plant server inside the app on a private local port and shows the UI in a window.
// Accounts, the session key and the plant state live in the app's own data folder, so it works offline.
import { app, BrowserWindow, Menu, dialog, shell } from 'electron';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const here = import.meta.dirname;
const dataDir = path.join(app.getPath('userData'), 'data');

/** @type {{ url: string, close: () => Promise<void> } | null} */
let server = null;
/** @type {BrowserWindow | null} */
let win = null;

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

async function startPlant() {
  // The server reads its data folder when it loads, so set it first.
  process.env.CLEARWELL_DATA = dataDir;
  const { startServer } = await import(pathToFileURL(path.join(here, 'build', 'server.mjs')).href);
  // Port 0: the system picks a free one. 127.0.0.1: nothing else on the network can reach it.
  server = await startServer({ port: 0, host: '127.0.0.1', staticDir: path.join(here, 'build', 'client') });
}

function openWindow() {
  if (!server) return;
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 960, minHeight: 640,
    title: 'Clearwell', backgroundColor: '#EDEDED', show: false,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
  });
  win.once('ready-to-show', () => win?.show());
  win.on('closed', () => { win = null; });
  const origin = new URL(server.url).origin;
  // Links that leave the app open in the browser; the window itself never navigates away from Clearwell.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) void shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (new URL(url).origin !== origin) { e.preventDefault(); if (/^https?:/.test(url)) void shell.openExternal(url); } });
  void win.loadURL(server.url);
  if (process.env.CLEARWELL_SELFTEST) selfTest(win, process.env.CLEARWELL_SELFTEST);
}

/** CLEARWELL_SELFTEST=/path/shot.png: once the window has loaded, save a screenshot, report what it shows and quit. */
function selfTest(w, file) {
  w.webContents.once('did-finish-load', () => setTimeout(async () => {
    const img = await w.webContents.capturePage();
    const fs = await import('node:fs');
    fs.writeFileSync(file, img.toPNG());
    const seen = await w.webContents.executeJavaScript('({ title: document.title, login: !!document.querySelector(".cw-login"), demo: document.querySelectorAll(".cw-login-demo button").length })');
    console.log('SELFTEST', JSON.stringify({ url: w.webContents.getURL(), ...seen }));
    app.quit();
  }, 2500));
}

function buildMenu() {
  const isMac = process.platform === 'darwin';
  /** @type {Electron.MenuItemConstructorOptions[]} */
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { role: 'fileMenu' },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        ...(app.isPackaged ? [] : [{ role: 'toggleDevTools' }]),
        { type: 'separator' },
        { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    { role: 'windowMenu' },
    {
      role: 'help',
      submenu: [
        { label: 'Show Data Folder', click: () => { void shell.openPath(dataDir); } },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(/** @type {any} */ (template)));
}

app.whenReady().then(async () => {
  buildMenu();
  try {
    await startPlant();
  } catch (err) {
    dialog.showErrorBox('Clearwell could not start', String(err instanceof Error ? err.stack ?? err.message : err));
    app.exit(1);
    return;
  }
  openWindow();
  app.on('activate', () => { if (!win) openWindow(); });
});

// On the Mac the app stays open with no windows, like other Mac apps; the plant keeps running.
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

// Save the plant state before quitting.
let closing = false;
app.on('before-quit', (e) => {
  if (!server || closing) return;
  e.preventDefault();
  closing = true;
  const s = server;
  server = null;
  void s.close().finally(() => app.quit());
});
