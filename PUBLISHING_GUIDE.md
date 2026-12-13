# Public Showcase Publishing Guide

**Current state:** published as a public GitHub repository and a static Vercel deployment.

| Item | Value |
|---|---|
| Repository | <https://github.com/figo05-ai/Mobile-Store-Showcase> |
| Live demo | <https://mobile-store-showcase.vercel.app> |
| Deployment model | Static Next.js export on Vercel |
| Application root | `demo/` |
| Backend | None |

The commercial Mobile Store POS application and its source are not included in this repository.

---

## 1. What the Repository Contains

### Commercial product presentation

- `README.md` — product overview, capabilities, technology summary, and boundaries.
- `assets/screenshots/` — seven preserved production-interface screenshots from an earlier
  SMARTPOS build.
- High-level public descriptions only; no commercial source code or internal architecture.

### Independent interactive demo

- `demo/` — Next.js/React virtual-twin source.
- `demo/public/fonts/` — Cairo regular/bold fonts plus the SIL OFL 1.1 text.
- `assets/screenshots/demo/` — desktop and mobile screenshots of the virtual twin.
- `docs/` — architecture, data flow, decisions, development guide, feature matrix, roadmap,
  security, validation, and screenshot documentation.

### What is never included

- Commercial Laravel source, migrations, models, services, or Filament resources.
- Private production repository content.
- `private_security/`, `MobileStore.zip`, `analysis_outputs/`, raw schema dictionaries, or internal
  audit tooling.
- `.env` files, credentials, API keys, license private keys, database dumps, or customer records.
- Compiled installers, update packages, or internal deployment scripts.
- `node_modules/`, `.next/`, `out/`, `test-results/`, Playwright reports, or local caches.

---

## 2. Build the Demo Cleanly

From the repository root:

```bash
cd demo
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Expected evidence:

- 20 unit tests pass.
- `out/index.html` exists.
- `out/pos/index.html`, `out/inventory/index.html`, `out/repairs/index.html`,
  `out/shifts/index.html`, `out/finance/index.html`, and `out/architecture/index.html` exist.
- not-found/404 output exists.
- Cairo fonts and `_next` assets resolve.
- No console errors or failed asset requests.

Browser checks:

```bash
npx serve out -l 3000
```

Verify at 390, 768, 1024, and 1440 px:

- no horizontal page overflow;
- navigation and dialogs are keyboard reachable;
- no clipped primary controls;
- receipt and sticker previews open and close;
- reset returns the seed state.

Optionally run:

```bash
npm run test:e2e
```

This starts its own static server on port 3088.

---

## 3. Hosting

### Current deployment

| Setting | Value |
|---|---|
| Host | Vercel |
| Project | `mobile-store-showcase` |
| Root directory | `demo` |
| Framework | Next.js |
| Node.js | 22.x |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | Next.js default static export (`out`) |
| Runtime | Static only; no serverless application functions |

The demo is served at the domain root because exported HTML references `/_next/...`.

### GitHub Pages or subpath hosting

Do **not** publish the current export under
`https://<user>.github.io/Mobile-Store-Showcase/` without a rebuild. The root-relative asset paths will
404.

If a subpath is required, update `demo/next.config.mjs` with the appropriate `basePath` and
`assetPrefix`, rebuild, and re-run the browser checks.

### Other static hosts

Use a root-domain static host with:

| Setting | Value |
|---|---|
| Root directory | `demo` |
| Framework | Next.js (or static/other with an explicit output directory) |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `out` |

---

## 4. Source vs Static Release

Two publication options are supportable:

### Option A — source plus documentation (current)

Commit `demo/` source, public fonts/license, docs, and screenshots. Do **not** commit `out/`. Let the
host build the demo.

### Option B — static release asset

Attach a clean `mobile-store-demo-static.zip` containing only the contents of `out/` to a GitHub
Release. Do not attach `MobileDemo.zip`; it contains `.next`, test results, and historical packaging.

A release may include both: source in the repository and a static ZIP as an asset. The ZIP must be
regenerated from the current source, not reused from an audit workspace.

---

## 5. Screenshot Rules

- Keep production-interface screenshots in `assets/screenshots/`.
- Keep virtual-twin screenshots in `assets/screenshots/demo/`.
- Do not mix them without visible captions.
- Do not publish screenshots containing real customer/employee data, credentials, license screens,
  private paths, or live financial records.
- Production images show the older SMARTPOS branding; keep the disclosure in the README.
- Mobile demo screenshots must come from a post-fix build. The old clipped set must stay excluded.
- Review any screenshot added later before publication.
- Update [Screenshot Gallery](docs/SCREENSHOT-GALLERY.md) and
  [Screenshot Inventory](docs/SCREENSHOT-INVENTORY.md) together.

---

## 6. Font License

The Cairo TTFs carry SIL Open Font License 1.1 metadata:

- Copyright 2009 The Cairo Project Authors
- License URL: <http://scripts.sil.org/OFL>
- `demo/public/fonts/OFL.txt` contains the license text.

Do not remove `OFL.txt` while redistributing the fonts. If the font files are replaced, re-verify their
license metadata.

---

## 7. Security Checklist Before Publication

Run this scan against the repository and confirm no matches are reportable:

```bash
grep -RIn --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=out \
  -E 'BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-' .
```

Also verify:

- no `.env`, `.pem`, `.key`, `.p12`, `.sql`, `.sqlite`, or `.db` files;
- no production hostnames or private IP addresses;
- no real phone numbers or customer names;
- no `private_security/` or `MobileStore.zip`;
- no internal audit or schema dumps;
- no `node_modules`, `.next`, `out`, `test-results`, or coverage directories staged;
- no commercial Laravel source;
- no license keys or license-generation scripts;
- no open-source license file was added to the repository without owner approval.

The dependency audit is **not clean**: `npm audit` reports one critical Next.js 14 package finding with
33 advisories. The static export does not execute the affected server paths, but the risk must be
disclosed and the framework upgraded in a separate application change.

---

## 8. Git Release Checklist

1. Confirm the branch and inspect `git status`.
2. Confirm the existing production screenshots are unchanged.
3. Review `git diff` for documentation accuracy and accidental files.
4. Confirm the demo `.gitignore` excludes build/test artifacts.
5. Run lint, typecheck, unit tests, E2E, build, and browser checks.
6. Stage only intended documentation and source changes.
7. Never stage untracked private security reports or local environment files.
8. Commit normally; never force-push, reset, or rewrite history.
9. Verify remote `main` after pushing.
10. If Vercel triggers a documentation-only deployment, verify it reaches Ready without changing
    project settings.

---

## 9. Known Release Notes

- The commercial publication boundary is documented in the README and security overview.
- `npm audit` is **not clean**: 1 critical Next.js 14 package finding with 33 advisories. The affected
  server/dev/image/middleware/Server Action paths are absent from the static export; any server-based
  deployment requires a patched major.
- The demo must be hosted at a root path unless a base path is configured.
- The commercial source and private security material must remain excluded.
- The live demo is frontend-only and contains synthetic data.
