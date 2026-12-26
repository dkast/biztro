# Sales Dashboard Action Plan (`src/app/dashboard/sales/`)

- **Companion critique:** `.impeccable/critique/2026-12-10T06-54-44Z__src-app-dashboard-sales.md`
- **Baseline score:** `19/40` (Poor — `1` P0, `2` P1, `2` P2)
- **Target surface:** `src/app/dashboard/sales/(overview)/page.tsx` and its components under `src/components/sales/`

## User Decisions (Locked In)

- **First priority area:** Charts & data presentation (`P0`/`P1`)
- **Payment collections visualization (`Cobros por método`):** Method breakdown summary + horizontal share bars using `data.collectionBreakdown` (fastest Cash/Card/Transfer reconciliation)
- **Scope:** All 5 priority issues + minor polish

## Repo & Design Guardrails for the Executing Agent

- Follow `AGENTS.md`, `PRODUCT.md`, and `DESIGN.md` ("The Mise en Place": flat neutral surfaces, fine borders, Service Sky for primary/active state only, semantic colors for status, no decorative glow or heavy card shadows, no em dashes in user-facing copy).
- Follow `.agents/skills/bklit-ui/rules/` (`composition.md`, `theming.md`, `tooltips.md`, `animation.md`) for all chart components.
- Note Oxlint enforces `shadcn/no-arbitrary-values` and `shadcn/no-unknown-classes` as errors.
- Validate after edits with `bun run lint`, `bun run typecheck`, and relevant tests.
- Re-run `$impeccable critique` on `src/app/dashboard/sales/` when done to verify score improvement.

---

## Execution Plan (Ordered by Priority)

### 1. `$impeccable shape` — Redesign Core Charts & Data Presentation (P0)

**Files:**
- `src/components/sales/sales-collections-chart.tsx`
- `src/components/sales/sales-revenue-chart.tsx`
- `src/components/charts/bar-chart.tsx`
- `src/components/sales/sales-dashboard.tsx`

**Tasks:**
1. **Replace the 6-series stacked `SalesCollectionsChart`:**
   - Render a payment-method breakdown summary + horizontal share bars backed by `data.collectionBreakdown` (already computed in `src/server/actions/sales/queries.ts:1151`).
   - Show each method's label, total collected amount (`tabular-nums`), percentage share of total collections, and payment count.
   - Keep the `Cobros de ventas · Abonos de cartera` context cleanly integrated without forcing users to hover 30 daily bars.
2. **Simplify `SalesRevenueChart` for non-credit restaurants:**
   - Check `data.hasCreditHistory` and `periodCreditGenerated > 0`.
   - When credit is unused, render a single clean revenue series and avoid "Ventas: pagado vs. crédito" framing. Only stack `creditGenerated` when the org actually uses credit.
3. **Make `BarChart` touch- and keyboard-accessible (`src/components/charts/bar-chart.tsx`):**
   - Currently binds only `onMouseMove`/`onMouseLeave` (`lines 591-594`) with `<svg aria-hidden="true">` (`line 579`).
   - Add pointer/tap selection for touch devices and keyboard focus/navigation (or an accessible summary/bar focus ring) so mobile and assistive-tech users can inspect values.
4. **Fix mobile chart margins and Y-axis formatting:**
   - Replace fixed `margin.left = 88` (`sales-revenue-chart.tsx:79`) and full `MXN` tick labels with compact currency ticks (e.g., `$12k`) and responsive smaller left margins (`48`–`56px`) on narrow viewports.

**Acceptance criteria:**
- Mobile operators at `360px`–`390px` width can tap any bar to read its value without plot squishing.
- Cash vs. Card vs. Transfer totals and % split are readable at a glance without hovering.
- Cash-only orgs do not see empty "crédito" series/labels.

---

### 2. `$impeccable distill` — Rebuild `SalesBestSellersPieChart` (P1)

**Files:**
- `src/components/sales/sales-best-sellers-pie-chart.tsx`
- `src/server/actions/sales/queries.ts` (if total period units/revenue needs to be passed explicitly for true share calculation)

**Tasks:**
1. Remove the fragile 180° semi-donut + `-mt-20` negative-margin overlap hack (`line 277`) and hardcoded `innerRadius={106}` (`line 222`).
2. Replace with either a clean horizontal ranked bar list (proportioned to each item's value, showing units, revenue, and share) or a responsive full donut whose `innerRadius` scales proportionally with container size and uses no negative margins.
3. Fix misleading `%` share (`line 157`): compute percentage against total period sales/units (or explicitly label `% del top 5` if top-5-relative is intentional—prefer true % of total period sales).
4. Replace `onMouseEnter`/`onMouseLeave`-only list items (`lines 303-304`) with interactive buttons supporting tap/click and keyboard focus.
5. Remove `key={metric}` full SVG remount flicker (`line 218`), remove arbitrary `shadow-[0_18px_30px_rgba(0,0,0,0.08)]` (`line 309`), replace raw `emerald-*` utilities (`line 286`) with semantic tokens, and remove unused entries 6–10 in `bestSellerSegmentColors` (`lines 37-41`).

**Acceptance criteria:**
- No arc collapse or text overlap down to `320px`–`360px` width.
- Touch and keyboard users can select/inspect every top-selling product.
- Percentages match their label accurately.

---

### 3. `$impeccable clarify` — Add Operational Hospitality Utility (P1)

**Files:**
- `src/app/dashboard/sales/(overview)/page.tsx`
- `src/components/sales/sales-dashboard.tsx`
- `src/components/sales/sales-dashboard-period-filter.tsx`
- `src/lib/sales-dashboard-period.ts`
- `src/server/actions/sales/queries.ts` (reuse `getClosingTrend` pattern from `src/components/sales/sales-closing.tsx:44-80` if needed)

**Tasks:**
1. **Header & section workflow CTAs:**
   - Add primary/secondary operational actions (`Nueva venta` → `/dashboard/sales/new`, `Cierre diario` → `/dashboard/sales/closing`) in `PageSubtitle.Actions` (stacked cleanly on mobile per `DESIGN.md`).
   - Replace the static `5` count badge on Recent Sales (`sales-dashboard.tsx:265`) with a `"Ver todas"` link to `/dashboard/sales/transactions`, and rename/clarify the section as `"Últimas ventas"` so its global (unfiltered by period) scope is unambiguous.
2. **Promote "Hoy" & add KPI deltas:**
   - Add `Hoy` to `salesDashboardPeriodValues` / `SalesDashboardPeriodFilter` OR surface a dedicated "Hoy" operational summary strip using the already-computed `todaySales`, `todayCollected`, and `todayOrders` (`queries.ts:1138-1143`).
   - Add prior-period comparison deltas to the 4 KPIs (`Ventas`, `Cobrado`, `Ticket promedio`, `Órdenes`).
   - Clarify `Ventas` (accrual) vs `Cobrado` (cash received) via concise helper/tooltip copy.
3. **Actionable voids & empty states:**
   - Turn `Anuladas` (`sales-dashboard.tsx:157`) into a semantic warning link to `/dashboard/sales/transactions?status=VOID` when `periodVoidedSales > 0`.
   - Add a `"Registrar venta"` CTA button (`/dashboard/sales/new`) to empty states (`sales-dashboard.tsx:277`, `sales-revenue-chart.tsx:66`).

**Acceptance criteria:**
- Operators can jump directly from `/dashboard/sales` to POS, Daily Closing, All Transactions, and Voided Transactions.
- Today's numbers and period-over-period trends are immediately visible.

---

### 4. `$impeccable adapt` — Mobile `SalesRecentSaleRow` & Native Link Semantics (P2)

**Files:**
- `src/components/sales/sales-recent-sale-row.tsx`
- `src/components/sales/__tests__/sales-recent-sale-row.test.tsx`

**Tasks:**
1. On viewports `< sm`, render a compact secondary metadata line under the date/time showing Status badge (`Pagada`/`Parcial`/`Pendiente`/`Anulada`), Channel (`Para aquí`/`Para llevar`/`Entrega`), and item count (`Unidades`) so mobile operators do not have to open each row to inspect status.
2. Replace `<TableRow role="link" onClick={router.push}>` with a real Next.js `<Link href={detailHref}>` (e.g., stretched link inside the primary cell) so desktop Cmd+click, context menu, and screen-reader link semantics work natively while preserving the `@modal/(.)order/[id]` intercepting sheet.
3. Update `sales-recent-sale-row.test.tsx` to cover the `<Link>` navigation and mobile metadata visibility.

**Acceptance criteria:**
- Mobile rows display status, channel, and units cleanly without horizontal overflow.
- Cmd/Ctrl+click opens the full order page in a new tab; regular click opens the intercepting modal sheet.

---

### 5. `$impeccable audit` — Dark-Mode Chart Tokens, bklit-ui Composition & Skeleton Parity (P2)

**Files:**
- `styles/globals.css`
- `src/components/dashboard/dashboard-loading-skeletons.tsx`
- `src/components/sales/sales-revenue-chart.tsx`
- `src/components/sales/sales-collections-chart.tsx`

**Tasks:**
1. Define complete `.dark` chart tokens in `styles/globals.css` (`--chart-1`..`--chart-5`, `--chart-foreground`, `--chart-tooltip-background`, `--chart-tooltip-foreground`, `--chart-tooltip-muted`) with WCAG AA contrast on dark card surfaces (`oklch(0.205 0 0)`).
2. Fix the `CARD` / `LEGACY` color collision (`var(--chart-2)` vs `chartCssVars.lineSecondary`) and migrate any remaining raw `"var(--chart-*)"` strings to `chartCssVars`.
3. Ensure `bklit-ui` composition order (`<Grid>` before series and axes) and consistent container padding across charts.
4. Update `SalesOverviewLoadingSkeleton` (`dashboard-loading-skeletons.tsx:333-415`) to match the updated layout (new collections breakdown, toggle group instead of badge skeleton on best sellers, conditional/minimal receivables placeholder to reduce CLS).

**Acceptance criteria:**
- Light and dark modes both pass contrast checks on bars, axes, and tooltips.
- Loading skeleton mirrors the rendered structure with minimal layout shift.

---

### 6. `$impeccable polish` — Tooltips, Copy & Final Verification

**Files:**
- `src/components/sales/sales-revenue-chart.tsx`
- `src/components/sales/sales-dashboard.tsx`
- `src/components/sales/sales-pro-banner.tsx`

**Tasks:**
1. Update chart tooltips to remove hardcoded `text-gray-400` and duplicate `TooltipBox` padding/shadow; use `text-chart-tooltip-muted`, `tabular-nums`, `showDatePill={false}`, and proper Spanish pluralization (`1 venta` vs `N ventas` at `sales-revenue-chart.tsx:127`).
2. Remove redundant `<Badge variant="secondary">{periodLabel}</Badge>` duplicates on chart headers (`sales-dashboard.tsx:173, 202`).
3. Improve `SalesProBanner` (`sales-pro-banner.tsx`) to name concrete Pro sales capabilities and replace raw `text-amber-500` with semantic warning/brand styling.
4. Run `bun run lint`, `bun run typecheck`, relevant unit tests, and visual verification on desktop + mobile (light & dark themes), then re-run `$impeccable critique` on `src/app/dashboard/sales/`.
