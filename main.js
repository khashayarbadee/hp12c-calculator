/**
 * Electron main: loads packaged renderer; persists calculator state to a JSON
 * file in userData with an atomic write + last-good backup.
 *
 * Context isolation stays ON (contextIsolation=true, nodeIntegration=false,
 * sandbox=true). The renderer can only reach this via the immutable
 * __HP12C_DESKTOP_API__ bridge (load/save/clear -> ipcRenderer.invoke).
 */
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Isolated-profile support for E2E (D03): when set, relocate userData so tests
// never clobber the user's real calculator memory. Production runs leave this
// unset and use the normal per-app userData directory.
if (process.env.HP12C_USER_DATA_DIR) {
  app.setPath('userData', process.env.HP12C_USER_DATA_DIR);
}

const STATE_FILE = () => path.join(app.getPath('userData'), 'hp12c-state.json');
const BACKUP_FILE = () => path.join(app.getPath('userData'), 'hp12c-state.bak.json');
// Cap payload size to stop a pathological save (e.g. the exponentially-growing
// undo snapshot) from flooding disk / freezing the main process on read.
const MAX_STATE_BYTES = 2 * 1024 * 1024;

let win = null;

/** Read JSON text if (a) it parses to an object and (b) has a numeric version. */
function readValidFile(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && typeof parsed.version === 'number') {
      return raw;
    }
  } catch {}
  return null;
}

/** load(): return primary, else last-good backup, else null. */
function loadState() {
  const primary = readValidFile(STATE_FILE());
  if (primary !== null) return primary;
  return readValidFile(BACKUP_FILE());
}

/** save(): rotate current -> .bak, atomic-write new primary (tmp + rename). */
function saveState(json) {
  try {
    if (typeof json !== 'string' || json.length === 0) {
      return { ok: false, error: 'invalid payload (expected non-empty string)' };
    }
    // Basic sanity before we persist it: must be JSON object with numeric version.
    let parsed;
    try { parsed = JSON.parse(json); } catch { return { ok: false, error: 'invalid JSON' }; }
    if (typeof parsed !== 'object' || parsed === null || typeof parsed.version !== 'number') {
      return { ok: false, error: 'not a versioned state object' };
    }
    const bytes = Buffer.byteLength(json, 'utf8');
    if (bytes > MAX_STATE_BYTES) {
      return { ok: false, error: `state too large (${bytes} bytes > ${MAX_STATE_BYTES})` };
    }

    const dir = path.dirname(STATE_FILE());
    fs.mkdirSync(dir, { recursive: true });

    // Rotate the current primary into backup BEFORE overwriting, so a crash
    // mid-write leaves a recoverable last-good copy.
    const current = readValidFile(STATE_FILE());
    if (current !== null) {
      fs.writeFileSync(BACKUP_FILE(), current, 'utf8');
    }

    const tmp = STATE_FILE() + '.tmp';
    fs.writeFileSync(tmp, json, 'utf8');
    fs.renameSync(tmp, STATE_FILE()); // atomic on same volume
    return { ok: true };
  } catch (e) {
    console.error('[hp12c:save] failed:', e);
    return { ok: false, error: String(e && e.message || e) };
  }
}

/** clear(): remove primary + backup + any temp. */
function clearState() {
  try {
    for (const f of [STATE_FILE(), BACKUP_FILE(), STATE_FILE() + '.tmp']) {
      try { fs.unlinkSync(f); } catch {}
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e && e.message || e) };
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1024, height: 760, minWidth: 320, minHeight: 480,
    show: false, autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      devTools: false,
    },
    icon: path.join(__dirname, 'renderer', 'favicon.svg'),
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  ipcMain.handle('hp12c:load', () => loadState());
  ipcMain.handle('hp12c:save', (_e, json) => saveState(json));
  ipcMain.handle('hp12c:clear', () => clearState());
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });