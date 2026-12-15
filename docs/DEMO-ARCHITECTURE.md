# Frontend Architecture

This document describes the independent Next.js virtual twin in `demo/`. It does not describe the
commercial desktop application; that product is a separate system and its source is not part of
this repository.

## 1. Runtime architecture

The demo is a static, client-rendered Next.js App Router application. It has no backend, API client,
database driver, server action, middleware, or server-side business logic at runtime.

```mermaid
flowchart TB
    Browser[Browser] --> Host[Static host or local static server]
    Host --> Export["Static export<br/>demo/out"]
    Export --> Root["RootLayout<br/>lang=ar, dir=rtl<br/>StoreProvider"]
    Root --> Shell[AppLayoutShell]
    Shell --> Banner[DemoBanner]
    Shell --> Header[Header]
    Shell --> Sidebar[Sidebar]
    Shell --> Main[Main content]
    Main --> Routes["/ /pos /inventory /repairs<br/>/shifts /finance /architecture"]
    Routes --> Store["StoreProvider<br/>useStore()"]
    Store --> Seed["seedData.ts"]
    Store <--> LS[("localStorage<br/>mobile_store_demo_v1")]
    Routes --> Modals["POS and repair modals"]
```

## 2. App Router structure

| Route | File | Responsibility |
|---|---|---|
| `/` | `src/app/page.tsx` | Dashboard KPIs, low-stock alerts, active shift, recent invoices, receipt preview |
| `/pos` | `src/app/pos/page.tsx` | Catalogue, cart, IMEI selection, manager PIN, checkout, scanner and receipt modals |
| `/inventory` | `src/app/inventory/page.tsx` | Product stock, IMEI ledger, serial registration, warranty lookup |
| `/repairs` | `src/app/repairs/page.tsx` | Repair tickets, status actions, spare-part allocation, sticker preview |
| `/shifts` | `src/app/shifts/page.tsx` | Open/close shift, expected cash, variance, shift history |
| `/finance` | `src/app/finance/page.tsx` | Treasury balances, transfers, expenses, transaction ledger |
| `/architecture` | `src/app/architecture/page.tsx` | Public engineering comparison and demo boundaries |

`src/app/layout.tsx` sets Arabic RTL, metadata, the local Cairo font, and wraps every route in
`StoreProvider` and `AppLayoutShell`.

## 3. Component hierarchy

```mermaid
flowchart TB
    RootLayout --> StoreProvider
    StoreProvider --> AppLayoutShell
    AppLayoutShell --> DemoBanner
    AppLayoutShell --> Header
    AppLayoutShell --> Sidebar
    AppLayoutShell --> Page["Route page"]

    Page --> Dashboard
    Page --> POS
    Page --> Inventory
    Page --> Repairs
    Page --> Shifts
    Page --> Finance
    Page --> ArchitecturePage

    POS --> CheckoutModal
    POS --> ManagerPinModal
    POS --> BarcodeScannerModal
    POS --> ThermalReceiptModal

    Repairs --> NewRepairModal
    Repairs --> RepairLabelModal

    Dashboard --> ThermalReceiptModal

    Dashboard --> UI["UI primitives"]
    POS --> UI
    Inventory --> UI
    Repairs --> UI
    Shifts --> UI
    Finance --> UI
```

Shared primitives live in `src/components/ui/`:

| Primitive | Responsibility |
|---|---|
| `Button` | Variants, sizes, loading spinner, focus ring, disabled state |
| `Card` | Surface, header, title |
| `Badge` | Status and tone variants |
| `Input` | Label, helper text, error text, `aria-invalid`, `aria-describedby` |
| `Modal` | Dialog semantics, Escape close, focus trap, scroll lock, focus return |

Feature components live in `src/components/pos/`, `src/components/repairs/`, and
`src/components/shell/`.

## 4. Domain modules

| Module | Main state | Main actions |
|---|---|---|
| Shell | selected branch, role, audio, notifications | `setSelectedBranchId`, `setCurrentRole`, `setAudioEnabled`, `markNotificationRead` |
| Cart / POS | cart lines, processed checkout keys, sales | `addToCart`, `updateCartQuantity`, `updateCartItemImei`, `applyCartItemDiscount` (defined; no UI control), `removeFromCart`, `clearCart`, `completeCheckout` |
| Inventory | products, branch stock, IMEIs | `registerNewImei`, `checkWarranty` |
| Repairs | repair orders, parts used | `createRepairTicket`, `updateRepairStatus`, `addSparePartToRepair` |
| Shifts | shifts and cash totals | `openShift`, `closeShift` |
| Finance | treasuries, transactions, expenses | `transferTreasuryFunds`, `logExpense` |
| Audit | activity log, notifications | appended by the actions above |

## 5. StoreProvider and state

`src/context/StoreContext.tsx` is the single state boundary. It exposes `state`, derived values, and
typed action functions through `useStore()`.

### State groups

| Group | Contents |
|---|---|
| Shell | `selectedBranchId`, `currentRole`, `audioEnabled`, notifications |
| Catalogue | branches, categories, products, branch stock, IMEIs |
| Transactions | cart, sales, `processedCheckoutKeys` |
| Repairs | repair orders, statuses, parts used |
| Cash operations | shifts, treasuries, treasury transactions, expenses |
| People | synthetic contacts, suppliers, technician |
| Audit | activity log entries |

### Derived values

| Value | Calculation |
|---|---|
| `selectedBranch` | branch matching `selectedBranchId`, else first branch |
| `activeShift` | first open shift for the selected branch |
| `cartSubtotal` | Σ (`price × quantity − discount`) |
| `cartItemsCount` | Σ cart quantities |

Pages also derive dashboard, stock, warranty, repair, shift, and treasury views from the same state.
There is no duplicate server or cache layer.

### Action contract

All mutations follow the same shape:

1. Read the current state from the provider closure.
2. Validate the request against stock, balances, status, or idempotency rules.
3. Build a complete next `StoreState` snapshot.
4. Call `persistState(next)`.
5. Append activity/notification records where the workflow requires them.

`persistState` updates React state and writes the snapshot to `localStorage` on a best-effort basis.
There is no server transaction boundary.

The checkout UI exposes trade-in credit only; invoice and line discounts are fixed at `0` in the
current demo. Ledger entries for sales, repair deposits/collections, and shift opening use the
main-branch drawer metadata even when another branch is selected; balances post to the selected
branch's drawer.

## 6. Persistence and hydration

```mermaid
sequenceDiagram
    autonumber
    participant Mount as Client mount
    participant Store as StoreProvider
    participant LS as localStorage
    participant UI as Route UI

    Mount->>Store: initial render with INITIAL_STATE
    Store->>LS: read mobile_store_demo_v1
    alt version matches
        LS-->>Store: persisted snapshot
        Store->>UI: re-render with stored state
    else missing or incompatible
        Store->>LS: write INITIAL_STATE
        Store->>UI: keep seed state
    end
    UI->>Store: user action
    Store->>Store: compute next snapshot
    Store->>LS: write snapshot (best effort)
    Store->>UI: re-render
```

| Aspect | Implementation |
|---|---|
| Storage key | `mobile_store_demo_v1` |
| Read | Once on client mount |
| Version check | `state.version` must match the seed version |
| Write | After every action, wrapped in `try/catch` |
| Failure mode | Continues in memory; logs a console warning |
| Reset | Removes the key and restores `INITIAL_STATE` |
| Cross-tab sync | Not implemented |
| Server sync | None |

`isHydrated` is exposed by the provider but pages do not gate rendering on it; the server-rendered
markup and the first client render both use the seed state.

## 7. Static export constraints

`demo/next.config.mjs` sets:

```js
output: 'export'
images: { unoptimized: true }
trailingSlash: true
```

Consequences:

- No API routes, middleware, Server Actions, rewrites, redirects, or runtime image optimization.
- All seven routes are prerendered; unknown paths use the generated 404 page.
- Exported HTML references root-relative `/_next/...` assets, so the site must be served at a domain
  root unless `basePath`/`assetPrefix` are configured and the build regenerated.
- Browser-only state and dialogs replace server workflows.

## 8. Error, loading, and empty states

| Concern | Implementation |
|---|---|
| Invalid cart operations | Browser `alert()` dialogs for stock/IMEI conflicts; sound error buzz |
| Checkout validation | Inline error inside `CheckoutModal`; submit button shows a spinner while processing |
| Treasury validation | Thrown errors caught by the finance page and shown inline |
| Manager PIN | Inline field error with demo PIN hint |
| Empty lists | Explicit Arabic empty states on POS, repairs, shifts, and dashboard sections |
| Route-level loading | None; pages are static and hydrate immediately |
| Global error boundary | Not implemented |
| 404 | Next.js generated static not-found page |

## 9. Localization and RTL

- Arabic is the only UI language; there is no English switcher in this demo.
- `<html lang="ar" dir="rtl">` is set in `src/app/layout.tsx`.
- Layout, navigation, tables, and dialogs use RTL-first spacing and alignment.
- The Cairo font is served locally from `public/fonts/`; no runtime font request.
- English technical labels appear as secondary metadata, not as a separate locale.

## 10. Accessibility and responsive behavior

- Modals use `role="dialog"`, `aria-modal`, labelled title/description, Escape close, focus trap,
  background scroll lock, and focus restoration.
- Inputs associate labels, helper text, and errors through generated IDs; errors use `role="alert"`.
- Icon-only controls carry Arabic accessible names where reviewed.
- Keyboard focus uses visible rings on interactive controls.
- The responsive guard checks all seven routes at 390, 768, 1024, and 1440 px with zero horizontal
  page overflow.
- The mobile shell uses a slide-in sidebar with a backdrop and close control.

## 11. Network and audio

- No `fetch`, XHR, WebSocket, analytics, payment, or API calls exist in `src/`.
- Audio feedback is synthesized with the Web Audio API; there are no audio assets.
- Printing uses the browser print dialog; no hardware integration.
- Loading the static site still requires the host to serve its files; there is no service worker.

## 12. Validation

| Check | Result |
|---|---|
| TypeScript | Pass |
| Unit tests | 20/20 arithmetic and seed-invariant assertions (no provider actions) |
| Playwright | 14/14 (7 journeys × 2 viewports) |
| Static export | All seven application routes plus not-found output generated |
| Responsive | 7 routes × 4 widths; zero overflow |
| Runtime | No console errors, failed responses, or missing Cairo font |
| Dependency audit | 1 critical Next.js 14 package finding; 33 advisories |

See [Data Flow](DATA-FLOW.md) for workflow-level transitions and
[Engineering Decisions](ENGINEERING-DECISIONS.md) for the tradeoffs behind this structure.
