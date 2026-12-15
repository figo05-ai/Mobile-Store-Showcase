# Data Flow

This document follows the actual client-side state transitions in `demo/src/context/StoreContext.tsx`.
There is no server, database, queue, or background worker. Every mutation is an in-memory React state
update followed by a best-effort `localStorage` write.

## 1. State boundary

```mermaid
flowchart LR
    Page[Route component] -->|calls action| Store[StoreProvider]
    Store -->|validates + computes| Next[Next StoreState snapshot]
    Next -->|persistState| React[React state]
    Next -->|JSON.stringify| LS[(localStorage)]
    React -->|useStore| Page
```

All pages read the same `StoreState`. A sale therefore updates the dashboard, inventory, shifts, and
treasury views without a separate synchronization step.

## 2. Sales workflow

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant POS as /pos
    participant Store as StoreProvider
    participant LS as localStorage

    Cashier->>POS: Search or scan a product
    POS->>Store: addToCart(product, optional IMEI)
    alt stock or IMEI invalid
        Store-->>POS: alert, no state change
    else valid
        Store->>LS: persist cart snapshot
    end

    Cashier->>POS: Open checkout
    POS->>Store: completeCheckout(payment, idempotencyKey)
    alt duplicate key or underpaid
        Store-->>POS: throw Error
    else valid
        Store->>Store: create Sale and SaleItems
        Store->>Store: decrement branch stock
        Store->>Store: mark selected IMEIs sold and set warranty end
        Store->>Store: add treasury transactions
        Store->>Store: update active shift totals
        Store->>Store: append activity log and clear cart
        Store->>LS: persist full snapshot
        Store-->>POS: Sale
        POS-->>Cashier: Thermal receipt preview
    end
```

### Cart calculations

| Value | Formula / rule |
|---|---|
| Line subtotal | `price × quantity − discount`; line `discount` is fixed at `0` in the current UI |
| Cart subtotal | Σ line subtotals |
| Net payable | `max(0, subtotal − invoiceDiscount − tradeInAmount)`; `invoiceDiscount` is fixed at `0` in the current UI |
| Change | `max(0, cashPaid − (netPayable − cardPaid))` |
| Cash retained | `netPayable − cardPaid` |
| Card retained | `cardPaid` |
| Stored tax | `tax_amount: 0`; the POS displays VAT as included in the price |

### Validations

- Serialized products require an available, unselected IMEI in the current branch.
- Bulk quantities cannot exceed branch stock.
- Removing/clearing cart lines requires the manager PIN when the current role is `cashier`.
- Checkout rejects an empty cart, an underpayment, or a duplicate idempotency key.
- There is no invoice-discount or line-discount input; checkout exposes trade-in credit only.
- The checkout modal generates `idem-<random>-<timestamp>` when it opens; processed keys are stored in
  `processedCheckoutKeys`.

### State changes on success

| State slice | Change |
|---|---|
| `sales` | New completed sale prepended |
| `products` | Sold quantities subtracted from the selected branch |
| `imeis` | Selected serials become `sold`, with invoice, sale date, warranty end, customer name |
| `treasuries` | Cash drawer receives cash retained; bank treasury receives card amount |
| `treasuryTransactions` | Cash and/or card deposit entries; metadata uses the main-branch drawer record even when another branch is selected |
| `shifts` | Active shift cash/card totals and expected closing cash updated |
| `processedCheckoutKeys` | Idempotency key appended |
| `cart` | Cleared |
| `activityLogs` | Sale entry appended |

There is no refund workflow. `Sale.status` includes `refunded`, but no action sets it.

## 3. Inventory and IMEI workflow

```mermaid
stateDiagram-v2
    [*] --> available: registerNewImei / seed
    available --> sold: checkout with selected IMEI
    sold --> [*]
```

- `ImeiStatus` also defines `in_repair` and `damaged`, but the current UI does not transition serials
  into those states.
- `registerNewImei(productId, optionalSerial)` creates an `available` IMEI for the selected branch,
  increments branch stock by one, and uses `PUR-2026-MANUAL` as the purchase reference.
- Duplicate serial uniqueness is **not** enforced by `registerNewImei`; it accepts a caller-provided
  value as-is. This is a demo limitation.
- `checkWarranty(imei)` looks up an exact serial and computes:
  - `daysRemaining = ceil((warrantyEnd − now) / 1 day)`;
  - expired when `daysRemaining <= 0`;
  - an item without `warranty_end_date` is returned as found and not expired.
- The inventory page is read-only for product records; only serial registration mutates stock.

## 4. Repair workflow

```mermaid
stateDiagram-v2
    [*] --> received: createRepairTicket
    received --> in_progress: UI action
    in_progress --> ready_for_delivery: UI action
    ready_for_delivery --> delivered: UI action + collect remaining
    received --> cancelled: UI action
    in_progress --> cancelled: UI action
    ready_for_delivery --> cancelled: UI action
    delivered --> [*]
    cancelled --> [*]
```

`diagnosed` exists in the `RepairStatus` union, but the current UI exposes neither a transition into it
nor a filter pill for it. The reachable UI path is
`received → in_progress → ready_for_delivery → delivered`, plus cancellation before delivery.

### Ticket creation

- Generates a ticket number such as `REP-200045`.
- Starts at `received`.
- Sets `final_cost = estimated_cost + labor_cost`.
- A deposit, when present, is added to the branch cash drawer, posted as a repair deposit transaction,
  and added to the active shift's `repair_deposits_total` and expected cash.

### Spare parts

`addSparePartToRepair(ticketId, productId, quantity)`:

1. Rejects the request if branch stock is insufficient.
2. Deducts stock from the repair branch.
3. Appends a `RepairPartUsed` line.
4. Adds `selling_price × quantity` to `parts_cost`.
5. Recalculates `final_cost = estimated_cost + labor_cost + parts_cost`.

### Cancellation

Cancelling a non-cancelled ticket restores the first recorded allocation per product to the branch
stock. If the same part was allocated more than once, the later allocations are not restored — a
known demo limitation. Cancellation does not reverse a deposit or create a refund entry.

### Delivery

Delivering a ticket collects `max(0, final_cost − deposit_paid)` into the branch cash drawer, posts a
repair collection transaction (using the main-branch drawer metadata), and adds the amount to the
active shift's `repair_collections_total`.

The provider accepts any `RepairStatus` passed directly to `updateRepairStatus`; transition ordering is
enforced by the page UI, not by a server-side state machine.

## 5. Cashier shifts

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant Shift as /shifts
    participant Store as StoreProvider
    participant LS as localStorage

    Cashier->>Shift: Open shift with opening float
    Shift->>Store: openShift(cashierName, openingCash)
    Store->>Store: create open Shift
    Store->>Store: set branch cash drawer balance = openingCash
    Store->>Store: append opening-float transaction
    Store->>LS: persist snapshot

    Note over Store: Sales, repair deposits/collections,<br/>and drawer expenses update shift totals.

    Cashier->>Shift: Close shift with physical count
    Shift->>Store: closeShift(shiftId, actualCash)
    Store->>Store: variance = actualCash - expected_closing_cash
    Store->>Store: mark shift closed + store notes
    Store->>LS: persist snapshot
```

| Value | Formula |
|---|---|
| Expected closing cash | `opening_cash + cash_sales_total + repair_deposits_total + repair_collections_total − expenses_total` |
| Variance | `actual_closing_cash − expected_closing_cash` |
| Negative variance | Cash deficit (`عجز`) |
| Zero variance | Exact match |
| Positive variance | Cash surplus (`زيادة`) |

Opening a shift **replaces** the branch drawer balance with the opening float rather than adding to it.
Its opening-float ledger entry uses the main-branch drawer metadata even when another branch is
selected. Closing a shift records the variance but does not move cash or adjust the treasury balance.
These are demo behaviors, not accounting controls.

## 6. Treasury and expenses

```mermaid
flowchart TD
    Start[Finance action] --> Kind{Action}
    Kind -->|Transfer| ValidateT{Source != destination<br/>amount > 0<br/>source balance sufficient}
    ValidateT -- No --> Reject[Throw error; no state change]
    ValidateT -- Yes --> Move[Decrease source, increase destination]
    Move --> TwoTx[Append transfer_out and transfer_in]
    Kind -->|Expense| ValidateE{Amount > 0<br/>treasury exists<br/>balance sufficient}
    ValidateE -- No --> Reject
    ValidateE -- Yes --> Deduct[Decrease treasury]
    Deduct --> Expense[Append Expense + withdrawal transaction]
    Expense --> Drawer{Paid from cash drawer<br/>and shift open?}
    Drawer -- Yes --> Shift[Increase expenses_total and recalculate expected cash]
    Drawer -- No --> Done[Persist snapshot]
    TwoTx --> Done
    Shift --> Done
```

- Transfers create two ledger entries and update both treasury balances.
- Expenses deduct the selected treasury and create an expense record.
- A drawer expense during an open shift also updates the shift's `expenses_total` and expected cash.
  If the selected treasury belongs to a different branch than the selected branch, the active shift
  of the selected branch is still the one updated — a known demo limitation.
- There are no accounting reports, bank reconciliation, or approval workflow.

## 7. Dashboard derivation

The dashboard computes its KPIs from shared state on each render:

| KPI | Derivation |
|---|---|
| Branch sales | Σ `total_amount` for sales in the selected branch |
| Sales count | Number of branch sales |
| Average basket | `round(branchSales / salesCount)` |
| Low-stock products | Branch stock ≤ product reorder point |
| Active repairs | Branch repairs not `delivered` or `cancelled` |
| Drawer balance | Cash-drawer treasury for the branch |
| Recent invoices | Latest branch sales |

No KPI is stored separately, so a checkout immediately changes the dashboard.

## 8. Persistence, reset, and hydration

- `persistState(next)` is called by every action.
- The key is `mobile_store_demo_v1`.
- On mount, a version match hydrates the stored snapshot; a mismatch or missing key writes the seed.
- If storage throws, the demo continues in memory and logs a warning.
- `resetDemoState()` removes the key and restores `INITIAL_STATE`.
- There is no cross-tab synchronization, server sync, or migration beyond the version check.

## 9. Cross-module effects

| Action | Cart | Stock | IMEI | Sales | Repairs | Shifts | Treasury | Activity |
|---|---|---|---|---|---|---|---|---|
| Add/edit cart | ✓ | | | | | | | |
| Checkout | clears | ✓ | ✓ | ✓ | | ✓ | ✓ | ✓ |
| Register IMEI | | ✓ | ✓ | | | | | |
| Create repair | | | | | ✓ | ✓* | ✓* | ✓ |
| Add part | | ✓ | | | ✓ | | | ✓ |
| Cancel repair | | ✓ | | | ✓ | | | ✓ |
| Deliver repair | | | | | ✓ | ✓ | ✓ | ✓ |
| Open shift | | | | | | ✓ | ✓ | ✓ |
| Close shift | | | | | | ✓ | | ✓ |
| Transfer | | | | | | | ✓ | ✓ |
| Expense | | | | | | ✓* | ✓ | ✓ |

`*` only when a deposit, drawer expense, or active shift applies.

## 10. Invariants and limitations

- State is immutable at the action boundary; each action builds a new snapshot.
- There is no transaction rollback beyond "validate before mutate".
- `localStorage` is user-controlled and can be edited or cleared.
- Duplicate IMEI registration is not prevented.
- Cart contents are not reset when the branch selector changes.
- Invoice and line discounts are fixed at `0`; checkout exposes trade-in credit only.
- Sales, repair deposits/collections, and shift-opening ledger entries use the main-branch drawer
  metadata even when another branch is selected; balances still post to the selected branch.
- Duplicate part allocations are only partially restored on repair cancellation.
- A sale completed without an open shift is attached to the seeded shift `shift-1042`.
- The manager PIN is a client-side simulation and does not protect the data.
- The repair status machine is UI-enforced, not provider-enforced.
- No refunds, purchasing, transfers between branches, installments, payroll, or accounting reports.
