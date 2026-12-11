/**
 * Desktop storage bridge (isolated preload world).
 *
 * ONE immutable async API exposed to the renderer via contextBridge. Every
 * method returns an explicit acknowledgment — no fire-and-forget writes, no
 * reassignable/overridable global, no minified-bundle mutation.
 *
 * The shared renderer storage adapter consumes load()/save()/clear(). We alias
 * the same frozen API object under two names so the repaired shared source can
 * detect it regardless of which contract name it standardises on:
 *   - __HP12C_DESKTOP_API__      (canonical, full async load/save/clear)
 *   - __HP12C_DESKTOP_STORAGE__  (legacy name, SAME full API — not the old
 *                                 load-only stub that broke continuous memory)
 *
 * contextIsolation/sandbox stay ON; Electron 33 exposes these read-only and
 * non-configurable, so the renderer cannot reassign them (the old injected
 * reassignment of __HP12C_DESKTOP_STORAGE__ was the D01 root cause).
 */
const { contextBridge, ipcRenderer } = require('electron');

const api = Object.freeze({
  // -> Promise<string | null>  (JSON state text, or null when none/last-good unusable)
  load: () => ipcRenderer.invoke('hp12c:load'),
  // -> Promise<{ ok: boolean; error?: string }>  (acknowledged atomic write + backup)
  save: (json) => ipcRenderer.invoke('hp12c:save', json),
  // -> Promise<{ ok: boolean; error?: string }>
  clear: () => ipcRenderer.invoke('hp12c:clear'),
});

contextBridge.exposeInMainWorld('__HP12C_DESKTOP_API__', api);
contextBridge.exposeInMainWorld('__HP12C_DESKTOP_STORAGE__', api);