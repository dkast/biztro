---
target: src/app/dashboard/sales/
total_score: 19
max_score: 40
na_heuristics: 
p0_count: 1
p1_count: 2
timestamp: 2026-12-10T06-54-44Z
slug: src-app-dashboard-sales
---
Method: dual-agent (A: critique-assessment-a · B: d39632c0-0652-4972-b954-3c0dc25fef39)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Shows period badges and skeleton, but no "last updated" freshness cue (30s cache), no live open/pending order signal, and no pending feedback on `nuqs` period changes. |
| 2 | Match System / Real World | 2 | Natural Spanish hospitality copy overall, but lacks "Hoy" as a primary filter, forces "pagado vs. crédito" on cash-only restaurants, and mixes "Órdenes" vs "ventas". |
| 3 | User Control and Freedom | 2 | URL-backed period switcher and intercepting order sheet work well, but there are no quick links to POS, Closing, or full Transactions—users hit a dead-end summary. |
| 4 | Consistency and Standards | 2 | `SalesRevenueChart` wraps in `px-1 pt-1` while `SalesCollectionsChart` does not; `SalesBestSellersPieChart` uses an oversized drop shadow and raw `emerald-*`; `SalesRecentSaleRow` uses `<TableRow role="link">` instead of `<Link>`. |
| 5 | Error Prevention | 3 | Read-only overview with validated `nuqs` period enum; main risk is misleading Top-5 percentage shares skewing menu/inventory decisions. |
| 6 | Recognition Rather Than Recall | 1 | Users must hover 30 bars and mentally sum Cash/Card/Transfer totals; on mobile `< sm`, `SalesRecentSaleRow` hides Status, Channel, and Units. |
| 7 | Flexibility and Efficiency | 1 | No quick-action shortcuts ("Nueva venta", "Cierre diario", "Ver todas"), no keyboard navigation on charts or best-seller rows, and no drill-down from voids or chart bars. |
| 8 | Aesthetic and Minimalist Design | 2 | Clean KPI strip, but undermined by two redundant stacked bar charts, repeated `Último mes` badges, a useless `5` count badge on Recent Sales, and the `-mt-20` semi-donut hack. |
| 9 | Error Recovery | 2 | Empty states are clear but lack action buttons (e.g., "Registrar venta" to `/dashboard/sales/new`); no dedicated error boundary fallback for dashboard query failure. |
| 10 | Help and Documentation | 2 | Helpful subtitle on Collections, but no clarification of `Ventas` (accrual) vs `Cobrado` (cash basis) or that Top-5 percentages are relative to Top-5 only. |
| **Total** | | **19/40** | **Poor (47.5%)** |

## Design Specificity Verdict

**LLM assessment:** Generic SaaS finance template wearing hospitality labels. If you swapped "Ticket promedio" for "ACV" and "Productos más vendidos" for "Top Plans", `src/components/sales/sales-dashboard.tsx` could ship unchanged in a B2B billing app. Despite Biztro having a full restaurant operations suite one click away (`new` POS, `kitchen`, `pending`, `closing`, `transactions`, `receivables`), the overview acts as a passive rear-view mirror:
- No operational CTAs (`Nueva venta`, `Cierre diario`, `Ver todas`) in `PageSubtitle.Actions` or section headers.
- "Hoy" is demoted to a muted caption while `getSalesDashboardData` (`src/server/actions/sales/queries.ts:1138-1143`) already computes `todayCollected`, `todayPaidAtSale`, `todayCreditGenerated`, and `todayReceivableCollection` and discards them.
- Order channel mix (`Para aquí` / `Para llevar` / `Entrega`) is absent, voided sales are an unlinked muted line (`sales-dashboard.tsx:157`), and `hasCreditHistory` is ignored so non-credit restaurants still see "Ventas: pagado vs. crédito".

**Deterministic scan:** `detect.mjs --json src/app/dashboard/sales src/components/sales` scanned 51 `.tsx` files and exited `0` with **0 findings** (verified with `--no-config`). No false positives. The codebase avoids mechanical AI-slop tokens, which makes the real gaps—domain usefulness, mobile chart usability, and data-viz craft—purely architectural and UX-driven.

**Visual overlays:** No user-visible overlay is available. Chrome DevTools MCP (`127.0.0.1:9222`) was not running (`ECONNREFUSED`), and `http://localhost:3000/dashboard/sales` returned `HTTP/1.1 307 Temporary Redirect` (`location: /login`) for unauthenticated requests, so overlay injection was skipped.

## Overall Impression

Biztro's sales dashboard has a clean visual shell and a strong server query (`getSalesDashboardData` already computes most of the data operators actually need), but it fails at its core job: helping a restaurant owner understand today's shift, reconcile payment methods, and take action quickly—especially on mobile. The single biggest opportunity is redesigning the two redundant stacked bar charts and the fragile semi-donut into scannable, touch-accessible, hospitality-specific visualizations while surfacing already-fetched operational data (`collectionBreakdown`, `todayCollected`, `hasCreditHistory`) and direct workflow links.

## What's Working

1. **Restrained, scannable KPI strip (`src/components/sales/sales-dashboard.tsx:127-155`):** The `ItemGroup` layout with `inset-ring`, `NumberFlow`, and `tabular-nums` fits Biztro's "Mise en Place" flat-surface aesthetic cleanly without heavy card nesting.
2. **URL-backed period state & intercepting order detail sheet (`src/components/sales/sales-dashboard-period-filter.tsx`, `src/app/dashboard/sales/@modal/(.)order/[id]/page.tsx`):** `nuqs` state and the modal route let operators inspect individual sales without losing scroll position.
3. **Rich server data layer (`src/server/actions/sales/queries.ts:1069-1166`):** `getSalesDashboardData` already computes `collectionBreakdown`, `hasCreditHistory`, `todayCollected`, `periodVoidedSales`, and `receivables` in parallel—most high-impact UX improvements require minimal or zero new DB queries.

## Priority Issues

### 1. [P0] Charts are uninspectable on mobile/touch and hide Cash vs. Card totals operators need
- **What:** `BarChart` (`src/components/charts/bar-chart.tsx:591-594`) binds only `onMouseMove`/`onMouseLeave` with `<svg aria-hidden="true">` (zero touch or keyboard inspection), uses fixed `margin.left = 88` with full `MXN` Y-axis labels (`sales-revenue-chart.tsx:79`, `sales-collections-chart.tsx:103`), and `SalesCollectionsChart` stacks up to 6 payment methods across 30+ daily bars while ignoring `data.collectionBreakdown`. In addition, `CARD` (`var(--chart-2)`) and `LEGACY` (`chartCssVars.lineSecondary` → `var(--chart-2)`) collide in color (`sales-collections-chart.tsx:25,38`), and tooltips violate `bklit-ui/rules/theming.md` by hardcoding `text-gray-400`, duplicating `TooltipBox` padding/shadow, and enabling redundant `showDatePill={true}`.
- **Why it matters:** Restaurant owners checking Biztro on a phone cannot inspect a single chart bar, and desktop users cannot see total Cash vs. Card vs. Transfer for the period without mentally adding 30 bars.
- **Fix:** Surface `data.collectionBreakdown` as a scannable payment-method summary strip / horizontal breakdown bar (total, % share, payment count) instead of a second 6-series stacked bar chart. In `SalesRevenueChart`, conditionally stack credit only when `data.hasCreditHistory || periodCreditGenerated > 0`. Add tap/pointer and keyboard inspection to `BarChart`, use compact Y-axis currency ticks (`$12k`) with smaller mobile `margin.left` (`48`–`56`), fix the `CARD`/`LEGACY` color collision using `chartCssVars`, and update tooltips to use `text-chart-tooltip-muted`, `tabular-nums`, and `showDatePill={false}`.
- **Suggested command:** `$impeccable shape` (followed by `$impeccable polish` for chart tooltips/tokens)

### 2. [P1] Overview lacks operational hospitality utility ("Hoy", period deltas, and workflow links)
- **What:** `SalesDashboardPeriodFilter` omits `Hoy`, KPIs show zero period-over-period deltas (even though `sales-closing.tsx:44-80` already has a trend-delta pattern), `PageSubtitle.Actions` has no CTAs to `/dashboard/sales/new` or `/dashboard/sales/closing`, Recent Sales shows a useless `5` badge instead of `"Ver todas"` (`/dashboard/sales/transactions`), and `Anuladas` (`sales-dashboard.tsx:157`) is unlinked muted text.
- **Why it matters:** Operators checking sales mid-shift or at close cannot immediately gauge today's run rate, tell if revenue/ticket is up or down, or jump directly to the workflow their numbers point to.
- **Fix:** Add primary/secondary operational actions (`Nueva venta`, `Cierre diario`) in the header, replace the `5` badge on Recent Sales with a `"Ver todas"` link, add a `Hoy` period (or a dedicated "Hoy" live strip using `todaySales`, `todayCollected`, `todayOrders`), add prior-period comparison deltas to the 4 KPIs, and turn `Anuladas` into a semantic warning link to `/dashboard/sales/transactions?status=VOID` when `periodVoidedSales > 0`.
- **Suggested command:** `$impeccable clarify`

### 3. [P1] `SalesBestSellersPieChart` has fragile geometry, misleading percentages, and mouse-only hover
- **What:** `src/components/sales/sales-best-sellers-pie-chart.tsx` renders a 180° arc inside a square chart with hardcoded `innerRadius={106}` (`line 222`), uses `-mt-20` (`line 277`) to pull pills into the empty lower half, remounts the SVG via `key={metric}` (`line 218`), binds only `onMouseEnter`/`onMouseLeave` on list items (`line 303`), applies an off-system `shadow-[0_18px_30px_rgba(0,0,0,0.08)]` and raw `emerald-*` classes, and computes `%` share over *Top 5 only* (`line 157`) rather than total period sales.
- **Why it matters:** Narrow mobile viewports risk arc collapse and text/pill overlap; touch and keyboard users cannot interact with slices; and operators can misread "42%" as 42% of store revenue instead of 42% of the top 5 items.
- **Fix:** Replace the semi-donut + `-mt-20` hack with either a clean horizontal ranked bar list (proportioned to value, showing units, revenue, and true % of total period sales) or a full donut with responsive `innerRadius` ratio and no negative margins. Make rows real interactive buttons (`onClick`/`onFocus`), remove the oversized drop shadow and raw `emerald-*` utilities, and compute/label percentages accurately against total period sales (or explicitly label `% del top 5`).
- **Suggested command:** `$impeccable distill`

### 4. [P2] Mobile `SalesRecentSaleRow` strips critical order metadata & breaks native link semantics
- **What:** Below `sm`, `src/components/sales/sales-recent-sale-row.tsx:78-105` hides `Estado`, `Canal de venta`, and `Unidades`, leaving only Date and Total. It also uses `<TableRow role="link" onClick={router.push}>` instead of a real `<Link>`.
- **Why it matters:** Mobile operators cannot tell at a glance whether recent orders are paid, unpaid, voided, or delivery without tapping into each row; desktop users cannot Cmd+click to open multiple orders in tabs.
- **Fix:** Show a compact secondary metadata line under the date on mobile (status badge + channel + item count) and use a real Next.js `<Link href={detailHref}>` for navigation.
- **Suggested command:** `$impeccable adapt`

### 5. [P2] Dark-mode chart tokens & loading skeleton inconsistencies
- **What:** `styles/globals.css:453-464` leaves `--chart-tooltip-*` undefined in `.dark` and sets low-contrast `--chart-foreground: oklch(0.45 0 0)` and `--chart-1: oklch(0.488 0.243 264.376)`. Meanwhile, `SalesOverviewLoadingSkeleton` (`dashboard-loading-skeletons.tsx:333-415`) always renders a Receivables block and shows a badge skeleton where `SalesBestSellersPieChart` renders a `ToggleGroup`.
- **Why it matters:** Dark-mode operators get washed-out bars and inconsistent tooltip legibility, and skeleton mismatch causes layout shift when receivables are empty.
- **Fix:** Define complete light/dark `--chart-1`..`5` and `--chart-tooltip-*` tokens in `styles/globals.css`, align `SalesRevenueChart` and `SalesCollectionsChart` composition (`<Grid>` before axes/series, consistent container padding), and match `SalesOverviewLoadingSkeleton` to the real layout.
- **Suggested command:** `$impeccable audit`

## Persona Red Flags

- **Casey (Distracted Mobile Restaurant Owner):** Cannot inspect any bar in `SalesRevenueChart` or `SalesCollectionsChart` on touch (`bar-chart.tsx:591` is mouse-only); `margin.left: 88` squeezes mobile plots; `SalesRecentSaleRow` hides Status and Channel below `sm`; no "Hoy" tab or one-tap jump to `Nueva venta` / `Por cobrar`.
- **Alex (Impatient Power User / Shift Manager):** Forced to hover 30 daily bars in `SalesCollectionsChart` to sum Cash vs. Card because `collectionBreakdown` isn't shown; cannot click `Anuladas` (`sales-dashboard.tsx:157`) to inspect voided orders; cannot Cmd+click `SalesRecentSaleRow` (`role="link"` + `router.push`); no KPI deltas to catch sudden drops.
- **Sam (Accessibility-Dependent / Dark-Mode Operator):** Both `BarChart` SVGs have `aria-hidden="true"` (`bar-chart.tsx:579`) with no keyboard navigation or accessible data fallback; `SalesBestSellersPieChart` list items only respond to mouse hover; `.dark` `--chart-1` and hardcoded `text-gray-400` tooltips reduce legibility.

## Minor Observations

- Redundant `<Badge variant="secondary">Último mes</Badge>` repeated on both chart cards (`sales-dashboard.tsx:173, 202`) when the period is already visible in the header and `Resumen`.
- `getRecentSales` (`queries.ts:1120`) is global (latest 5 sales regardless of `period`), while the rest of the page filters by `period`; labeling it `"Últimas ventas"` + `"Ver todas"` removes ambiguity.
- Empty states (`sales-dashboard.tsx:277`, `sales-revenue-chart.tsx:66`) tell users to register sales without providing a CTA button to `/dashboard/sales/new`.
- Tooltip pluralization bug at `sales-revenue-chart.tsx:127`: hardcodes `{orders} ventas` ("1 ventas").
- `SalesCollectionsChart` renders `<CollectionsYAxis>` before `<Grid>` (`lines 107-108`), contradicting `bklit-ui/rules/composition.md`.
- `SalesProBanner` (`sales-pro-banner.tsx`) uses generic copy without explaining what Pro unlocks, and raw `text-amber-500` on the Crown icon.
- Dead code: `bestSellerSegmentColors` (`sales-best-sellers-pie-chart.tsx:37-41`) defines 10 colors even though `BEST_SELLER_LIMIT` is `5`.

## Questions to Consider

1. **Should `/dashboard/sales` be a live "Hoy + Period Trends" operator hub, or strictly historical analytics?** Splitting a crisp **"Hoy en vivo"** operational strip (today's sales, collected, open orders + POS/Closing CTAs) above **"Tendencias del periodo"** would anchor the page to restaurant reality.
2. **Does `SalesCollectionsChart` need to be a 6-series daily stacked bar chart at all?** For most hospitality teams, period totals and percentage split by payment method (Cash vs. Card vs. Transfer) answer daily reconciliation far faster than 30 days of razor-thin stacked slivers.
3. **Why show "pagado vs. crédito" to restaurants that never extend credit?** You already fetch `data.hasCreditHistory`—adapting the revenue chart to a clean single series when credit is unused eliminates noise.
4. **If an owner opens this page on a phone during Friday service, what is the one number and one action they need in 3 seconds?** Designing the mobile above-the-fold around that single answer will fix hierarchy everywhere.
