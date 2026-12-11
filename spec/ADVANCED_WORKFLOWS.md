# Advanced applications: achieve them through the real keys/programs

The Platinum's complete function set includes programmable composition of its financial and mathematical functions. The applications below are documented in HP's guide PartIII and Solutions Handbook. They are **not additional native buttons or worksheets**. Implement the underlying calculator accurately and demonstrate these workflows with explicit assumptions, register assignments, mode and a runnable key/program listing in the final user documentation. Use original problem values and original listing text where practical; the local manuals are reference evidence, not prose to paste into help.

## 1. Lending, mortgages and savings

- **APR including fees:** Contract payment is calculated from the nominal loan balance/rate/term. Borrower's net initial proceeds are reduced by upfront fees. Set PV to net proceeds, PMT to the contract payment with opposite sign, n to the payment count and FV to the final balance/balloon, then solve periodic i and annualize as required. For a simple monthly nominal APR, annual percent=12*periodic percent. Do not confuse this nominal APR with effective annual yield `(1+r)^12-1`, or silently substitute a jurisdiction-specific legal APR formula.
- **Mortgage traded at discount/premium:** Solve PV using contract PMT, remaining n, balloonFV and investor's desired periodic yield. For a quoted trade price, solve i from that PV instead. Include fees only as explicitly named cash flows; the sign convention must work from either perspective.
- **Deferred annuity:** For m deferred periods, calculate the value of the ordinary/begin annuity at its actual start, then discount that amount by `(1+r)^m` to the valuation date. A begin annuity's first payment placement differs by one period; draw the time line and test with a direct expanded cash-flow sum to avoid an off-by-one answer.
- **Rent versus buy:** Build the full signed after-tax cash-flow model from stated assumptions: down payment, fees, mortgage payments, rent avoided or paid, tax effects, maintenance, investment opportunity cost and sale proceeds net of outstanding loan. There is no single universal built-in rent-buy formula. The program must document its assumptions and use NPV/IRR rather than silently adding tax conventions.
- **Nominal/effective conversion:** For nominal annual decimal j compounded m times/year, effective annual decimal yield=`(1+j/m)^m-1`; inverse nominal=`m*((1+effective)^(1/m)-1)`. Continuous yield=`exp(j)-1`; inverse force=`ln(1+effective)`. HP i input/output uses percent, so convert at the correct boundaries. There is no native C/Y setting.
- **Canadian/UK examples:** Where nominal annual rates compound semiannually but payments are monthly, monthly decimal rate=`(1+j/2)^(2/12)-1`. Use the documented convention for each problem; do not globally change native TVM. UK APR/monthly/bond programs in AppendixG are specific workflows, not calculator-wide country settings.

## 2. Leasing with advance payments and residuals

For a lease with n payment periods, k payments at inception and the remaining payments at the ends of periods1..n-k, initial cost C, residual value R at period n and periodic decimal rate r, explicitly calculate

`C = PMT * [k + sum((1+r)^(-t), t=1..n-k)] + R*(1+r)^(-n)`.

This is one stated advance-payment convention; document the actual timing used in a guide example before matching it. Solve PMT algebraically from the factor, or solve r with a bounded-domain residual procedure. Validate a k=0 ordinary annuity, k=1 begin-style arrangement with its defined last-payment date, k>1, residual0 and nonzero, rate0 and a direct expanded cash-flow model. Never implement advance payments by blindly multiplying an ordinary annuity payment by k.

## 3. Investment analysis

- **MIRR:** Expand all group repeats into dated periods0..N. Discount negative flows to0 at finance rate rf, giving signed PVnegative. Accumulate positive flows toN at reinvestment rate rr, giving FVpositive. With both categories present and N>0, decimal MIRR=`(FVpositive/(-PVnegative))^(1/N)-1`. Treat finance/reinvestment rates separately; this is not ordinary IRR or an extra native key. Test at least one stream whose MIRR differs from IRR.
- **Partial-year depreciation:** Use the exact convention documented by the chosen workflow, including acquisition timing and year fractions. Native SL/DB/SOYD take a year number and do not have an acquisition-month field. For a simple straight-line fractional first year q, first expense=`q*(cost-salvage)/life`, followed by full annual expense and a final remainder; other conventions require their documented schedules.
- **DB-to-SL crossover:** At each annual start, compare remaining-life SL expense `(book-salvage)/remainingLife` with the defined DB expense `book*factor/life`, and switch when the specified rule selects SL. Clamp/round according to the program's stated convention. This is a separate application; native DB must not start crossing over automatically.
- **Excess depreciation:** Compare the selected accelerated schedule with a straight-line schedule under the same dates, basis and salvage; accumulate the defined differences. It is not simply the current year's DB minusSL unless that is the question's explicit definition.
- **Black-Scholes European options:** With S>0,K>0,T>0,sigma>0 and continuously compounded annual rate r, no dividend convention: `d1=(ln(S/K)+(r+sigma^2/2)*T)/(sigma*sqrt(T))`; `d2=d1-sigma*sqrt(T)`; call=`S*N(d1)-K*exp(-r*T)*N(d2)`; put=`call-S+K*exp(-r*T)`. The calculator has no native normal-CDF key. A complete program needs a documented CDF approximation expressed with available keys and an independently checked error bound. If using a dividend-yield extension, label the changed formula explicitly. Check call-put parity and T->0/sigma->0 limits as mathematical properties, and compare ordinary finite cases with an independent reference.

## 4. Non-native bond conventions

Annual coupons, 30/360 bonds and special UK conventions are workflows/programs. The native PRICE/YTM assumptions remain semiannual actual/actual and redemption100. For an original alternative program: state settlement/maturity, coupon dates, day-count basis, coupons/year, redemption, clean-versus-dirty convention and final-period discount rule. Price is discounted coupon/redemption cash flows minus accrued interest under the declared conventions; yield solves the inverse residual. Do not feed annual coupon data into the native function and relabel its output as an annual-coupon result.

## 5. Concrete original starter programs

These are engineering test programs, not copied manual listings. They test native keystroke programmability and modes. In PROGRAM mode record each listed operation as an instruction. The numeral2 is one digit instruction, the numeral3 one digit instruction; each complete shiftedGTO000 is one instruction. Clear/edit/run mode routes and keycodes are specified in ENGINE_AND_PROGRAMMING.md.

### RPN program P1: f(x)=2x+3

| Address | Instruction | Physical keycode fields |
|---|---|---|
|001|ENTER|36|
|002|2|2|
|003|multiply|20|
|004|3|3|
|005|add|40|
|006|g GTO000|43,33,000|

Exit PROGRAM toRUN and position000. Type7; R/S ->17. Type10; R/S ->23. Test stop after multiply by replacing/appending a separateR/S with correctly adjusted listing, and test pause with aPSE. Do not claim a different arithmetic mode automatically translates the listing.

### ALG program P2: f(x)=2x+3

Record `multiply, 2, add, 3, ENTER/equals, g GTO000` while ALG is selected. Type7; R/S ->17. This listing intentionally differs from RPN. Test that entering the listing records instructions instead of immediately computing with a hidden previous value.

### Error program P3

Record `1, ENTER, 0, divide, g GTO000` in RPN. R/S must stop at address004 withError0. Acknowledge; enter PROGRAM and inspect the failing position before editing. `1,0,divide` is not a divide-by-zero program because the two digits enter10.

### Conditional/loop program P4

Create an original short listing using `x=0` and `x<=y`: true executes the following instruction, false skips exactly one complete instruction. Include GTO destinations with three-digit addresses, a clear stop at000, and a self-loop test stopped by an external key. Write out its exact PC trace before testing. Do not implement named labels, subroutines, automatic branch relocation or a high-level language as substitutes for the native keycode machine.

For each advanced family, the final implementation should supply at least one documented runnable workflow and independent expected amount, in addition to the core unit tests. Formula availability alone is not evidence that the keystroke/program engine works.
