# Development Guide

This guide covers local setup, commands, validation, and troubleshooting for the independent demo in
`demo/`.

## 1. Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 18.17+ (validated with 22.22.1) |
| npm | 10+ (validated with 11.13.0) |
| Browser | Current Chromium for Playwright checks |
| OS | Any OS that can run Node.js; no Windows services or commercial runtime required |

The demo has no database, backend, environment secrets, or hardware dependencies.

## 2. Repository layout

```text
Mobile-Store-Showcase/
├── demo/                 # Next.js interactive demo
│   ├── src/app/          # seven App Router routes + layout
│   ├── src/components/   # shell, POS, repairs, UI primitives
│   ├── src/context/      # StoreProvider state boundary
│   ├── src/data/         # deterministic synthetic seed
│   ├── src/tests/        # Vitest + Playwright
│   ├── public/fonts/     # local Cairo font + OFL
│   └── next.config.mjs   # static export
├── assets/screenshots/   # approved product and demo images
├── docs/                 # architecture, data flow, decisions, guides
├── README.md
└── PUBLISHING_GUIDE.md
```

## 3. Install

From the repository root:

```bash
cd demo
npm ci
```

`npm ci` installs from `package-lock.json`. Do not commit `node_modules/`, `.next/`, `out/`, test
results, or coverage output.

## 4. Environment requirements

None. The demo does not read environment variables and makes no runtime network calls for application
data.

- Do not create or commit `.env` files for the demo.
- If a local `.env.local` exists for tooling, it is ignored and must remain untracked.
- Fonts are local; there is no Google Fonts or CDN dependency.

## 5. Development commands

| Command | Purpose |
|---|---|
| `npm run dev` | Next.js development server at <http://localhost:3000> |
| `npm run lint` | ESLint 9 flat config |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest domain suite |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:e2e` | Playwright against the static export |
| `npm run build` | Static export to `out/` |
| `npm start` | Not used for the static preview; use `npx serve out` after a build |

For a production-like preview:

```bash
npm run build
npx serve out -l 3000
```

## 6. Testing

### Unit tests

```bash
cd demo
npm test
```

Vitest asserts cart arithmetic, trade-in arithmetic, stock/IMEI guards, idempotency key handling,
split payments and change, sale stock/IMEI transitions, repair costing and restitution, shift
variance, treasury transfers, and reset integrity. These assertions re-declare the formulas and seed
invariants; they do not import or call `StoreProvider` actions. Provider behavior is exercised by the
Playwright journeys.

### End-to-end tests

```bash
cd demo
npm run build
npm run test:e2e
```

Playwright starts `serve out` on port `3088` and runs seven journeys against desktop (1440×900) and
mobile (390×844) projects:

1. shell navigation, Arabic RTL, and a 7-route × 4-viewport overflow guard;
2. POS checkout and thermal receipt;
3. serialized inventory and warranty lookup;
4. repair workshop and diagnostic sticker;
5. cashier shifts and reconciliation;
6. multi-treasury and financial movements;
7. architecture/engineering page.

If Playwright browsers are missing:

```bash
npx playwright install chromium
```

Test screenshots are written to `demo/screenshots/`, which is gitignored.

## 7. Build and static export

```bash
cd demo
npm run build
```

Expected output:

- `out/index.html`;
- `out/pos/index.html`, `out/inventory/index.html`, `out/repairs/index.html`,
  `out/shifts/index.html`, `out/finance/index.html`, `out/architecture/index.html`;
- not-found/404 output;
- `out/_next/` assets and local Cairo fonts.

The build must generate all seven application routes plus not-found output. The export is
root-relative and must be served at a domain root unless `basePath` and `assetPrefix` are configured
in `next.config.mjs` and the build is regenerated.

## 8. Browser verification checklist

Before publishing a change:

- open all seven routes at 390, 768, 1024, and 1440 px;
- confirm zero horizontal page overflow;
- confirm no console errors, page errors, or failed asset requests;
- confirm the Cairo font loads;
- add a product, select an IMEI, complete checkout, and open the receipt;
- run warranty lookup with a seeded IMEI;
- create/advance a repair and open the sticker;
- open/close a shift and inspect variance;
- transfer treasury funds and log an expense;
- reset the demo and confirm the seed state returns.

## 9. Troubleshooting

| Symptom | Cause / resolution |
|---|---|
| `EADDRINUSE` on 3000 | Another dev server is running; stop it or use `npm run dev -- -p 3001` |
| E2E server fails on 3088 | Free the port or stop a stale `serve out` process |
| Blank page after opening `out/index.html` via `file://` | Serve the export over HTTP; client routing and root-relative assets require a server |
| Assets 404 under a subpath | Configure `basePath`/`assetPrefix` and rebuild; the default export expects domain root |
| State looks stale | Use **إعادة ضبط البيانات**, or clear `mobile_store_demo_v1` in DevTools → Application → Local Storage |
| Audio does not play | Browsers require a user gesture before Web Audio; use the audio toggle after interacting |
| Playwright cannot launch | Run `npx playwright install chromium` |
| `npm audit` reports a critical finding | Expected with the pinned Next.js 14.2.24; see [Security Overview](SECURITY-OVERVIEW.md) |
| Build cache behaves unexpectedly | Remove `.next/` and `out/`, then rebuild |

## 10. Documentation-only changes

Documentation changes should not modify `demo/src`, `package.json`, `package-lock.json`,
`next.config.mjs`, `vercel.json`, screenshots, or generated assets. Validate links and Mermaid blocks,
then re-run the application checks only if application code changed.
