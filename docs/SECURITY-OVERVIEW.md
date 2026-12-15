# Security Overview

This document covers the independent Next.js demo in `demo/`. It does not describe the commercial
Mobile Store POS application, its server security, its database, or its licensing system.

## 1. Static deployment model

```mermaid
flowchart LR
    User[Browser user] --> Static["Static files<br/>HTML, JS, CSS, fonts"]
    Static --> State[("localStorage<br/>synthetic demo state")]
    Static -.->|"no application requests"| Backend["No backend"]
    Static --> Print["Browser print dialog"]
```

- The site is a Next.js static export.
- There is no Node server, API route, middleware, Server Action, database, queue, or worker at runtime.
- There are no production credentials, secrets, or environment variables required by the demo.
- The only persistence is browser `localStorage`.

## 2. Trust boundary and data classification

| Data | Classification | Notes |
|---|---|---|
| Branches, products, categories | Synthetic | Fictional Egyptian retail fixtures |
| IMEIs and serials | Synthetic | Generated/fictional; not valid commercial identifiers |
| Customers, phones, technicians | Synthetic | Fictional names and numbers |
| Sales, repairs, shifts, treasuries | Synthetic | Seeded or generated locally |
| `localStorage` snapshot | Local demo data | Per browser/profile; never transmitted |
| Source code | Showcase source | No commercial application source |

No real customer, employee, store, supplier, invoice, or production record is included.

## 3. Authentication and authorization are simulations

- There is no login, session, password, token, or identity provider.
- The cashier/manager selector changes UI behavior and recorded names only.
- The manager PIN (`1234` or `0000`) gates cart remove/clear actions. It is a demo interaction, not a
  security control, and it does not protect the underlying state.
- The manager PIN does **not** gate any checkout field; invoice-level discounts are not implemented in the current demo.
- No role enforcement exists in a server or data layer.

Do not reuse this demo as a real POS, access-control system, or authorization boundary.

## 4. Browser-side limitations

| Concern | Reality |
|---|---|
| Persistence | `localStorage` under `mobile_store_demo_v1`; editable and clearable by the user |
| Multi-tab consistency | Not synchronized |
| Multi-user consistency | None; each browser has its own state |
| Data integrity | Validation happens in the client provider before mutation |
| Rollback | No transaction rollback; actions validate before writing a snapshot |
| Sensitive data at rest | None; only synthetic records |
| XSS surface | React escapes rendered text; no `dangerouslySetInnerHTML` or `eval` in `src/` |
| External requests | None for application data; no `fetch`, XHR, WebSocket, or analytics |
| Printing | Browser print dialog; no hardware integration |

The demo can be modified by anyone with DevTools. That is expected for a public synthetic showcase.

## 5. Network isolation

A source scan confirms:

- no `fetch`, `XMLHttpRequest`, `WebSocket`, `axios`, or `sendBeacon` calls in `src/`;
- no external API, payment, printer, or licensing integration;
- no remote font request; Cairo is served from `public/fonts/`;
- icons are bundled through Lucide React;
- audio is synthesized with the Web Audio API.

Loading the static site still requires the host to serve its files. This is not an offline-installable
application; there is no service worker.

## 6. Dependency audit status

Fresh `npm audit` result for the current lockfile:

```text
1 critical severity vulnerability
package: next@14.2.24
advisories: 33
fix available: next@16.5.1 (breaking)
```

This is a **real residual dependency-governance risk**, not a clean audit. The advisories target
Next.js server, middleware, image-optimization, RSC/cache, rewrite, and Server Action paths that are
not executed by this static export. The static deployment therefore removes the runtime exposure of
those paths, but it does not make the package vulnerability-free.

Recommended remediation: upgrade to a patched supported Next.js major as a separate application
change, then re-run build, E2E, responsive, and static-export validation. This documentation task does
not change dependencies.

## 7. Security headers on the deployed demo

The Vercel configuration sets:

```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
```

Notes:

- `X-XSS-Protection` is a legacy header; modern browsers rely on CSP and framework escaping.
- No Content-Security-Policy is configured in this project.
- The static host adds HSTS and other platform headers.
- These headers reduce some browser risks; they do not replace server-side authorization, which does
  not exist here.

## 8. Screenshots and intellectual property

- Demo screenshots are synthetic captures from the implemented app.
- Seven production-interface screenshots are preserved from an earlier public SMARTPOS build and are
  labeled separately. They show sample data and older branding; they are not current demo captures.
- The commercial application, source, database, installers, license keys, and internal security
  documents are not included.
- The bundled Cairo font remains under the SIL Open Font License; `demo/public/fonts/OFL.txt` must be
  retained when redistributing the font.
- No open-source license is granted for the showcase or the commercial product.

## 9. Reporting

This is a public demonstration with synthetic data and no production users. Report a suspected issue
privately to the repository owner rather than publishing exploit details. Do not test against the
commercial product or any third-party system.

## 10. Explicit non-claims

This document does **not** claim:

- that the demo is production-secure;
- that the manager PIN is authentication;
- that `localStorage` is a secure database;
- that the dependency tree is vulnerability-free;
- that the demo has server-side authorization, audit integrity, or tenant isolation.
