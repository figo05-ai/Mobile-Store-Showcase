<div align="center">

# Mobile Store POS — Interactive Showcase

**An independent, Arabic-first virtual twin of a desktop retail POS/ERP product.**
Next.js 14 · React 18 · TypeScript · Tailwind CSS 3 · Static export

> **Live demo:** [mobile-store-showcase.vercel.app](https://mobile-store-showcase.vercel.app)
>
> Frontend-only. Synthetic data. No backend, database, payment gateway, or production connection.

[![Next.js](https://img.shields.io/badge/Next.js-14.2.24-000000?logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18.3-20232A?logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Unit tests](https://img.shields.io/badge/Unit_tests-20_passed-brightgreen)](demo/src/tests/domain.test.ts)
[![E2E](https://img.shields.io/badge/Playwright-14_passed-brightgreen)](demo/src/tests/e2e/user-journeys.spec.ts)

</div>

---

## Overview

Mobile Store POS is a commercial point-of-sale and retail-management product for mobile-phone and
electronics stores, designed for on-premise Windows retail environments. This repository is a
**separate frontend showcase**: a browser-based virtual twin that demonstrates selected retail
workflows with a deterministic synthetic dataset.

The demo implements a dense Arabic RTL operations interface across seven routes:

- a branch dashboard with live KPIs and recent invoices;
- a POS terminal with serialized IMEI selection, split payments, and a thermal receipt preview;
- inventory, serial registration, and warranty lookup;
- a repair laboratory with spare-part allocation and a diagnostic sticker;
- cashier shifts and cash reconciliation;
- treasury transfers and expense logging;
- an engineering page that explains the product/demo boundary.

It is built to show interface engineering: reusable components, calculated business rules, local
persistence, accessible dialogs, responsive layouts, and honest handling of simulated behavior.

## Relationship to the commercial product

| | Commercial Mobile Store POS | This repository |
|---|---|---|
| **Purpose** | Production retail POS/ERP for Windows retail deployments | Independent frontend demonstration |
| **Source** | Not included | Next.js/React source in [`demo/`](demo/) |
| **Data** | Real store data in a private deployment | 100% synthetic fixtures |
| **Runtime** | Private commercial desktop implementation (not included) | Static files only; no server runtime |
| **Authentication** | Real users, roles, and permissions | Cashier/manager selector only; no auth |
| **Status** | Separate company product; licensing is separate | Portfolio showcase; not a product replacement |

The demo is **not** the commercial application, **not** a production deployment, and **not** a
substitute for the licensed product. It does not include or call commercial source code, databases,
printers, payment providers, or licensing services.

## Gallery

Screenshots are captured from the implemented demo with synthetic data. The full set, including
production-interface reference images, is in the [screenshot gallery](docs/SCREENSHOT-GALLERY.md).

| Dashboard | POS terminal |
| :---: | :---: |
| <img src="assets/screenshots/demo/desktop-01-dashboard.png" alt="Arabic retail dashboard with sales KPIs, shift status, low-stock alerts and recent invoices" width="640" /> | <img src="assets/screenshots/demo/desktop-02-pos-terminal.png" alt="POS terminal with product grid, cart, IMEI selection and checkout action" width="640" /> |
| **Warranty lookup** | **Repair sticker** |
| <img src="assets/screenshots/demo/desktop-05-warranty-lookup.png" alt="Instant warranty lookup by synthetic IMEI" width="640" /> | <img src="assets/screenshots/demo/desktop-06-repair-label.png" alt="Diagnostic repair sticker preview with simulated barcode" width="640" /> |
| **Mobile dashboard** | **Mobile POS** |
| <img src="assets/screenshots/demo/mobile-01-dashboard.png" alt="Mobile dashboard at 390px with stacked KPI cards" width="240" /> | <img src="assets/screenshots/demo/mobile-02-pos-terminal.png" alt="Mobile POS terminal at 390px" width="240" /> |

## Modules

| Route | Module | Demonstrated behavior |
|---|---|---|
| `/` | Dashboard | Branch sales, average basket, drawer balance, open repairs, low-stock alerts, recent invoices |
| `/pos` | POS terminal | Search, category filters, barcode simulation, cart editing, IMEI selection, manager PIN gate, checkout, receipt preview |
| `/inventory` | Inventory and serials | Product/stock view, low-stock filters, IMEI ledger, serial registration, warranty lookup |
| `/repairs` | Repair laboratory | Intake, status workflow, spare-part allocation, cost recalculation, diagnostic sticker |
| `/shifts` | Cashier shifts | Opening float, expected cash, cash/card totals, variance on close, shift history |
| `/finance` | Treasury and finance | Three treasuries, internal transfers, expense logging, transaction ledger |
| `/architecture` | Engineering page | Product-vs-demo comparison and technical notes |

The exact status of every workflow — implemented, partial, simulated, or absent — is recorded in the
[feature matrix](docs/FEATURE-MATRIX.md).

## Architecture

The demo is a static, client-rendered Next.js App Router application. There is no API client,
database driver, server action, middleware, or runtime backend.

```mermaid
flowchart TB
    Browser[Browser] --> Host[Static host / local static server]
    Host --> Export["Next.js static export<br/>demo/out"]
    Export --> Layout["RootLayout<br/>lang=ar dir=rtl + StoreProvider"]
    Layout --> Shell[AppLayoutShell]
    Shell --> Banner[DemoBanner]
    Shell --> Header[Header]
    Shell --> Sidebar[Sidebar]
    Shell --> Pages["App Router pages<br/>/ /pos /inventory /repairs<br/>/shifts /finance /architecture"]
    Pages --> Store["StoreProvider / useStore()"]
    Store --> Seed["seedData.ts<br/>synthetic fixtures"]
    Store <--> Storage[("localStorage<br/>mobile_store_demo_v1")]
    Pages --> Modals["Checkout, PIN, scanner,<br/>receipt, repair modals"]
```

Detailed structure, component hierarchy, state groups, and static-export constraints are in
[Frontend Architecture](docs/DEMO-ARCHITECTURE.md).

## Data flow

Every workflow follows the same boundary: a route calls a typed `StoreProvider` action, the action
validates and computes the next immutable state, then the provider persists the snapshot and
re-renders consumers.

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant POS as /pos route
    participant Store as StoreProvider
    participant LS as localStorage

    Cashier->>POS: Add product / select IMEI
    POS->>Store: addToCart(product, imei)
    Store->>Store: validate branch stock and IMEI availability
    Store->>LS: persistState(snapshot)

    Cashier->>POS: Confirm checkout
    POS->>Store: completeCheckout(payment, idempotencyKey)
    Store->>Store: validate idempotency, payment coverage, totals
    Store->>Store: create sale, decrement stock, mark IMEIs sold,<br/>post treasury entries, update shift totals
    Store->>LS: persistState(snapshot)
    Store-->>POS: Sale
    POS-->>Cashier: Thermal receipt preview
```

Sales, inventory/IMEI, repairs, shifts, and treasury transitions are documented in
[Data Flow](docs/DATA-FLOW.md).

## Technology stack

| Layer | Choice |
|---|---|
| Framework | Next.js `14.2.24`, App Router, `output: 'export'` |
| UI | React `18.3.1`, Lucide icons |
| Language | TypeScript `5.9` strict mode (package range `^5.7.3`) |
| Styling | Tailwind CSS `3.4`, local Cairo font, Arabic RTL |
| State | React Context (`StoreProvider`) + `localStorage` |
| Audio | Browser Web Audio API synthesis; no audio files |
| Unit tests | Vitest `4.1.12` |
| Browser tests | Playwright `1.65.1` |
| Hosting | Static files / Vercel; no server runtime |

## Run locally

Requires Node.js 18.17+ (verified with Node 22.22.1) and npm.

```bash
cd demo
npm ci
npm run dev
```

Open <http://localhost:3000>.

### Production static build

```bash
cd demo
npm run build
npx serve out -l 3000
```

The export references root-relative `/_next/` assets and must be served at a domain root. See the
[development guide](docs/DEVELOPMENT-GUIDE.md) for subpath hosting and troubleshooting.

## Testing and validation

Fresh results from the current release:

| Check | Result |
|---|---|
| `npm ci` | Pass — 489 packages |
| `npm run lint` | Pass |
| `npm run typecheck` | Pass |
| `npm test` | **20/20** unit tests |
| `npm run test:e2e` | **14/14** runs — 7 journeys × desktop/mobile |
| `npm run build` | Pass — all seven application routes generated |
| Responsive guard | 7 routes × 390, 768, 1024, 1440 px — zero horizontal overflow |
| Runtime check | No console errors, page errors, failed responses, or missing Cairo font at 390/1440 px |
| Live routes | All seven routes return HTTP 200 |
| `npm audit` | **Not clean** — 1 critical Next.js 14 package finding (33 advisories) |

The unit suite asserts arithmetic formulas and seed invariants; it does not import or call
`StoreProvider` actions. Provider behavior is exercised by the Playwright journeys.

The audit finding is a real dependency-governance risk. The static export does not run the affected
Next.js server, middleware, image optimizer, or Server Action paths, but the package should be
upgraded before any server-based reuse. See [Security Overview](docs/SECURITY-OVERVIEW.md).

## Deployment

The public demo is deployed as static files on Vercel:

| Setting | Value |
|---|---|
| Project | `mobile-store-showcase` |
| Root directory | `demo` |
| Framework | Next.js |
| Node.js | 22.x |
| Build command | `npm run build` |
| Output directory | Next.js default static export (`out`) |
| Runtime | Static only; no serverless application functions |

No environment variables are required. The export must remain at the domain root unless `basePath`
and `assetPrefix` are configured and the build is regenerated. The repository does not include
production credentials, customer records, installers, or private security reports.

## Limitations and demo boundaries

- No backend, multi-user synchronization, real authentication, or authorization.
- Cashier/manager selection changes UI behavior and recorded names only.
- Manager PIN (`1234` / `0000`) gates cart remove/clear only; invoice-level discounts are not
  implemented in this demo.
- Checkout supports trade-in credit; there is no invoice-discount or line-discount input.
- Cancelling a repair restores the first recorded allocation per part; duplicate allocations of the
  same part are a known limitation.
- Sales, repair deposits/collections, and shift-opening ledger entries use the main-branch drawer
  metadata even when another branch is selected; balances still post to the selected branch.
- Receipt and repair-sticker QR/barcode graphics are visual simulations, not scannable encoders.
- Printing uses the browser print dialog; no ESC/POS hardware is connected.
- State is per browser/profile in `localStorage`; clearing storage resets the demo.
- No purchasing, sales-return, installment, payroll, backup, device-pairing, or licensing workflow.
- No service worker or offline installation.
- `npm audit` is not clean because of the pinned Next.js 14 release.

## Documentation

- [Frontend Architecture](docs/DEMO-ARCHITECTURE.md) — routes, component hierarchy, state, persistence, export constraints.
- [Data Flow](docs/DATA-FLOW.md) — sales, IMEI, repairs, shifts, finance, transitions.
- [Engineering Decisions](docs/ENGINEERING-DECISIONS.md) — architectural choices and tradeoffs.
- [Development Guide](docs/DEVELOPMENT-GUIDE.md) — setup, commands, testing, troubleshooting.
- [Feature Matrix](docs/FEATURE-MATRIX.md) — implemented, partial, simulated, and absent features.
- [Roadmap](docs/ROADMAP.md) — current baseline, suggested improvements, excluded scope.
- [Security Overview](docs/SECURITY-OVERVIEW.md) — static boundary, synthetic data, audit status.
- [Validation](docs/VALIDATION.md) — fresh commands, test results, build and live checks.
- [Screenshot Gallery](docs/SCREENSHOT-GALLERY.md) — captioned desktop/mobile and product-reference images.
- [Screenshot Inventory](docs/SCREENSHOT-INVENTORY.md) — provenance, dimensions, privacy review.
- [Demo Guide](docs/DEMO-GUIDE.md) — workflow walkthrough and demo limitations.
- [Publishing Guide](PUBLISHING_GUIDE.md) — release and hosting checklist.

## Security and intellectual property

- The commercial application and its source are not included.
- No production database, customer records, credentials, license keys, installers, or internal
  security documents are published.
- Demo data is synthetic; the demo makes no runtime network calls for application data.
- Demo authentication and the supervisor PIN are simulations, not security controls.
- No open-source license is granted for the commercial product or this showcase. The bundled Cairo
  font remains under the SIL Open Font License; see `demo/public/fonts/OFL.txt`.
