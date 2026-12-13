<div align="center">

# Mobile Store POS

### Product Showcase & Independent Interactive Demo

**Laravel · Filament · Livewire · MySQL · Windows · Next.js · React**

*Public showcase for a commercial retail POS/ERP product and a separate, synthetic frontend demo.*

**Live demo:** https://mobile-store-showcase.vercel.app  
**Status:** Public static showcase.

</div>

---

## Overview

**Mobile Store POS** is a commercial point-of-sale and retail management system for mobile-phone and electronics stores. It is designed for on-premise Windows retail environments and covers sales, serialized inventory, repairs, cashier shifts, treasury operations, purchasing, customer accounts, and branch management.

This repository has two clearly separate purposes:

| | Commercial product | Interactive demo |
|---|---|---|
| **What it is** | A proprietary Laravel/Filament/Livewire application for Windows retail deployments | A separate Next.js/React virtual twin for browser-based evaluation |
| **Source code** | Not included in this repository | Included in `demo/` |
| **Data** | Real store data in a private deployment | 100% synthetic demo data |
| **Backend** | Laravel, MySQL, FrankenPHP, Windows services | None; client-side state only |
| **Status** | Separate company product; licensing is separate | Portfolio demonstration; not a replacement for the product |

> The interactive demo is **not** the commercial application, **not** a production deployment, and **not** a substitute for the licensed product. It is an independent frontend implementation built to demonstrate selected workflows safely in a browser.

---

## Key Business Capabilities

| Area | Commercial product | Interactive demo |
|---|---|---|
| Point of sale | Sales, invoices, receipts, payments, returns | Cart, barcode/search entry, IMEI selection, split payment, receipt preview |
| Inventory | Products, branch stock, transfers, adjustments, audits | Catalogue/stock view, low-stock indicators, IMEI ledger, serial registration |
| Serialized devices | IMEI/serial tracking through purchase, sale, warranty | IMEI selection, warranty lookup, sold-status transition |
| Repairs | Intake, diagnosis, parts, status lifecycle, payments | Five-stage repair flow, spare-part allocation, printable sticker preview |
| Cashier shifts | Opening float, expected cash, variance, settlement | Open/close shift, variance calculation, shift history |
| Treasury | Cash drawers, safes, banks, expenses, transfers | Three treasuries, transfers, expense logging |
| Purchasing | Suppliers, purchases, purchase returns | Not demonstrated |
| Installments / payroll | Customer financing and staff payroll | Not demonstrated |
| Branches and access | Multi-branch tenancy, users, roles, permissions | Two seeded branches and a cashier/manager switch; no real auth |
| Operations | Backups, recovery, licensing, Windows services | Not demonstrated |

The demo demonstrates a selected subset. See [docs/FEATURE-MATRIX.md](docs/FEATURE-MATRIX.md) for the exact evidence-based status of every workflow.

---

## Production UI

These are preserved screenshots from an earlier development/test build of the commercial interface. Some show the earlier **SMARTPOS** branding; layouts may differ from current commercial builds. They are not screenshots of the Next.js demo.

| Dashboard | Sales invoices |
| --- | --- |
| ![Production dashboard](assets/screenshots/01-dashboard.jpg) | ![Sales invoices](assets/screenshots/02-sales-invoices.jpg) |

| Inventory | Product management |
| --- | --- |
| ![Inventory](assets/screenshots/03-inventory.jpg) | ![Product form](assets/screenshots/04-product-management.jpg) |

| Sales returns | Cashier shifts |
| --- | --- |
| ![Sales returns](assets/screenshots/05-sales-returns.jpg) | ![Cashier shifts](assets/screenshots/06-shifts.jpg) |

![Navigation across product modules](assets/screenshots/07-navigation.jpg)

---

## Interactive Demo

The demo is a standalone **Next.js 14 App Router** application with Arabic-first RTL UI, local Cairo fonts, and a client-side state engine. It contains 22 synthetic products, synthetic IMEIs, and seeded retail workflows. It runs without a backend and does not call production systems.

### Desktop

| Dashboard | POS terminal |
| --- | --- |
| ![Demo dashboard](assets/screenshots/demo/desktop-01-dashboard.png) | ![Demo POS](assets/screenshots/demo/desktop-02-pos-terminal.png) |

| Checkout | Thermal receipt preview |
| --- | --- |
| ![Demo checkout](assets/screenshots/demo/desktop-03-checkout-modal.png) | ![Demo receipt](assets/screenshots/demo/desktop-04-thermal-receipt.png) |

| Warranty lookup | Repair sticker |
| --- | --- |
| ![Demo warranty](assets/screenshots/demo/desktop-05-warranty-lookup.png) | ![Demo repair sticker](assets/screenshots/demo/desktop-06-repair-label.png) |

| Shift reconciliation | Treasury and finance |
| --- | --- |
| ![Demo shifts](assets/screenshots/demo/desktop-07-shifts-reconciliation.png) | ![Demo finance](assets/screenshots/demo/desktop-08-treasury-finance.png) |

![Demo architecture page](assets/screenshots/demo/desktop-09-architecture.png)

### Mobile

The 390px layout was re-verified after the responsive fix. The screenshots below are new captures; the older clipped mobile set is not included.

| Dashboard | POS terminal | Shift reconciliation |
| --- | --- | --- |
| ![Mobile demo dashboard](assets/screenshots/demo/mobile-01-dashboard.png) | ![Mobile demo POS](assets/screenshots/demo/mobile-02-pos-terminal.png) | ![Mobile demo shifts](assets/screenshots/demo/mobile-07-shifts-reconciliation.png) |

The full desktop and mobile inventory is documented in [docs/SCREENSHOT-INVENTORY.md](docs/SCREENSHOT-INVENTORY.md).

---

## Technology Stack

### Commercial product

| Layer | Technology |
| --- | --- |
| Backend | PHP 8.3, Laravel 12 |
| Admin/backoffice | Filament 3, Livewire 3, Blade, Alpine.js |
| Styling | Tailwind CSS, Cairo typography, RTL layouts |
| Database | MySQL 8 (InnoDB); SQLite standalone fallback |
| Runtime | FrankenPHP on Windows, supervised by WinSW |
| Desktop client | Electron workstation shell |
| Packaging | Inno Setup server installer; electron-builder client packages |
| Integrations | ESC/POS printers, barcode scanners, optional Telegram alerts |
| Security | Session authentication, role permissions, device pairing, license verification |

Exact commercial build versions and source-level details are intentionally outside this repository. The sections above are a high-level product summary, not a source-code audit.

### Interactive demo

| Layer | Technology |
| --- | --- |
| Framework | Next.js `14.2.24` (App Router, static export) |
| UI | React `18.3.1`, Lucide icons |
| Language | TypeScript |
| Styling | Tailwind CSS 3, local Cairo TTF |
| State | React Context + `localStorage` |
| Unit tests | Vitest |
| Browser tests | Playwright |
| Deployment target | Static host / Vercel; no server runtime |

---

## Run the Demo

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

The export uses root-relative `/_next/` assets. Serve it at a **domain root**. If hosting under a repository subpath such as GitHub Pages, configure `basePath` and `assetPrefix` and rebuild. No live demo URL is claimed in this release candidate.

### Tests

```bash
cd demo
npm run lint         # ESLint 9 flat config
npm run typecheck    # type checking
npm test             # 20 Vitest unit tests
npm run test:e2e     # 7 Playwright tests x 2 projects
npm run build        # static export
```

`npm run lint` uses ESLint 9 with a flat `eslint.config.mjs` extending `next/core-web-vitals`. The release candidate passes lint.

---

## Testing Evidence

| Check | Result |
| --- | --- |
| TypeScript | Passed (`tsc --noEmit`) |
| Unit tests | **20 passed / 0 failed** |
| Playwright E2E | **14 passed / 0 failed** — 7 unique tests across desktop and mobile projects |
| Responsive guard | 7 routes checked at **390, 768, 1024, 1440 px**; no horizontal page overflow |
| Static export | `out/index.html` plus all seven app routes and 404 output generated |
| Browser runtime | No console errors, page errors, failed responses, or missing fonts at 390 and 1440 px |
| Lint | **Passed** — ESLint 9.39.5 + `next/core-web-vitals` |
| Dependency audit | **Not clean:** 1 critical Next.js 14 package finding. The affected server/dev/image/middleware/action paths are absent from this static export |

The E2E suite covers shell/RTL, POS checkout and receipt, warranty lookup, repair sticker, shifts, finance, and the architecture page. Unit tests are domain-formula tests; they do not replace integration tests for every StoreProvider action.

---

## Architecture and Documentation

- [Demo guide](docs/DEMO-GUIDE.md) — routes, workflows, persistence, run/build/test instructions, limitations.
- [Demo architecture](docs/DEMO-ARCHITECTURE.md) — App Router, component hierarchy, StoreProvider, state, static export, network isolation.
- [Feature matrix](docs/FEATURE-MATRIX.md) — demonstrated, partial, documented-only, simulated, and not-implemented features.
- [Screenshot inventory](docs/SCREENSHOT-INVENTORY.md) — production vs demo provenance, privacy review, mobile status.
- [Publishing guide](PUBLISHING_GUIDE.md) — clean build, hosting options, release checklist, exclusions.

---

## Static Deployment and Dependency Note

This showcase is deployed only as static files. It does not run a Next.js application server, SSR, Server Actions, middleware, image optimization, API routes, or serverless application functions. `npm audit` is not clean: it reports one critical Next.js 14 package finding whose affected server/dev/image paths are absent from the static export. It is a residual dependency-governance risk, not a claim of a vulnerability-free dependency tree.

## Security and Intellectual-Property Boundaries

- The commercial Mobile Store POS application and its source are **not included**.
- This repository contains no production database, customer records, credentials, license private keys, installers, or internal security documents.
- The demo uses synthetic records only and runs entirely in the browser.
- The demo does not connect to a production server, payment provider, printer, or customer system.
- Demo authentication and supervisor PIN behavior are simulations, not security controls.
- Viewing this repository does not grant a license to the commercial product, its branding, or its source.
- No open-source license is added to this repository.

---

## Known Limitations

- Demo state is stored in `localStorage` and is per browser/profile. Reset restores the seed data.
- There is no backend, multi-user synchronization, real authentication, or authorization.
- The manager PIN gates cart remove/clear actions only; it does **not** gate invoice discounts in the current demo.
- Receipt and sticker QR/barcode graphics are visual simulations, not scannable encoders.
- Receipt/sticker printing uses the browser print dialog; no ESC/POS hardware is connected.
- No real payments, refunds, purchasing, installments, payroll, backups, or device licensing are demonstrated.
- No service worker/PWA offline cache is included.
- The static export must be served at a domain root unless a base path is configured.
- The mobile layout is fixed and re-tested, but older mobile captures remain excluded.
- `npm audit` is **not clean**: it reports one critical Next.js 14 package finding. The affected server/dev/image/middleware/Server Action paths are not present in this static export. A server-based deployment would require a patched major.
