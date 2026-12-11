# Hardware compatibility gates: evidence required, never guess silently

This document is a finite research and test backlog for the implementing agent. The planning package itself has not executed calculator software or compared physical hardware. The HP documents occasionally describe different revisions or contradict one another. Use the later Platinum model identified in the master plan. Do not import the older original HP 12C behavior merely because it is easier to find.

## Resolved product decisions

The owner requires a single-character **physical keyboard Backspace**, even after a result is displayed; the master plan defines canonical-result editing. The native on-screen `g minus` retains HP's different after-result whole-X clear. Keyboard Delete invokes unshifted CLx; first clear corrects current operand, second ALG clear also cancels pending arithmetic, but neither clears saved registers. Both apps share one engine and use the master's exact adaptive layouts. These are decided requirements, not open questions.

## Required oracle log format

Create `docs/oracle-observations.json` with `caseId`, source type (physical/reference/manual/mathematical), device model/revision, source URL/page if relevant, initial settings and memory, every key down/up sequence, display/annunciators after each step, raw observable registers obtained by recall, result, observer/date, and any uncertainty. Capture a photo/screenshot when possible. State changes made just to inspect registers must not contaminate the next observation. Test software-emulator references against the manual before using them; another independent implementation is not automatically an exact oracle.

## Questions to resolve before an exactness claim

| ID | Ambiguity | Required observation and decision |
|---|---|---|
| G01 | Internal precision: user guide describes ten-digit arithmetic; HP 2007 data sheet advertises 15-digit internal precision | Probe cancellation, repeated division/multiplication, ties, accumulated statistics and TVM residuals. Record input precision versus retained precision versus displayed precision separately. Pin a numeric policy, never arbitrary binary64. |
| G02 | Program memory: 399 marketed steps versus manual references to 400 lines; 000 may affect counting | After reset inspect MEM, enter through 008/009, 308/309/310, 399/400/401 boundaries, inspect exact accepted addresses and failure. |
| G03 | Memory sharing: guide reset P008 r20 versus HP training description of 309 lines before register conversion; 7 versus 8 extra lines/register in source descriptions | Record allocation at every boundary, available data registers, conversion order, existing contents and CF capacity. Do not derive a hybrid arithmetic rule from inconsistent publications. |
| G04 | CF0 frequency: guide p76 allows an N0 entry, error table p253 says it is invalid | Initialize CF0 and two later groups; attempt g Nj at n=0 and observe NPV and error. Default N0=1 is not proof that edits are forbidden/allowed. |
| G05 | Frequency zero: some descriptions say 1..99, Appendix D rejects less than zero rather than zero | Try 0, 1, 99, 100, -1 and noninteger; record stored count, error and subsequent period indexing. |
| G06 | IRR root selection and continuation | Probe unique positive, unique negative, no root, several sign changes and [-100,230,-132] (mathematical roots 10% and20%). Test default initial guess, Error3 versus Error7, interrupted iteration, RCL g R/S resume from explicit guesses and residual. Never assert uniqueness merely because a manual sentence says so. |
| G07 | TVM n threshold and degenerate cases | Probe fraction .0049/.005/.0051 before ceiling, zero n/rate/payment combinations, negative/very high rates, odd-period C states and sign-reversed flows. Store solved n separately from entered fractional n. |
| G08 | Display and rounding | Check positive/negative decimal ties, signed zero, FIX0 punctuation, fixed-to-scientific fallback, RND in SCI, 1e-99 underflow and 9.999999999e99 overflow, EEX/CHS/backspace boundaries. |
| G09 | ALG edge behavior | Repeated equals, consecutive operators, unmatched close, implicit multiplication, 13/14 parentheses, x-swap-y during pending expression, RPN/ALG mode switch mid-entry and LASTX history semantics. |
| G10 | Undo | After each eligible clear, after another key, after f/g prefix, repeated clear and second Undo, test exact scope/lifetime. Distinguish data clear, custom keyboard edit and native Backspace. |
| G11 | Dates and bonds | Fractional DATE days, signed reversed 30/360, date limits, maturity=settlement, leap coupon dates and nonexistent six-month-earlier dates. Reproduce documented historical behavior rather than spreadsheet month-end clamping. |
| G12 | Depreciation limits | Noninteger life, year beyond life, salvage crossing, factor0/negative, negative cost/salvage, life boundary1e10; test X/Y/Z/T outputs. Do not add automatic DB-to-SL crossover to native DB. |
| G13 | Statistics degeneracy | Zero or negative weight sums, singular/negative variances, valid estimate but undefined r, x-hat inverse-line behavior, direct STO mutations, cancellation example. |
| G14 | Function side effects | For every native function compare X/Y/Z/T/LASTX/lift, n/i/PV/PMT/FV and shared data mutations; the same visible answer alone is insufficient. |
| G15 | Nonprogrammable and unassigned shifted keys | Check entire function/programming index. Determine ignored/cancel/error behavior for empty f/g slots and g ENTER; never repurpose that slot as classic-model LASTX. |
| G16 | Runner controls and numerical interruption | Held/released SST/BST, key during PSE, key during program versus iterative IRR, PC on error, exact restart address, final allocated line, asynchronous cancel without a second action. |

## How to proceed without a physical unit

Implement and test all unambiguous documented behavior. Use a declared Edition-5 compatibility profile with every unresolved gate recorded as `unverified`. Add tests that expose each ambiguity instead of inventing a passing oracle value. Produce a usable software build with an honest compatibility report if required, but do not mark it firmware-exact or certify all functions until the unresolved cases have actual evidence. These gates do not authorize the agent to omit NPV, programs, settings or difficult features.
