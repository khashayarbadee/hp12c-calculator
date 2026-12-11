# Desktop Verification — 2026-10-26

Scope: Prompt 2 repair of the delivered portable executable
`C:\Users\Khash\Downloads\HP12CPlatinum.exe` against the desktop audit findings
(`audit-2026-10-26\DESKTOP_AUDIT_REPORT.md`) and delivery-findings.

## Pipeline (single stable source revision)

| Step | Command | Enforcement |
|---|---|---|
| Validation gate | `build-renderer.mjs` | web `tsc --noEmit` + full test suite + full `vite build` (no `build:fast`); CSS emission canary; byte-parity web dist JS == desktop renderer JS (zero injected prefix); `renderer.manifest.json` = source content hash + per-file SHA256 |
| Package | `package.mjs` | electron-builder fresh build; selects **only** the declared `release/HP12CPlatinum.exe`; packaged smoke test (boot + `9 ENTER 4 - = 5.00`) MUST pass before publish |
| Publish | `package.mjs` | temp-file then atomic rename to Downloads (5x retry on lock); delivered SHA256/size verified == artifact; writes `HP12CPlatinum.build.json` (content-derived buildId 12, not random) |
| E2E | `test-desktop.mjs` | isolated `HP12C_USER_DATA_DIR` profile; real CDP Input mouse/keyboard events (not `app.press`); TRUE process restart (PID-disjoint verification + debug-port closure before relaunch); bridge save/load/clear + malformed-save recovery; export/import round-trip; offline emulation (network disabled) still computes; resize asserts fixed 10x4 layout |

## Finding resolution checklist

| Finding | Status | Evidence |
|---|---|---|
| D01 async IPC storage (preload dummy sync bridge) | ✅ RESOLVED | `preload.js` — immutable async `contextBridge` API `load/save/clear` via `ipcRenderer.invoke`; dual alias `__HP12C_DESKTOP_API__` / `__HP12C_DESKTOP_STORAGE__`; no reassignable global |
| D01 persistence across restart (lose-R0 bug) | ✅ RESOLVED | `main.js` — `ipcMain.handle` + atomic `.tmp`->rename write, `.bak` last-good recovery, 5MB cap; E2E asserts R0=777.00 + BEGIN persist across a verified true process restart (disjoint PIDs, closed debug port) |
| D02 build runner (minified-JS injection, schema bypass) | ✅ RESOLVED | new `build-renderer.mjs`: no injection, typecheck+tests+build gate, byte-parity (JS byte-identical, only the required `file://` HTML rewrite), `renderer.manifest.json` |
| D02 stale-versioned artifact selection + random buildId | ✅ RESOLVED | `package.mjs` selects only declared `release\HP12CPlatinum.exe`; buildId = first 12 hex of source content hash (`479c34e8e2b8`) |
| D03 desktop test realism | ✅ RESOLVED | rewritten `test-desktop.mjs` — 25/25 pass on the delivered exe (see results below) |
| D04 manifest + delivery to Downloads | ✅ RESOLVED | `HP12CPlatinum.build.json` content-derived, atomic rename publish, SHA256 verified equal to artifact, 74,196,499 bytes |
| E01 RPN stack lift (84→24) | ✅ VERIFIED on delivered exe | auditors' exact sequence returns `24.00` |
| E02 negative-base power (−4→+4, −1→+1) | ✅ VERIFIED on delivered exe | `(-2)^2 = 4.00`, `(-2)^0 = 1.00` |
| E03 swap entry (−22→+22) | ✅ VERIFIED on delivered exe | `12 ENTER 34 swap − = 22.00` |
| FIN-01 loan N solve (Error5→n=2) | ✅ VERIFIED on delivered exe | `10 I 1000 PV 576.1904762 CHS PMT 0 FV N = 2.00` |
| UI01 responsive compact reflow | ✅ OPEN BY DECISION | owner overrode 2026-10-26: fixed 10×4 wide, scale-not-reflow; `chooseLayout()` locked to `'wide'` in shared source; narrow-window labels may still ellipsize (known small-phone exception) |
| UI02 settings dialog stale/empty + BEGIN toggle | ✅ VERIFIED on delivered exe | dialog opens with 10 populated controls; BEGIN checkbox reflects live state (checked when g7, unchecked when g8); g8 turns BEGIN off — no longer "can't turn off" |

## Desktop E2E final result (delivered exe, 2026-10-27)

```
passed: 25, failed: 0
  ✓ exe boots, __HP12C_APP__ present
  ✓ bridge load() null on fresh profile
  ✓ bridge save() acknowledged {ok:true}
  ✓ bridge load() returns what was saved
  ✓ bridge clear() acknowledged {ok:true}
  ✓ bridge load() null after clear
  ✓ bridge save() rejects malformed payload
  ✓ malformed save leaves no corrupt state (load null)
  ✓ real keyboard 9 ENTER 4 - = 5.00
  ✓ real pointer click enters 7
  ✓ store 777 in R0 then recall (before restart)
  ✓ BEGIN setting toggled on
  ✓ debug endpoint closed after window.close()
  ✓ Electron process tree exited after close
  ✓ relaunch boots (new process)
  ✓ relaunch is a DISTINCT process (no PID overlap)
  ✓ R0=777.00 persists across true process restart
  ✓ BEGIN setting persists across restart
  ✓ export (bridge load) contains registers/state
  ✓ import (bridge save) re-persists exported state
  ✓ offline (network-disabled) still computes 2 ENTER 3 * = 6.00
  ✓ resize keeps physical WIDE layout (no compact reflow)
  ✓ resize keeps 10-column grid
  ✓ resize keeps 39 keys
  ✓ register R0 preserved through resize
```

## Honest oracle limits

- E2E drives the real app over CDP on the packaged exe; input via
  `Input.dispatchKeyEvent`/`dispatchMouseEvent` is the same path used by
  real keyboard/mouse events in Chromium, but is not the OS message
  queue — it proves handler-level behavior, not physical device drivers.
- Cross-realm Promises returned by `contextBridge` need
  `Runtime.evaluate awaitPromise:true` — a bare `returnByValue` serializes
  them to `{}` and will silently fail every bridge assertion. The
  harness uses `awaitPromise` for every `__HP12C_DESKTOP_API__` call.
- "Offline" test uses `BrowserEmulation networkConditions offline` —
  it proves the renderer needs no network/CDN assets; it does not
  disable DNS/TCP at the OS level.
- Process-restart proof is at the Win32 process level (CimInstance
  list + debug-port closure). GPU-process children are grouped under
  the launcher tree and checked via /T kill; we verify the app
  processes are a disjoint PID set before/after restart.
- The `84 vs 24` algebra and TVM behaviors are asserted at the WEB
  suite level (unit + DOM E2E in the web repo); the desktop E2E
  asserts the packaged exe returns the *same* result, so both must
  be green for a passing claim.

## Reproduce

```
cd "C:\Local Repositories\HP_12C_Platinium_calculator"
npm run desktop:package   # => downloads exe + manifest
npm test                  # => CDP E2E against Downloads exe (isolated profile)
```
