# HP 12C Platinum keypad and UI audit — planning only

Target: the later Platinum behavior documented by HP User's Guide Edition 5 (August 2007), with the black-case, silver-header 2014 unit in the local photo as visual reference. Do not use the classic gold HP-12C keypad, and do not use the first 2003 Platinum revision that lacks parentheses/Undo/Backspace.

## Sources and inspection method

- HP manual, Edition 5, F2231AA-90001: https://hpcalcs.com/downloads/HP12cPlatinum_user_guide_English_EN.pdf . Visually inspected printed pages 16, 18–20, 26, 86, 89, 111, 238, 278. Printed page number equals one-based PDF page in this file. Local parent package copy: `references/hp12c-platinum-users-guide-ed5-2007.pdf`.
- Official licensed product page, dimensions and current feature headline: https://hpcalcs.com/product/hp-12c-platinum-calculator/ . Physical device 129 × 79 × 15 mm. Use dimensions as a visual reference, not a fixed responsive UI constraint.
- Full-resolution photo: https://upload.wikimedia.org/wikipedia/commons/d/d7/HP_12C_Platinum.jpg . Local parent package copy: `references/hp12c-platinum-photo-2014.jpg`.
- Photo provenance: https://commons.wikimedia.org/wiki/File:HP_12C_Platinum.jpg . Mr Yukio, own photograph of a 2014 model, 12 October 2019; later crop/distortion cleanup by Pittigrilli. Current image 3313 × 2030, 2,034,485 bytes. CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/ . Preserve attribution and changes if redistributing the photo or a modified photo. Do not bundle the photo as the calculator's background or pretend it is interactive source code. An independently drawn UI is required.
- Model difference cross-check only (not behavioral authority): https://www.educalc.net/page/1725089/ . The later Platinum has blue parentheses on STO/RCL, Undo on divide, and Backspace on minus.

## Physical grid and dispatch naming

There are 39 physical keys occupying a 4-row × 10-column grid. ENTER occupies row 3 column 6 and row 4 column 6. The other 38 keys each occupy one cell. Preserve this physical order in wide mode. Apply the exact layout-selection algorithm in IMPLEMENTATION_PLAN.md: width720+ is wide, as is short landscape width600+ with height<560; otherwise use its five-column compact matrix below width720. That explicit owner-oriented adaptation overrides physical positions only, never key identities or functions. R1 is the top keypad row. Rows and columns are one-based.

The table below uses `primary / f-shift / g-shift`. A dash is an unassigned legend, not permission to invent a feature. `CLEAR` is a printed bracket spanning five distinct f-shift operations; `BOND` spans PRICE and YTM; `DEPRECIATION` spans SL, SOYD and DB. These bracket headings are noninteractive group captions.

IMPORTANT: Primary label `x↔y` is the swap/exchange key; do not misread the photographic arrow as `x≥y`. The only conditional comparison on that physical key is blue `x≤y`.

| Position | Stable key id | Primary label/action | f-shift legend/action | g-shift legend/action | Physical keycode |
|---|---|---|---|---|---|
| R1C1 | n | n: TVM periods | AMORT | 12× | 11 |
| R1C2 | i | i: periodic percent interest | INT: simple interest | 12÷ | 12 |
| R1C3 | pv | PV | NPV | CF₀ | 13 |
| R1C4 | pmt | PMT | RND | CFⱼ | 14 |
| R1C5 | fv | FV | IRR | Nⱼ | 15 |
| R1C6 | chs | CHS | RPN | DATE | 16 |
| R1C7 | digit7 | 7 | display precision 7 (f followed by 7) | BEG | 7 |
| R1C8 | digit8 | 8 | display precision 8 | END | 8 |
| R1C9 | digit9 | 9 | display precision 9 | MEM | 9 |
| R1C10 | divide | ÷ | no printed legend | Undo arrow | 10 |
| R2C1 | power | yˣ | PRICE (BOND) | √x | 21 |
| R2C2 | reciprocal | 1/x | YTM (BOND) | eˣ | 22 |
| R2C3 | percentTotal | %T | SL (DEPRECIATION) | LN | 23 |
| R2C4 | percentChange | Δ% | SOYD (DEPRECIATION) | FRAC | 24 |
| R2C5 | percent | % | DB (DEPRECIATION) | INTG | 25 |
| R2C6 | eex | EEX | ALG | ΔDYS | 26 |
| R2C7 | digit4 | 4 | display precision 4 | D.MY | 4 |
| R2C8 | digit5 | 5 | display precision 5 | M.DY | 5 |
| R2C9 | digit6 | 6 | display precision 6 | x̄w (weighted mean) | 6 |
| R2C10 | multiply | × | no printed legend | x² | 20 |
| R3C1 | runStop | R/S | P/R | PSE | 31 |
| R3C2 | singleStep | SST | CLEAR Σ | BST | 32 |
| R3C3 | rollDown | R↓ | CLEAR PRGM | GTO | 33 |
| R3C4 | swapXY | x↔y | CLEAR FIN | x≤y | 34 |
| R3C5 | clearX | CLx | CLEAR REG | x=0 | 35 |
| R3C6, R4C6 | enterEquals | ENTER / = (mode dependent) | CLEAR PREFIX | blue '=' is the ALG designation of this same physical key; direct ENTER is '=' in ALG | 36 |
| R3C7 | digit1 | 1 | display precision 1 | x̂,r (estimate x and correlation) | 1 |
| R3C8 | digit2 | 2 | display precision 2 | ŷ,r (estimate y and correlation) | 2 |
| R3C9 | digit3 | 3 | display precision 3 | n! | 3 |
| R3C10 | subtract | − | no printed legend | Backspace left arrow | 30 |
| R4C1 | on | ON | OFF (power toggle) | no printed legend | 41 (not recordable) |
| R4C2 | fShift | f | shift key itself | no alternate feature | 42 |
| R4C3 | gShift | g | shift key itself | no alternate feature | 43 |
| R4C4 | store | STO | no printed legend | ( | 44 |
| R4C5 | recall | RCL | no printed legend | ) | 45 |
| R4C7 | digit0 | 0 | display precision 0 | x̄ (mean x/y) | 0 |
| R4C8 | decimal | . | scientific display mode (f + .) | s (sample standard deviations) | 48 |
| R4C9 | sigmaPlus | Σ+ | no printed legend | Σ− | 49 |
| R4C10 | add | + | no printed legend | LSTx | 40 |

### Matrix clarifications that prevent common cloning mistakes

1. RPN is selected by `f CHS`; ALG is selected by `f EEX`.
2. `ENTER` is a double-height key; in ALG its direct action is equals. It never requires the user to press g first to evaluate an ALG expression. The printed blue equals glyph is an alternate mode designation, not an instruction to insert an extra g key.
3. The Platinum's LSTx is `g +`, not the classic HP-12C `g ENTER` position. The manual's LASTX symbol in extracted text can be mistaken for ENTER because of font encodings. Inspect rendered page 238 and the photo.
4. Parentheses are `g STO` and `g RCL`, not on Enter.
5. Undo is `g ÷`, Backspace is `g −`, and square is `g ×`.
6. Digits have f functions even though no corresponding label is printed above them: `f 0` through `f 9` choose fixed decimal-place count. `f .` chooses scientific display.
7. Functions without a printed shifted label must follow the target firmware's handling; do not fill empty f/g slots with arbitrary features. Specifically do not assert `g ENTER = LASTX`.
8. `12×` and `12÷` are financial-entry shortcuts: do not implement them as generic BA II Plus P/Y or C/Y settings.
9. Physical two-digit program keycodes match the original row/column scheme; digit keys use the digit value instead. Do not derive arithmetic keycodes from their ASCII names.
10. Contrast adjustment is a separate held-key chord: hold f and press + or − (manual p16). Do not confuse it with a sequential unassigned f-shift operation. Implement an accessible contrast setting as well as the chord. Hardware ON held with decimal separator and hardware diagnostic chords need an explicit engine/UI policy; see main plan.

## Faceplate and UI requirements

The visual reference is a wide landscape calculator: dark rounded rectangular shell; brushed silver/light platinum header; large recessed pale gray LCD across most of the header; small product text at the upper left; small right-hand brand area; black key deck beneath. Numeric and operation primary legends are white/off-white. Most keys have a lighter upper face and sloping dark lower face. The f shift key is orange, the g shift key is cyan/teal. ENTER is a tall narrow dark key with vertically stacked letters E N T E R and the equals sign near its lower end.

The manual calls the upper shifted legends gold; the reference photo renders them closer to salmon under its lighting. The authoritative screen palette for this project is the gold/amber palette in IMPLEMENTATION_PLAN.md and design-tokens.json. Use that single palette consistently. The photo establishes physical positions and materials, not measured colorimetry.

Suggested logical reference canvas is 1290 × 790 units (the physical device's 129:79 ratio scaled by 10). Treat it only as the initial landscape design guide. Responsive app geometry must be driven by available width AND height and must allow the keypad and LCD dimensions to change, because the user explicitly rejected fixed-ratio calculator containers. Use a full-viewport root, flexible display/header region, and a 10-column/4-row keypad grid with `minmax(0,1fr)` tracks. Span the ENTER control across rows 3–4 in column 6. Font size, gaps, padding and label positions scale with available cell size, not a fixed transform of a single giant screenshot.

Use the exact responsive algorithm, compact key matrix, minimums, viewport acceptance sizes and font policy in IMPLEMENTATION_PLAN.md. Wide mode uses this 10-column table; narrow mode uses its prescribed 5-column layout. Both fill available width and height; scroll only below the specified sizes or for enlarged accessibility text. Do not substitute a rotate-only hint, force an aspect ratio, or hide functions.

Avoid hardcoded `width: 1290px`, fixed `aspect-ratio` as the sizing authority, or `transform: scale(...)` on the whole UI. An SVG diagram may be included as reference artwork, but the actual buttons must be semantic interactive controls with text.

The official photo has an HP logo and HEWLETT-PACKARD strip. The project should identify itself as an independent compatible simulator and keep its own app identity in About. Do not claim HP endorsement or imply this software can be used inside CFA exams. Brand/artwork licensing is separate from behavioral compatibility.

## LCD model and annunciators

Model the numeric output separately from labels and status; do not generate it by replacing a single text blob. A monospace/segmented numerical renderer should retain ten significant numeric positions, leading minus position, decimal/thousands separators and exponent layout. Input may display a trailing decimal point. Output scientific notation has a mantissa and two-digit signed exponent; the HP format is not a normal JavaScript `1.23e+4` string.

Status targets shown in Ed5 p86: `RPN`, `ALG`, parentheses `( )`, `f`, `g`, `BEGIN`, `D.MY`, `C`, `PRGM`. Add the Undo arrow when an eligible clear can be undone (p20). The battery icon exists on the physical device (p16); software can omit simulated battery depletion or show it only in a diagnostic/reference mode, but must document that choice. A normal desktop/web app must not randomly run out of fake batteries.

- RPN and ALG mutually exclusive.
- Parentheses marker visible while ALG has pending open parentheses; max 13 pending levels per p26.
- f/g visible while corresponding prefix is armed; consume/cancel appropriately.
- BEGIN indicates beginning-of-period payments. END mode is indicated by absence of BEGIN.
- D.MY indicates day-month-year input; month-day-year has no D.MY marker.
- C indicates the special compound-interest odd-period setting (engine plan supplies exact sequence).
- PRGM means program-entry mode.
- Undo arrow indicates a narrowly eligible immediately preceding clear, not an unrestricted history undo feature.
- Running is a main display state for a running program or iterative solver; an animated/flashing state should respect reduced-motion preference without changing calculation semantics.
- `Error n` and `Pr Error` are main display states, with recovery behavior tested. `Pr Error` is a continuous-memory-reset notice, not an arbitrary programming syntax error.
- During `f CLEAR PREFIX` hold, show full mantissa; restore the previously selected display style on release. Desktop and browser must support pointer-down/up and keydown/up for this hold action. Do not mutate the numeric X value merely to show all its digits.

## Keyboard and touch integration gates

Use one input adapter for mouse, touch, physical keyboard and automation; canonical calculator commands feed a single engine. Shifted labels can be made directly clickable as an explicit convenience, but clicking them must execute exactly the same command as pressing f/g followed by the physical key. A single click/tap must never dispatch both the label command and its parent key.

The user requires Backspace to remove one character and Delete/Escape to behave as clear-entry (like their BA II Plus CE|C). HP's actual key label is `CLx`; do not invent a physical `CE|C` key in the HP keypad. Native HP Backspace, `g −`, removes one character during entry but clears the whole current number after a calculation (p18–19). The final plan must distinguish this native HP behavior from any deliberate keyboard convenience override after a result. User direction wins if the adapter intentionally treats keyboard Backspace as one-character editing in more situations. This must be tested and written in Help; never silently assume full hardware fidelity for an overridden key.

Recommended direct keyboard table: digits/numpad digits, decimal/numpad decimal, +-*/; Enter and '=' map enterEquals; Backspace maps the selected editing command; Delete/Escape maps CLx; F maps f shift, G maps g shift; N/I/V/T/Y can optionally map n/i/PV/PMT/FV only when documented (do not collide F with FV); `(` and `)` map the native ALG parenthesis commands; `^` maps y^x if the optional shortcut is added and tested. Ctrl/Meta/Alt shortcuts and focused text inputs must retain browser/OS behavior unless an explicit app command such as copy is implemented. Prevent browser Backspace navigation only while calculator owns focus. Handle keyboard repeat intentionally: digits/operators may repeat normally; mode, power, store-prefix, program-run and clears should not accidentally toggle repeatedly from a held key. Use `event.key`, not machine-specific scan codes alone.

Tab must move through controls; focus ring must remain visible and distinct from active f/g prefix state. Space activates focused buttons exactly once. Main buttons need accessible names that mention primary/f/g labels. Put a short live display value/status in an accessible output element. Announce final numeric results and errors, not every visual animation frame. Each shifted action also needs an accessible route through f/g prefixes, even if the literal tiny legend itself is not focusable. Touch targets ideally ≥44px; if the full landscape matrix needs smaller at narrow width, offer zoom/scroll rather than masking functions.

## UI test checklist that exercises every key family

- Count exactly 39 distinct primary controls; assert physical grid/Enter span and row ordering.
- Snapshot labels against this matrix; verify no `LASTX` under Enter, no parentheses under Enter, no accidental BA II Plus worksheet controls.
- Test every primary key, every assigned f and g command, and digit-based display-format prefix; record dispatch id and engine result/state. Empty legend slots must not dispatch invented functions.
- Assert f and g prefix armed indicators, switching/cancel, long holds, click target bubbling, keyup restore of mantissa, pointer cancellation, browser blur and focus recovery.
- Verify mouse/touch/keyboard command parity. Separate native HP Backspace from chosen keyboard override in fixtures. Delete one-digit entry, signed entry, mantissa decimal point, EEX exponent, exponent sign, prior result, error display, stored memory, cash-flow context, ALG pending calculation and program entry.
- Clear-entry must not erase unrelated financial/storage/cash-flow/program data. Explicit CLEAR FIN/Σ/REG/PRGM must erase exactly their documented sets and retain unrelated sets. Undo restores the right scope only while its indicator is on.
- Switch RPN↔ALG with stored data/programs present; verify mode indicator and transition semantics without remounting/resetting the app.
- Date-format, BEGIN/END, odd-period C, display precision/scientific and PRGM indicators must reflect engine state after user actions, restored state, reset, and program execution.
- All key labels and LCD content visible at Chrome viewport 1920×1080, 1366×768, 1024×768, 800×600, 600×900, 390×844, and short 1280×400; desktop main window 1600×900, 1000×600, 700×450; browser zoom 80%,100%,125%,150%,200%; Windows scaling 100%,125%,150%,200% where test environment supports it.
- Resize during unfinished RPN and ALG calculations and while a program/IRR solver runs; state must survive. No page reload, engine reset or lost held-key latch.
- Test visible focus, Tab/Shift+Tab order, screen-reader names, text selection/copy, high contrast, reduced motion, and zero duplicate events from touch-generated mouse clicks.
