'use strict';

const { app, BrowserWindow, ipcMain, Menu, net, protocol, session, shell, screen } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const ORIGIN = 'syntax://app';
const ROOT = path.join(__dirname, 'app');
const CSP = "default-src 'self'; script-src 'self' 'sha256-HASH_PLACEHOLDER'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self'; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-src 'none'; form-action 'none'";
const fs = require('node:fs');
const { createHash } = require('node:crypto');

app.setName('Syntax');
protocol.registerSchemesAsPrivileged([{ scheme: 'syntax', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

function localPath(raw) {
  const url = new URL(raw);
  if (url.protocol !== 'syntax:' || url.hostname !== 'app' || url.username || url.password || url.port) return null;
  const relative = decodeURIComponent(url.pathname).replace(/^\//, '') || 'index.html';
  if (/[:\\\0]/.test(relative)) return null;
  const full = path.resolve(ROOT, relative);
  return full.startsWith(ROOT + path.sep) ? full : null;
}

function external(raw) {
  const url = new URL(raw);
  if (url.origin === 'https://github.com' && !url.username && !url.password && /^\/MrWalbeck\/Syntax(?:\/|$)/.test(url.pathname)) {
    void shell.openExternal(url.href).catch(() => {});
  }
}

const UPDATE_API = 'https://api.github.com/repos/MrWalbeck/Syntax/releases?per_page=10';
const RELEASES = 'https://github.com/MrWalbeck/Syntax/releases';
const UPDATE_LIMIT = 524288;

ipcMain.on('syntax:version', (event) => { event.returnValue = app.getVersion(); });
ipcMain.handle('syntax:read-releases', async () => {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 8000);
  try {
    const response = await net.fetch(UPDATE_API, {
      signal: stop.signal,
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Syntax-Update-Check' },
    });
    if (!response.ok) throw new Error('Release check unavailable');
    const type = response.headers.get('content-type') || '';
    if (!type.startsWith('application/json')) throw new Error('Release check unavailable');
    const body = await response.text();
    if (body.length > UPDATE_LIMIT) throw new Error('Update metadata limit exceeded');
    return { json: body };
  } finally {
    clearTimeout(timer);
  }
});
ipcMain.handle('syntax:open-release', async (_event, raw) => {
  const url = new URL(String(raw));
  const expected = url.href.startsWith(RELEASES + '/download/v') || url.href === RELEASES;
  if (url.origin !== 'https://github.com' || url.username || url.password || !expected || !/^\/MrWalbeck\/Syntax(?:\/|$)/.test(url.pathname)) {
    throw new Error('Browser unavailable');
  }
  await shell.openExternal(url.href);
});

let mainWindow;
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    app.setAppUserModelId('com.rameez.syntax');
    const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const inline = [...index.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) =>
      `'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`);
    const csp = CSP.replace("'sha256-HASH_PLACEHOLDER'", inline.join(' '));
    protocol.handle('syntax', async (request) => {
      try {
        const file = localPath(request.url);
        if (!file || (request.method !== 'GET' && request.method !== 'HEAD')) return new Response(null, { status: 404 });
        const response = await net.fetch(pathToFileURL(file).href, { method: request.method, headers: request.headers });
        if (!file.endsWith(`${path.sep}index.html`)) return response;
        const headers = new Headers(response.headers);
        headers.set('Content-Security-Policy', csp);
        return new Response(response.body, { status: response.status, headers });
      } catch {
        return new Response(null, { status: 404 });
      }
    });
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_details, callback) => callback({ cancel: true }));
    const stateFile = path.join(app.getPath('userData'), 'window-state.json');
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(stateFile, 'utf8')) || {}; } catch { /* first run */ }
    const area = screen.getPrimaryDisplay().workAreaSize;
    const size = (value, fallback, min, max) => Math.min(Math.max(min, Number.isInteger(value) ? value : fallback), max);
    const win = new BrowserWindow({
      width: size(saved.width, 1000, 380, area.width),
      height: size(saved.height, 860, 480, area.height),
      minWidth: Math.min(380, area.width), minHeight: Math.min(480, area.height),
      show: false, backgroundColor: '#1F1D1A', title: 'Syntax',
      icon: path.join(__dirname, 'build', 'icon.png'),
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, preload: path.join(__dirname, 'preload.js') },
    });
    mainWindow = win;
    win.once('ready-to-show', () => win.show());
    win.on('close', () => {
      try { fs.writeFileSync(stateFile, JSON.stringify(win.getNormalBounds())); } catch { /* non-fatal */ }
    });
    win.on('closed', () => { mainWindow = null; });
    win.webContents.setWindowOpenHandler(({ url }) => {
      external(url);
      return { action: 'deny' };
    });
    win.webContents.on('will-navigate', (event, url) => {
      const target = new URL(url);
      if (target.protocol === 'syntax:' && target.host === 'app' && target.pathname === '/index.html') return;
      event.preventDefault();
      external(url);
    });
    win.webContents.on('will-attach-webview', (event) => event.preventDefault());
    await win.loadURL(`${ORIGIN}/index.html`);
  }).catch((error) => { console.error(error); app.exit(1); });
  app.on('window-all-closed', () => app.quit());
}
