# Demo Architecture

## Scope

This document describes the **Next.js virtual twin** in `demo/`. It does not describe the commercial Laravel application's internals. The commercial product is a separate system and its source is not part of this repository.

## Architectural Summary

The demo is a **static, client-rendered Next.js application**. It has no backend, no API client, no database driver, and no server-side business logic at runtime.

```mermaid
flowchart TD
    Browser[Browser] --> StaticHost[Static host / local static server]
    StaticHost --> Export[Next.js static export in out/]
    Export --> Shell[AppLayoutShell]
    Shell --> Banner[DemoBanner]
    Shell --> Header[Header]
    Shell --> Sidebar[Sidebar]
    Shell --> Routes[App Router pages]

    Routes --> Dashboard["/ — Dashboard"]
    Routes --> POS["/pos — POS terminal"]
    Routes --> Inventory["/inventory — Stock & IMEI"]
    Routes --> Repairs["/repairs — Repair lab"]
    Routes --> Shifts["/shifts — Cashier shifts"]
    Routes --> Finance["/finance — Treasury"]
    Routes --> Architecture["/architecture — Engineering"]

    Dashboard --> Store[StoreProvider / useStore]
    POS --> Store
    Inventory --> Store
    Repairs --> Store
    Shifts --> Store
    Finance --> Store

    Store --> Seed[seedData.ts — synthetic fixtures]
    Store --> LocalStorage[(localStorage: mobile_store_demo_v1)]
    Store --> Derived[Derived cart, order, warranty and treasury values]

    POS --> POSModals[Checkout / PIN / Scanner / Receipt]
    Repairs --> RepairModals[New repair / Label]
```

## App Router

The app uses the Next.js App Router under `demo/src/app/`:

| Path | File | Responsibility |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Dashboard and recent invoice/receipt preview |
| `/pos` | `src/app/pos/page.tsx` | Catalogue, cart, checkout, scanner, PIN |
| `/inventory` | `src/app/inventory/page.tsx` | Products, IMEI ledger, warranty lookup |
| `/repairs` | `src/app/repairs/page.tsx` | Repair tickets and parts |
| `/shifts` | `src/app/shifts/page.tsx` | Open/close shift and variance |
| `/finance` | `src/app/finance/page.tsx` | Treasuries, transfers, expenses |
| `/architecture` | `src/app/architecture/page.tsx` | Product vs demo engineering comparison |

`src/app/layout.tsx` sets `lang="ar"` and `dir="rtl"`, loads the local Cairo font, applies metadata, and wraps all routes in `StoreProvider` and `AppLayoutShell`.

## Component Hierarchy

```text
RootLayout
└── StoreProvider
    └── AppLayoutShell
        ├── DemoBanner
        ├── Header
        │   ├── Branch selector
        │   ├── Role selector
        │   ├── Active-shift link
        │   └── Notifications
        ├── Sidebar
        └── page content
            ├── POS page
            │   ├── CheckoutModal
            │   ├── ManagerPinModal
            │   ├── BarcodeScannerModal
            │   └── ThermalReceiptModal
            ├── Inventory page
            ├── Repairs page
            │   ├── NewRepairModal
            │   └── RepairLabelModal
            ├── Shifts page
            ├── Finance page
            └── Architecture page
```

Shared atoms live in `src/components/ui/` (`Button`, `Card`, `Badge`, `Input`, `Modal`).

## StoreProvider

`src/context/StoreContext.tsx` is the single state boundary for all pages. It exposes state and actions through `useStore()`.

### State groups

| Group | Examples |
| --- | --- |
| Shell | Selected branch, current role, audio preference, notifications |
| Catalogue | Branches, categories, products, branch stock, IMEIs |
| Transactions | Cart, sales, processed idempotency keys |
| Repairs | Repair tickets, statuses, parts used |
| Cash operations | Shifts, treasuries, treasury transactions, expenses |
| People | Synthetic contacts/customers, suppliers, technician |
| Audit | Activity log entries |

### Action flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Page as Route component
    participant Store as StoreProvider
    participant LS as localStorage
    participant View as Derived UI

    User->>Page: Add / edit / checkout / close shift
    Page->>Store: Call action (addToCart, completeCheckout, ...)
    Store->>Store: Validate against current state
    Store->>Store: Build next immutable state snapshot
    Store->>LS: Persist snapshot (best effort)
    Store-->>Page: New context value
    Page-->>View: Re-render totals, stock, ledger, status
```

Key actions:

- `addToCart`, `updateCartQuantity`, `updateCartItemImei`, `removeFromCart`, `clearCart`
- `completeCheckout` — validates payment/stock, creates a sale, marks IMEIs sold, decrements stock, posts treasury transactions, updates shift totals, records the idempotency key
- `createRepairTicket`, `updateRepairStatus`, `addSparePartToRepair` — repair lifecycle, stock restitution, cost recalculation
- `openShift`, `closeShift` — cashier shift and variance
- `transferTreasuryFunds`, `logExpense` — treasury ledger
- `checkWarranty`, `registerNewImei` — serial/warranty operations
- `resetDemoState` — restore seed snapshot

The implementation is deliberately in-memory React state. There is no server-side transaction boundary, so these actions demonstrate workflow logic only.

## Synthetic Seed Data

`src/data/seedData.ts` provides deterministic fixtures:

- two branches;
- 22 products with serialized and bulk items;
- synthetic IMEI records;
- seeded sales, repair tickets, an open shift, treasuries, expenses, contacts, notifications, and activity entries.

All names, phone numbers, identifiers, and amounts are fictional. No production records are included.

## Persistence

| Aspect | Implementation |
| --- | --- |
| Key | `mobile_store_demo_v1` |
| Read | On client mount; version-checked |
| Write | After each state mutation, best effort |
| Failure mode | Falls back to in-memory state and logs a console warning |
| Reset | Removes the key and restores seed state |
| Cross-tab sync | Not implemented |
| Server sync | None |

## Static Export

`next.config.mjs` sets:

```js
output: 'export',
distDir: 'out',
images: { unoptimized: true },
trailingSlash: true,
```

`npm run build` generates static HTML, JS, CSS, fonts, and public assets. There is no Node runtime in production.

Assets are root-relative (`/_next/...`). The export must be served at a domain root, or the Next config must be changed to use a base path before hosting under a subdirectory.

## External Network Dependency Status

The demo has **no runtime network dependency**:

- no `fetch`, XHR, WebSocket, analytics, payment, or API calls in `src/`;
- fonts are local files under `public/fonts/`;
- icons are bundled through Lucide React;
- state is local;
- printing uses the browser's print dialog.

Loading the static site itself still requires the host to serve its files. This is not a guarantee of offline installation; there is no service worker.

## Accessibility Notes

- The root viewport permits normal browser zoom and pinch-to-zoom.
- The shared `Modal` traps keyboard focus, closes on Escape, labels its title/description, locks background scroll, and restores focus to the triggering element.
- Form inputs associate labels and error/helper text through generated IDs; errors use `role="alert"`.
- Icon-only controls have accessible labels where reviewed.
- Arabic RTL layout is the default.
- The responsive guard checks all seven routes at 390, 768, 1024, and 1440 pixels for horizontal page overflow.

## Responsive Fix

The original 390px layout overflowed by 108px because the header's branch/role/notification cluster could not fit beside the brand. The header now:

- allows wrapping and an auto-height mobile row;
- gives branch/role selects flexible mobile widths and full row width below the brand;
- keeps the active-shift indicator on larger screens;
- constrains the notification panel to the viewport.

The finance action row also wraps instead of clipping at 1024px. Desktop positioning is preserved at 1024 and 1440px.

## Validation

- `tsc --noEmit`: passed.
- `npm test`: 20 passed.
- `npm run test:e2e`: 14 passed (7 tests across 2 viewport projects).
- Static export: 10/10 pages generated; `out/index.html` and all seven app routes present.
- Browser check: no console errors, page errors, failed responses, or missing Cairo font at 390 and 1440px.
- Dependency audit: one critical Next.js 14 package finding remains; all 33 advisories target functionality absent from the static export.
- Overflow check: 7 routes × 4 viewports, zero horizontal page overflow.
