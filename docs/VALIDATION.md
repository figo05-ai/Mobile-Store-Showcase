# Validation

Fresh validation of the current release. Results are from the local static export and the
public deployment, not copied from earlier reports.

## Environment

| Item | Value |
|---|---|
| OS | Linux |
| Node.js | 22.22.1 |
| npm | 11.13.0 (used for `npm ci`) |
| Next.js | 14.2.24 |
| Vitest | 4.1.12 |
| Playwright | 1.65.1 |
| Viewports | 390×844, 768×1024, 1024×768, 1440×900 |

## Command results

| Step | Command | Result |
|---|---|---|
| Clean install | `npm ci` | Pass — 489 packages |
| Lint | `npm run lint` | Pass — no errors |
| Type check | `npm run typecheck` | Pass |
| Unit tests | `npm test` | **20/20 passed** |
| E2E | `npm run test:e2e` | **14/14 passed** (7 journeys × 2 projects) |
| Build | `npm run build` | Pass — all seven application routes plus not-found output |
| Dependency audit | `npm audit` | **1 critical**, 33 advisories (Next.js 14.2.24) |

### Build output

```text
Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /architecture
├ ○ /finance
├ ○ /inventory
├ ○ /pos
├ ○ /repairs
└ ○ /shifts
```

All seven application routes plus not-found/404 output are generated. The export is static; there is
no server runtime.

The 20 Vitest assertions re-declare arithmetic formulas and seed invariants; they do not import or
call `StoreProvider` actions. The 14 Playwright runs exercise the real UI and provider behavior.

## E2E coverage

Each journey runs on desktop 1440×900 and mobile 390×844:

1. shell navigation, Arabic RTL, and a 7-route × 4-viewport overflow guard;
2. POS checkout and thermal receipt;
3. serialized inventory and warranty lookup;
4. repair workshop and diagnostic sticker;
5. cashier shifts and reconciliation;
6. multi-treasury and financial movements;
7. architecture/engineering page.

## Browser runtime check

Against `serve out`:

| Check | Result |
|---|---|
| Seven routes at 390 px | HTTP 200, zero horizontal overflow |
| Seven routes at 1440 px | HTTP 200, zero horizontal overflow |
| Cairo font | Loaded |
| Console errors | None |
| Page errors | None |
| Failed responses | None |

## Live deployment check

| Route | Status |
|---|---:|
| `/` | 200 |
| `/pos/` | 200 |
| `/inventory/` | 200 |
| `/repairs/` | 200 |
| `/shifts/` | 200 |
| `/finance/` | 200 |
| `/architecture/` | 200 |

Live security headers include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`X-XSS-Protection: 1; mode=block`, and HSTS. No Content-Security-Policy is configured.

## Dependency audit

`npm audit` reports one critical package finding for the pinned Next.js 14.2.24 release, with 33
advisories. The affected server, middleware, image optimizer, RSC/cache, rewrite, and Server Action
paths are not executed by this static export. The package remains a residual governance risk; an
upgrade to a patched supported major is recommended as a separate application change.

## Known gaps

- No cross-browser Playwright projects; Chromium only.
- No axe or formal WCAG audit.
- No visual-regression suite.
- Unit tests cover domain formulas and invariants, not every provider action.
- The audit is not clean.
