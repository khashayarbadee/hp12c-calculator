# Settings, prefixes and clear operations: exact control routes

The implementing agent must expose these native keystroke routes, with synchronized optional settings controls. This supplements sections6/8 of IMPLEMENTATION_PLAN.md and the engine specification. All sequences below use the **later Platinum** key positions. A semicolon separates a new operation; it is not a physical key.

## Native settings and display

| Setting/action | Key sequence | Required state and indication |
|---|---|---|
| RPN | f CHS | mode=RPN; RPN indicator; native stack rules |
| ALG | f EEX | mode=ALG; ALG indicator; direct ENTER evaluates equals |
| BEGIN timing | g 7 | BEGIN indicator on; does not recalculate saved values |
| END timing | g 8 | BEGIN indicator off |
| Fixed decimal digits d | f then digit0..9 | FIX d; changes display only; no numeric rounding until RND/operations that round by design |
| Scientific display | f decimal | scientific display; separate exponent field; mantissa hold still available |
| Round stored X to shown precision | f PMT (RND) | numeric X changes; LASTX per native mode rules |
| D.MY dates | g 4 | D.MY indicator on; date parser interprets day.monthyear |
| M.DY dates | g 5 | D.MY off; parser interprets month.dayyear |
| Compound/simple initial odd-period | STO EEX | toggle C; C on means compound, C off simple; not the annual compounding frequency |
| Decimal/group separators | while OFF, hold decimal and press ON; accessible Settings equivalent | toggle dot/comma roles without changing stored values or date components |
| Display contrast | hold f, press + to increase or - to decrease | visual-only bounded contrast; sequential f then + is not this held chord |
| Full mantissa/prefix cancel | f ENTER (CLEAR PREFIX), hold final key | cancel incomplete f/g/STO/RCL/GTO input; reveal mantissa temporarily; on release restore chosen display style |
| Allocation inspection | g 9 (MEM) | native program/data memory display; do not invent unlimited space |
| ON/OFF | ON toggles; f ON selects OFF | preserve continuous memory, clear no saved program/data |
| Native reset | OFF; hold subtract while pressing ON | factory continuous-memory state and Pr Error notice, acknowledgment consumes the next key |

These are not BA II Plus FORMAT or P/Y worksheets. There is no DEG/RAD/trigonometric mode, P/Y/C/Y setting, selectable native bond frequency/redemption, acquisition-month depreciation input or multi-fit statistics worksheet. Any helper explanation must preserve authentic physical keystrokes and register side effects.

First-launch software defaults and native reset behavior differ only in the explicitly documented initial Pr Error acknowledgment convenience. Record contrast range and other visual preferences as application state, not numeric registers. When the calculator is logically OFF, normal digit/finance keys must not calculate invisibly; ON and defined power chords still work.

## Prefix input grammar

Handle incomplete command sequences with explicit parser state. Do not concatenate them into a general arithmetic expression.

- f/g arm the appropriate shift, consume the next resolved physical function, and update their annunciator. Switching prefix or canceling it must never enter a literal letter in the number buffer.
- STO or RCL followed by0..9 addresses R0..R9; followed by decimal then0..9 addresses R.0..R.9. Those digits are address tokens, not number entry. A financial key after STO/RCL names that financial register.
- STO followed by an arithmetic operator then a register digit performs register arithmetic; onlyR0..R4 support it. Distinguish prefix operator use from ordinary arithmetic.
- RCL then g n (12x) recalls n divided by12; RCL then g i (12-divide) recalls i multiplied by12. Ordinary g n/g i transform X and STORE n/i. Test both paths so annualization does not overwrite the register.
- RCL g PMT (CFj) recalls the current cash-flow group and decrements n; RCL g FV (Nj) recalls frequency. Review/edit must not silently repair n afterward.
- RCL g R/S uses X as an IRR search guess/continuation according to the documented route; it is not ordinary program start or RCLi.
- g R-down arms GTO; consume its three-digit target. In program edit, the decimal form positions the edit pointer without recording a branch; the plain address form records a GTO. Preserve original keycodes.
- The blue equals under ENTER describes direct ENTER's ALG mode operation. It is not the classic HP12C LASTX key. Do not assign g ENTER arbitrarily; its target behavior is an explicit unassigned-key oracle test.

Never resolve a partial prefix by guessing a default register/address. Cancel/finish it according to the manual, allow explicit CLEAR PREFIX, and make error recovery transactional. Keyboard Delete is a deliberate prefix-bypass command; it must not become CLEAR REG when f is latched.

## Separate clear scopes and Undo

| Operation | Scope | Program/settings safety |
|---|---|---|
| CLx / keyboard Delete | X/current entry; in ALG second consecutive clear also cancels pending arithmetic | Never general registers, financial registers or program contents |
| Native g subtract Backspace | one entry character while typing; whole X after completed calculation | Owner PC Backspace overrides the after-result whole clear only; see master rules |
| f SST: CLEAR Sigma | accumulated R1..R6 plus native stack/display effect | Preserve unrelated data and financial/program state |
| f x-swap-y: CLEAR FIN | five financial registers | Preserve data/program/settings |
| f CLx: CLEAR REG | native numerical register/stack/LASTX data and related CF data | Preserve program contents and setting modes; verify allocation-dependent CF details |
| f R-down: CLEAR PRGM in PROGRAM | native program reset/allocation/PC000 | Native register conversion/recovery must follow measured memory profile |
| f R-down: CLEAR PRGM in RUN | program counter to000 | Must not delete the program |
| f ENTER: CLEAR PREFIX | pending command prefix, transient mantissa display | No numeric erase |
| Native continuous-memory reset | all state reset to native factory profile | Explicit reset menu action requires confirmation; normal CLx does not |

Native Undo is `g divide`, and only applies while the immediate eligible-clear recovery indicator is present. It is not unlimited calculation history. Eligible routes include CLx, native Backspace, CLEAR REG, CLEAR Sigma, CLEAR FIN. Test real Undo scope for each, prefix handling, repeated clear and a second Undo. The software's special after-result keyboard editor can have a clearly documented snapshot policy, but must not expand native Undo into arbitrary arithmetic history or undo program code automatically.

## Browser and Windows state transitions

The same engine owns mode/prefix/clear/Undo/power state in both shells. Settings UI calls canonical actions and renders resulting state; it never modifies CSS labels independently from the engine. Changes persist through documented power cycles and app reopen. Running programs/solver tasks are stopped safely before reset/import or application state replacement. Resizing is never a calculator action and must never clear state.

While a native program is running, an ordinary key interrupts according to HP, consuming that key rather than also performing its usual operation. The master's Backspace/Delete exception handling must likewise be explicit and tested; no race may apply clear/edit to an outdated worker snapshot. A solver interruption preserves the documented IRR approximation for continuation. Do not restore a saved running task after refresh/reopen.
