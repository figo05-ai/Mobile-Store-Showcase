# Engineering Decisions

Short records of the choices behind the interactive demo, with the tradeoffs accepted.

## ADR-001 — Static export instead of a server runtime

**Decision:** `output: 'export'` with no API routes, middleware, Server Actions, rewrites, or SSR.

**Why:** the demo must run on any static host, must not require a database or Windows server, and
must not connect to the commercial product. Static delivery also removes an entire class of runtime
and secret-management risk.

**Tradeoff:** no server-side data, no dynamic routes, no runtime image optimization, and no
server-enforced business rules.

## ADR-002 — Separate demo, not a copy of the commercial application

**Decision:** implement an independent Next.js virtual twin under `demo/`; do not copy commercial
source, database schema, or private assets.

**Why:** the commercial product is a separate licensed system. Copying it would expose proprietary
code and couple the showcase to production infrastructure.

**Tradeoff:** workflows are reimplemented and intentionally narrower than the product. The README and
feature matrix state that boundary explicitly.

## ADR-003 — One route per operational module

**Decision:** seven App Router routes (`/`, `/pos`, `/inventory`, `/repairs`, `/shifts`, `/finance`,
`/architecture`), each a client component.

**Why:** the product is organized by operational area. Route-level separation keeps each screen
focused, makes the navigation legible, and allows static prerendering of the shell.

**Tradeoff:** shared state still crosses routes through one provider; there is no route-level data
loading or code-split server boundary.

## ADR-004 — Single StoreProvider context

**Decision:** one React Context provider owns the complete `StoreState` and exposes typed actions.

**Why:** the state is small, single-user, and local. A single boundary makes cross-module effects
(a sale updating inventory, shifts, and treasury) explicit and keeps the dependency graph small.

**Tradeoff:** every consumer re-renders on any state change. For this demo size it is acceptable; a
larger application would split contexts or use selectors.

## ADR-005 — Immutable snapshots and one persistence function

**Decision:** each action builds a complete next `StoreState` and calls `persistState(next)`.

**Why:** the pattern makes mutations auditable, keeps state transitions in one place, and ensures the
same snapshot drives both React and `localStorage`.

**Tradeoff:** there is no transaction rollback or partial update. Validation must happen before the
snapshot is committed.

## ADR-006 — Deterministic synthetic seed

**Decision:** `seedData.ts` provides fixed branches, 22 products, 16 IMEIs, sales, repairs, a shift,
three treasuries, and activity/notification fixtures.

**Why:** the demo is reproducible, tests can assert exact behavior, and no real customer or store data
is exposed. A version field lets the app reject incompatible stored state.

**Tradeoff:** the dataset is intentionally small and does not model scale, migration, or multi-store
concurrency.

## ADR-007 — Best-effort localStorage persistence

**Decision:** hydrate from `localStorage` on mount, write after each action, and continue in memory if
storage is unavailable.

**Why:** persistence makes the demo feel like a real session without introducing a backend. A
try/catch fallback prevents private-mode or quota errors from breaking the UI.

**Tradeoff:** state is per browser/profile, can be edited by the user, and is not synchronized across
tabs or devices.

## ADR-008 — Modal-based transactional workflows

**Decision:** checkout, manager approval, scanner simulation, receipt, new repair, and repair label are
modal flows built on one shared `Modal` primitive.

**Why:** retail workflows are short, focused tasks. A dialog keeps the underlying list visible and
concentrates validation, keyboard handling, and focus management in one component.

**Tradeoff:** modals must manage scroll lock and focus correctly; deep-linking into a specific
transaction is not supported.

## ADR-009 — Local design primitives instead of a component library

**Decision:** build `Button`, `Card`, `Badge`, `Input`, and `Modal` in `src/components/ui/` with
Tailwind CSS.

**Why:** the dark cyan/slate visual language is specific to this demo. A component library would add
weight and make the interface look generic.

**Tradeoff:** the project owns accessibility and variant behavior for each primitive.

## ADR-010 — Root-relative static assets

**Decision:** keep the default Next.js asset paths and require domain-root hosting.

**Why:** the public deployment is a root Vercel project. Avoiding a base path keeps the build simple
and prevents asset-path drift.

**Tradeoff:** hosting under a repository subpath requires `basePath` and `assetPrefix` plus a rebuild;
GitHub Pages cannot use the current export unchanged.

## ADR-011 — Arabic-only RTL with a local Cairo font

**Decision:** ship Arabic RTL as the only locale and bundle Cairo locally.

**Why:** the target retail operators work in Arabic. A single locale keeps the UI dense and avoids
maintaining an untested translation catalogue. Local fonts remove a runtime network dependency.

**Tradeoff:** there is no English switcher, unlike some sibling showcases. English labels appear only
as secondary technical metadata.

## ADR-012 — Synthesized audio feedback

**Decision:** generate scanner beeps, printer feed, success chimes, and error buzz with the Web Audio
API.

**Why:** peripheral feedback improves the POS feel without shipping audio files or requiring network
access. The audio preference is stored in state.

**Tradeoff:** browsers may block audio until a user gesture; failures are intentionally ignored.

## ADR-013 — Test domain formulas and user journeys

**Decision:** Vitest covers calculations and invariants; Playwright covers the seven main journeys on
desktop and mobile, including a four-viewport overflow guard.

**Why:** the highest-risk logic is arithmetic and state transitions, while the highest-risk UX is the
multi-step checkout/repair flow. Testing both catches regressions without requiring a backend.

**Tradeoff:** the unit suite re-declares formulas and asserts seed invariants; it does not import or
call `StoreProvider` actions. The Playwright journeys exercise the real provider and UI. There is no
visual-regression suite.

## ADR-014 — Keep Next.js 14.2.24 pinned and disclose the audit finding

**Decision:** do not upgrade the framework as part of a documentation task; document the dependency
risk honestly.

**Why:** changing the framework is an application change with regression risk and is outside this
documentation scope. The static export does not run the affected server, middleware, image optimizer,
or Server Action paths.

**Tradeoff:** `npm audit` reports one critical package finding with 33 advisories. A patched major is a
recommended follow-up before any server-based reuse. See [Security Overview](SECURITY-OVERVIEW.md).
