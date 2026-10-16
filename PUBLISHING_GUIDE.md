# Public showcase publishing guide / دليل النشر

## What is included?

- `README.md` (bilingual product overview and screenshots)
- `assets/screenshots/` (7 selected application screenshots)
- `.gitignore` (local/editor files)

## What is deliberately excluded?

- **All application source code**, licensing implementation and private keys
- Installation binaries and scripts, backups, database files, credentials
- Screenshots of license activation, user accounts, secrets, backup filesystem paths and private tooling
- All 25 unused images from the original upload

## Screenshot privacy notes

- The 7 selected images were re-encoded to JPEG without original EXIF metadata.
- Visible example cashier names and sample identifiers were masked in selected screenshots.
- Windows taskbars and unnecessary virtual machine surroundings were cropped where appropriate.
- Please review the included images visually *before* making the repository public, especially if any demo data reflects real customers or employees.
- Screenshot branding can read `SMARTPOS`: these are earlier development/test captures, not a claim that the current released application has identical branding.

## Publish safely

1. Create a **new empty public repository** named `Mobile-Store-Showcase` under your GitHub account.
2. Extract this archive into a **separate local directory**. Do **not** extract it over the private app source repository.
3. Inspect `README.md` and the seven images to confirm they are acceptable for public viewing.
4. Initialize Git in this showcase directory, commit these files, and push only to the new public repository.
5. Pin the new showcase repository to your GitHub profile if desired.

**Never change the existing private `Mobile-Store` repository to public for this purpose.**

No GitHub repo, commit or push has been created by this ZIP preparation.
