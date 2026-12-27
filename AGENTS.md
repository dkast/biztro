## Biztro Agent Instructions (Canonical)

This file is the canonical set of repo rules for any coding agent (including GitHub Copilot).
Copilot also reads `.github/copilot-instructions.md`, which should stay short and point here.

- Keep going until the user's query is completely resolved; only stop when solved or genuinely blocked.
- When genuinely blocked, respond with: `BLOCKED: <one-sentence reason>` and list what information or access is needed to continue.
- Do not guess file contents or structure; read files before editing.
- Keep edits minimal and safe; avoid drive-by refactors.
- Always validate your code changes by running linters, type checkers, and any relevant tests to ensure code quality and correctness
- If linting or type-checking produces errors, fix them before presenting the change to the user. If a fix would require changes beyond the original scope, report the errors and ask for guidance.

### Precedence

- User instructions > this file.
- If `.github/copilot-instructions.md` disagrees with this file, prefer this file. Update the Copilot file to match only when the task is about agent instructions or you are already editing instruction files.

### Plan Mode

- Make the plan extremely concise. Sacrifice grammar for the sake of concision.
- At the end of each plan, give me a list of unresolved questions to answer, if any.

## Project Details

- TypeScript - strong typing across frontend and backend
- Node.js - server-side runtime and tooling
- Next.js (App Router) - routing, server components, SSR/SSG
- React - UI library and component model
- Shadcn UI - UI components and patterns
- Radix UI - accessible primitives
- React Hook Form - form state and validation integration
- next-safe-action - server action handling
- Zod - schema validation and type inference
- Tailwind CSS - utility-first styling and responsive design
- better-auth - User authorization and authentication
- Prisma ORM - Managing database interactions
- Turso - Edge database solution
- Bun - JavaScript runtime and package manager

## Available scripts

Use `bun run <script>` unless the user requests otherwise.

- `dev` — Start dev server (Next.js Turbopack).
- `lint` / `lint:fix` — Oxlint.
- `typecheck` — TypeScript typecheck.
- `format` — Prettier.
- `db:dev` — Local Turso DB (`local.db`).
- `stripe:listen` — Forward Stripe webhooks to local.
- `build:content` — Contentlayer build.

## Code Style and Structure

- Write concise, technical TypeScript code with accurate examples.
- Use functional and declarative programming patterns; avoid classes unless the existing code does.
- Prefer iteration and modularization over code duplication.
- Use descriptive variable names with auxiliary verbs (e.g., isLoading, hasError).
- Structure files: exported component, subcomponents, helpers, static content, types.

## Naming Conventions

- Use lowercase with dashes for directories (e.g., components/auth-wizard).
- Favor named exports for components.

## Syntax and Formatting

- Prefer the existing local style; do not mechanically rewrite function styles.
- Avoid unnecessary curly braces in conditionals; use concise syntax for simple statements.
- Use declarative JSX.

## UI and Styling

- Use Shadcn UI, Radix, Lucide Icons and Tailwind for components and styling.
- Prefer the existing components in `@/components/ui`.
- Implement responsive design with Tailwind CSS; use a mobile-first approach.
- Use React Hook Forms with Zod validation when creating Forms.
- Use TextMorph for animated text transitions specifically in saving and loading states; do not use it for error or empty states unless explicitly requested.

## Performance Optimization

- See Key Conventions for `use client` rules; otherwise minimize `useEffect` and `setState`, and favor React Server Components (RSC).
- Wrap client components in Suspense with fallback.
- Use dynamic loading for non-critical components.
- Optimize images: use WebP format, include size data, implement lazy loading.

## Key Conventions

- Use 'nuqs' for URL search parameter state management.
- Use 'next-safe-action' for server actions.
- Use 'better-auth' for authentication-related tasks.
- Use 'bun' as a package manager for JavaScript and TypeScript projects.
- Use 'bun' scripts for common tasks like building, linting, formatting, type checking, and database management.
- Optimize Web Vitals (LCP, CLS, FID).
- Limit 'use client' to these cases:
  1. Favor server components and Next.js SSR by default.
  2. Use it only for Web API access in small, scoped components.
  3. Do not use it for data fetching or state management.

### next-safe-action patterns

- Prefer `useOptimisticAction` when the UI needs immediate feedback for server-backed collections such as lists, counts, or delete/update flows.
- Keep local React state for transient UI only, such as dialog open state, selected filters, or pending inputs. Do not mirror server-backed list data with `useState` if optimistic state can own the rendered list.
- Always call `reset()` on a successful action, and also on error when the hook result should be cleared, so stale success state does not replay on cached navigation or when `Activity`-hidden trees remount.
- Pass callbacks through the hook configuration; keep `execute()` focused on the action input.
- After a successful optimistic action, call `router.refresh()` or revalidate the relevant path only when server data must be re-fetched.
- When showing user-facing locale or language names, prefer Spanish display names or the app's localized labels over raw locale codes or source-language names.

### Pro feature patterns

- Use `isProMember()` as the server-side source of truth for Pro entitlements; client plan state is UX only.
- Gate Pro-only creation or generation flows in the server action itself, even if the client already shows an upgrade dialog.
- Prefer reusing `useProGuard()` and `UpgradeDialog` for Pro upgrade CTAs instead of inventing one-off gating state in feature screens.
- If data already exists because it was created while the org had Pro access, keep editing that existing data available unless product requirements explicitly say downgrade should lock it.

### Parallel and intercepting modal routes

- Every `@modal` parallel route must include `default.tsx`, `page.tsx`, and a `[...catchAll]/page.tsx` that return `null`. `page.tsx` is required to clear the slot when soft-navigating back to the slot's root; `default.tsx` alone only handles unmatched slots during a full load.
- Route-driven Radix dialogs and sheets must use controlled visibility (for example, `<Sheet open ...>`) instead of `defaultOpen`. Next.js can preserve inactive route trees, including their closed local state, so an uncontrolled modal may open only on the first navigation.
- Close intercepted modals with `router.back()` from `onOpenChange`; do not push the parent URL.
- Use `src/app/dashboard/menu-items/@modal` and `src/app/dashboard/sales/@modal` as reference implementations. If a Next.js upgrade reintroduces duplicate interception rewrites in development, update the version-specific `patches/next@*.patch` rather than removing that required workaround.

### glimm `GlimmScope` transitions

- Where HTML-in-Canvas is available (Chrome 157+), `pageEffect` moves the scope's subtree into a WebGL canvas. Browsers without it (for example, the VS Code integrated browser) use the plain DOM path, so test these bugs in Chrome.
- Never leave `pageEffect` on while idle. A resize reallocates glimm's texture but only rebuilds mipmaps during an active sweep, so the scope renders solid black after a resize. Enable it right before `play()` and turn it off in `onLeave`, which glimm always calls, including on abort or failure. Give the canvas a moment to mount before `play()` (for example, the import card's exit delay).
- Give scope children an opaque background. glimm draws them without premultiplied alpha, so translucent backgrounds and gradients render as saturated blobs.
- Reference implementations: `src/app/(auth)/new-org/new-org-reveal.tsx` and `src/app/dashboard/menu-items/menu-import/menu-import-form.tsx`.

## Practical repo guardrails

- Prefer React Server Components; see Key Conventions for `use client` rules.
- When a Server Component's data chain reads the current time (for example, through date-sensitive queries), call `await connection()` from `next/server` in each full-page and intercepting-route entry component before that work. This avoids Next.js blocking prerendering on `Date.now()` or `new Date()` without moving the dynamic boundary inside a shared parallel-route subtree.
- Use `src/env.mjs` as the source of truth for required env vars.
- Auth rules/route protection live in `src/proxy.ts`; consult it before changing auth behavior.
- Types are domain-scoped under `src/lib/types/*`; add new shared types to the domain module that owns the primary entity. If a type is shared across more than one domain, place it in `src/lib/types/shared`.
- Prefer direct imports from domain modules (for example `@/lib/types/menu-item`) in new/edited code; keep `src/lib/types.ts` only as a temporary compatibility shim.
- Prisma schema/migrations live in `prisma/`; if changing schema, create a migration and mention the required command(s). Run `bunx prisma generate` after schema changes.
- Before generating a migration that drops or renames a column, explicitly warn the user about the data-loss risk and wait for confirmation before proceeding.
- Avoid editing generated output under `src/generated/` unless that is explicitly the task.
- When adding error handling, capture and log errors with Sentry.
- When using server actions on the client, ensure to use `reset()` on success, and also on error when the hook result should be cleared, to avoid stale form state. Use TextMorph only for saving and loading states unless explicitly requested otherwise.

## ui-sdk

- Before using ui-sdk, follow the `ui-sdk` skill if it is installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`.
- To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.
- Import only `@ui-sdk/core/layer.css`. Do not import `@ui-sdk/core/web.css`: it targets `data-slot` names that shadcn components also use and restyles them.

## Commit messages

- Use the commitlint convention when creating new commit messages

## Additional Resources

use the tools provided by context7 MCP to gather more information about libraries used in this project.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
