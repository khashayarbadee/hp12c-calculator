# HP 12C Platinum engine and programming implementation requirements

Planning/research only; no calculator has been implemented here. Target the later silver HP 12C Platinum with RPN/ALG, parentheses, Backspace and Undo, using the HP-authored English User's Guide, Edition 5, August 2007, part F2231AA-90001, 288 PDF pages. The visible printed page and the one-based PDF page agree for this file.

Primary manual: https://literature.hpcalc.org/official/hp12cplatinum-ug-en.pdf (HP-authored document archived by HP Calculator Literature). Current calculator distributor copy: https://hpcalcs.com/downloads/HP12cPlatinum_user_guide_English_EN.pdf . Additional official HP training: https://h20331.www2.hp.com/Hpsub/downloads/HP12CPoperating.pdf . Official 2007 data sheet: https://h20331.www2.hp.com/hpsub/downloads/12cPlt_4AA1-3390ENUC.hires.pdf . All following requirements are independently worded engineering instructions, rather than copied manual prose.

## 1. State machine: do not implement the calculator as an expression string

Maintain an explicit serializable model:

- `power`: on/off; idle timestamp; logical contrast level.
- `mode`: RPN or ALG; run/manual versus programming editor versus executing program versus paused program.
- `entry`: idle, mantissa entry, exponent entry; a lexical buffer, mantissa sign, exponent sign, decimal-entered flag, exponent digit count, maximum significant-digit rules. A display string is not the stored number.
- `stack`: decimal values X, Y, Z, T; LAST X; `stackLiftEnabled`; sufficient auxiliary flags to reproduce the Appendix A stack-transition table.
- `alg`: pending binary operator and left operand, up to 13 open-parenthesis evaluation frames, calculation-complete flag, clear-entry/clear-calculation state, plus X/Y/Z/T observability needed by HP financial/statistical functions even in ALG.
- `prefix`: none, f, g, STO, RCL, STO arithmetic operator, decimal-register prefix, GTO address input, GTO editor-position input. Address and register digits belong to the prefix parser, not numeric entry.
- `registers`: R0..R9, R.0..R.9, n, i, PV, PMT, FV; statistic sums stored in R1..R6; CF0..CF80 with frequencies and actual program/cash-flow sharing rules (see oracle gates).
- `settings`: FIX 0..9 or SCI, dot/comma locale, M.DY/D.MY, BEGIN/END, odd-period C flag.
- `program`: instruction objects plus original physical keycodes, current/next PC, allocation metadata, pending compound instruction, run/stop reason, pause deadline.
- `undo`: one eligible pre-clear snapshot and an indicator; do not turn it into unlimited conventional undo.
- `error`: Error 0..9 or Pr Error, saved state to restore upon acknowledgment, and separate overflow state; never leak JavaScript NaN/Infinity or uncaught runtime exceptions to the LCD.
- `displayTransient`: mantissa while held, program-code while SST/BST held, MEM map; both key-down and key-up events matter.

Implement one canonical transition function for action/key events and one display formatter. Mouse, touch, physical keyboard, and program executor must call the same semantic operations. In PROGRAM mode a programmable operation becomes an instruction; it must not immediately calculate. A nonprogrammable control performs its control action and consumes no program line.

## 2. Number entry, correction and prefixes

References: manual pp.16-22, 27-30, 86-90, 232-238, 242-247.

1. Digits enter left to right. A decimal separator can be entered before digits (`.5`), a second separator must not create malformed data, leading zeros and negative zero require deliberate test cases. Preserve the typed form while entry is active, then apply FIX/SCI after entry terminates.
2. CHS changes the current mantissa sign, or the exponent sign when exponent entry is active. It is not subtraction.
3. EEX starts power-of-ten entry. Its mantissa and two-digit signed exponent must be separately editable. Cover exponent +/- changes, no exponent digits, and erasing through the EEX boundary. Do not add the literal `e` to a JavaScript eval string.
4. HP's native Backspace operation (`g` plus its physical blue Backspace key) removes the most recently entered character while entry is active; when a completed result is displayed, it clears X. The user additionally requires the physical PC **Backspace** to delete one character and PC **Delete**/**Esc** to perform CLx/clear-entry, matching the BA II Plus project's keyboard convention. IMPLEMENTATION_PLAN.md explicitly fixes result-editing behavior as a user-requested desktop/browser convenience; do not claim it is unchanged hardware behavior if it differs.
5. Native-key/editor convention (physical keyboard override is fixed by IMPLEMENTATION_PLAN.md): during active entry, Backspace removes one lexical character (last exponent digit, then exponent marker when empty, then mantissa digits/separator), normalizes an empty/bare-minus buffer to zero, and never clears saved registers. On a completed displayed result the on-screen native HP shifted Backspace clears X; physical keyboard Backspace MUST use the canonical-result one-character edit conversion in IMPLEMENTATION_PLAN.md. This is decided, not an implementation option. Delete invokes CLx once; pressing twice in ALG clears pending arithmetic as hardware CLx does. Distinguish this from all-clear and from CLEAR REG.
6. A mistaken f/g/STO/RCL/GTO prefix can be canceled with `f CLEAR PREFIX` (physical ENTER action). Cancel the prefix without losing X; show the full mantissa while the final key is held. f/g indicators are transient and extinguish on the next resolved operation, another shift, or cancel.
7. The four elementary arithmetic operators and most functions terminate digit entry. Digit, decimal, CHS, EEX, and incomplete prefix sequences do not prematurely finalize numeric entry. Follow p.234 rather than assuming every key causes a stack lift.
8. Consume an acknowledged error key without executing its normal function. Example: an error followed by `7` clears the error only; a second `7` begins entry. See p.90.
9. Do not intercept Ctrl/Alt/Meta browser or operating-system shortcuts. Prevent browser history navigation for handled Backspace and browser scrolling for handled keys only while the calculator has keyboard focus. Key repeat may repeat digits and Backspace but must not cause double-click or duplicate financial solves.

## 3. RPN: exact four-level stack rules

References: Appendix A pp.232-241. X is displayed, Y is next, Z above Y, T at the top.

- A normal numeric recall/entry starts with stack lift when enabled: `(X,Y,Z,T) -> (new,X,Y,Z)`. The old T disappears.
- ENTER copies X into Y and shifts Y/Z upward while leaving X unchanged: `(X,Y,Z,T) -> (X,X,Y,Z)`. The next entered/recalled number replaces X without an extra lift. Each repeated ENTER must lift again.
- CLx sets X to 0 and disables lift for the following numeric entry; it does not clear Y/Z/T, storage, financial, cash flows, settings, or program.
- Σ+ and Σ− also disable lift for the following entry. The lift exceptions are ENTER, CLx, Σ+, Σ− (p.234). Store/recall and every nonnumeric command need explicit lift-state tests.
- Binary arithmetic applies `Y op X`, saves old X in LAST X, and drops: `(X,Y,Z,T) -> (Y op X,Z,T,T)`. T is replicated, not cleared.
- `y^x` uses old Y as base and old X as exponent; use the same drop and LAST X update as binary arithmetic.
- `%`, `Δ%`, `%T` write X and LAST X but **do not drop** the stack: Y/Z/T retain their old values. That retained base is what makes tax/discount add/subtract sequences work.
- One-argument mathematics and number-alteration functions change X only and save pre-operation X in LAST X. Y/Z/T stay fixed. Domain failures roll back to pre-operation state.
- `x↔y` swaps X and Y; two swaps restore exactly. It is not a binary arithmetic operation.
- `R↓` cycles `(X,Y,Z,T) -> (Y,Z,T,X)`. Four presses restore all registers. Do not implement as a pop with zero fill.
- `LAST X` recalls the saved value with ordinary stack-lift exceptions; it does not overwrite the saved LAST X value. On the target Platinum its physical sequence is **g plus**, not g ENTER (the original gold12C layout must not be copied).
- The list of operations that write LAST X is explicitly given on p.238. Include arithmetic, reciprocal, power, natural exponential/logarithm, square root/square, rounding, INTG/FRAC, statistics entry/removal, prediction, factorial, percentage functions, DATE/ΔDYS. Do not assume all financial functions save LAST X.
- Multi-result financial, date and statistical functions must use the actual register transformations on pp.237-238, not simply return a single display value. Secondary outputs must remain accessible using x↔y and R↓.

### Stack-focused acceptance cases (original fixtures)

All start from a reset test state in RPN and FIX 2 unless stated otherwise:

| ID | Keys/action | Requirement |
|---|---|---|
| RPN-01 | `9 ENTER 4 −` | X=5; LAST X=4. |
| RPN-02 | `3 ENTER 8 ÷` | X=.375, visible .38 in FIX2, retained full value for later work. |
| RPN-03 | `2 ENTER ENTER ENTER 100 × × ×` | 200, 400, 800 in succession; T replication works. |
| RPN-04 | `200 ENTER 15 %` | X=30, Y=200; `+` then gives230. |
| RPN-05 | `80 ENTER 100 Δ%` | X=25, Y=80 unchanged. |
| RPN-06 | `400 ENTER 60 %T` | X=15, Y=400 unchanged. |
| RPN-07 | seed X=1,Y=2,Z=3,T=4; R↓ four times | X displays2,3,4,1; final stack identical. |
| RPN-08 | seed X=1,Y=2,Z=3,T=4; CLx; type9 | final X=9,Y=2,Z=3,T=4. |
| RPN-09 | `7 ENTER 2 × g +` (LAST X) | recall2; old result14 must be retained in Y with normal lift. |
| RPN-10 | seed X=4,Y=3,Z=2,T=1; square-root | X=2, LASTX=4, Y=3,Z=2,T=1. |

Record X/Y/Z/T/LAST X and lift flags after **each key**, not just the final LCD.

## 4. ALG: chain calculation with parentheses, not scientific precedence

References: pp.22,26-27 and Appendix B pp.242-247.

- Binary arithmetic is evaluated from left to right inside each parenthesis frame. **Do not use ordinary multiplication-before-addition precedence.** `2 + 3 × 4 =` gives20.
- The physical ENTER/= key executes equals directly in ALG. No g prefix is required, despite the lower `=` marking on hardware. It finalizes pending arithmetic and closes any still-open parentheses (pp.20/22/26).
- Parentheses use `g STO` and `g RCL`. Preserve left-to-right order within the parentheses. A maximum of13 pending open parentheses is documented; the14th must trigger Error4 without corrupting the saved state.
- A result followed by a digit begins a new calculation; a result followed by an operator continues the result.
- One CLx clears only the current X/entry so the user can correct the right operand. Two CLx presses clear pending arithmetic. This is the required PC Delete convention as well, and it must be consistent between web and desktop.
- In ALG `%` ordinarily divides X by100; after a pending `+`/`−` it turns the entered percent into the corresponding amount based on the saved base. Examples of intended behavior: `300 × 10 % = ->30`; `300 + 10 % = ->330`; `300 − 10 % = ->270`; `10 % ->.1`.
- `y^x` becomes a pending binary operation in ALG: `5 y^x 3 = ->125`.
- `%T` and Δ% operate on X/Y, and the manual deliberately uses an equals separator when entering a base and comparison value (pp.246-247). Do not replace them with a special worksheet that loses the HP stack semantics.
- Memory recall and financial/statistical operations continue to use HP X/Y behavior. Pending ALG arithmetic must not be implicitly discarded by every nonnumeric operation; verify the manual's multi-output sequences.
- ALG has a four-result history stack, not the RPN live operand stack. R↓ and x↔y rearrange that history. Once the second operand of a pending binary operation has been entered, x↔y cannot swap it with the first operand: the first operand is held separately and x↔y brings a historical value instead (p.244). Implement a separate ALG accumulator.
- ALG LAST X is explicitly different (p.244): ordinary arithmetic/function execution does **not** refresh LAST X. Starting a new calculation via numeric entry (digit, decimal, EEX) copies the prior displayed number into LAST X; RCL does not. Executing LAST X (g plus) swaps X with LAST X without stack lift, so it may alter LAST X. The RPN version recalls without changing LAST X. Add a regression test proving the two modes differ deliberately.
- Repeated equals, consecutive operators, unmatched close parentheses, implicit multiplication, CHS after operator, square-root of a pending operand, and switching ALG/RPN during an incomplete calculation need specific hardware-oracle traces; do not implement web-browser `eval` semantics by guesswork.

### ALG acceptance cases

| ID | Keys/action | Requirement |
|---|---|---|
| ALG-01 | `CLx CLx 2 + 3 × 4 =` |20, not14. |
| ALG-02 | `CLx CLx 2 + (3 × 4) =` |14. |
| ALG-03 | `CLx CLx 12 ÷ (5 − 2) =` |4. |
| ALG-04 | `12 + 345 Backspace` | active RHS34, left12/pending+ retained; `= ->46`. |
| ALG-05 | `12 + 345 Delete 7 =` |19, demonstrates one clear-entry preserves pending+. |
| ALG-06 | `12 + 345 Delete Delete 7 + 2 =` |9, old12+ removed. |
| ALG-07 | `300 + 10 % =` |330. |
| ALG-08 | `300 − 10 % =` |270. |
| ALG-09 | 13 opens;14th open | Error4; after acknowledgment, valid prior state survives. |

## 5. Registers, selective clearing, Undo, persistence

References: pp.19-20,27-30,86,93-99,114-115.

### Addressing

- STO/RCL plus0..9 addresses R0..R9; STO/RCL plus `.` and0..9 addresses R.0..R.9. These are20 addressable general-purpose registers, not80 generic user addresses.
- STO/RCL plus n/i/PV/PMT/FV addresses the corresponding financial register.
- Store copies X; recall copies to X with the correct lift transition, leaving the original register intact.
- STO `+`, `−`, `×`, `÷`, then0..4 performs `Rj := Rj op X` without replacing X. Only R0..R4 permit storage-register arithmetic. Other user-register addresses must raise Error4. Missing/unavailable register gives Error6; overflow gives Error1.
- Statistics are not separate opaque data. R1=count, R2=Σx, R3=Σx², R4=Σy, R5=Σy², R6=Σxy. Manually overwriting these registers must affect statistical results, as on hardware. These also overlap the low cash-flow registers.
- Cash flows0..19 alias the20 general data registers. Later CF20..80 are special cash-flow storage. Program expansion affects availability; do not maintain unlimited independent arrays and claim hardware compatibility.

### Clear matrix

| Operation | Required change | Must preserve |
|---|---|---|
| CLx | zero X/display; appropriate entry/lift flags; second ALG clear cancels pending expression | saved registers, Y/Z/T, programs/settings unless second ALG clear affects expression frames |
| CLEAR Σ | R1..R6=0; clear stack/display | other data registers, financial registers, programs, settings |
| CLEAR FIN | n,i,PV,PMT,FV=0 | other storage, programs, settings |
| CLEAR REG | all general/financial/stack/LAST X/display cleared; cash-flow treatment checked against shared layout | program memory and modes/display settings |
| CLEAR PRGM in PROGRAM | reset program lines to GTO000, PC000, reset allocation | numerical register treatment must follow real allocation behavior |
| CLEAR PRGM in RUN | PC000 only | program contents and numerical data |
| CLEAR PREFIX | cancel partial prefix, reveal full mantissa while held | numerical/program data |
| continuous-memory reset | zero registers, reset program/allocation, FIX2, M.DY, END, RPN; Pr Error display | nothing assumed persistent |

Undo is a single immediate recovery of supported destructive actions, not a general operation history. CLx, native Backspace, CLEAR REG, CLEAR Σ, CLEAR FIN make Undo eligible and show its indicator (p.20). `g` Undo restores the pre-clear data while eligible. Any normal subsequent operation extinguishes eligibility. Test the difference between Backspace during entry and after result, a prefix sequence to invoke Undo, repeated clear, and whether second Undo toggles or no-ops against hardware. Do not make program editing silently reversible by this data-Undo if HP does not.

Continuous memory includes general/financial/stack/LAST X registers, programs and status. Turning off and on preserves these. Native reset is OFF then hold minus while ON; digit-separator toggle is OFF then hold decimal while ON. Web/desktop should provide accessible menu equivalents because multi-key power sequences are hard to discover, while keeping reset distinct from Delete. Manual p16 says auto-off12 minutes; the product sheet says approximately10 minutes, so use the pinned manual12-minute behavior or record tested target hardware.

Persist complete schema-versioned state locally (browser localStorage/IndexedDB and desktop JSON in application-data directory), after completed actions, with atomic write/version validation. Do not persist timers as live execution or auto-run a stored program after reload. Preserve calculations across resize. Missing/corrupt persisted state must produce a safe default, never a partially invalid stack. Add an explicit option to clear saved local state.

## 6. Display, decimal model and numerical limits

References pp.17-18,87-90,100-102; official 2007 data sheet.

- LCD contains10 number digits with separate sign, decimal/group punctuation and exponent conventions. FIX n is selected by f0..f9; SCI by f decimal. FIX is display formatting, not value rounding. FIX0 still shows a decimal marker on the real calculator.
- Group by3 integer digits. Default decimal dot and grouping comma; alternate decimal comma and grouping dot. This is a calculator setting independent of operating-system locale.
- SCI displays a7-digit mantissa and a2-digit exponent with sign (blank positive exponent sign); a mantissa-only hold view exposes10 digits.
- Automatically fall back to scientific form when the magnitude cannot fit selected standard format. Return to fixed for later values that fit. Do not permanently change the configured mode when fallback occurs.
- Display rounding is decimal nearest with a5..9 next digit increasing the displayed magnitude; negative signs require correct half-away-from-zero behavior unless hardware traces show otherwise. Avoid host-language binary `round`/`toFixed` anomalies at decimal ties.
- RND changes X's numerical value to match its currently rounded display; INTG truncates toward0; FRAC is `x − trunc(x)` and retains negative sign for negative fractional parts. They also update LAST X in RPN.
- Maximum supported magnitude is9.999999999e99. Ordinary overflow halts and displays the signed maximum in scientific form, not `Error0` or Infinity. Nonzero magnitudes below1e-99 become0 and subsequent computation continues. Stored-register arithmetic overflow is Error1 instead.
- Domain checks: reciprocal/division by0; sqrt of negative; ln of nonpositive; power0 with exponent<=0; negative base with noninteger exponent; factorial of negative/noninteger; percent-change/percent-total base0. `0!` is1. Factorial overflow should follow magnitude rules, not arbitrary small host-integer limits.
- Do not fake unavailable functions such as trigonometry, hyperbolic functions or complex arithmetic as native HP12C Platinum buttons. Available mathematics are reciprocal, square, square root, natural logarithm, natural exponential, power, factorial, RND, INTG, FRAC, CHS and arithmetic/percentage.

### Accuracy conflict: mandatory oracle gate

The 2007 HP data sheet lists15-digit internal precision, while the Edition5 manual pp.87/100 describes10-digit internal numbers and a10-digit mantissa. Treat these as conflicting official descriptions. An implementation must not resolve this by silently using unconstrained JS binary64 or assuming the original gold12C decimal algorithm.

Pin one declared compatibility profile after testing a later Platinum: input significant digits, retained arithmetic precision, per-operation decimal rounding, transcendental/TVM precision, last-displayed-digit rounding, exponent limits. Use a decimal arithmetic library in a shared core so both shells agree. Record oracle traces for `1 ENTER 3 ÷ 3 ×`, long carry chains, cancellation near1e10, exponent under/overflow,1e-99 boundaries, and rounded amortization. A conformance report must list any numerical behavior not verified against a real later Platinum.

## 7. Full keystroke programming

References Sections8-11 pp.106-155 and programming index pp.282-283.

### Instruction representation and recording

- Record individual digit and decimal keys as individual program instructions, not whole typed numbers. Complete prefixed operations (f/g/STO/RCL/GTO followed by required operands) use a single line. Store semantic opcode AND original physical key sequence to round-trip display codes exactly.
- Non-digit physical keycodes use row then column, rows1..4, columns1..9 then0 for10th column. Digit keys encode their numeric digit alone. f=42,g=43,STO=44,RCL=45,ENTER/=36,+40,minus30,×20,÷10,CHS16,EEX26,R/S31,SST32,R↓33,x↔y34,CLx35. Obtain the full matrix from the front reference, never key labels inferred from ASCII PDF extraction.
- Examples of display coding: base addition `[40]`; `g ΔDYS` uses `[43,26]`; `STO +0` uses `[44,40,0]`; `g GTO000` uses `[43,33,000]`. Parent keypad audit must supply the verified final row matrix; semantic words and glyphs should not be conflated.
- Program LCD is three-digit line number plus comma and right-aligned opcode fields. Line000 has no ordinary opcode and acts as a halt origin.
- PROGRAM editing pointer begins000 after clear. Entering an instruction advances to the next line and **replaces** that line; it does not insert and shift later code.
- `g GTO . nnn` in PROGRAM positions the editor without recording a branch. `g GTO nnn` records a branch instruction. In RUN, `g GTO nnn` positions execution without running code.
- f P/R toggles PROGRAM and RUN; returning RUN resets PC000. Do not treat P/R as a programmable key.
- CLEAR PRGM in PROGRAM initializes allocation and GTO000 defaults; in RUN only positions000 without deleting code.
- Preserve programs even when numerical CLEAR REG is used. Programs assume the arithmetic mode in which written unless they explicitly record mode-switch instructions; RPN/ALG mode switches are allowed inside a program (p106).
- Nonprogrammable operation inventory must be checked against function/programming index: ON, P/R, clear program, position-only GTO., SST/BST editor controls, MEM, date-format settings, CLEAR REG, and reset. Do not consume program slots for UI menus or physical PC shortcut actions that have no native operation equivalent.

### Execution

- R/S in RUN starts execution from the selected PC according to HP pointer semantics; stepping and GTO must not introduce an off-by-one first instruction. Starting at000 begins the first user instruction; entering a specific program start address must execute that address, as the manual's multiple-program example does (p155).
- Sequential execution proceeds to higher addresses. GTO000 stops and returns000. Reaching the allocated physical end also returns000 and stops; default GTO000 slots should behave as real instructions.
- GTO nnn branches to the specified address next. No labels/subroutines or unlimited address space should be invented.
- The two conditional commands are `x≤y` and `x=0`. If true execute the following line; if false skip exactly one following instruction. Values are tested without unintended stack pop. Need less/equal/greater and negative/zero/positive fixtures.
- A recorded R/S stops at its line and resumes after it on the next external R/S, preserving data. External R/S while executing stops. Any physical calculator key while executing stops without also performing its normal function (p126).
- PSE pauses approximately1 second, shows X, and resumes automatically. A key during pause converts it to an indefinite stop; subsequent R/S resumes after PSE. Multiple PSEs produce multiple pauses. Use cancellable asynchronous scheduling; infinite loops must never freeze Chrome/Electron.
- SST in PROGRAM advances pointer and displays the line without executing it. Hold-to-repeat scans. BST in PROGRAM moves backward without execution and wraps from000 to the allocated end.
- SST in RUN shows the step/opcode while pressed; **on release** executes exactly one instruction and displays its result. BST in RUN moves backward/shows code while held but executes nothing and restores prior X display upon release.
- A numeric error or overflow stops execution and preserves the offending address for inspection after acknowledging error and entering PROGRAM. Do not reset PC automatically on every failure.
- Continuous numerical solver operations need their own cancellation/resume semantics; external R/S is not universally the stop control for an internal numerical function. Implement documented IRR interruption/restart separately from general program interruption.
- Do not run all400 steps recursively on the UI thread. Use a bounded execution batch and yield; preserve deterministic action ordering. Tests may use a virtual clock for PSE.

### Editing and multiple programs

- Replacing line k is accomplished by positioning k−1 and recording the replacement. Later lines retain addresses and contents.
- Appending positions at the last recorded line then records new instructions.
- Native middle insertion is performed by re-entering the tail or by explicit GTO detours to code at the end. Do not automatically relocate branches in the native keypad editor.
- Multiple programs coexist as address ranges separated by stop/return instructions. No automatic named-program abstraction should alter recorded code. A separately labeled optional program browser may show the same underlying addresses but must not claim to be a native calculator function.

### Program capacity conflict: mandatory oracle gate

HP's sources disagree. Edition5 pp.114-115 says reset allocation is8 program lines with20 data registers, capped at400 lines. Its later editing instructions refer to a register yielding7 additional program lines. The official training HP12CPoperating.pdf instead describes309 program lines before user-register conversion,8 lines per converted register, R.9 down toR7, max400. The official2007 data sheet advertises399 steps. These are not safe to reconcile arithmetically by guess.

Plan a release-blocking hardware trace suite: after reset read MEM; record lines1..9 and check MEM; then record through addresses308,309,310,316,317,399,400 and attempt401; after each boundary inspect R.9 etc and cash-flow capacity. Determine whether400 counts line000 or actual user instructions and exactly when/which registers become unavailable. Store results as a versioned `compatibility-profile.json` fixture. Until this is measured, preserve the architectural capacity for80 extra flows and400-line address presentation, mark exact allocation compatibility unverified, and do not state “all hardware behavior exactly matched.”

### Programming acceptance fixtures (own examples)

1. In RPN record `ENTER,2,×,3,+`; exit programming; enter7; R/S ->17; enter10; R/S ->23. Check underlying five recorded lines and their keycodes.
2. In ALG record `×,2,+,3,=`; entering7 and running ->17; running this program in RPN should not be magically converted to ALG.
3. Add R/S after multiplication in the first fixture: input7; first R/S stops at14, next R/S yields17, then returns000.
4. Add PSE instead: intermediate14 visible for about1s; automatic17 afterward. Press a key during pause: indefinite14, external R/S resumes to17.
5. Conditional fixture `x=0, GTO006, 1, +, GTO000, 9, GTO000` with deliberately seeded stack: test both branches and exact PC transitions; verify false skips only GTO006.
6. GTO self-loop can be stopped promptly from mouse/touch/keyboard and does not freeze resizing or app close. A key that stops it must not also type a digit.
7. Program `1,ENTER,0,÷` triggers Error0 at its fourth instruction (division by zero); after clearing error, PROGRAM view identifies that offending address. Digits `1,0` alone enter ten and are not a division-by-zero fixture.
8. Replace the2 at line2 with4 by positioning1; number of later instructions and addresses stay unchanged.
9. Record `STO +0`: one program line, not three. Record `1,2,3`: three lines.
10. SST executes on release once only; cancellation of a pointer by leaving button or losing focus cannot double-execute. BST never executes a program function.

## 8. Errors and state recovery

Appendix D pp.250-254 is the complete error table. Represent errors by stable enums and context, then format the LCD.

| Error | Required trigger families |
|---|---|
|0 mathematics|division/reciprocal0; sqrt negative; ln<=0; invalid0/negative-base powers; Δ%/%T withY0; STO division0; invalid factorial argument|
|1 register overflow|result of storage arithmetic exceeds9.999999999e99; include ×12 n-conversion overflow per manual table|
|2 statistics|zero count for means; zero weight sum for weighted mean; sample SD count0/1 or negative variance numerator; prediction zero independent-variable variance; correlation nonpositive variance-product|
|3 IRR search|iteration cannot safely resolve the ambiguous/difficult stream without an estimate; preserve restart route|
|4 memory/input capacity|program allocation full; GTO unavailable address; storage arithmetic outsideR0..R4; >13open parentheses|
|5 financial domain|TVM invalidn/rate/cash-flow signs or impossible solve; nonpositive/noninteger amortization count; NPV rate<=−100; invalid depreciation life/year; negative coupon for bond|
|6 unavailable register/cash flow|missing or converted STO/RCL location; invalidCF index/n; frequency outside valid integer range; attempted initial-flow frequency path per manual error table|
|7 IRR nonexistent|no valid solution found under documented algorithm; all-same-sign stream is an explicit case|
|8 calendar/bond dates|invalid encoded date or calendar range; bond settlement/maturity invalid ordering/range or unavailable corresponding coupon date|
|9 service|hardware diagnostic failure; normal software need not fake a battery/self-test fault; may expose a test-only diagnostic state|
|Pr Error|continuous-memory reset/start following erased memory; any calculator key acknowledges only|

The detailed financial domains belong in the financial specification, not approximated by generic exception handlers. Error acknowledgment restores the pre-invalid-operation calculator state and does not perform the acknowledgment key (p90). Program execution stops at its failing line. Invalid editing/program address input must not partly overwrite unrelated code. Never convert every bad calculation tozero.

## 9. Questions the implementation agent must resolve through a real reference

These are not permission questions for the user. They are explicit research/compatibility tasks with deliverables before declaring exact fidelity:

1. Internal retained precision15 versus10 significant digits and operation-specific rounding.
2. Program storage399 versus400 and exact sharing/MEM boundary tables.
3. Hardware Backspace after completed result versus user convenience; the user explicitly requires one-character keyboard deletion and CLx Delete, so document any project-specific override and test both shells.
4. Undo lifetimes on repeat-clear, second Undo and non-clearing prefix keys.
5. Invalid/incomplete numeric entry, maximum exponent entry, leading zeros and signed-zero traces.
6. ALG repeated equals/consecutive operators/unmatched parentheses and transitions betweenRPN/ALG during pending work.
7. Exact stack lift and LAST X for every financial/statistical/date operation, plus how g+ENTER behaves in ALG.
8. CF0 frequency contradiction: entry instructions p76 permit an Nj forCF0 while Error6 table p253 says attempted Nj forCF0 is invalid. Do not choose silently. The financial note should resolve/pin this with a later Platinum trace.

A weak agent must be instructed to retain these as unresolved conformance tests rather than invent plausible calculator behavior, add placeholders, or claim hardware certification from self-authored unit tests alone.
