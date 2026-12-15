# Interactive Demo Guide

## Purpose

The interactive demo is a browser-based **virtual twin** of selected Mobile Store POS workflows. It uses 22 synthetic products, synthetic IMEIs, and local browser state. It exists so reviewers can inspect the retail experience without a Windows deployment, private database, physical printer, or commercial source code.

It is:

- a separate **Next.js/React** implementation;
- fully client-side;
- seeded with synthetic data;
- intended for demonstration and evaluation only.

It is not:

- the commercial desktop application;
- connected to a production environment;
- a real payment, inventory, or authentication system;
- a replacement for the licensed product.

---

## Routes

| Route | Module | What it demonstrates |
| --- | --- | --- |
| `/` | Dashboard | Branch sales, average basket, open repairs, drawer balance, low-stock alerts, recent invoices |
| `/pos` | POS terminal | Product search, category filtering, barcode simulation, cart editing, IMEI selection, manager PIN gate, checkout |
| `/inventory` | Inventory and serials | Product/stock view, low-stock filters, IMEI ledger, serial registration, warranty lookup |
| `/repairs` | Repair laboratory | Intake, UI status workflow, spare-part allocation, cost recalculation, diagnostic sticker preview |
| `/shifts` | Cashier shifts | Opening float, expected cash, cash/card totals, variance on close, shift history |
| `/finance` | Treasury and expenses | Three treasuries, balances, internal transfers, expense logging, transaction ledger |
| `/architecture` | Engineering page | Side-by-side explanation of the commercial system and the virtual twin |

Unknown app routes render the static 404 page.

---

## POS Workflow

1. Open `/pos`.
2. Search by product name, SKU, barcode, or use the scanner simulator.
3. Add a product to the cart.
4. For serialized devices, select an available 15-digit IMEI.
5. Adjust quantity.
6. With the role set to **Cashier**, removing a line or clearing the cart opens the manager PIN dialog. Demo PIN: `1234` (or `0000`).
7. Open checkout, choose cash, card, or split payment, enter the amounts, and confirm.
8. A thermal **preview** opens. It is styled like an 80mm receipt but is not sent to a printer.
9. Inventory, shift totals, treasury transactions, and the recent-sales table update from the same client state.

**Boundary:** the manager PIN only gates remove/clear actions. Invoice-level discounts are not implemented; checkout exposes trade-in credit only.

---

## Inventory and IMEI Workflow

1. Open `/inventory`.
2. Browse products and branch stock.
3. Filter serialized products or low-stock items.
4. Open a serialized product to inspect registered IMEIs.
5. Use **إدخال سيريال جديد للمخزن** to register a synthetic IMEI.
6. Open the warranty tab and use a sample IMEI or enter one from the ledger.
7. The result shows active/expired warranty, customer reference, purchase invoice, and remaining days.

All seeded IMEIs are synthetic. They are not valid commercial device identifiers.

---

## Repair Workflow

1. Open `/repairs`.
2. Create a repair ticket with customer, device, passcode/pattern, defect, estimate, labor, deposit, and expected date.
3. The ticket enters the `received` stage.
4. Advance it through `in_progress`, `ready_for_delivery`, and `delivered`, or cancel it. The `diagnosed` value exists in the type but has no current UI action.
5. Allocate spare parts from inventory; branch stock is deducted and the repair total recalculates.
6. Cancelling restores the first recorded allocation per part; duplicate allocations of the same part are a known limitation.
7. Open the sticker preview for a 40×25mm-style diagnostic label.

**Boundary:** the passcode/pattern field is synthetic intake data. The sticker barcode is a visual simulation, not a scannable Code 128 encoder.

---

## Cashier Shift Workflow

1. Open `/shifts`.
2. Inspect opening float, cash sales, card sales, repair deposits/collections, expenses, and expected drawer cash.
3. Close the open shift with a physical count.
4. The demo calculates variance:
   - negative = deficit (`عجز`);
   - zero = exact match;
   - positive = surplus (`زيادة`).
5. Closed shifts remain in the history table.

The seeded shift is already open. Resetting the demo restores it.

---

## Treasury and Expense Workflow

1. Open `/finance`.
2. Inspect the shop drawer, main safe, and bank account balances.
3. Transfer funds between two different treasuries. Transfers create matching outgoing/incoming ledger entries.
4. Log an operating expense against a treasury.
5. Balances and the transaction ledger update immediately.

Transfers are rejected when the source and destination are the same or the amount exceeds the source balance.

---

## Local Persistence

| Item | Value |
| --- | --- |
| Storage key | `mobile_store_demo_v1` |
| Storage medium | Browser `localStorage` |
| Scope | Current browser profile/origin |
| Shared across devices | No |
| Server synchronization | None |

State is loaded from localStorage on first client render. If the stored version does not match the seed version, the demo falls back to the seed state. If storage is unavailable, the demo continues in memory for the session.

### Reset

Use **إعادة ضبط البيانات** in the demo banner. This removes the stored snapshot and restores the original seed data. It affects only the current browser.

---

## Run Locally

```bash
cd demo
npm ci
npm run dev
```

Open <http://localhost:3000>.

## Build a Static Export

```bash
cd demo
npm run build
npx serve out -l 3000
```

The export is a set of static files. It has no Node server, PHP runtime, database, or API.

The generated HTML references `/_next/...` from the domain root. Host it at a root domain or configure a base path before deploying under a subdirectory.

## Test Commands

```bash
cd demo
npm run typecheck
npm test
npm run test:e2e
```

- Unit tests: 20 domain-formula tests.
- E2E: 7 unique Playwright tests, executed on desktop and mobile projects (14 runs).
- Journey 1 also checks all seven routes at 390, 768, 1024, and 1440 px for horizontal page overflow.

`npm run lint` uses ESLint 9 with a flat config and passes in the current release.

---

## Related documentation

- [Frontend Architecture](DEMO-ARCHITECTURE.md)
- [Data Flow](DATA-FLOW.md)
- [Engineering Decisions](ENGINEERING-DECISIONS.md)
- [Development Guide](DEVELOPMENT-GUIDE.md)
- [Feature Matrix](FEATURE-MATRIX.md)
- [Security Overview](SECURITY-OVERVIEW.md)
- [Screenshot Gallery](SCREENSHOT-GALLERY.md)

## Known Limitations

- No backend, real authentication, authorization, payments, or multi-user state.
- Supervisor PIN is a client-side demonstration, not a security boundary.
- QR/barcode graphics are simulated, not scannable.
- Thermal receipt and repair sticker are browser print previews, not ESC/POS output.
- No purchasing, sales-return, installment, payroll, backup, device-pairing, or licensing workflow is implemented in the demo.
- No service worker/PWA offline installation.
- `localStorage` is per browser and can be cleared externally.
- `npm audit` reports one critical Next.js 14 package finding with 33 advisories. The affected server, middleware, image optimizer, and Server Action paths are absent from the static export, but the dependency remains a governance risk.
- The demo is not the commercial product and does not include its source.
