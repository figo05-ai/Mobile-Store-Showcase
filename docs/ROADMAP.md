# Roadmap

This roadmap describes the current baseline and possible follow-ups. It is not a schedule, a promise,
or a claim that any item is in progress.

## 1. Current baseline

Implemented and validated in the current release:

- seven static App Router routes with Arabic RTL shell;
- dashboard KPIs derived from shared state;
- POS search, category filters, barcode simulation, cart editing, IMEI selection, manager PIN gate,
  cash/card/split checkout, and receipt preview;
- inventory, IMEI registration, and warranty lookup;
- repair intake, UI status transitions, spare-part allocation, cancellation restitution (first
  allocation per product), delivery collection, and sticker preview;
- open/close cashier shifts with expected-cash and variance calculations;
- three treasuries, internal transfers, expenses, and transaction ledger;
- deterministic reset and `localStorage` persistence;
- 20 unit tests, 14 Playwright runs, responsive overflow guard, and static export.

## 2. Suggested improvements

### Reliability and correctness

- Add a duplicate-IMEI uniqueness guard and a clear validation error.
- Reset or reconcile the cart when the selected branch changes.
- Enforce the repair state machine inside the provider, not only in the page UI.
- Decide whether `diagnosed` should be a real transition or remove it from the model.
- Restore every duplicate part allocation when a repair is cancelled.
- Derive branch-specific drawer metadata for sales, repair collections, and shift-opening ledger
  entries instead of using the main-branch record.
- Add an error boundary and route-level fallback UI.

### Dependency and platform

- Upgrade from Next.js 14.2.24 to a patched supported major, then re-run build, E2E, responsive, and
  static-export checks.
- Review dependency advisories before each release.
- Add a documented `basePath` build if subpath hosting is required.

### Product depth

- Add a sales-return/refund workflow using the existing `refunded` sale status.
- Add invoice history and search.
- Add branch transfer and stock-adjustment workflows.
- Add purchasing/supplier receiving.
- Add a repair diagnosis step and technician notes history.
- Add report/export views for sales, repairs, and treasury.
- Add optional English localization with a typed catalogue.

### Quality

- Add axe or another automated accessibility check.
- Add visual-regression snapshots for the seven routes at desktop and mobile.
- Add cross-browser Playwright projects.
- Add a service worker only if offline installation becomes a real requirement.

## 3. Deferred or explicitly excluded

These are not part of the showcase and are not planned as demo features:

- production authentication, sessions, roles, or server-side authorization;
- a backend, database, ORM, migrations, or multi-tenant isolation;
- real payment processing, refunds through a gateway, or settlement;
- hardware ESC/POS printing, barcode scanners, or cash drawers;
- real device licensing, activation, or update delivery;
- payroll, HR, installments, purchasing, backups, or disaster recovery;
- production customer, employee, or financial data;
- a replacement for the licensed commercial product.

## 4. Upgrade note

The pinned Next.js 14 release has a critical audit finding with 33 advisories. The static export does
not execute the affected server paths, but an upgrade is the correct long-term remediation. Any
upgrade must be treated as an application change with its own validation, not as a documentation-only
edit.
