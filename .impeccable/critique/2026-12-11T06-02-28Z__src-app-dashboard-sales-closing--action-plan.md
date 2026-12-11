# Action Plan: Daily Closing Report (`src/app/dashboard/sales/closing`)

- **Linked Critique Snapshot:** `.impeccable/critique/2026-12-11T06-02-28Z__src-app-dashboard-sales-closing.md`
- **Target Slug:** `src-app-dashboard-sales-closing`
- **Baseline Score:** `22/40` (1 P0, 2 P1, 2 P2)
- **Surface Mode:** `Operate` (end-of-day restaurant cash-out / *corte de caja* reconciliation)
- **Date:** 2026-12-11

---

## Locked-In Product & UX Decisions

1. **Role of "Cierre diario":** Evolve into a **full *corte de caja*** (opening float / *fondo de caja*, cash payouts / *retiros*, physical cash counted, expected vs. counted over/short discrepancy, notes, and signed-off close state).
2. **Overlap with Sales Dashboard:** **Trim overlap** — lead with Cash/Drawer Reconciliation (*Corte de caja*), Payment Method & Origin Reconciliation, and Voids by Reason. Remove duplicated **Best Sellers** and **Recent Sales** sections (replace Recent Sales with a direct link to `/dashboard/sales/transactions` filtered to that day).
3. **Handoff & Fix Scope:** **All 5 priority issues + copyable WhatsApp/plain-text close recap** alongside an improved CSV export.

---

## Repo & Design Guardrails (Must Follow)

- **Design System (`DESIGN.md` — "The Mise en Place"):** Flat neutral surfaces, 1px borders over shadows, Service Sky (`primary`) reserved for primary actions/active states, semantic tokens (`emerald`/`amber`/`red`/`blue`) for status only, `tabular-nums` for all numbers, **no em dashes (`—`) in user-facing copy**.
- **Visual Consistency with Sales Dashboard:**
  - Reference `src/components/sales/sales-collections-chart.tsx` for the finalized **Option A** interactive 100% segmented bar + clean method cards pattern.
  - Reference `src/components/sales/sales-kpi-amount.tsx` (`TextMorph` with `odometer()` + `blur()`) if animating dynamic date switches, or keep static `tabular-nums` on settled/closed drawer figures so they feel authoritative and calm.
- **Next.js & Server Patterns (`AGENTS.md`):**
  - Keep `await connection()` in `src/app/dashboard/sales/closing/page.tsx` before date-sensitive queries.
  - Use `src/lib/sales-reporting-date.ts` and `src/lib/sales-closing-date.ts` for Mexico City calendar dates.
  - Server mutations must use `next-safe-action` (call `reset()` on success/error on client hooks).
  - URL state uses `nuqs`.
  - Capture/log unexpected errors with Sentry.
- **Prisma + Turso:**
  - Any schema additions in `prisma/schema.prisma` must include a migration and run `bunx prisma generate`.
  - Do NOT drop or rename existing columns without explicit user confirmation.
- **Linting:** `bun run lint` runs Oxlint with `shadcn/no-arbitrary-values` and `shadcn/no-unknown-classes` as errors. Avoid arbitrary Tailwind classes (e.g., `min-w-[...]`).

---

## Key Files Involved

- **Route & Loading:**
  - `src/app/dashboard/sales/closing/page.tsx`
  - `src/app/dashboard/sales/closing/loading.tsx`
- **Closing UI Components:**
  - `src/components/sales/sales-closing.tsx`
  - `src/components/sales/sales-closing-date-filter.tsx`
  - `src/components/sales/sales-closing-export.tsx`
  - `src/components/sales/sales-closing-collections-pie-chart.tsx` (replace/remove in favor of Option A segmented bar + table)
  - `src/components/sales/sales-closing-hourly-chart.tsx`
- **Server Data & Schema:**
  - `prisma/schema.prisma` (add cash closing / shift close model)
  - `src/server/actions/sales/queries.ts` (`getSalesClosingData`)
  - `src/server/actions/sales/mutations.ts` (new close/reopen/update closing server actions)
  - `src/lib/types/sales.ts` (domain types for closing record & discrepancy calculations)
- **Reference Patterns:**
  - `src/components/sales/sales-collections-chart.tsx` (Option A segmented bar)
  - `src/components/sales/sales-kpi-amount.tsx` (`TextMorph` odometer + blur)

---

## Step-by-Step Execution Plan

### Step 1 (`$impeccable shape`) — Design & Implement Full *Corte de Caja* Data Model & Workflow (P0)
- **Prisma Model:** Add a daily closing / register close model (e.g., `DailySalesClosing` or `CashRegisterClosing` scoped by `organizationId` + `closingDate` `YYYY-MM-DD` unique key) storing:
  - `openingFloat` (*Fondo inicial / caja*)
  - `cashPayouts` (*Retiros / salidas de efectivo*)
  - `countedCash` (*Efectivo contado*)
  - `expectedCash` (computed/snapshotted: `openingFloat + recordedCashCollected - cashPayouts`, where `recordedCashCollected` sums `CASH` payments for that Mexico City calendar day across sale payments & receivable payments)
  - `discrepancy` (`countedCash - expectedCash`, showing *Sobrante*, *Faltante*, or *Cuadrado*)
  - `notes` (optional reconciliation note)
  - `status` (`OPEN` / `CLOSED`), `closedAt`, `closedByUserId`
- **Server Actions (`next-safe-action`):**
  - Action to save/confirm the daily close (and optionally reopen/edit with confirmation if corrections are needed).
  - Validate amounts with Zod (non-negative numbers, finite currency values).
- **UI Flow:**
  - Place a dedicated **Corte de caja** reconciliation card/section at the very top of `SalesClosingReport`.
  - Clearly separate and label:
    - **Efectivo esperado en caja** (`Fondo inicial + Efectivo cobrado hoy - Retiros`)
    - **Efectivo contado** (numeric input when open; settled summary when closed)
    - **Diferencia** (semantic badge: emerald for *Cuadrado ($0)*, amber/red for *Faltante*, blue/emerald for *Sobrante*)
  - Provide a clear primary CTA (**Confirmar cierre del día**) and a visible status badge (**Abierto** vs. **Cerrado · HH:mm por [Usuario]**).

### Step 2 (`$impeccable distill`) — Trim Dashboard Overlap & Refocus Hierarchy (P1)
- **Remove from Daily Closing:**
  - Remove the duplicated **Best Sellers** section and remove "top product" from the KPI strip (lives on `/dashboard/sales`).
  - Remove the full **Recent Sales** table; replace it with a compact footer/section link: *"Ver todas las ventas del día"* -> `/dashboard/sales/transactions` (with the day's date filter applied if supported).
  - Remove or strip out multi-day trend deltas (`vs. ayer`) that turn the closing page into an analytics screen.
- **Target Vertical Hierarchy (Top to Bottom):**
  1. **Header (`PageSubtitle`):** Date selector (with "Hoy" shortcut) + Handoff actions (**Copiar resumen** + **Exportar CSV**).
  2. **Corte de caja (Primary):** Opening float, recorded cash collected, payouts, expected cash, counted cash, discrepancy, and confirm/reopen action.
  3. **Resumen financiero del día (Compact):** Clean separation of *Ventas del día*, *Cobrado hoy* (split: *Efectivo* vs. *Tarjeta / Transferencia / Otros*), *Crédito generado*, and *Abonos de cartera*, with concise inline definitions (`InfoHelper` or muted sublabels).
  4. **Conciliación por método y origen:** Segmented bar + reconciliation table (*Cobro de venta* vs. *Abono de cartera*).
  5. **Cancelaciones por motivo (Conditional):** Keep prominent whenever voids > 0, with direct link to voided transactions.
  6. **Contexto operativo (Secondary / Compact):** Hourly sales chart and Order Types breakdown placed at the bottom (or collapsible) so they never block 11 PM cash-out on mobile.

### Step 3 (`$impeccable adapt`) — Unify Payment-Method Visuals & Fix Mobile Tables (P1 + P2)
- Replace `SalesClosingCollectionsPieChart` with the **Option A** interactive 100% segmented bar language from `src/components/sales/sales-collections-chart.tsx`, paired directly with the **Conciliación por método y origen** table (so method totals are not double-encoded in both a pie chart and a separate table).
- Eliminate horizontal-scroll traps (`min-w-120`, `min-w-88`) on mobile:
  - Render payment reconciliation rows and order-type rows as clean stacked rows/cards on `< sm` viewports (showing Method, Origin badge, Amount right-aligned `tabular-nums`, and payment count) while keeping the structured table on `sm:` and above.

### Step 4 (`$impeccable clarify`) — Fix Historical Context, Copy & KPI Consistency (P2 + Minor)
- **Hourly chart tooltip (`src/components/sales/sales-closing-hourly-chart.tsx`):** Replace hardcoded `"Hoy"` tooltip header with the formatted selected date label (e.g., `"Hoy"` only when `isToday`, otherwise `"10 dic"` or formatted date). Clarify in the chart subtitle/legend that bars encode **Ventas por hora** while tooltip also shows **Cobrado**.
- **Date filter (`src/components/sales/sales-closing-date-filter.tsx`):** Add a quick one-tap **"Hoy"** reset button whenever a past date is selected.
- **Copy clarity:** Ensure every financial term (*Ventas*, *Cobrado hoy*, *Efectivo en caja*, *Crédito generado*, *Abono de cartera*) is unambiguous without requiring mental math.
- **Number presentation:** Remove `@number-flow/react` from closing components (`sales-closing.tsx`, `sales-closing-collections-pie-chart.tsx`). Use `SalesKpiAmount` where smooth date-switch transitions add clarity, and static `tabular-nums` for settled/closed drawer amounts.

### Step 5 (`$impeccable optimize`) — Upgrade End-of-Night Handoff & CSV Export (P2)
- **Copyable Close Recap ("Copiar resumen"):** Add a primary/outline button in `SalesClosingExportButton` (or a split action) that copies a clean, WhatsApp-ready plain-text summary to clipboard containing:
  - Business/closing date & status (*Cerrado* / *Borrador*)
  - *Corte de caja* (Fondo inicial, Efectivo cobrado, Retiros, Esperado, Contado, Diferencia)
  - Totals by payment method (Efectivo, Tarjeta, Transferencia, etc.) & origin (*Venta* vs. *Abono*)
  - Total sales, credit generated, and voids summary (including reasons)
  - Show immediate toast confirmation (`sonner`) and button state feedback (`TextMorph` for copying/copied state is great here).
- **CSV Export (`src/components/sales/sales-closing-export.tsx`):**
  - Add the `voidedByReason` breakdown and *Corte de caja* fields (when present) to the CSV output.
  - Defer `URL.revokeObjectURL(url)` with `setTimeout(..., 1000)` to avoid Safari download race conditions.
  - Show toast confirmation on download.

### Step 6 (`$impeccable polish`) — Final Verification & Polish
- Verify desktop (`1440px`) and mobile (`390px`) layouts have zero horizontal overflow, clean spacing rhythm, and WCAG AA contrast in both light and dark modes.
- Verify empty-day state (no sales on selected date) still allows reviewing/recording a zero-activity close gracefully.
- Run full validation suite:
  1. `bunx prisma generate` (and document migration command for Turso/local DB)
  2. `bun run lint`
  3. `bun run typecheck`
  4. `bun test` (update/keep `src/components/sales/__tests__/sales-closing-reasons.test.tsx` passing and add focused tests for expected cash / discrepancy calculation)
  5. `node /Users/dcastillejo/.agents/skills/impeccable/scripts/detect.mjs --json src/app/dashboard/sales/closing src/components/sales/sales-closing*.tsx` (expect `0` findings)
- Re-run `$impeccable critique src/app/dashboard/sales/closing` after implementation to track score improvement from `22/40`.

---

## Acceptance Criteria

- [ ] A restaurant owner can enter opening float, payouts, and counted cash, see expected cash & over/short discrepancy immediately, and confirm/sign off on the daily close.
- [ ] Best Sellers and Recent Sales are removed from the closing page; a filtered link to `/dashboard/sales/transactions` remains for audit.
- [ ] `SalesClosingCollectionsPieChart` is replaced with the Option A segmented bar + responsive reconciliation table (matching `SalesCollectionsChart`).
- [ ] Zero horizontal overflow on 390px mobile viewports (`min-w-120` / `min-w-88` eliminated).
- [ ] Viewing a past date shows the correct date label in `SalesClosingHourlyChart` tooltips (never `"Hoy"`) and offers a one-tap `"Hoy"` button in `SalesClosingDateFilter`.
- [ ] One-click **"Copiar resumen"** copies a clean WhatsApp-ready close recap with toast confirmation; CSV includes `voidedByReason` and closing drawer fields.
- [ ] `bun run lint`, `bun run typecheck`, relevant unit tests, and `detect.mjs` all pass with 0 errors/findings.
