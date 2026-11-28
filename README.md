# Math Workshop

Six tactile math apps for ages 7 to 10. One folder per app; each app keeps its own Cloudflare Pages project and its own live URL.

| Folder | App | Topic | Live URL |
| --- | --- | --- | --- |
| bundle-shop/ | Bundle Shop | place value | https://bundle-shop.pages.dev/ |
| fair-shares/ | Fair Shares | fractions | https://fair-shares.pages.dev/ |
| array-maker/ | Array Maker | multiplication | https://array-maker.pages.dev/ |
| make-change/ | Make Change | money | https://make-change.pages.dev/ |
| clock-reader/ | Clock Reader | time | https://clock-reader.pages.dev/ |
| exchange-workshop/ | Exchange Workshop | place value (trading) | https://exchange-workshop.vercel.app/ |

## Structure

Each app folder holds exactly the files its live site serves: index.html, styles.css, main.js, learning.js, 404.html and robots.txt (bundle-shop also has model.js). Folder contents mirror the live deployments byte for byte. Keep app folders free of anything extra so a folder can be zipped and deployed as-is.

## Deploy one app (its URL stays the same)

Each Pages app is a direct-upload Cloudflare Pages project named after its folder. Exchange Workshop is a Vercel project (not git-connected): deploy its folder with the Vercel CLI linked to the existing exchange-workshop project. To publish changes to one app:

1. Zip the folder's contents, not the folder itself:
   `cd bundle-shop && zip -r ../bundle-shop.zip . && cd ..`
2. In the Cloudflare dashboard, open Workers and Pages, pick the project, create a new deployment, upload the zip.

Or with wrangler: `npx wrangler pages deploy bundle-shop --project-name=bundle-shop`

The other apps and URLs are untouched. The earlier per-app repos are archived and read-only; this repo is the code home for all six apps.

## Updating an app

See UPDATING.md. Standing fleet rule: a new app goes into its category repo as a new folder and deploys from that folder to its own URL; a standalone repo is created only when no category repo fits. This repo's main always equals what is live.
