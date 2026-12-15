# Feature Matrix

This matrix separates what the **interactive demo** actually does from what belongs only to the commercial product. It is deliberately conservative: a menu label or a product document does not qualify as a demonstrated workflow.

**Legend**

- **Demonstrated** — implemented and exercised in the Next.js demo.
- **Partially demonstrated** — some steps are interactive, but the full commercial workflow is absent.
- **Documented only** — described as a commercial capability but not implemented in this demo.
- **Simulated** — a visual or client-side imitation; not a real integration.
- **Not implemented** — absent from the demo.

For engineering purposes, **Demonstrated = implemented**, **Partially demonstrated = partial**,
**Simulated = simulated**, and **Documented only = not implemented in the demo**.

---

## Point of Sale and Sales

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Product search and category filtering | **Demonstrated** | `/pos`; search input and category pills |
| Barcode/scanner input | **Simulated** | Manual entry and scanner modal; no hardware scanner |
| Cart line math and quantity changes | **Demonstrated** | `StoreProvider` cart actions |
| Serialized IMEI selection | **Demonstrated** | IMEI dropdown per serialized cart line |
| Manager approval for remove/clear | **Simulated** | Client-side PIN dialog; demo PIN, not a security control |
| Cash/card/split payment | **Demonstrated** | Checkout modal validates covered amount and calculates change |
| Invoice creation | **Partially demonstrated** | Checkout creates an invoice number and receipt preview; no invoice-management screen |
| VAT calculation | **Simulated** | Prices are displayed as VAT-inclusive; `tax_amount` is stored as `0` and no separate tax engine exists |
| Invoice/line discount | **Not implemented** | No discount input in the current UI; checkout exposes trade-in credit only |
| Sales returns | **Documented only** | Commercial product capability; absent from demo |
| Refunds | **Not implemented** | Sale type has a `refunded` status but no refund workflow |
| Payments via real gateway | **Not implemented** | No payment provider or network call |

## Inventory and Serial Tracking

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Product catalogue | **Demonstrated** | `/inventory` product tab |
| Branch stock display | **Demonstrated** | Seeded branch stock and low-stock filter |
| Serialized IMEI ledger | **Demonstrated** | IMEI tab and product serial modal |
| IMEI registration | **Demonstrated** | Adds a synthetic serial and increments branch stock |
| Duplicate IMEI prevention | **Not implemented** | `registerNewImei` accepts a caller-provided serial without a uniqueness check |
| Warranty lookup | **Demonstrated** | Active/expired sample lookup |
| Product CRUD | **Not implemented** | Catalogue is read-only in demo |
| Stock transfers | **Documented only** | Commercial capability; absent from demo |
| Inventory audits/adjustments | **Documented only** | Commercial capability; absent from demo |
| Purchasing and suppliers | **Documented only** | Supplier contacts exist as fixtures only |
| Purchase returns | **Documented only** | Commercial capability; absent from demo |

## Repairs

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Repair intake | **Demonstrated** | New ticket form with synthetic customer/device data |
| Repair status workflow | **Partially demonstrated** | UI path: received → in progress → ready for delivery → delivered, plus cancellation. `diagnosed` exists in the type but has no UI transition or filter |
| Cancellation and parts restitution | **Partially demonstrated** | Restores the first recorded allocation per product; duplicate allocations of the same part are not fully restored |
| Spare-part allocation | **Demonstrated** | Deducts stock and recalculates cost |
| Diagnostic sticker | **Simulated** | Browser print preview; CSS barcode stripes |
| Repair payments | **Partially demonstrated** | Deposit/collection fields affect cash state; no payment gateway |

## Cashier Shifts

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Open shift | **Demonstrated** | Opening float and cashier name |
| Expected cash calculation | **Demonstrated** | Opening + cash sales + deposits/collections − expenses |
| Close shift and variance | **Demonstrated** | Deficit / exact / surplus result |
| Shift history | **Demonstrated** | Closed shifts remain in local state |
| Multi-cashier concurrency | **Not implemented** | Single browser state only |

## Treasury and Finance

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Multiple treasuries | **Demonstrated** | Drawer, main safe, bank account |
| Internal transfers | **Demonstrated** | Two ledger entries, balance validation |
| Expense logging | **Demonstrated** | Deducts from selected treasury |
| Transaction ledger | **Demonstrated** | Local movement history |
| Accounting reports | **Documented only** | Product capability; no report module in demo |
| Bank reconciliation | **Documented only** | Commercial capability; absent from demo |

## Branches, Users, and Access

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Branch switch | **Partially demonstrated** | Two seeded branches; no branch CRUD, and the cart is not reset on branch change |
| Branch-level stock data | **Partially demonstrated** | Seeded stock per branch |
| Real authentication | **Not implemented** | No login, session, or password verification |
| Role-based authorization | **Not implemented** | Cashier/manager selector changes UI behavior only |
| User/employee management | **Documented only** | Commercial capability; absent from demo |
| Permissions/roles | **Documented only** | Commercial capability; absent from demo |
| Tenant isolation | **Not implemented** | No server or enforced tenancy boundary |

## Operations and Platform

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Dashboard KPIs | **Demonstrated** | Sales, basket, repairs, drawer, low stock |
| Reports module | **Documented only** | Commercial capability; no report screen |
| Backups and recovery | **Documented only** | Commercial capability; absent from demo |
| Device pairing | **Documented only** | Commercial capability; absent from demo |
| Commercial licensing | **Documented only** | Commercial capability; absent from demo |
| Installments | **Documented only** | Commercial capability; absent from demo |
| Payroll/HR | **Documented only** | Commercial capability; absent from demo |
| Commercial runtime and deployment | **Documented only** | Private product internals; demo is static |
| Hardware ESC/POS printing | **Simulated** | Browser print preview only |
| QR/barcode generation | **Simulated** | Icons/CSS stripes; not scannable encoders |
| Offline installation | **Not implemented** | No service worker; static files only |

---

## Test Coverage Snapshot

| Area | Unit | E2E |
| --- | --- | --- |
| Cart/trade-in arithmetic | 3 tests | Checkout journey |
| IMEI/stock guards | 3 tests | Warranty lookup journey |
| Idempotency | 1 test | Checkout journey |
| Split payment/change | 2 tests | Checkout journey |
| Sale stock/IMEI transition | 1 test | Checkout/warranty journeys |
| Repair lifecycle/restitution | 2 tests | Repair sticker journey |
| Shift variance | 4 tests | Shifts journey |
| Treasury transfers | 3 tests | Finance journey |
| Reset integrity | 1 test | Not directly asserted in E2E |
| Responsive overflow | — | Journey 1 checks 7 routes × 4 viewports |

The unit suite re-declares domain formulas and asserts seed invariants; it does not import or call
`StoreProvider` actions. The E2E suite is the primary integration check.

---

## Explicit Non-Claims

The demo does **not** provide:

- a production POS;
- real payment processing;
- real inventory or customer records;
- real authentication or authorization;
- real device pairing or licensing;
- real printer/scanner integration;
- a replacement for the commercial Mobile Store POS application.
