# Updating an app in this repo

Fleet rule: edit the app folder in this category repo first. This repo's main always equals what is live. Never edit a live site directly.

Typography rule (fleet-wide): **uppercase is for labels, never for a sentence.** All-caps is only for a word or two that reads as a mark (a badge, a brand, a silkscreen part name, an axis or diagram label, a one- or two-word control). Never for a question, an instruction, a caption, a step title or a lesson title, whether the caps come from `text-transform`, a literal all-caps string, or `.toUpperCase()` on authored text. Fix the mechanism, not the wording. Full text and the measured example: `science-concepts/KIDS-APP-STANDARDS.md` § Typography.

Cue rule (fleet-wide): **the cue's wait scales with the sentence, and the copy recedes to .70 while the ring is up.** Never a flat dwell; never below .70, which is where body text still clears AA in both themes; never hide the sentence. A cue that marks an answer belongs on the question phase; a cue that marks a tap target keeps its place and gets the wait plus the fade. Old pattern to grep: `CUE_DWELL`, `+ CUE_DWELL`, `performance.now() + (RM2 ? 900 : 1500)`. Full text: `science-concepts/KIDS-APP-STANDARDS.md` § Cue timing and the question sentence.


Update loop for any app:

1. Pull this repo. Re-verify the folder still equals live before editing: `scripts/verify-live.sh <folder> <live-url>` (catches drift if someone touched the live site directly).
2. Edit the folder. Gate the change (the fleet's two independent design gates).
3. Deploy from the folder (Exchange Workshop: `npx vercel deploy --prod` inside the folder, linked to the existing exchange-workshop Vercel project): `npx wrangler pages deploy <folder> --project-name=<folder> --branch=main` with the fleet Cloudflare token. All five projects are direct-upload Cloudflare Pages; bundle-shop sits on the main Cloudflare account, the other four on the Pages Overflow account (deploy those through the dashboard: Workers and Pages, pick the project, Create deployment, upload a zip of the folder's contents; the current token cannot see the Overflow account).
4. Verify live bytes match the folder: `scripts/verify-live.sh <folder> <live-url>`. If anything mismatches, redeploy; do not commit until live == folder.
   The script enumerates the app's own file set (the folder, plus everything index.html, the CSS and the ES imports reference) and reads the HTTP status before it hashes anything. A non-200 is a FAIL, not a hash of the error page, and a filename the app does not have can no longer be reported as verified. It exits non-zero on any failure, and it notes files in the folder that nothing references.
5. Commit and push this repo.

Proven 2026-11-28: bundle-shop deployed from this repo's folder with wrangler; 7/7 live files identical to the folder after deploy.

## Deploy bindings

| Folder | App | Live URL | Host | Project | Method |
| --- | --- | --- | --- | --- | --- |
| bundle-shop/ | Bundle Shop | https://bundle-shop.pages.dev/ | Cloudflare Pages (main account) | bundle-shop | direct upload |
| fair-shares/ | Fair Shares | https://fair-shares.pages.dev/ | Cloudflare Pages (Overflow) | fair-shares | direct upload |
| array-maker/ | Array Maker | https://array-maker.pages.dev/ | Cloudflare Pages (Overflow) | array-maker | direct upload |
| make-change/ | Make Change | https://make-change.pages.dev/ | Cloudflare Pages (Overflow) | make-change | direct upload |
| clock-reader/ | Clock Reader | https://clock-reader.pages.dev/ | Cloudflare Pages (Overflow) | clock-reader | direct upload |
| exchange-workshop/ | Exchange Workshop | https://exchange-workshop.vercel.app/ | Vercel | exchange-workshop | Vercel CLI deploy from a PARENT dir containing exchange-workshop/ (project Root Directory setting is "exchange-workshop"); use the instinct-shelf-globe API token - the fleet CLI token has no quiet-workshop-7n8 team access (updated 2026-11-30) |
| number-line-jumps/ | Number Line Jumps | https://number-line-jumps.pages.dev/ | Cloudflare Pages (Overflow) | number-line-jumps | direct upload (created 2026-11-30, r8) |
| fraction-strips/ | Fraction Strips | https://fraction-strips.pages.dev/ | Cloudflare Pages (Overflow) | fraction-strips | direct upload (created 2026-11-30, r8) |
| area-and-perimeter/ | Area and Perimeter | https://area-and-perimeter.pages.dev/ | Cloudflare Pages (Overflow) | area-and-perimeter | direct upload (created 2026-11-30, r8) |
