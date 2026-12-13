# Public Showcase Publishing Guide

**Current state:** local release candidate. Nothing in this phase has been committed, pushed, released, or deployed.

This guide describes how to publish the showcase later, after owner and company approval.

---

## 1. What the Repository Contains

### Commercial product presentation

- `README.md` — product overview, high-level capabilities, technology summary, boundaries.
- `assets/screenshots/` — seven preserved production UI screenshots from an earlier SMARTPOS build.
- Product descriptions and architecture summaries at a public level.

### Independent interactive demo

- `demo/` — Next.js/React virtual-twin source.
- `demo/public/fonts/` — Cairo regular/bold fonts plus the SIL OFL 1.1 text.
- `assets/screenshots/demo/` — desktop and mobile screenshots of the virtual twin.
- `docs/DEMO-GUIDE.md`, `docs/DEMO-ARCHITECTURE.md`, `docs/FEATURE-MATRIX.md`, `docs/SCREENSHOT-INVENTORY.md`.

### What is never included

- Commercial Laravel source code, migrations, models, services, or Filament resources.
- Private production repository content.
- `private_security/`, `MobileStore.zip`, `analysis_outputs/`, raw schema dictionaries, or internal audit tooling.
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

Expected release evidence:

- 20 unit tests pass.
- `out/index.html` exists.
- `out/pos/index.html`, `out/inventory/index.html`, `out/repairs/index.html`,
  `out/shifts/index.html`, `out/finance/index.html`, and `out/architecture/index.html` exist.
- 404 output exists.
- Cairo fonts and `_next` assets resolve.
- No console errors or failed asset requests.

Run browser checks before publishing:

```bash
npx serve out -l 3000
```

Verify at 390, 768, 1024, and 1440px:

- no horizontal page overflow;
- navigation and dialogs are keyboard reachable;
- no clipped primary controls;
- receipt/sticker previews open and close;
- reset returns the seed state.

Optionally run:

```bash
npm run test:e2e
```

This starts its own static server on port 3088.

---

## 3. Hosting

### Recommended: root-domain static host

Use Vercel, Netlify, Cloudflare Pages, or another static host with:

| Setting | Value |
| --- | --- |
| Root directory | `demo` |
| Framework | Next.js |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `out` |

The demo must be served at the **domain root** because exported HTML references `/_next/...`.

### GitHub Pages or subpath hosting

Do **not** publish the current export under `https://<user>.github.io/Mobile-Store-Showcase/` without a rebuild. The root-relative asset paths will 404.

If a subpath is required, update `demo/next.config.mjs` with the appropriate `basePath` and `assetPrefix`, rebuild, and re-run the browser checks.

### Vercel configuration

`demo/vercel.json` exists for optional static hosting. Do not create or modify a Vercel project without approval. This repository does not claim a live deployment.

---

## 4. Source vs Static Release

Two publication options are supportable:

### Option A — source plus documentation (recommended for review)

Commit `demo/` source, public fonts/license, docs, and screenshots. Do **not** commit `out/`. Let the host build the demo.

### Option B — static release asset (recommended for offline review)

Attach a clean `mobile-store-demo-static.zip` containing only the contents of `out/` to a GitHub Release. Do not attach `MobileDemo.zip`; it contains `.next`, test results, and historical packaging.

A release may include both: source in the repository and a static ZIP as an asset. The ZIP must be regenerated from the current source, not reused from the audit workspace.

---

## 5. Screenshot Rules

- Keep production screenshots in `assets/screenshots/`.
- Keep virtual-twin screenshots in `assets/screenshots/demo/`.
- Do not mix them without visible captions.
- Do not publish screenshots containing real customer/employee data, credentials, license screens, private paths, or live financial records.
- Production images show the older SMARTPOS branding; keep the disclosure in the README.
- Mobile demo screenshots must come from a post-fix build. The old clipped set must stay excluded.
- Review any screenshot added later before publication.

---

## 6. Font License

The Cairo TTFs carry SIL Open Font License 1.1 metadata:

- Copyright 2009 The Cairo Project Authors
- License URL: <http://scripts.sil.org/OFL>
- `demo/public/fonts/OFL.txt` contains the license text.

Do not remove `OFL.txt` while redistributing the fonts. If the font files are replaced, re-verify their license metadata.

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

---

## 8. Git Release Checklist

1. Confirm the branch and inspect `git status`.
2. Confirm the existing seven production screenshots are unchanged.
3. Review `git diff` for documentation accuracy and accidental files.
4. Confirm the demo `.gitignore` excludes build/test artifacts.
5. Run lint, typecheck, unit tests, E2E, build, and browser checks.
6. Commit the release candidate locally.
7. Request owner/company approval.
8. Push only after approval.
9. Create a GitHub Release and attach a clean static ZIP only if approved.
10. Deploy only with explicit authorization.

No commit, push, release, or deployment was performed in this preparation phase.

---

## 9. Known Release Blockers

- Company publication permission is pending.
- `npm audit` is **not clean**: it reports 1 critical Next.js 14 package finding. The affected server/dev/image/middleware/Server Action paths are absent from the static export. Publication is limited to static files; any server-based deployment requires a patched major.
- The demo must be hosted at a root path unless a base path is configured.
- The commercial source and private security material must remain excluded.
