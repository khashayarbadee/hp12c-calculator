# HP 12C Platinum — Financial Calculator (Electron desktop app)

An independent desktop implementation of an HP 12C Platinum–style RPN financial calculator,
built as an Electron application with a sandboxed renderer and a prebuilt, dependency-free
front end. Reverse Polish notation, financial worksheets, programming keys, and persistent
calculator memory are all implemented.

![Calculator UI](assets/hp12c-screenshot.png)

> Independent educational project. Not affiliated with, endorsed by, or sponsored by
> Hewlett-Packard. "HP 12C Platinum" identifies the calculator model this project is
> compatible with.

## Why it exists

The HP 12C is the reference tool of fixed-income and real-estate finance, and its RPN
workflow is worth understanding properly. This project reproduces the full keypad
(including the orange `f` and blue `g` prefix layers), implements the financial worksheets
from first principles, and packages the result as a portable Windows desktop app.

## Features

| Area | Support |
|---|---|
| Entry logic | RPN stack (`x`, `y`, `z`, `T`), `ENTER`, `x↔y`, `R↓`, `LSTx`, `CHS` |
| Prefix layers | `f` (orange) and `g` (blue) shifted functions, `PREFIX` display |
| Time value of money | `n`, `i`, `PV`, `PMT`, `FV`, `BEG`/`END`, `12×`, `12÷` shortcuts |
| Cash flows | `CF0`, `CFj`, `Nj`, `NPV`, `IRR` |
| Amortization | `AMORT`, `INT`, `PRN`, balances per payment |
| Bonds & depreciation | `PRICE`, `YTM`, `SL`, `SOYD`, `DB` |
| Statistics | `Σ+`/`Σ-`, means, standard deviations, correlation, curve fitting |
| Programming | `P/R`, `GTO`, `SST`, `BST`, `R/S`, `PSE` |
| Display & modes | Fixed/scientific formatting, `D.MY` / `M.DY`, `RPN` / `ALG` indicator set |
| Persistence | Calculator state saved to disk with atomic write + last-good backup |

## Architecture

```
main.js          Electron main process: window creation, sandboxed renderer, IPC bridge
preload.js       Narrow, immutable IPC surface exposed to the renderer
renderer/        Prebuilt UI bundle (HTML/CSS/JS) - no runtime npm dependencies
spec/            Engine and keypad specifications: keymap, workflows, compatibility gates
docs/            Verification notes and build/QA documentation
```

The renderer is sandboxed (`contextIsolation`, `nodeIntegration` off); all persistence goes
through an explicit preload bridge, and saved state is written atomically with a
`.bak` recovery path and a size cap so a corrupt save can never brick the app.

## Run it

```bash
npm install
npm start          # launches Electron against the prebuilt renderer/
```

Package a portable Windows executable:

```bash
npm run dist       # electron-builder -> release/
```

## Verification

The deliverable was validated end-to-end: a packaged smoke test boots the executable and
checks `9 ENTER 4 - ` → `5.00`, plus scripted UI checks for the keypad layout and state
persistence across a real restart. Notes live in `docs/`.

## Stack

Electron 33 · Node.js · TypeScript / esbuild (renderer build) · electron-builder

## License

MIT — see [LICENSE](LICENSE).
