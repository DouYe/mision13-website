# MISIÓN13 website updates

The main site and its `/catalog/` demo share a Cloudflare Worker. The older standalone preview uses its own Worker. A push to `main` publishes both through GitHub Actions. Both catalogs are demonstrations. Keep orders, checkout, reservations, and promotions closed until the owner authorizes a separate store launch.

The sample catalog starts on regular prices. Its optional US example changes only Base 13, Duo, Trio and the stand. The main catalog keeps extra incentives disabled. Only the standalone local rehearsal supports additional examples. Never publish live codes or redemption links.

The header, account panel and catalog open Google sign-in on the current website. Use `/?lang=en#account` or `/?lang=es#account` to open the dialog directly. The Google Auth Platform web client is restricted to `https://mision13.com` and `https://www.mision13.com`. Website sign-in has no age question. Respect any prior browse-only selection in the same tab. The single opening email has separate, initially unchecked adult consent. Signing in and saving a figure do not subscribe the visitor. Keep wishlist storage on the same origin.

The website session is separate from Shopify. It cannot grant access to orders or sign customers in at checkout. Use only the public website client ID for Google Identity Services. Keep the Shopify client separate. The account frame loads only on sign-in intent. The Worker verifies the Google ID token, binds it to the browser challenge and keeps an encrypted session for up to seven days. The encryption key is held by a host-only HttpOnly browser cookie. Signing out clears the encrypted data immediately. Do not expose tokens or session material in logs, static content, analytics or the launch workbook.

The repository includes a pinned server-only bundle of `jose` under `.github/auth/` with its MIT license. To update it, use pnpm 11 in that directory, check the dependency and lockfile changes, run `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm run bundle`, then review the generated module. Deployments use the reviewed bundle offline.

## Where to edit

| Change | Files |
| --- | --- |
| Episodes, squad, brand contacts, Spanish and English text | `site-config.js`, `index.html` and `app.js` |
| Practices and legal text | `privacy/index.html` and `terms/index.html` |
| Printed card lookup | `qr/index.html` and `worker.js` |
| Collection, concepts and wishlist | `drop-data.js`, `teaser.js` and `launch.css` |
| Older browser favorites | `account.js`, `previous-list.js`, `worker.js` and `.github/scripts/storefront.test.mjs` |
| Opening alert | `index.html`, `opening.js` and `launch.css` |
| Website account | `account.js`, `account.css`, `google-button.js` and `account.mjs` |
| Alert storage on the main Worker only | `worker.js` and `launch.mjs` |
| Catalog, packs, basket and five currency examples | `catalog/catalog-data.js`, `catalog/app.js`, `catalog/index.html` and `catalog/styles.css` |
| Separate preview and shared catalog media | `_preview_src/` |
| Retired storefront links on the apex and www hosts | `oldShopLink` in `worker.js`, covered by `.github/scripts/store-links.test.mjs` |
| Hosting | `_headers` and `.github/scripts/deploy_cloudflare.py` |

The Workers intentionally differ. Never copy the main signup module, credentials or any signup records into the preview or static files. Keep private workbook identifiers out of this repository. Review both languages, matching links and sample prices whenever a listing changes. A website deployment does not change inventory, payments, shipping or selling permissions.

While sales are closed, keep public profile links on `https://mision13.com/`. Old collection and product addresses go to the interactive collection. Previous orders and service links go to the FAQ. Storefront redirects are temporary and discard old order, cart and discount information. Revisit these routes before reopening the store. Verify the actual clickable links on all three profiles as well as their visible text.

## Returning visitors

New guests visiting www move to the main address after a successful session check. Existing sessions, demo carts, sign-in callbacks, browse-only tabs and interrupted checks stay on www. The primary wishlist offers a one-time copy from the same browser at `https://mision13.com/#copy-wishlist`. The previous list remains available at `https://www.mision13.com/?previous=1#wishlist`. Keep this fallback available. Storage policy can prevent the copy on some devices.

Only a button click loads the recovery frame. It reads known local product keys on www and sends their active IDs to the primary page. It leaves the original list, accounts and preview votes alone. The receiving page verifies the frame, origin and product list before saving. When changing the lineup, check both the reader and teaser against the same data file and update the versioned references in the Worker.

Use `?qa=1` throughout rehearsal. Both main pages share separate test favorites. The standalone preview keeps rehearsal votes local. Website sessions and the opening-alert form still use their actual services on live pages.

For versions without cleared individual photos, maintain matching approximate swatches in both catalogs. A verified photo in the catalog data takes precedence. Review all seven swatches in English and Spanish at 320 px, including the cart, before replacing them.

## Before publishing

1. Use clean, rights-cleared images. Inspect the pixels, packaging, file names, metadata and visible contact information. Keep drafts, private originals and account exports outside this repository. Git history can retain previous uploads.
2. Reference new media with a literal `assets/filename.ext` path. The publisher includes linked files, required pages and font licenses. It also preserves specific previously shared media in `.github/scripts/legacy_media.json` by path and exact digest. Check any older Shopify image dependency before replacing or retiring such a file. Never add a directory wildcard.
3. From the website directory, use Python 3.10 or newer and Node 24 to check both sites without uploading.

```powershell
python -B .github/scripts/deploy_cloudflare.py --check
python -B .github/scripts/verify_bindings.py
node --experimental-sqlite --test .github/scripts/*.test.mjs
```

This offline check catches missing assets, common embedded image metadata, personal contact patterns and local links. It cannot verify everything visible in an image or interpret legal disclosures. The uploader checks both bundles before connecting. A provider error can still interrupt publication between sites.

4. For a full local layout check, serve the main asset manifest returned by `prepare_sites` on loopback. This includes the catalog photos that the deploy script maps into `/catalog/assets/`. A server at the repository root alone will miss those files. Use a mock signup service for local tests. The release preflight checks the private sheet header without reading subscriber rows. Check the production runtime separately after changes to the Worker.
5. Inspect the staged file list before publishing. After an authorized push, wait for both Workers to succeed, verify both public pages, and check a previous open basket after reload. Check ordinary and narrow screens, English and Spanish, a missing image, currency changes, the privacy link and a bad card link. Recheck any updated links after caches settle.

## Measurement

Cloudflare Web Analytics measures visits. Store only the fields described in the privacy notice. Use `?qa=1` to suppress the site's event counter. It does not turn production submissions into mocks. Keep live signup checks limited to reserved example addresses, verify the test status, then remove only those exact test records. Do not add a real vote, personal address or live checkout link to a test.
