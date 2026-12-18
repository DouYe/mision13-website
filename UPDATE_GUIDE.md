# MISIÓN13 website updates

The main site and the sample catalog use separate Cloudflare Workers. A push to `main` publishes both through the existing GitHub Actions workflow. Treat a push as a public change. The catalog is a demo and does not submit an order to Shopify.

The public catalog starts on regular prices. Its optional US example changes only Base 13, Duo, Trio and the stand. Extra signup and Wednesday examples are available only when served on loopback for local testing. A QA parameter on a public URL does not unlock them. Keep the two sites free of email forms, discount links and real codes. The deployment check flags those patterns in website assets. Keep buyer consent, private discounts and redemption in Shopify.

## Where to edit

| Change | Files |
| --- | --- |
| Episodes, squad, brand contacts, Spanish and English text | `site-config.js`, `index.html` and `app.js` |
| Practices and legal text | `privacy/index.html` and `terms/index.html` |
| Printed card lookup | `qr/index.html` and `worker.js` |
| Catalog, packs and five currency examples | `_preview_src/catalog-data.js` |
| Basket, language, currency and missing photo labels | `_preview_src/app.js`, `_preview_src/index.html` and `_preview_src/styles.css` |
| Hosting | `_headers`, the two copies of `worker.js` and `.github/scripts/deploy_cloudflare.py` |

Keep the two Workers synchronized except for the `PREVIEW` flag. Review both language versions, matching links and sample prices whenever a listing changes. Use the Shopify variant and warehouse listing IDs to check the selected item. A successful website deployment does not change inventory, payments, shipping or selling permissions.

## Before publishing

1. Use clean, rights-cleared images. Inspect the pixels, packaging, file names, metadata and visible contact information. Keep drafts, private originals and account exports outside this repository. Git history can retain previous uploads.
2. Reference new media with a literal `assets/filename.ext` path. The publisher includes linked files, required pages and font licenses. It also preserves specific previously shared media in `.github/scripts/legacy_media.json` by path and exact digest. Check any older Shopify image dependency before replacing or retiring such a file. Never add a directory wildcard.
3. From the website directory, use Python 3.10 or newer to check both sites without uploading.

```powershell
python -B .github/scripts/deploy_cloudflare.py --check
```

This offline check catches missing assets, common embedded image metadata, personal contact patterns and local links. It cannot verify everything visible in an image or interpret legal disclosures. The uploader checks both bundles before connecting. A provider error can still interrupt publication between sites.

4. For a static layout check on your own machine, run `python -m http.server 8719 --bind 127.0.0.1`. Open [the main page](http://127.0.0.1:8719/?qa=1) or [the sample catalog](http://127.0.0.1:8719/_preview_src/?qa=1). Stop the server with Ctrl+C. Worker routes, country detection and storage services require separate testing.
5. Inspect the staged file list before publishing. After an authorized push, wait for both Workers to succeed, verify both public pages, and check a previous open basket after reload. Check ordinary and narrow screens, English and Spanish, a missing image, currency changes, the privacy link and a bad card link. Recheck any updated links after caches settle.

## Measurement

Cloudflare Web Analytics measures visits. Store only the fields described in the privacy notice. Use `?qa=1` for manual checks where available. Do not add a real vote, a personal address or a live checkout link to a test. When a third-party script changes, check browser policy errors before broadening its permitted source.
