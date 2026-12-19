# MISIÓN13 website updates

The main site and its `/catalog/` demo share a Cloudflare Worker. The older standalone preview uses its own Worker. A push to `main` publishes both through GitHub Actions. Both catalogs are demonstrations. Keep orders, checkout, reservations, and promotions closed until the owner authorizes a separate store launch.

The sample catalog starts on regular prices. Its optional US example changes only Base 13, Duo, Trio and the stand. The main catalog keeps extra incentives disabled. Only the standalone local rehearsal supports additional examples. Never publish live codes or redemption links.

Account links in the header, homepage and catalog open the store’s Shopify customer portal directly. Pass only the selected locale. Keep the real sign-in choices on Shopify and name only active options here. Do not copy temporary provider URLs. The account flow has no age question. Respect any prior browse-only selection in the same tab. The single opening email has separate, initially unchecked adult consent. Signing in and saving a figure do not subscribe the visitor. Keep wishlist storage on the same origin.

## Where to edit

| Change | Files |
| --- | --- |
| Episodes, squad, brand contacts, Spanish and English text | `site-config.js`, `index.html` and `app.js` |
| Practices and legal text | `privacy/index.html` and `terms/index.html` |
| Printed card lookup | `qr/index.html` and `worker.js` |
| Collection, concepts and wishlist | `drop-data.js`, `teaser.js` and `launch.css` |
| Opening alert and account panel | `index.html`, `opening.js` and `launch.css` |
| Alert storage on the main Worker only | `worker.js` and `launch.mjs` |
| Catalog, packs, basket and five currency examples | `catalog/catalog-data.js`, `catalog/app.js`, `catalog/index.html` and `catalog/styles.css` |
| Separate preview and shared catalog media | `_preview_src/` |
| Hosting | `_headers` and `.github/scripts/deploy_cloudflare.py` |

The Workers intentionally differ. Never copy the main signup module, credentials or any signup records into the preview or static files. Keep private workbook identifiers out of this repository. Review both languages, matching links and sample prices whenever a listing changes. A website deployment does not change inventory, payments, shipping or selling permissions.

## Before publishing

1. Use clean, rights-cleared images. Inspect the pixels, packaging, file names, metadata and visible contact information. Keep drafts, private originals and account exports outside this repository. Git history can retain previous uploads.
2. Reference new media with a literal `assets/filename.ext` path. The publisher includes linked files, required pages and font licenses. It also preserves specific previously shared media in `.github/scripts/legacy_media.json` by path and exact digest. Check any older Shopify image dependency before replacing or retiring such a file. Never add a directory wildcard.
3. From the website directory, use Python 3.10 or newer and Node 24 to check both sites without uploading.

```powershell
python -B .github/scripts/deploy_cloudflare.py --check
node --experimental-sqlite --test .github/scripts/launch.test.mjs
```

This offline check catches missing assets, common embedded image metadata, personal contact patterns and local links. It cannot verify everything visible in an image or interpret legal disclosures. The uploader checks both bundles before connecting. A provider error can still interrupt publication between sites.

4. For a full local layout check, serve the main asset manifest returned by `prepare_sites` on loopback. This includes the catalog photos that the deploy script maps into `/catalog/assets/`. A server at the repository root alone will miss those files. Use a mock signup service for local tests. The release preflight checks the private sheet header without reading subscriber rows. Check the production runtime separately after changes to the Worker.
5. Inspect the staged file list before publishing. After an authorized push, wait for both Workers to succeed, verify both public pages, and check a previous open basket after reload. Check ordinary and narrow screens, English and Spanish, a missing image, currency changes, the privacy link and a bad card link. Recheck any updated links after caches settle.

## Measurement

Cloudflare Web Analytics measures visits. Store only the fields described in the privacy notice. Use `?qa=1` to suppress the site's event counter. It does not turn production submissions into mocks. Keep live signup checks limited to reserved example addresses, verify the test status, then remove only those exact test records. Do not add a real vote, personal address or live checkout link to a test.
