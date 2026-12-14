---
target: src/app/dashboard/sales/closing
total_score: 22
max_score: 40
na_heuristics: 
p0_count: 1
p1_count: 2
timestamp: 2026-12-11T06-02-28Z
slug: src-app-dashboard-sales-closing
---
Method: dual-agent (A: critique-assessment-a · B: critique-assessment-b)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Selected date, loading skeleton, and empty states exist, but there is no close status ("abierto/cerrado"), freshness timestamp, or reconciliation state. |
| 2 | Match System / Real World | 2 | Uses hospitality terms ("Cobro de venta", "Abono de cartera"), but "Cierre diario" implies a physical cash-out ("corte de caja") the page does not perform. |
| 3 | User Control and Freedom | 3 | Date picker blocks future dates and allows switching days, but lacks a one-tap "Hoy" reset and any close/confirmation flow. |
| 4 | Consistency and Standards | 2 | Diverges from the redesigned Sales Dashboard: uses a pie chart instead of the Option A segmented bar and still uses `NumberFlow` instead of `SalesKpiAmount` (`TextMorph`). |
| 5 | Error Prevention | 2 | Future dates are prevented, but nothing stops an owner from mistaking total collected (including card/transfer/receivables) for cash in the drawer. |
| 6 | Recognition Rather Than Recall | 3 | Payment-origin rows and void reasons surface useful context, though "Ventas" vs. "Cobrado" vs. "Efectivo en caja" still require mental translation. |
| 7 | Flexibility and Efficiency | 2 | Date filter and CSV export help, but there is no printable or WhatsApp-ready end-of-night summary or quick close action. |
| 8 | Aesthetic and Minimalist Design | 2 | Calm neutral styling matches DESIGN.md, but 7+ stacked analytics and history sections dilute the primary closing task. |
| 9 | Error Recovery | 2 | Void reasons aid diagnosis and link to transactions, but there are no mismatch, stale-data, or export-failure feedback states. |
| 10 | Help and Documentation | 1 | No inline guidance clarifying how sales, collections, credit generated, and receivable payments relate to physical drawer cash. |
| **Total** | | **22/40** | **Needs Work** |

## Design Specificity Verdict

**LLM assessment:** Partially authored for restaurant closing, but still behaves like a single-day analytics dashboard rather than a true *corte de caja*. The strongest hospitality-specific elements are the payment method + origin breakdown (`Cobro de venta` vs. `Abono de cartera`), void-by-reason audit list, and order-type breakdown. However, framing the page as "Cierre diario" sets an operational expectation of reconciling expected cash against counted cash and signing off on the shift—none of which is supported yet.

**Deterministic scan:** `detect.mjs --json` scanned all 7 closing-report files (`src/app/dashboard/sales/closing/page.tsx`, `loading.tsx`, `sales-closing.tsx`, `sales-closing-date-filter.tsx`, `sales-closing-export.tsx`, `sales-closing-collections-pie-chart.tsx`, `sales-closing-hourly-chart.tsx`) and exited with code `0` (`0` findings, `0` false positives). Visual craft and token hygiene are clean; the gaps are structural, informational, and workflow-level.

**Visual overlays:** No user-visible browser overlay is available. The local dev server at `http://localhost:3000/dashboard/sales/closing` redirects `307 -> /login` without auth cookies, `chrome-devtools` MCP could not connect (`ECONNREFUSED 127.0.0.1:9222`), and `agent-browser` had no active authenticated session.

## Usefulness & Overlap Audit (Sales Dashboard vs. Daily Closing)

| Section / Metric | Sales Dashboard (`Hoy` / period) | Daily Closing (`Cierre diario`) | Verdict |
|---|---|---|---|
| **Core KPIs** | Sales, collected, orders, avg ticket (period + today strip) | Repeats sales, collected, completed orders, avg ticket + vs. previous day | **High overlap.** Dashboard answers "how is business trending?"; Closing should lead with "what money came in and what goes in the cash drawer?" |
| **Credit & Receivables** | Credit breakdown + current outstanding balance | Paid at sale, credit generated, receivable payments | **Complementary.** Closing's day-level credit flow is genuinely useful; keep it, and clearly separate cash collected today from credit. |
| **Collections by Method** | Interactive 100% segmented bar (Option A) + clean method cards | Donut/pie chart (`SalesClosingCollectionsPieChart`) + reconciliation table | **Duplicated & inconsistent.** Closing shows the same breakdown twice (pie + table) and uses a different chart idiom than the dashboard. |
| **Hourly / Revenue Chart** | Multi-day revenue chart (paid vs. credit) | Hourly sales bar chart (`SalesClosingHourlyChart`) | **Distinct**, but secondary to closing; tooltip also mislabels past dates as "Hoy". |
| **Best Sellers** | Ranked pie chart for period | Ranked product list for day + top product in KPI row | **Redundant noise for closing.** Useful on the dashboard, low priority at 11 PM cash-out. |
| **Voids / Cancellations** | Period alert count + link to transactions | Day count, amount, and breakdown by `voidReason` | **High value in closing.** Essential for end-of-day audit and explaining discrepancies. |
| **Order Types** | Not prominent on dashboard | Orders and sales by order type | **Useful context**, secondary to cash reconciliation. |
| **Recent Sales** | Recent sales list + link to transactions | Recent sales for selected day | **Overlap.** Useful only as a drill-down/audit link, not a full section competing with close totals. |
| **Export / Handoff** | None | Raw CSV download | **Closing-specific**, but wrong format for a small restaurant owner's end-of-night routine (needs printable/WhatsApp summary too). |

**What's genuinely missing for a small business owner's *corte de caja*:**
Biztro's current Prisma schema (`Sale`, `SalePayment`, `PaymentAllocation`) tracks recorded sales, payment methods/origins, and voids, but has no shift/register model (no opening float / *fondo de caja*, physical cash counted, cash payouts / *retiros*, over/short discrepancy, or close sign-off; tips and discounts are also absent). Without new schema, the page should still immediately surface **Recorded Cash Collected (Efectivo cobrado)** separately from digital/card/transfer and receivable payments, and stop implying a completed drawer close until shift reconciliation exists.

## Overall Impression

Clean, calm visual execution that follows Biztro's `DESIGN.md` closely (0 detector issues), but it suffers from an identity crisis: it duplicates half of the Sales Dashboard while stopping short of being an actual end-of-day cash-out tool. Refocusing the hierarchy around cash/payment reconciliation, voids, and a shareable close recap—while trimming or collapsing duplicated analytics—is the single biggest lever.

## What's Working

- **Payment origin separation (`src/components/sales/sales-closing.tsx:442`)**: Splitting **Cobro de venta** from **Abono de cartera** prevents owners from confusing past-credit collections with today's sales cash.
- **Conditional void-reason audit (`src/components/sales/sales-closing.tsx:555`)**: Surfacing `voidedByReason` only when voids occur, with direct links to filtered transactions, gives managers immediate auditability without cluttering clean days.
- **Clear page framing (`src/app/dashboard/sales/closing/page.tsx:21`)**: Putting the date selector and export action together in `PageSubtitle.Actions` keeps day switching predictable.

## Priority Issues

1. **[P0] "Cierre diario" is a sales summary, not a cash-out reconciliation**
   - **Why it matters:** A restaurant owner at 11 PM expects to know how much cash should be in the register and whether the drawer balances. Presenting total sales/collections as a "cierre" risks false confidence or mixing card/transfer/receivable money with physical cash.
   - **Fix:** Immediately elevate **Efectivo cobrado** (and non-cash totals) as the primary reconciliation block with clear definitions separating *Ventas*, *Cobrado hoy*, and *Efectivo*. Longer-term, add a shift/register close flow (opening float, counted cash, payouts, over/short, sign-off).
   - **Suggested command:** `$impeccable clarify`

2. **[P1] Heavy overlap with Sales Dashboard dilutes the closing task**
   - **Why it matters:** Repeating KPI trends vs. yesterday, best sellers, hourly charts, and recent sales creates 7+ competing sections (4/8 cognitive load failures) and buries the reconciliation table on mobile.
   - **Fix:** Lead with a compact Close Summary + Payment Reconciliation + Voids/Exceptions. Collapse or demote Best Sellers, Hourly Breakdown, Order Types, and Recent Sales into secondary/expandable sections (or link to Sales Dashboard for analytics).
   - **Suggested command:** `$impeccable distill`

3. **[P1] Duplicated and inconsistent payment-collection visuals**
   - **Why it matters:** The closing page renders both a pie chart (`SalesClosingCollectionsPieChart`) and a reconciliation table for the same payment methods, and uses a different visual idiom than the newly finalized Option A segmented bar on the Sales Dashboard.
   - **Fix:** Replace the pie chart with a compact version of the Option A segmented bar paired directly with the reconciliation table (removing double-encoding and aligning visual language across `/dashboard/sales`).
   - **Suggested command:** `$impeccable adapt`

4. **[P2] CSV-only export is a weak end-of-night handoff**
   - **Why it matters:** Most small hospitality owners share their close via WhatsApp or print/save a quick recap for a partner or accountant; raw CSV also omits `voidedByReason` and gives no download confirmation toast.
   - **Fix:** Add a one-click "Copiar resumen" (WhatsApp/plain-text close recap) or print-friendly summary alongside CSV, include `voidedByReason` in the CSV export, and show confirmation feedback.
   - **Suggested command:** `$impeccable optimize`

5. **[P2] Historical tooltip mislabeling and mobile table overflow**
   - **Why it matters:** `SalesClosingHourlyChart` labels tooltips as "Hoy" even when viewing past dates, and reconciliation/order tables enforce `min-w-120` / `min-w-88` that force horizontal scrolling on phones during late-night cash-out.
   - **Fix:** Pass the selected date label into the hourly chart tooltip, add a quick "Hoy" shortcut to `SalesClosingDateFilter`, and use a responsive stacked card/row layout on mobile for the reconciliation table.
   - **Suggested command:** `$impeccable layout`

## Persona Red Flags

- **Tired Restaurant Owner (11 PM on mobile):** Must scroll past KPI trend cards, hourly bars, a pie chart, and horizontally scrolling tables (`min-w-120`) just to verify cash vs. card totals, then gets a raw CSV instead of a quick summary to text their partner.
- **Shift Manager (reconciling a short drawer):** Sees recorded payment totals and void reasons, but has no place to verify expected physical cash against counted cash, log a discrepancy, or mark the day closed.
- **Owner Auditing Last Tuesday:** Hourly chart tooltip still says "Hoy" for a historical date, and `SalesClosingDateFilter` has no one-tap button to jump back to today.

## Minor Observations

- `sales-closing.tsx` and `sales-closing-collections-pie-chart.tsx` still use `NumberFlow`, whereas `sales-dashboard.tsx` now uses `SalesKpiAmount` (`TextMorph`); note that for a settled closing report, static `tabular-nums` (or subtle transitions only on date change) is calmer than rolling counters.
- `SalesClosingHourlyChart` encodes revenue on the bars while showing collected amounts in the tooltip; clarify the encoded metric in the header/legend.
- `sales-closing-export.tsx` calls `URL.revokeObjectURL` synchronously right after `.click()`, which can occasionally race downloads in Safari; defer revocation with a short timeout.
- No em dashes found in the inspected closing copy.

## Questions to Consider

1. Should "Cierre diario" stay a read-only daily financial summary (just tightened and de-duplicated), or should it evolve into a real *corte de caja* with counted cash and shift sign-off?
2. Which number should sit largest at the top of the page at 11 PM: **Efectivo en caja**, **Total cobrado**, or **Ventas del día**?
3. If an owner checks the Sales Dashboard during the day, do they ever need Best Sellers or Recent Sales repeated inside the Daily Closing Report?
4. When closing the restaurant, what do owners actually do with this report: copy a summary to WhatsApp, print it, or open a CSV in Excel?
