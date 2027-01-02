#!/usr/bin/env python3
"""
Zero-dependency Cloudflare Workers Static Assets Direct Upload deploy script.
Deploys BOTH:
  1. mision13-website  (https://mision13.com)         with D1 + /api/* + /qr/*
  2. mision13-preview  (https://preview.mision13.com) with D1 + /api/wishlist + noindex
Runs in GitHub Actions on pushes to main. Pass --check to validate both sites offline.
"""

import argparse
import base64
import hashlib
import html
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

MAIN_WORKER = "mision13-website"
PREVIEW_WORKER = "mision13-preview"
# Private server modules. Never serve these as static files or bind to main.
REVIEW_UI = ("shop-gifts-public.mjs", "pt-br.mjs", "configured-cart.mjs", "legend-shelf.mjs", "legend-live.mjs", "catalog-gallery.mjs", "catalog-shapes.mjs", "catalog-study.mjs", "catalog-select.mjs", "preview-pages.mjs", "preview-style.mjs", "preview-motion.mjs", "shop-client.mjs", "shop-clips-ui.mjs", "shop-rewards-ui.mjs", "shop-picks-ui.mjs", "shop-gift-ui.mjs",
             "shop-wheel.mjs", "shop-holiday.mjs", "preview-measure.mjs", "preview-measure-client.mjs", "opening-counts.mjs", "opening-client.mjs", "back-question.mjs", "search-demand.mjs",
             "report-page.mjs", "report-client.mjs", "report-metrics.mjs")
SHOP_SERVICES = ("shop-services.mjs", "shop-orders.mjs", "shop-core.mjs", "shop-support.mjs", "shop-clips.mjs", "shop-rewards.mjs", "shop-picks.mjs", "shop-gift.mjs")
D1_DATABASE_ID = "ab62e16f-9a1d-42f3-8027-fc2fc8b91034"
COMPATIBILITY_DATE = "2026-12-14"

EXCLUDED_DIRS = {".git", ".github", "node_modules", "__pycache__", "_preview_src"}
EXCLUDED_FILES = {
    ".nojekyll",
    "CNAME",
    "UPDATE_GUIDE.md",
    "worker.js", "launch.mjs", "account.mjs", "private-demo.mjs",
    ".gitignore",
    ".assetsignore",
}

CONTENT_TYPE_MAP = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".mp4": "video/mp4",
}


def cf_request(method, url, token, body=None, content_type=None):
    headers = {"Authorization": f"Bearer {token}"}
    if content_type:
        headers["Content-Type"] = content_type
    data = body
    if isinstance(body, (dict, list)):
        data = json.dumps(body).encode("utf-8")
        headers.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw)
    except urllib.error.HTTPError as e:
        # Public logs should never receive provider response bodies or upload URLs.
        print(f"Cloudflare returned HTTP {e.code} during {method}", file=sys.stderr)
        sys.exit(1)


def build_multipart(parts):
    boundary = f"----Mision13Boundary{uuid.uuid4().hex}"
    chunks = []
    for name, filename, ctype, data_bytes in parts:
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        disp = f'Content-Disposition: form-data; name="{name}"'
        if filename:
            disp += f'; filename="{filename}"'
        chunks.append(f"{disp}\r\n".encode("utf-8"))
        if ctype:
            chunks.append(f"Content-Type: {ctype}\r\n".encode("utf-8"))
        chunks.append(b"\r\n")
        chunks.append(data_bytes)
        chunks.append(b"\r\n")
    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


# The two sites use literal assets/ paths. Keep exact older files used by shared
# links and previous Shopify imports without publishing unrelated directory contents.
LEGACY_MEDIA = Path(__file__).with_name("legacy_media.json")
MEDIA_REF = re.compile(r"\b(?:catalog/)?assets/[\w./-]+\.(?:ico|png|jpe?g|webp|svg|woff2)\b", re.I)
CONTACT = re.compile(r"[\w.+-]+@[\w.-]+\.[a-z]{2,}", re.I)


def check_copy(raw, opening=False, *, review_worker=False, support=False, clips=False, rewards=False, legend_search=False):
    text = html.unescape(urllib.parse.unquote(raw.decode("utf-8")))
    for address in CONTACT.findall(text.lower()):
        if not (address == "mision13store@outlook.com" or address.endswith("@mision13.com")):
            raise ValueError("Review the customer contact before publishing")
    # Only the server-side review redirect may contain the fixed store's Admin origin.
    # Rendered pages, client modules, links and the brand Worker still reject it.
    if review_worker:
        line = 'return redirectReview("https://admin.shopify.com/store/nmx7ht-xp/products/"+r.product+"/variants/"+r.variant);'
        if text.count(line) != 1 or text.count("https://admin.shopify.com") != 1:
            raise ValueError("Review the exact server-side store destination")
        launcher = 'if(!["null","http://127.0.0.1:56874",reviewHost].includes(origin)||'
        if text.count(launcher) != 1:
            raise ValueError("Review the private entrypoint origin allowlist")
        # Shopify alone handles checkout. The review page must not collect addresses or card details.
        if "form-action 'none'" not in text or "delivery-test" in text or "body:JSON.stringify({...bill.payload,step})" in text:
            raise ValueError("Review preview cart form isolation")
        text = text.replace(line, "").replace(launcher, "")
    if re.search(r"(?i)(?:\btel\s*:|\+852(?:[\s().-]*\d){8}|https?://(?:localhost|127\.0\.0\.1|admin\.shopify\.com)\b)", text):
        # Keep matches out of deployment logs.
        raise ValueError("Review personal contact information or an internal link")
    # One approved opt-in on the main homepage. HTML submission remains disabled
    # by CSP. Review any future input, destination or discount changes separately.
    if opening:
        for tag in ('<form id="join-form" method="post" autocomplete="off" novalidate hidden>',
                    '<input type="email" id="notice-email" inputmode="email" maxlength="254" autocapitalize="none" spellcheck="false" autocomplete="email" required aria-describedby="signup-message">'):
            if text.count(tag) != 1:
                raise ValueError("Review the opening opt-in")
            text = text.replace(tag, "")
    # The reviewed contact UI lives only in the preview module. Keep native
    # submission disabled by CSP; the service enforces a single fixed recipient.
    if support:
        for tag in ('<form id="support-form" method="post" class="service-form" autocomplete="off" aria-labelledby="support-heading" novalidate>',
                    '<input type="email" name="reply" maxlength="254" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required>'):
            if text.count(tag) != 1:
                raise ValueError("Review contact field or destination")
            text = text.replace(tag, "")
    # Exact inactive-by-default upload controls. No form action, URL field,
    # text area, or recipient is accepted here. CSP still disallows form posts.
    if clips:
        for tag in ('<form id="clip-form" method="post" class="service-form" autocomplete="off" hidden>',
                    '<input type="file" accept=".mp4,video/mp4" aria-describedby="clip-format" required>'):
            if text.count(tag) != 1:
                raise ValueError("Review clip upload controls")
            text = text.replace(tag, "")
    # One local-only, unnamed catalog input. No action or form submission.
    if legend_search:
        tag = """<form role="search" data-legends-submit class="ls-input" autocomplete="off" aria-label="'+label()+'">"""
        if text.count(tag) != 1 or 'form.addEventListener(' not in text or 'e.preventDefault()' not in text:
            raise ValueError("Review catalog search controls")
        text = text.replace(tag, "")
    # Only this gated form can submit private codes via same-origin POST.
    if rewards:
        tag = '<form method="post" class="service-form gift-claim" data-reward="${pool}" aria-labelledby="gift-${pool}-title" autocomplete="off">'
        if text.count(tag) != 1:
            raise ValueError("Review reward form")
        text = text.replace(tag, "")
    if re.search(r"""(?ix)
        <\s*form\b | contact\[email\] | \btype\s*=\s*['"]?email\b
        | /discount/ | [?&]discount= | \bM13[A-Z0-9]{10,22}\b
    """, text):
        raise ValueError("Review an unexpected form, discount link or possible offer code")
    return text


def check_media(ext, data):
    # Common containers for EXIF, IPTC, text, comments and XMP. This is a
    # backstop, not a replacement for checking the actual image before commit.
    if ext in {".jpeg", ".jpg"}:
        if (not data.startswith(b"\xff\xd8\xff") or not data.endswith(b"\xff\xd9") or
                any(m in data for m in (b"\xff\xe1", b"\xff\xed", b"\xff\xfe"))):
            raise ValueError("Check JPEG data and remove embedded metadata")
    elif ext == ".png":
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError("Expected PNG data")
        pos = 8
        while pos + 12 <= len(data):
            size = int.from_bytes(data[pos:pos+4], "big")
            kind = data[pos+4:pos+8]
            pos += size + 12
            if kind in {b"eXIf", b"tEXt", b"zTXt", b"iTXt"}:
                raise ValueError("Remove embedded PNG metadata")
            if kind == b"IEND" and size == 0 and pos == len(data):
                return
        raise ValueError("Invalid PNG length")
    elif ext == ".webp":
        if data[:4] != b"RIFF" or data[8:12] != b"WEBP" or b"EXIF" in data or b"XMP " in data:
            raise ValueError("Check WebP data and remove embedded metadata")
    elif ext == ".svg":
        check_copy(data)
    elif ext == ".woff2" and not data.startswith(b"wOF2"):
        raise ValueError("Expected WOFF2 data")


def checked_file(root, path):
    if path.is_symlink() or not path.is_file() or not path.resolve().is_relative_to(root.resolve()):
        raise ValueError("Missing or invalid website input")
    return path.read_bytes()


def collect_assets(root: Path, skip_dirs):
    manifest = {}
    hash_to_file = {}
    pages = {"index.html", "404.html", "app.js", "robots.txt", "styles.css"}
    if root.name == "_preview_src":
        pages.update({"catalog-data.js", "discover.js", "account-preview-google.js"})
    else:
        pages.update({"privacy/index.html","privacy/data-deletion/index.html","terms/index.html","qr/index.html",
                      "site-config.js","sitemap.xml","teaser.js","opening.js","launch.css","drop-data.js",
                      "account.js","account.css","google-button.js","previous-list.js",
                      "catalog/index.html","catalog/app.js","catalog/styles.css","catalog/catalog-data.js"})
    fonts = ("inter","chakra-petch") if root.name == "_preview_src" else ("inter","barlow-condensed","ibm-plex-mono")
    pages.update("assets/"+family+"-LICENSE.txt" for family in fonts)
    fixed = {name: checked_file(root, root/name) for name in sorted(pages)}
    # One reviewed, fast-start, silent movie. Other videos and the public
    # catalog stay outside this preview-only allowlist.
    if root.name == "_preview_src":
        film = "assets/hero-duel.mp4"
        data = checked_file(root, root/film)
        if hashlib.sha256(data).hexdigest() != "8d33cba668145c1f849a92e444d43348b10b801eeee566a4e175968c073fe295":
            raise ValueError("Review the preview film before replacing it")
        fixed[film] = data
    referenced = set()
    for name, data in fixed.items():
        if name.endswith((".js", ".html", ".css", ".xml", "robots.txt")):
            copy = check_copy(data, opening=(root.name != "_preview_src" and name == "index.html"))
            for asset in MEDIA_REF.findall(copy):
                if name.startswith("catalog/") and asset.startswith("assets/"):
                    asset = "catalog/" + asset
                referenced.add(asset)
    # Both entry points use the same curated art. Only its public media ships as assets.
    module = root / "first-drop.mjs" if root.name == "_preview_src" else root / "_preview_src" / "first-drop.mjs"
    for asset in MEDIA_REF.findall(check_copy(checked_file(root, module))):
        if not asset.startswith("assets/"):
            raise ValueError("Unexpected preview media location")
        referenced.add(asset if root.name == "_preview_src" else "catalog/" + asset)
    if root.name == "_preview_src":
        for asset in MEDIA_REF.findall(check_copy(checked_file(root, root / "worker.js"), review_worker=True)):
            if not asset.startswith("assets/"):
                raise ValueError("Unexpected preview media location")
            referenced.add(asset)
        for module_name in REVIEW_UI:
            for asset in MEDIA_REF.findall(check_copy(checked_file(root, root / module_name), support=module_name=="shop-client.mjs", clips=module_name=="shop-clips-ui.mjs", rewards=module_name=="shop-rewards-ui.mjs", legend_search=module_name=="legend-live.mjs")):
                if not asset.startswith("assets/"):
                    raise ValueError("Unexpected presentation media location")
                referenced.add(asset)
    legacy = json.loads(LEGACY_MEDIA.read_text(encoding="utf-8"))
    prefix = "_preview_src/" if root.name == "_preview_src" else ""
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(root)
        if any(part in skip_dirs or part.startswith(".") for part in rel.parts[:-1]):
            continue
        if rel.name in EXCLUDED_FILES or rel.name.startswith("."):
            continue
        ext = path.suffix.lower()
        name = rel.as_posix()
        if name in fixed:
            raw_bytes = fixed[name]
        elif name in referenced or prefix + name in legacy:
            if rel.parts[0] != "assets" or ext not in {".ico",".png",".jpg",".jpeg",".webp",".svg",".woff2"}:
                raise ValueError("Unexpected media path")
            raw_bytes = checked_file(root, path)
            if name not in referenced and hashlib.sha256(raw_bytes).hexdigest() != legacy[prefix + name]:
                raise ValueError("Review the changed historical media file")
            check_media(ext, raw_bytes)
        else:
            continue
        ext_no_dot = ext[1:] if ext.startswith(".") else ""
        b64_str = base64.b64encode(raw_bytes).decode("ascii")
        file_hash = hashlib.sha256((b64_str + ext_no_dot).encode("utf-8")).hexdigest()[:32]
        web_path = "/" + "/".join(rel.parts)
        ctype = CONTENT_TYPE_MAP[ext]
        manifest[web_path] = {"hash": file_hash, "size": len(raw_bytes)}
        hash_to_file[file_hash] = (web_path, ctype, b64_str.encode("ascii"))
    if root.name != "_preview_src":
        # Reuse the already-reviewed photo, font and attribution bytes from the
        # sample storefront. Do not mirror any scripts, pages or dynamic routes.
        mirrors = {r for r in referenced if r.startswith("catalog/assets/")}
        mirrors.update("catalog/assets/"+family+"-LICENSE.txt" for family in ("inter","chakra-petch"))
        for name in sorted(mirrors):
            rel = Path(name)
            if rel.parts[:-1] not in (("catalog","assets"), ("catalog","assets","upcoming")):
                raise ValueError("Unexpected catalog input")
            ext = rel.suffix.lower()
            data = checked_file(root, root / "_preview_src" / rel.relative_to("catalog"))
            if ext != ".txt":
                if ext not in {".ico",".png",".jpg",".jpeg",".webp",".svg",".woff2"}:
                    raise ValueError("Unexpected catalog media")
                check_media(ext,data)
            encoded = base64.b64encode(data)
            h = hashlib.sha256(encoded+ext[1:].encode("ascii")).hexdigest()[:32]
            manifest["/"+name] = {"hash":h,"size":len(data)}
            hash_to_file[h] = ("/"+name,CONTENT_TYPE_MAP[ext],encoded)
    if any("/" + name not in manifest for name in pages | referenced):
        raise ValueError("Missing a referenced asset, page or script")
    return manifest, hash_to_file


def bind_catalog(modules, preview, source):
    # Only product and variant references, never Shopify Admin credentials or supplier data.
    if not preview or "_preview_src/first-drop.mjs" in modules:
        raise ValueError("Shopify option references belong on preview only")
    key = "first-drop.mjs"
    code = modules[key]
    tag = b"/* DROP01_BINDING */ null"
    if code.count(tag) != 1:
        raise ValueError("Missing unique preview catalog marker")
    start = code.index(b"const selection=[") + len(b"const selection=")
    end = code.index(b"];\n", start) + 1 if b"];\n" in code[start:] else code.index(b"];\r\n", start)+1
    rows = json.loads(code[start:end])
    def unique(pairs):
        out = dict(pairs)
        if len(out)!=len(pairs):
            raise ValueError("Duplicate catalog entry")
        return out
    catalog = json.loads(source, object_pairs_hook=unique)
    wanted = {r["slug"]:{v["code"] for v in r.get("choices",[{"code":"default"}])} for r in rows}
    if len(wanted)!=len(rows) or set(wanted)!=set(catalog):
        raise ValueError("Incomplete catalog binding")
    products, variants=set(), set()
    # The DIY trio and individual kits share one Shopify product, but never a variant.
    related = {r["slug"]:r["sameProductAs"] for r in rows if r.get("sameProductAs")}
    if any(parent not in catalog or parent in related for parent in related.values()):
        raise ValueError("Invalid related product")
    for slug, entry in catalog.items():
        if set(entry)!={"product","variants"} or set(entry["variants"])!=wanted[slug]:
            raise ValueError("Unrecognized product or choice")
        if slug in related and entry["product"] != catalog[related[slug]]["product"]:
            raise ValueError("Expected variants of the same product")
        for value,group in [(entry["product"],set() if slug in related else products),*((v,variants) for v in entry["variants"].values())]:
            if not isinstance(value,str) or not re.fullmatch(r"[0-9]{10,18}",value) or value in group:
                raise ValueError("Invalid or duplicate Shopify reference")
            group.add(value)
    modules[key] = code.replace(tag,json.dumps(catalog,separators=(",",":")).encode())
    return len(products),len(variants)


def reject_review_links(site):
    """Fail before uploading if review metadata appears in any launch artifact."""
    if b"/* DROP01_BINDING */ null" not in site[4].get("_preview_src/first-drop.mjs",b""):
        raise ValueError("Launch must not contain private Shopify draft references")
    forbidden = re.compile(r"aliexpress|alibaba\.com|data-review-only|PREVIEW_LISTING_URLS|DROP01_CAPSULE_REVIEW|DROP01_PREVIEW_SUPPLY|DROP01_EXTRA_MAPPINGS|DROP01_DEBUG_OPS|DROP01_DEBUG_HASH|listingURLs", re.I)
    def inspect(raw):
        text = html.unescape(urllib.parse.unquote(raw.decode("utf-8")))
        if forbidden.search(text):
            raise ValueError("A review-only marketplace link entered the brand build")
    inspect(site[0])
    for module in site[4].values():
        inspect(module)
    for name, kind, contents in site[2].values():
        if name.lower().endswith((".js",".mjs",".css",".json",".html",".txt",".xml",".svg")):
            inspect(base64.b64decode(contents))


def add_preview_links(preview, raw):
    """Fill only the preview Worker's private marker with public product pages."""
    worker = preview[0]
    marker = b"/* PREVIEW_LISTING_URLS */ null"
    if worker.count(marker)!=1 or b"const PREVIEW = true;" not in worker:
        raise ValueError("Expected the standalone review worker")
    module=preview[4]["first-drop.mjs"]
    start = module.index(b"const selection=[") + len(b"const selection=")
    rows, _ = json.JSONDecoder().raw_decode(module[start:].decode("utf-8"))
    expected = {item["slug"] for item in rows}
    def unique(pairs):
        result = dict(pairs)
        if len(result)!=len(pairs):
            raise ValueError("Duplicate review entry")
        return result
    links=json.loads(raw, object_pairs_hook=unique)
    # Stand-free Base 13 has its own source. Older encrypted sets may omit it.
    if isinstance(links,dict) and "assembled" in links:
        rows.append({"slug":"assembled"})
        expected.add("assembled")
    # Extract just the current sources. Clone 8 uses six finishes on one listing.
    retired={"skeleton","peg-stands","black-bases","clear-bases","metal-bracket","yellow-tactical"}
    if isinstance(links,dict) and set(links)==(expected-{"clone-8"})|retired and "clone-8" in expected:
        links={key:links["yellow-tactical" if key=="clone-8" else key] for key in expected}
    if not isinstance(links,dict) or set(links)!=expected or len(expected)!=len(rows):
        raise ValueError("Every preview card must have its own listing reference")
    for item in rows:
        slug=item["slug"]
        href=links[slug]
        if not isinstance(href,str) or not re.fullmatch(r"https://www\.aliexpress\.(?:us|com)/item/[0-9]{12,18}\.html",href):
            raise ValueError("A review URL must be a canonical product page")
        if item.get("sameProductAs") and links.get(item["sameProductAs"])!=href:
            raise ValueError("Related options must use the same listing")
    if len(set(links.values()))!=sum(not item.get("sameProductAs") for item in rows):
        raise ValueError("Unexpected listing reuse")
    return (worker.replace(marker,json.dumps(links,separators=(",",":")).encode()),*preview[1:])


def bind_capsule_review(preview, raw):
    """Private mapping for the two existing options. Never infer the contents of a random pick."""
    worker = preview[0]
    marker = b"/* DROP01_CAPSULE_REVIEW */ null"
    if worker.count(marker) != 1 or b"const PREVIEW = true;" not in worker:
        raise ValueError("Expected the capsule review marker on the preview worker only")
    def unique(pairs):
        result = dict(pairs)
        if len(result) != len(pairs):
            raise ValueError("Repeated capsule option")
        return result
    item = json.loads(raw, object_pairs_hook=unique)
    if not isinstance(item,dict) or set(item) != {"source", "handle", "single", "four"} or not all(isinstance(v,str) for v in item.values()):
        raise ValueError("Expected one capsule source and two distinct variants")
    if (not re.fullmatch(r"https://www\.aliexpress\.(?:us|com)/item/[0-9]{12,18}\.html", item["source"])
            or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*",item["handle"]) or len(item["handle"]) > 128
            or item["single"] == item["four"] or not all(re.fullmatch(r"[1-9]\d{12,16}",item[k]) for k in ("single","four"))):
        raise ValueError("Invalid preview capsule mapping")
    return (worker.replace(marker,json.dumps(item,separators=(",",":")).encode()),*preview[1:])


def bind_extra_mappings(preview, raw):
    """Server-only Shopify variant bindings for factory NSS, Gojo/sample variants, and generic drafts."""
    worker = preview[0]
    marker = b"/* DROP01_EXTRA_MAPPINGS */ null"
    if worker.count(marker) != 1 or b"const PREVIEW = true;" not in worker:
        raise ValueError("Expected the extra mappings marker on the preview worker only")
    def unique(pairs):
        result = dict(pairs)
        if len(result) != len(pairs):
            raise ValueError("Duplicate extra mapping key")
        return result
    table = json.loads(raw, object_pairs_hook=unique)
    if not isinstance(table, dict) or not table:
        raise ValueError("Invalid extra Shopify mappings table")
    seen_variants = set()
    for key, row in table.items():
        if (not isinstance(key, str) or not re.fullmatch(r"[a-z0-9-]+(?:~[a-z0-9-]+)?", key)
                or not isinstance(row, dict) or set(row) != {"product", "variant", "routing", "status"}
                or row["routing"] not in ("dsers", "nss")
                or row["status"] not in ("sample", "factory_oos", "draft", "unresolved")):
            raise ValueError(f"Invalid extra mapping entry for {key}")
        for field in ("product", "variant"):
            val = row[field]
            if val is not None and (not isinstance(val, str) or not re.fullmatch(r"[1-9]\d{12,16}", val)):
                raise ValueError(f"Invalid Shopify {field} ID for {key}")
        if row["status"] != "unresolved" and not row["variant"]:
            raise ValueError(f"Mapped extra entry {key} requires a variant ID")
        if row["variant"]:
            if row["variant"] in seen_variants:
                raise ValueError(f"Duplicate variant ID in extra mappings: {row['variant']}")
            seen_variants.add(row["variant"])
    return (worker.replace(marker, json.dumps(table, separators=(",", ":")).encode()), *preview[1:])


def bind_debug_ops(preview, raw_ops, raw_hash):
    """Server-only canonical routing, NSS inventory, and owner-authenticated debug metadata (preview only)."""
    worker = preview[0]
    ops_marker = b"/* DROP01_DEBUG_OPS */ null"
    hash_marker = b'/* DROP01_DEBUG_HASH */ ""'
    if worker.count(ops_marker) != 1 or worker.count(hash_marker) != 1 or b"const PREVIEW = true;" not in worker:
        raise ValueError("Expected debug ops/hash markers on the preview worker only")
    if raw_ops:
        ops = json.loads(raw_ops)
        required = {"updatedAt", "nssFreshness", "rightsNotice", "nssComponents", "variants", "debugOnlyCatalog"}
        if not isinstance(ops, dict) or not required.issubset(ops) or not isinstance(ops["variants"], dict):
            raise ValueError("Invalid DROP01_DEBUG_OPS structure")
        worker = worker.replace(ops_marker, json.dumps(ops, separators=(",", ":")).encode())
    if raw_hash:
        if not re.fullmatch(r"[0-9a-f]{64}", raw_hash):
            raise ValueError("DROP01_DEBUG_HASH must be a 64-char SHA-256 hex digest")
        worker = worker.replace(hash_marker, json.dumps(raw_hash).encode())
    return (worker, *preview[1:])


def prepare_sites(root):
    # Validate both bundles before sending either one. Keep exactly the checked
    # bytes in memory so the upload cannot pick up newly copied files.
    headers = checked_file(root, root / "_headers").decode("utf-8")
    if "Referrer-Policy: no-referrer" not in headers or "frame-ancestors 'none'" not in headers:
        raise ValueError("Website privacy headers missing")
    prepared = []
    for preview in (False, True):
        src = root / "_preview_src" if preview else root
        if src.is_symlink() or not src.resolve().is_relative_to(root.resolve()):
            raise ValueError("Invalid site location")
        worker = checked_file(src, src / "worker.js")
        if "form-action 'none'" not in headers or "form-action 'none'" not in check_copy(worker, review_worker=preview):
            raise ValueError("Keep native form submission disabled")
        expected = b"const PREVIEW = true;" if preview else b"const PREVIEW = false;"
        if worker.count(expected) != 1:
            raise ValueError("Wrong Worker for this site")
        manifest, hashed = collect_assets(src, EXCLUDED_DIRS)
        server_files = ("launch.mjs", "account.mjs", "private-demo.mjs", ".github/auth/google-jose.mjs", ".github/auth/facebook.mjs", "_preview_src/discover.js", "_preview_src/first-drop.mjs")
        if any("/"+name in manifest for name in server_files):
            raise ValueError("Server files must stay private")
        if preview and any(k in worker for k in (b"LAUNCH_SHEETS_AUTH", b"FACEBOOK_APP_SECRET",
                                               b"launch.mjs", b"account.mjs", b"private-demo.mjs", b"facebook.mjs")):
            raise ValueError("Do not bind private integrations to a preview")
        if not preview and any(b'from "./'+n.encode()+b'"' not in worker for n in server_files[:3]):
            raise ValueError("Missing production integration")
        # Neither the mobile capability handler nor account modules belong on the preview host.
        public_modules = ("first-drop.mjs", "discover.js")
        modules = {**{n:checked_file(src, src/n) for n in (*public_modules, "member-preview.mjs")}, "google-jose.mjs":checked_file(root, root/".github/auth/google-jose.mjs")} if preview else {
            n:checked_file(root, root/n) for n in server_files
        }
        if preview:
            modules["member-preview.mjs"]=modules["member-preview.mjs"].replace(b"../.github/auth/google-jose.mjs",b"./google-jose.mjs")
            for name in (*REVIEW_UI, *SHOP_SERVICES):
                if "/"+name in manifest:
                    raise ValueError("Preview modules must stay server-side")
                modules[name] = checked_file(src, src/name)
            modules["shop-orders.mjs"]=modules["shop-orders.mjs"].replace(b"../.github/auth/google-jose.mjs",b"./google-jose.mjs")
        for name in public_modules:
            check_copy(modules[name if preview else "_preview_src/" + name])
        if not preview:
            check_copy(modules["private-demo.mjs"])
        site_headers = headers
        if preview:
            site_headers = headers.replace(" frame-src 'self';", "").replace("  Cross-Origin-Opener-Policy: same-origin-allow-popups\n", "")
        else:
            # Permit exactly the read-only, same-site wishlist recovery frame.
            site_headers = headers.replace(" frame-src 'self';", " frame-src 'self' https://www.mision13.com/previous-wishlist;")
        prepared.append((worker, manifest, hashed, site_headers, modules))
    for name, info in prepared[0][1].items():
        if name.startswith("/catalog/assets/") and prepared[1][1].get(name[len("/catalog"):]) != info:
            raise ValueError("Catalog media must already be in the reviewed preview")
    reject_review_links(prepared[0])
    return prepared


def preview_stats_bindings(worker_name):
    """Explicitly opt in from a preview branch after provisioning an isolated, empty D1."""
    if worker_name != PREVIEW_WORKER:
        return []
    enabled = os.environ.get("M13_PREVIEW_MEASUREMENT", "").strip()
    interactions = os.environ.get("M13_PREVIEW_INTERACTIONS", "").strip()
    if interactions and (interactions != "shop-totals-v1" or enabled != "preview-v1" or
                         os.environ.get("GITHUB_REF") != "refs/heads/preview/shop-studio-20261228"):
        raise ValueError("Interaction counts require an explicitly enrolled shop preview")
    if not enabled:
        return []
    if enabled != "preview-v1" or not os.environ.get("GITHUB_REF", "").startswith("refs/heads/preview/"):
        raise ValueError("Measurement is restricted to a preview release")
    database = os.environ.get("M13_PREVIEW_MEASUREMENT_DB_ID", "").strip().lower()
    if not re.fullmatch(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", database) or database == D1_DATABASE_ID.lower():
        raise ValueError("A separate preview measurement D1 is required")
    result = [{"type":"d1","name":"SHOP_METRICS_DB","id":database},
              {"type":"plain_text","name":"M13_ANALYTICS","text":"preview-v1"}]
    if interactions:
        result.append({"type":"plain_text","name":"M13_INTERACTIONS","text":interactions})
    return result


def component_bindings(worker_name, required=False):
    """Keep the manual quantity ceiling in a private service binding only."""
    if worker_name != PREVIEW_WORKER:
        return []
    raw = os.environ.get("M13_MANUAL_CAPS", "").strip()
    if not raw and not required:
        return []
    invalid = ValueError("A validated, private component snapshot is required")
    if not raw or len(raw) > 4500:
        raise invalid
    try:
        cfg = json.loads(raw)
    except (TypeError, ValueError):
        raise invalid from None
    if (type(cfg) is not dict or set(cfg) != {"version", "checkedAt", "items"} or
            type(cfg["version"]) is not int or cfg["version"] != 1 or
            not isinstance(cfg["checkedAt"], str) or not isinstance(cfg["items"], list)):
        raise invalid
    families = {"base":"red blue green white black yellow", "clone":"white gray black",
                "aracno":"red blue black", "unidad":"red clear purple",
                "filo":"redblk whtred whtblu", "stand":"black"}
    missing = {f"{key}~{color}" for key, colors in families.items() for color in colors.split()}
    skus = set()
    for row in cfg["items"]:
        if not isinstance(row, list) or len(row) != 3:
            raise invalid
        key, sku, units = row
        if (not isinstance(key, str) or key not in missing or not isinstance(sku, str) or
                not re.fullmatch(r"M13-[A-Z0-9-]{3,48}", sku) or sku in skus or
                type(units) is not int or not 0 <= units <= 1000000):
            raise invalid
        missing.remove(key)
        skus.add(sku)
    if missing:
        raise invalid
    return [{"type":"secret_text", "name":"M13_MANUAL_CAPS", "text":raw}]


def opening_bindings(worker_name):
    """The service handles counts, never bind account storage as the counters database."""
    database = os.environ.get("M13_OPENING_DB_ID", "").strip().lower()
    if worker_name != PREVIEW_WORKER or not database:
        return []
    reserved = {D1_DATABASE_ID.lower(), os.environ.get("M13_PREVIEW_MEASUREMENT_DB_ID", "").strip().lower()}
    if not re.fullmatch(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", database) or database in reserved:
        raise ValueError("Use an isolated database for opening counts")
    return [{"type": "d1", "name": "OPENING_DB", "id": database}]


def preview_support_bindings(worker_name):
    """Explicit preview opt-in only. Send to the existing verified mailbox."""
    if worker_name != PREVIEW_WORKER:
        return []
    enabled = os.environ.get("M13_PREVIEW_SUPPORT", "").strip()
    key = os.environ.get("M13_PREVIEW_SUPPORT_KEY", "").strip()
    if not enabled and not key:
        return []
    if enabled != "verified-inbox-v1" or os.environ.get("GITHUB_REF") != "refs/heads/preview/shop-studio-20261228":
        raise ValueError("Support delivery requires its approved preview release")
    # A dedicated random 32-byte key is required, never a reused provider token.
    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", key):
        raise ValueError("Missing or invalid preview support key")
    decoded = base64.urlsafe_b64decode(key+"=")
    if len(set(decoded)) < 12 or base64.urlsafe_b64encode(decoded).decode().rstrip("=") != key:
        raise ValueError("Invalid preview support key")
    sender, recipient = "info@mision13.com", "mision13store@outlook.com"
    return [
        {"type":"send_email","name":"SHOP_SUPPORT_MAIL","allowed_destination_addresses":[recipient],
         "allowed_sender_addresses":[sender]},
        {"type":"plain_text","name":"SHOP_SUPPORT_RECIPIENT","text":recipient},
        {"type":"plain_text","name":"SHOP_SUPPORT_FROM","text":sender},
        {"type":"secret_text","name":"SHOP_SERVICE_KEY","text":key},
    ]


def preview_gift_bindings(worker_name):
    # Never forwarded to the public Worker or served in an asset.
    if worker_name != PREVIEW_WORKER or os.environ.get("GITHUB_REF") != "refs/heads/preview/gift-legends-20270101":
        return []
    raw = os.environ.get("M13_GIFT_PREVIEW", "").strip()
    if not raw:
        return []
    try:
        conf = json.loads(raw)
        valid = len(raw) <= 320 and set(conf) == {"version", "key", "verifier", "until"} and conf["version"] == 1
        valid = valid and type(conf["until"]) is int and conf["key"] != conf["verifier"]
        valid = valid and all(re.fullmatch(r"[A-Za-z0-9_-]{43}", conf[k]) for k in ("key", "verifier"))
    except (TypeError, ValueError, KeyError):
        valid = False
    if not valid:
        raise ValueError("Invalid isolated gift configuration")
    bindings = [{"type":"secret_text","name":"M13_GIFT_PREVIEW","text":raw}]
    cards = os.environ.get("M13_GIFT_CARDS_PREVIEW", "").strip()
    if cards:
        try:
            values = json.loads(cards)
            valid = (len(cards) <= 420 and isinstance(values, list) and len(values) == 7
                     and all(isinstance(x, str) and re.fullmatch(r"[A-Za-z0-9_-]{43}", x) for x in values)
                     and len(set(values)) == 7)
        except (TypeError, ValueError):
            valid = False
        if not valid:
            raise ValueError("Invalid isolated card configuration")
        bindings.append({"type":"secret_text","name":"M13_GIFT_CARDS_PREVIEW","text":cards})
        print("Isolated preview card verification configured.")
    return bindings


def deploy_worker(token, account_id, worker_name, prepared, not_found_mode, run_worker_first):
    gifts = preview_gift_bindings(worker_name)
    metrics = preview_stats_bindings(worker_name)
    support = preview_support_bindings(worker_name)
    opening = opening_bindings(worker_name)
    if worker_name==MAIN_WORKER:
        reject_review_links(prepared)
    worker_bytes, manifest, hash_to_file, headers, modules = prepared
    print(f"[{worker_name}] Collected {len(manifest)} static assets")

    session_url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/workers/scripts/{worker_name}/assets-upload-session"
    _, session_res = cf_request("POST", session_url, token, body={"manifest": manifest})
    if not session_res.get("success"):
        print(f"[{worker_name}] Upload session failed", file=sys.stderr)
        sys.exit(1)

    result = session_res["result"]
    upload_jwt = result["jwt"]
    buckets = result.get("buckets") or []
    print(f"[{worker_name}] Upload session ready: {len(buckets)} bucket(s) to upload")

    completion_jwt = upload_jwt
    upload_url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/workers/assets/upload?base64=true"
    for idx, bucket in enumerate(buckets, 1):
        parts = []
        for h in bucket:
            _, ctype, b64_bytes = hash_to_file[h]
            parts.append((h, h, ctype, b64_bytes))
        body, mp_ctype = build_multipart(parts)
        status, up_res = cf_request("POST", upload_url, upload_jwt, body=body, content_type=mp_ctype)
        if not up_res.get("success"):
            print(f"[{worker_name}] Bucket {idx} upload failed", file=sys.stderr)
            sys.exit(1)
        if up_res.get("result") and up_res["result"].get("jwt"):
            completion_jwt = up_res["result"]["jwt"]
        print(f"[{worker_name}] Uploaded bucket {idx}/{len(buckets)} ({len(bucket)} files, HTTP {status})")

    metadata = {
        "main_module": "worker.js",
        "compatibility_date": COMPATIBILITY_DATE,
        "observability": {"enabled": worker_name != MAIN_WORKER and not metrics and not support and not opening and not gifts,
                          "traces": {"enabled": worker_name != MAIN_WORKER and not metrics and not support and not opening and not gifts}},
        "bindings": [
            {"name": "ASSETS", "type": "assets"},
            {"name": "DB", "type": "d1", "id": D1_DATABASE_ID},
            *metrics,
            *opening,
            *component_bindings(worker_name),
            *gifts,
            *support,
        ],
        "assets": {
            "jwt": completion_jwt,
            "config": {
                # The direct-upload API expects the rule text in metadata, never as a public file.
                "_headers": headers,
                "html_handling": "auto-trailing-slash",
                "not_found_handling": not_found_mode,
                "run_worker_first": run_worker_first,
            },
        },
    }

    if worker_name == MAIN_WORKER:
        # Meta credentials stay in the production dashboard. Carry them forward
        # during code uploads so CI never needs a copy. Preview inherits nothing.
        metadata["keep_bindings"] = ["secret_text"]
        metadata["bindings"].append({"type":"service","name":"STOREFRONT","service":PREVIEW_WORKER})
        metadata["bindings"].append({"type":"secret_text","name":"LAUNCH_SHEETS_AUTH",
                                     "text":os.environ["LAUNCH_SHEETS_AUTH"].strip()})
    deploy_parts = [
        ("metadata", None, "application/json", json.dumps(metadata).encode("utf-8")),
        ("worker.js", "worker.js", "application/javascript+module", worker_bytes),
    ]
    for name, source in modules.items():
        deploy_parts.append((name,name,"application/javascript+module",source))
    deploy_body, deploy_ctype = build_multipart(deploy_parts)
    deploy_url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/workers/scripts/{worker_name}"
    status, dep_res = cf_request("PUT", deploy_url, token, body=deploy_body, content_type=deploy_ctype)
    if not dep_res.get("success"):
        print(f"[{worker_name}] Worker deployment failed", file=sys.stderr)
        sys.exit(1)
    print(f"[{worker_name}] Deployed successfully (HTTP {status})!")


def brand_worker_routes(manifest):
    # With 404-page, even unknown document navigations can resolve to the HTML
    # recovery asset before fetch() runs. Check paths before that fallback, but
    # keep the homepage, static pages and their media on the static fast path.
    routes = ["/*", "!/assets/*", "!/catalog/assets/*", "!/privacy/*", "!/terms/*"]
    for path in sorted(manifest):
        if path.startswith(("/assets/", "/catalog/assets/", "/privacy/", "/terms/", "/qr/")):
            continue
        if path not in ("/catalog/index.html","/index.html"):
            routes.append("!" + path)
    if len(routes) > 100:
        raise ValueError("Review the selective Worker routing limit")
    return routes


def bind_review_supply(preview,raw,catalog,refs,capsule,route=""):
    """Only the review Worker gets the unlisted path, stock and item costs."""
    marker = b"/* DROP01_PREVIEW_SUPPLY */ null"
    def unique(pairs):
        if len(dict(pairs))!=len(pairs):
            raise ValueError("Duplicate preview supply field")
        return dict(pairs)
    # Route-only deployments use the already authorized Shopify ID mappings.
    # Do not upload or embed commercial data unless a separate supply binding is present.
    ids = json.loads(route,object_pairs_hook=unique) if route else None
    if ids is not None and (not isinstance(ids,dict) or set(ids)!={"path","products"} or
            set(ids["products"])!={"assembled~red","capsule-03~single","ref-01","ref-02","ref-03","ref-04"} or
            any(not isinstance(n,str) or not re.fullmatch(r"[1-9]\d{12,16}",n) for n in ids["products"].values())):
        raise ValueError("Invalid preview product references")
    cfg = json.loads(raw,object_pairs_hook=unique) if raw else {"path":ids["path"],"date":None,"rows":{}}
    if ids and cfg["path"]!=ids["path"]:
        raise ValueError("Review route mismatch")
    if (preview[0].count(marker)!=1 or b"const PREVIEW = true;" not in preview[0] or
            not isinstance(cfg,dict) or set(cfg)!={"path","date","rows"} or
            not re.fullmatch(r"/[A-Za-z0-9_-]{6,64}",cfg["path"]) or
            (raw and not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}",cfg["date"]))):
        raise ValueError("Review path or date invalid")
    aliases = {("motion-stand","default"):"figure-kit~rig",("random-6pack","default"):"multicolor~6",
               ("motion-trio","default"):"multicolor~surprise",("mono-3pack","mono"):"multicolor~mono",
               ("mono-3pack","mix"):"multicolor~mix"}
    expected = {}
    for slug,entry in catalog.items():
        for opt,vid in entry["variants"].items():
            key = aliases.get((slug,opt),slug+("~"+opt if opt!="default" else ""))
            expected[key] = (entry["product"],vid)
    for slug,vid in refs.items():
        expected[slug if slug.startswith("ref-") else "assembled~"+slug] = (None,vid)
    if ids:
        for key,(pid,vid) in list(expected.items()):
            if pid is None:
                source = "assembled~red" if key.startswith("assembled~") else key
                expected[key] = (ids["products"][source],vid)
    if not raw:
        cfg["rows"]={k:{"product":pid,"variant":vid} for k,(pid,vid) in expected.items()}
    rows = cfg["rows"]
    if not isinstance(rows,dict) or set(rows)!=set(expected) or len({vid for _,vid in expected.values()})!=len(rows):
        raise ValueError("Supply table does not cover the selected catalog")
    for name,r in rows.items():
        product,variant = expected[name]
        if not raw:
            continue
        if (not isinstance(r,dict) or set(r)!={"product","variant","unit","mxUnit","stock","basis","freight","mxFreight","sample","quote"} or
                not re.fullmatch(r"[1-9]\d{12,16}",r["product"]) or r["variant"]!=variant or
                (product and r["product"]!=product) or type(r["stock"]) is not int or not 0<=r["stock"]<=1000000 or
                (name.startswith("ref-") and (r["stock"] or r["sample"] is not None)) or
                r["basis"] not in ("regular","feed","import","owned","pending","list") or
                any(v is not None and (type(v) is not int or not 0<=v<=1000000) for v in (r["unit"],r["mxUnit"],r["freight"],r["mxFreight"],r["sample"],r["quote"]))):
            raise ValueError("Invalid option, stock or price in preview supply")
    return (preview[0].replace(marker,json.dumps(cfg,separators=(",",":")).encode()),*preview[1:])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Review both sites offline, without uploading")
    options = parser.parse_args()
    root = Path(__file__).resolve().parents[2]
    brand, preview = prepare_sites(root)
    source = os.environ.get("DROP01_PRODUCT_INDEX","").strip()
    if source:
        # Keep draft references exclusively on the review host. The clean
        # mobile layout on the brand host works without any store identifiers.
        counts = bind_catalog(preview[4],True,source)
        print(f"Verified draft catalog for {counts[0]} products and {counts[1]} choices.")
    elif not options.check:
        sys.exit("Missing private preview catalog")
    links = os.environ.get("DROP01_PREVIEW_URLS","").strip()
    if links:
        preview = add_preview_links(preview,links)
        print("Checked review links on the preview Worker only.")
    elif not options.check:
        sys.exit("Missing preview source references")
    raw_cart = os.environ.get("DROP01_CART_VARIANTS", "").strip()
    if raw_cart:
        refs = json.loads(raw_cart)
        keys = {"red","blue","black","white","green","yellow","ref-01","ref-02","ref-03","ref-04"}
        marker = b"/* DROP01_CART_VARIANTS */ null"
        if (not isinstance(refs,dict) or set(refs)!=keys or
                not all(isinstance(v,str) and re.fullmatch(r"[1-9]\d{12,16}",v) for v in refs.values()) or
                len(set(refs.values()))!=len(keys) or preview[0].count(marker)!=1 or marker in brand[0]):
            raise ValueError("Invalid preview cart mapping")
        preview = (preview[0].replace(marker,json.dumps(refs,separators=(",",":")).encode()),*preview[1:])
    elif not options.check:
        sys.exit("Missing cart mapping")
    capsule = os.environ.get("DROP01_CAPSULE_REVIEW","").strip()
    if capsule:
        preview = bind_capsule_review(preview,capsule)
        print("Checked two capsule choices on the preview Worker only.")
    supply = os.environ.get("DROP01_PREVIEW_SUPPLY","").strip()
    route = os.environ.get("DROP01_REVIEW_ROUTE","").strip()
    if supply or route:
        if not source or not raw_cart or not capsule:
            raise ValueError("Incomplete preview bindings")
        preview = bind_review_supply(preview,supply,json.loads(source),refs,json.loads(capsule),route)
        print("Checked all review variants and the route." if not supply else "Checked review route, prices and stock against every variant.")
    elif not options.check:
        sys.exit("Missing private preview access and supply settings")
    extra_map = os.environ.get("DROP01_EXTRA_MAPPINGS", "").strip()
    if extra_map:
        preview = bind_extra_mappings(preview, extra_map)
        print(f"Checked {len(json.loads(extra_map))} extra Shopify preview mappings on the preview Worker only.")
    debug_ops = os.environ.get("DROP01_DEBUG_OPS", "").strip()
    debug_hash = os.environ.get("DROP01_DEBUG_HASH", "").strip()
    if debug_ops or debug_hash:
        preview = bind_debug_ops(preview, debug_ops, debug_hash)
        print("Checked canonical NSS->DSers routing and owner-authenticated debug bindings on preview only.")
    reject_review_links(brand)
    preview_stats_bindings(PREVIEW_WORKER)
    opening_bindings(PREVIEW_WORKER)
    preview_support_bindings(PREVIEW_WORKER)
    if options.check:
        print(f"Preflight passed for {len(brand[1])} brand and {len(preview[1])} preview files. No upload.")
        return
    component_bindings(PREVIEW_WORKER, required=True)
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
    account_id = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "").strip()
    if not token or not account_id:
        print("Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID", file=sys.stderr)
        sys.exit(1)
    if not os.environ.get("LAUNCH_SHEETS_AUTH", "").strip():
        sys.exit("Missing the private launch binding")

    deploy_worker(token, account_id, PREVIEW_WORKER, preview, not_found_mode="404-page", run_worker_first=True)
    # Prepare the compatible service first. Only a release from main may
    # activate the public edge, including when a workflow is dispatched by hand.
    if os.environ.get("GITHUB_REF") == "refs/heads/main":
        deploy_worker(token, account_id, MAIN_WORKER, brand, not_found_mode="404-page", run_worker_first=brand_worker_routes(brand[1]))


if __name__ == "__main__":
    main()
