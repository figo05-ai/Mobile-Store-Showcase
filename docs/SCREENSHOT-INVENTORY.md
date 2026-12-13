# Screenshot Inventory

For captioned, grouped images, see the [Screenshot Gallery](SCREENSHOT-GALLERY.md).

## Organization

| Directory | Contents | Interface |
| --- | --- | --- |
| `assets/screenshots/` | Seven preserved production screenshots | Commercial product UI (older SMARTPOS build) |
| `assets/screenshots/demo/` | Desktop and mobile screenshots of the Next.js virtual twin | Independent interactive demo |

The two sets are deliberately kept in separate directories and labeled separately in the README.

---

## Production UI Screenshots

These files are unchanged from the existing repository. They were captured from an earlier development/test build of the commercial interface, not from the Next.js demo.

| File | Dimensions | Provenance | Review status |
| --- | --- | --- | --- |
| `01-dashboard.jpg` | 1214 × 835 | Original public showcase | Reviewed visually; no customer/employee names or live identifiers visible |
| `02-sales-invoices.jpg` | 1291 × 880 | Original public showcase | Reviewed; customer/invoice fields are blank; table is partially cropped |
| `03-inventory.jpg` | 1075 × 748 | Original public showcase | Reviewed; generic sample product/price data |
| `04-product-management.jpg` | 1293 × 889 | Original public showcase | Reviewed; generic sample product form |
| `05-sales-returns.jpg` | 1048 × 639 | Original public showcase | Reviewed; sample return amount, no customer identity |
| `06-shifts.jpg` | 1189 × 455 | Original public showcase | Reviewed; cashier field is blank |
| `07-navigation.jpg` | 1292 × 806 | Original public showcase | Reviewed; navigation and sample product list |

**Metadata:** the seven JPEGs contain no EXIF metadata (verified with an image metadata read). They retain JFIF density headers only.

**Branding disclosure:** some images show the earlier **SMARTPOS** identity. The README states this explicitly. They are not presented as current demo screenshots.

**Privacy conclusion:** no customer names, phone numbers, employee identities, credentials, or live transaction records were visible in the reviewed images. They remain production-interface documentation, not synthetic demo captures.

---

## Interactive Demo Screenshots

Generated with Playwright against the rebuilt static export.

### Desktop

| File | Viewport | Screen | Synthetic-data review |
| --- | --- | --- | --- |
| `demo/desktop-01-dashboard.png` | 1440 × 900 | Dashboard | Reviewed; fictional branch/cashier/sales |
| `demo/desktop-02-pos-terminal.png` | 1440 × 900 | POS terminal | Reviewed; synthetic IMEIs/products |
| `demo/desktop-03-checkout-modal.png` | 1440 × 900 | Checkout | Reviewed; sample payment values |
| `demo/desktop-04-thermal-receipt.png` | 1440 × 900 | Receipt preview | Reviewed; simulated QR visual |
| `demo/desktop-05-warranty-lookup.png` | 1440 × 900 | Warranty lookup | Reviewed; synthetic customer/IMEI |
| `demo/desktop-06-repair-label.png` | 1440 × 900 | Repair sticker | Reviewed; synthetic phone/name; CSS barcode |
| `demo/desktop-07-shifts-reconciliation.png` | 1440 × 900 | Shift reconciliation | Reviewed; fictional cashier/shift |
| `demo/desktop-08-treasury-finance.png` | 1440 × 900 | Treasury | Reviewed; synthetic balances |
| `demo/desktop-09-architecture.png` | 1440 × 900 | Architecture | Reviewed; descriptive content only |

### Mobile

| File | Viewport | Screen | Review status |
| --- | --- | --- | --- |
| `demo/mobile-01-dashboard.png` | 390 × 844 | Dashboard | New capture after responsive fix; reviewed |
| `demo/mobile-02-pos-terminal.png` | 390 × 844 | POS terminal | New capture; reviewed |
| `demo/mobile-03-checkout-modal.png` | 390 × 844 | Checkout | New capture; reviewed |
| `demo/mobile-04-thermal-receipt.png` | 390 × 844 | Receipt | New capture; reviewed |
| `demo/mobile-05-warranty-lookup.png` | 390 × 844 | Warranty | New capture; reviewed |
| `demo/mobile-06-repair-label.png` | 390 × 844 | Repair sticker | New capture; reviewed |
| `demo/mobile-07-shifts-reconciliation.png` | 390 × 844 | Shifts | New capture; reviewed |
| `demo/mobile-08-treasury-finance.png` | 390 × 844 | Treasury | New capture; reviewed |
| `demo/mobile-09-architecture.png` | 390 × 844 | Architecture | New capture; reviewed |

**Old mobile captures:** the previous `mobile-*.png` set showed horizontal clipping at 390px. Those files were not copied into this repository. The screenshots above were regenerated after the header and finance-row fixes and after the E2E responsive guard passed at 390, 768, 1024, and 1440px.

---

## Provenance and Regeneration

- Production screenshots: inherited unchanged from the existing public repository; no re-encoding or editing in this phase.
- Demo screenshots: produced by `npm run test:e2e` against a freshly built `out/` directory.
- Demo data: all names, phone numbers, IMEIs, products, orders, repairs, balances, and identifiers are synthetic seed data from `demo/src/data/seedData.ts`.
- No production screenshots are mixed into `assets/screenshots/demo/`, and no demo screenshots are placed among the production images.

## Review Rules

1. Do not add a screenshot that contains a real customer, employee, phone number, passcode, address, serial number, or live financial record.
2. Do not present a simulated receipt, QR code, barcode, or scanner as real hardware output.
3. Do not replace the production set with demo captures; keep the labels explicit.
4. Re-capture mobile screenshots after any layout change and re-run the four-viewport overflow check.
5. Keep the mobile set out of publication if it clips or hides primary controls.
