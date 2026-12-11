# HP 12C Platinum financial/statistics/date implementation requirements

Planning/research only. Baseline: HP 12c Platinum User's Guide, Edition 5, August 2007, HP part F2231AA-90001. Printed page numbers equal the PDF page numbers in the 288-page archive PDF. Do not use the 2003 first Platinum handbook to define the later model. The original HP-authored manual is available at [HP Calculator Literature archive](https://literature.hpcalc.org/official/hp12cplatinum-ug-en.pdf); archive metadata is at https://literature.hpcalc.org/items/71. The manufacturer's current mirror is https://hpcalcs.com/downloads/HP12cPlatinum_user_guide_English_EN.pdf (web reader worked; direct download returned 403).

These are original engineering requirements and mathematical definitions. Local manual reference: `references/hp12c-platinum-users-guide-ed5-2007.pdf` from the project root. Do not copy the manual's copyrighted prose into application help.

## 1. Most important model distinctions

- HP stores **periodic** interest in `i`, not BA II Plus annual I/Y plus independent P/Y and C/Y. No invented P/Y/C/Y worksheet. Gold `n` key is AMORT; gold `i` key is INT; gold PV is NPV; gold PMT is RND; gold FV is IRR. Blue `n` multiplies X by 12 and stores n; blue `i` divides X by 12 and stores i.
- No CPT key. Storing versus solving is stateful: entering a number then pressing a financial key stores. After a financial store (including 12x/12÷), a subsequent bare financial key solves that variable. Otherwise the bare key may merely store the current X, and a second press solves. An RCL operation does not itself arm solving. Implement this explicit state, not heuristic guessing from empty strings. Manual p41 footnote gives RCL FV, FV, PV to recall FV and then solve PV.
- Financial registers, cash flow storage, statistics storage and user-program memory are shared exactly as the hardware. Do not give every feature separate invisible worksheet storage. n is both TVM n and cash-flow group index; R0 is CF0; R1... hold CFj and are also used for statistics. Changing statistics can corrupt stored cash-flow data intentionally.
- Later Platinum supports up to **80 additional distinct CF groups plus CF0**, subject to register/program-memory sharing. Plain original HP12C 20-group assumptions are wrong. Group frequencies are up to 99; do not confuse group count with expanded number of periods.
- Built-in bonds are **semiannual coupon, actual/actual, redemption 100**. Annual coupon and 30/360 bond calculations in Part III are programs/workflows, not extra hardware bond settings.
- Standard deviation key produces **sample** standard deviation. Population standard deviation is a documented multi-key procedure, not a separate built-in key. Regression supports linear fit, not BA II Plus exponential/log/power fit settings.
- Native financial display/sign/rounding, historical date limitations and shared-memory side effects are compatibility behavior. UI responsiveness, browser persistence, and user-requested keyboard Delete are product-level additions.

## 2. Registers and financial interaction

Store `n`, `i`, `PV`, `PMT`, `FV`; RCL plus the corresponding financial key recalls without solving. Clear FIN zeros all five registers. Clear REG zeros stack and data/statistics/financial registers and leaves programs intact. Payment mode, display/date format, and C odd-period indicator persist through power cycles and survive narrow clear commands; only full memory reset restores defaults.

Use cash-flow signs consistently: money entering user's perspective is positive, money leaving negative. The device accepts either lender or borrower orientation. Never force PV always negative or PMT always positive. The same signs are necessary for solver domain validation.

BEGIN (`g 7`) places equal PMT at the start of each period; END (`g 8`) places them at its end. BEGIN is annunciated; END has no BEGIN annunciator. Default reset is END. Register `i` stores percent per period (`0.5` means 0.5%, decimal rate 0.005). 12x and 12÷ must transform, display and store in one command; RCL 12÷ has special annualization behavior discussed in the keypad/state spec.

Any pending ALG arithmetic must be completed according to Appendix B when used to supply a financial register, not discarded. Validate both RPN and ALG paths for every financial task; underlying math must match.

### 2.1 Time value of money, all five unknowns (pp41–68,256)

Let `r=i/100`, `s=0` END or `1` BEGIN. For integer n and nonzero r, use the residual

`F = PV + PMT*(1+r*s)*(1-(1+r)^(-n))/r + FV*(1+r)^(-n)`.

Solve `F=0` for each selected register. For r=0, use the exact limit `PV+n*PMT+FV=0`; avoid division-by-zero special-case failures. For very small |r| use a stable annuity factor (`log1p`/`expm1` equivalent), then quantize to hardware numerical policy. Do not silently substitute annual rates. No arbitrary solver search bound such as 100% or a 1,000-period cap.

- PV, PMT, FV have explicit algebraic solutions. i requires a convergent robust numeric solver over the valid domain `r>-1` and preserves documented errors on invalid/no-solution inputs.
- Solving n uses the no-odd-period equation. Calculated n is rounded **up** to the next integer except a fractional portion **less than 0.005** rounds down (p50 footnote). A computed 318.15 displays/stores 319; 318.004 displays/stores 318. Test just below/equal/above 0.005 with numerical tolerance chosen after hardware comparison. Entered fractional n remains fractional; do not apply this rounding when storing n.
- Solving one unknown updates only its financial register (plus stack effects). It does not automatically adjust PMT to make the rounded n equivalent. Consequently last fractional/balloon payment workflows must work.
- Negative periodic rates greater than -100% are valid. Zero rate is valid for suitable unknowns. Exact zero n is invalid for PMT and i solve.
- Preserve default zeros for omitted financial values, so ordinary loans use FV=0 and ordinary investments can use PMT=0.

**Odd-period mode:** An entered noninteger n means `m=trunc(n)` complete payment periods and `f=n-m` initial odd fraction. Odd days occur before the first full payment period, not at the end. The C indicator is toggled by `STO EEX` (not programmable). When C is off, replace PV by `PV*(1+r*f)`; when C is on, replace PV by `PV*(1+r)^f`. Use m rather than n in the normal annuity/FV discount terms. Solving PV returns value at the beginning of the odd period. Solving i/PMT/FV uses this adjusted PV. Solving n exits this model and ignores odd-period assumptions; do not pretend n is an arbitrary fractional exponent in the ordinary annuity equation.

**Error 5 cases to implement** (Appendix D pp252): invalid `i<=-100` in affected solves; i solve with n=0, n<0, n>=1e10 or all cash flows same sign; n solve with i=0 and PMT=0, or no valid finite n as specified in manual; PMT solve with n=0. For n solve at nonzero r let `d=r/(1+r*s)`: PMT between `FV*d` and `-PV*d` inclusive is a manual error condition. Use exact/manual boundary rules and retain a hardware-gated list for ambiguous degenerate cases.

### 2.2 Simple interest (pp42–43,237,255)

Inputs n=days, i=annual percent, PV=signed principal. `f INT` simultaneously computes positive receivable interest from a negative principal: `INT360=-PV*(i/100)*n/360`, `INT365=-PV*(i/100)*n/365`.

Stack output for old X=x: X=INT360; Y=-PV; Z=INT365; T=x. R↓ then x↔y retrieves INT365; x↔y alone retrieves principal. A subsequent `+` in RPN therefore returns principal+INT360. Preserve both outputs and stack consequences, not just the visible 360 result.

### 2.3 Amortization (pp69–71,237,256)

Inputs i, PV, PMT, BEGIN/END; X gives a positive integer number of **additional** payments to amortize. n is cumulative payments already amortized, not original contract length. To start after computing PMT, explicitly set n=0.

Use fixed display precision for actual amortization calculations, including internal rounding. Per-period interest is `round(abs(PVprev*r), displayDecimals)*sign(PMT)`; first BEGIN interest is zero only when cumulative n=0. Principal component=`rounded PMT - interest`; new PV=`PVprev+principal`. Sum the components for the requested payment count. Confirm where PV/PMT are rounded once at entry versus at each step using manual examples/hardware; do not round all generic TVM results to cents.

Outputs: X=sum interest; Y=sum principal; Z=requested count; T=old Y. Update PV to outstanding balance and increment n by count. Calling AMORT again continues the schedule from updated PV/n. Changing display decimals changes AMORT results. Reject count<=0 or noninteger with Error5. Resetting PV and n explicitly restarts.

### 2.4 Cash-flow entry, NPV and IRR (pp72–81,248–249,253,257)

`g CF0`: copy X to R0, set n=0, N0=1. `g CFj`: increment group index n, store X to R[n], and set that group's Nj=1. `g Nj`: set the repeat count for the current index. Data entry must not omit zero cash flows. n is a shared register; later changing n changes the number of groups included by NPV/IRR.

At discount r=i/100, `NPV=CF0+sum(CF_t/(1+r)^t)` where repeated groups expand into consecutive equally spaced periods. For r=0 NPV is the signed sum. Reject i<=-100 using Error5. Store result in PV and display X; do not change n or i.

`f IRR` finds a periodic percent rate with NPV=0. Store result in i and display X; preserve n. Distinguish no solution (`Error7`, including all same-sign CF values) from a search that needs a supplied guess (`Error3`). No stock spreadsheet IRR routine is sufficient unless it reproduces initialization/convergence and error behavior. Multiple sign changes can create multiple solutions; a returned root must not be labelled “the only root.” Verify root by normalized NPV residual; permit negative roots above -100%. Do not return arbitrary 0 when no root exists. Large problems must yield to UI scheduling; permit native interrupt during computation.

**IRR continuation:** Manual p249 gives `RCL g R/S` following a displayed guess to resume the search near that guess. This obscure function must be implemented; it is not merely RCL i. When search is interrupted, retain its current approximation so continuation can work. Distinguish program R/S context from the special RCL-prefix sequence.

**Review:** `RCL register` displays CF amount directly for directly addressable register. Set j in n and `RCL g CFj` to review specified CFj; every such review decrements n by one. Repeated sequence walks backward. `RCL g Nj` retrieves repeat count without the CFj-decrement effect. `RCL g Nj`, `RCL g CFj` together review pairs. Restore original total groups in n before NPV/IRR, just as hardware requires. A friendly inspector may show a warning but must not silently restore n.

**Edit:** `STO j` changes existing CFj in shared register without appending. Set n=j, enter count, g Nj changes frequency; restore n afterward. Preserve memory-allocation errors if program lines consumed required CF registers. Frequencies must be integers; Appendix D says reject <0 or >99, whereas key index describes 1..99. Frequency=0 is a required hardware probe.

**Known source conflict requiring a compatibility gate:** p76 step3 explicitly allows assigning N0; p253 says assigning Nj for CF0 raises Error6. Do not claim both are satisfied or hide the conflict. Baseline N0=1; before shipping, capture actual target model behavior and resolve this case in `COMPATIBILITY.md` plus tests. Likewise determine whether N_j=0 is accepted. If no physical oracle is available, list these as unverified deviations, not “exactly identical.”

### 2.5 Bonds (pp82–83,238,254,258)

Native assumptions: semiannual coupon, Actual/Actual, par/redemption 100. Coupon PMT and yield i are annual percentages; unlike generic TVM, bond function internally halves them. Price input/output is percent of par. Do not add hidden coupons/year, day-count or redemption settings to native mode.

Price: i=annual yield; PMT=annual coupon percent; Y=settlement date, X=maturity date; `f PRICE`. Result X=clean price and PV=clean price; Y=accrued interest, Z=old maturity, T=old settlement. x↔y displays accrued interest; RPN `+` produces dirty price. Yield: PV=clean price; PMT=coupon; dates in Y/X; `f YTM`; display/store annual percent in i; stack X=yield, Y=old maturity, Z=old settlement, T=old Z. After either native bond solve FV=100+coupon/2 and n=days to next coupon / days in current coupon interval.

Coupon schedule counts backward six calendar months from maturity. Accrued interest=`(CPN/2)*(elapsedActual/currentCouponActual)`. More than six months to maturity: dirty price is sum of semiannual coupon PV plus redemption PV using fractional exponent `k-1+daysToNextCoupon/E`, discount base `1+YIELD/200`; clean price subtracts accrued interest. Six months or less to maturity: use simple discount denominator `1+(DSM/E)*(YIELD/200)` on `(100+CPN/2)`, then subtract accrued. This last-period formula differs from blindly using fractional compound discount. Use calendar integers, not millisecond/date timezone arithmetic.

Error5 for negative coupon. Error8 for invalid dates, maturity before settlement, separation >500 years, or no corresponding six-month-earlier coupon date. The manual explicitly lists maturity March31, May31, Aug31, Oct31, Dec31 and Aug29 (nonleap), Aug30 as problematic; exact emulation must reproduce the historical behavior rather than automatically clamp to month end. Test settlement=maturity boundary independently; manual only prohibits earlier.

### 2.6 Depreciation (pp84–85,238,259–260)

PV=original positive cost C; FV=salvage S; n=life L in years; i=DB factor F percent only for DB; X=requested integer year j. Native methods:

- `f SL`: annual depreciation `(C-S)/L`.
- `f SOYD`: `(C-S)*(L+1-j)/SOYD(L)`, with `SOYD(L)=(W+1)*(W+2f)/2`, W=trunc(L), f=L-W. For integer life this is L(L+1)/2; do not accidentally exclude noninteger entered life if hardware permits it.
- `f DB`: recursive start book `BV0=C`; annual depreciation `BVprev*(F/100)/L`; update BV. Distinguish remaining **depreciable** value `BV-S` from book value BV. Confirm behavior at/under salvage and at j>L against actual device; do not silently add crossover to SL or cap a value based on a tax rule from another model. Appendix E formula itself is not an automatic crossover algorithm.

All produce X=depreciation, Y=remaining depreciable value after j, Z=old year j, T=old Y. x↔y reveals remaining depreciable value; do not replace it with full book value. Error5 for life<=0, life>1e10, year<=0 or noninteger year. Preserve the manual's strict > vs >= boundaries. No built-in acquisition-month, crossover, or French depreciation mode.

## 3. Statistics (pp93–99,251,262)

Six accumulated statistics are **ordinary shared R1–R6**: R1=count, R2=sum x, R3=sum x², R4=sum y, R5=sum y², R6=sum xy. Clear Σ clears those six registers and stack. It must leave unrelated R0/R7+ and five financial registers intact. Σ+ takes current X=x, Y=y; adds contributions and puts count in X. Enter paired data in order **y ENTER x Σ+**. Σ− subtracts the exact same contributions; it is not Undo and must work on any supplied prior point. Test adding then subtracting restores every register, plus adding replacement point.

Mean key returns xbar in X, ybar in Y. Sample standard deviation returns sx in X, sy in Y, using `(n*sumSquares-sum^2)/(n*(n-1))`. Native numerical rounding is significant: manual p97 explicitly gives [1999999,2000000,2000001] producing stddev 0 from cancellation; an IEEE double/Welford result 1 is more mathematically accurate but not exact hardware parity. Preserve the selected decimal engine and accumulated-register rounding policy. Do not implement statistics from a private array, because direct STO into R1–R6 must change results.

Linear regression: `B=(nΣxy-ΣxΣy)/(nΣx²-(Σx)²)`; `A=ybar-B*xbar`. y-hat for supplied x = A+B*x; x-hat for supplied y=(y-A)/B. Return estimate in X and correlation `r=(nΣxy-ΣxΣy)/sqrt((nΣx²-(Σx)²)*(nΣy²-(Σy)²))` in Y. Retrieving r via x↔y is part of native workflow. Slope/intercept themselves are derived multi-key workflows; do not invent dedicated physical buttons. x-hat is inverse of the fitted y-on-x line, not independent x-on-y regression.

Weighted mean uses **item value in Y, weight in X**, so result is Σxy/Σx = R6/R2. Input `item ENTER weight Σ+`. Do not reverse item/weight.

Error2 for zero count mean, zero Σx weighted mean, n=0 or1 stddev, invalid negative variance numerator from stored registers, zero x variance for y-hat, zero y variance for x-hat, or correlation denominator product<=0. Match whether a valid estimate can be viewed while r is undefined via hardware differential test; do not emit NaN.

Population stddev is a workflow: add the mean pair as an extra observation, compute sample stddev, then remove mean pair before continuing data entry. The application may explain this but must not replace sample key semantics.

## 4. Calendar (pp37–40,237,254,257)

Modes: M.DY default (`g 5`), D.MY (`g 4`) with D.MY annunciator. Enter month.dayyear or day.monthyear with a fixed two-digit middle field and four-digit year. E.g. April7 2004 is `4.072004` or `7.042004`; retain lexical precision so displayed 4.07 does not destroy stored date. Date arithmetic range is Oct15 1582 through Nov25 4046 inclusive. Gregorian leap years; 1900/2100 are not leap, 2000/2400 are leap. No timezone, DST, locale-parser, or JavaScript Date rollover behavior.

`g DATE`: Y=starting date, X=signed number of days; output special date display with weekday Mon1..Sun7, not an ordinary decimal number with display precision. Stack after: X=result date; Y=old Z; Z=old T; T=old T. Captured result numeric representation must remain usable for later date operations. Negative days moves into past. Determine fractional day behavior by hardware probe before choosing truncation.

`g ΔDYS`: Y=first date, X=second; X=actual elapsed day count; Y=30/360 count; Z=old Z; T=old T. x↔y toggles results. For HP's 30/360 formula, set starting day31→30; ending31→30 only if original starting day30 or31, otherwise ending31 remains31. Do not automatically apply February month-end adjustments from NASD spreadsheet DAYS360. Signed reversed-date behavior must be tested against same formula/hardware.

Error8 for malformed date, nonexistent date, out-of-range result or input. Validate leap dates. Do not accept 31April or silently normalize it to May1.

## 5. Percentage functions (pp31–37,236,255)

RPN: `%` gives Y*X/100; `Δ%` gives 100*(X-Y)/Y; `%T` gives 100*X/Y. These replace X and LAST X but **do not pop stack** or change Y/Z/T, allowing base+percentage and repeated percent-of-total workflows. Division-by-zero base for Δ%/%T is Error0.

ALG `%` usually divides current operand by100; when preceded by + or − it computes percentage of pending base so `200−25%=150` after equals. After × or ÷ it is a fractional operand (`200×25%=50`). Percent difference/total use the history stack base separated by equals/ENTER. Native HP ALG behavior must be implemented, not web JavaScript percent operator or BA II Plus percent rules.

## 6. Feature scope: programs versus native functions

The following must be achievable using faithful keyboard/program support; they are not native one-key worksheets: APR including fees; discounted/premium mortgage price and yield; rent-versus-buy; deferred annuities; partial-year SL/DB/SOYD; DB-to-SL crossover; excess depreciation; MIRR; Black–Scholes call/put; advance-payment leases with/without residual; nominal/effective/continuous-rate conversion; 30/360 semiannual bonds; annual coupon bonds; UK mortgage/APR/bond conventions. See user guide Part III §§12–16 pp158–230 and Appendix G pp275–277. Required verification can use independent original problem values and the manual's program listings locally. Do not add these as fake hardware key labels or claim unsupported algorithms are built in.

## 7. Deterministic test vectors and expected observations

Before each vector, restore documented modes/registers explicitly; do not rely on state left by another test. Use canonical semantic key IDs mapped to physical sequences. Every vector must run in web and desktop, compare displays, register mutations, stack and flags. Decimal values below are expected displays at fixed2 unless stated.

| Area | Inputs / procedure | Required result |
|---|---|---|
| TVM zero | END, n10, i0, PV1000, FV0, solve PMT | -100.00 |
| Growth | n2 i10 PV-1000 PMT0 solve FV | 1,210.00 |
| Inverse growth | n2 PV-1000 PMT0 FV1210 solve i | 10.00 periodic percent |
| END/BEGIN | n2 i10 PV1000 FV0 solve PMT | END -576.19; BEGIN -523.81 |
| n rounding | i0 PV1000 PMT-300 FV0 solve n | 4.00; entered n3.333333 remains fractional until solve |
| Negative rate | n2 i-10 PV-1000 PMT0 solve FV | 810.00 |
| Simple interest | n60 i7 PV-450; INT then inspect stack | 360 interest5.25; 365 interest5.18; principal450 |
| Odd compound | n36+16/30, i5/12, PV4500, PMT0,FV0, END,C on; solve PMT | -135.17 (manual pp65–66) |
| Amort | END, i5.25/12 PV250000 PMT-1498.12 n0; X12 AMORT | interest -13,006.53; principal -4,970.91; PV245,029.09; n12 |
| Amort continued | same state, X12 AMORT | interest -12,739.18; principal -5,238.26; PV239,790.83; n24 |
| NPV/IRR | CF0-100; CF1+110; i10; NPV then IRR | NPV0.00; IRR10.00; PV0; i10; n unchanged1 |
| Groups | CF0-100; CF1+50 Nj2; i0; NPV | 0.00; n1 (not2); N1=2 |
| NPV data | [-80000,-500,4500,5500,4500,130000], i13 | 212.18; PV same, n5 |
| Group data | CF0-79000; groups 14000,11000,10000×3,9100,9000×2,4500,100000; i13.5 | NPV907.77; IRR13.72; n7 |
| IRR invalid | CF0+100, CF1+110 | Error7, no fabricated rate |
| Bond | M.DY, yield4.75 coupon6.75 settlement4.282004 maturity6.042018; PRICE | clean120.38; dirty123.07; PV clean |
| Bond inverse | clean122.125 coupon6.75 same dates; YTM | 4.60; i updated |
| Depreciation | cost10000 salvage500 life5 factor200; DB years1,2,3 | depreciation4000,2400,1440; remaining depreciable5500,3100,1660 |
| SL | cost10000 salvage500 life5 year1 | depreciation1900; remaining depreciable7600 |
| SOYD | cost10000 salvage500 life5 year1 | depreciation3166.666667; remaining depreciable6333.333333, fixed2 3,166.67 / 6,333.33 |
| Stats | y2 ENTER x1 Σ+; y4 ENTER x2 Σ+; y6 ENTER x3 Σ+ | R1=3 R2=6 R3=14 R4=12 R5=56 R6=28; meanX2 meanY4; sx1 sy2; yhat(x4)=8,r1; xhat(y8)=4,r1 |
| Stats remove | above, y6 ENTER x3 Σ− | R1=2 R2=3 R3=5 R4=6 R5=20 R6=10 |
| Weighted | item10 weight1; item20 weight3 | weighted mean17.50 |
| Dates | D.MY, date14.052004 ENTER120 DATE | 11Sep2004 weekday6 |
| Date difference | M.DY date6.032004 ENTER10.142005 ΔDYS | actual498; 30/360491 |
| Leap | M.DY date2.282000 ENTER1 DATE | 29Feb2000 weekday2; year1900 corresponding input must produce1Mar |
| Percent | RPN300 ENTER14 % then + | percent42; Y300 retained; sum342 |
| Change/total | 100 ENTER120 Δ%; 400 ENTER100 %T | +20.00;25.00 |
| ALG percent | 200−25%=; 200×25%= | 150.00;50.00 |

Numeric reference outputs should distinguish independent high precision mathematical value, HP-internal expected value, and formatted display. Rounded manual outputs alone do not prove 10-digit internal parity. Supplemental properties: TVM inverse round trips (excluding rounded n), NPV at verified IRR near0, Σ+ then Σ− restoration, grouped versus expanded NPV, date addition inversion, both sign orientations, repeated amort blocks versus single combined block when rounding is identical.

## 8. Additional primary HP training references

- [Loan amortizations](https://h20331.www2.hp.com/Hpsub/downloads/HP12CPamortization.pdf)
- [Depreciation](https://h20331.www2.hp.com/Hpsub/downloads/HP12CPdepreciation.pdf)
- [NPV](https://h20331.www2.hp.com/Hpsub/downloads/HP12CPNPV.pdf)
- [Average and standard deviation](https://h20331.www2.hp.com/Hpsub/downloads/HP12CPaverage.pdf)
- [Operating modes and clearing](https://h20331.www2.hp.com/Hpsub/downloads/HP12CPoperating.pdf)
- [HP Platinum Solutions Handbook](https://h10032.www1.hp.com/ctg/Manual/c00367123.pdf), published 2004, reference workflows only; later user guide has priority for hardware behavior.

## 9. Compatibility questions that cannot be responsibly invented

Record target hardware model/revision and exact key-by-key displays for: N0 assignment contradiction; Nj0 acceptance; n rounding .005 boundary; positive/negative half-way decimal rounding; bond end-of-month and maturity=settlement; depreciation below salvage or year beyond life; zero-life and life1e10 boundary; fractional DATE days; reversed-date 30/360; degenerate stats estimate with undefined r; i/IRR root-selection/continuation algorithm. Each unresolved item requires either an observed golden fixture or an explicitly labelled limitation. A weak implementation agent must not mark “every function identical” based only on happy-path formulas.
