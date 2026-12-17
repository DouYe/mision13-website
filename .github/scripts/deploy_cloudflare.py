#!/usr/bin/env python3
"""
Zero-dependency Cloudflare Workers Static Assets Direct Upload deploy script.
Deploys BOTH:
  1. mision13-website  (https://mision13.com)         with D1 + /api/* + /qr/*
  2. mision13-preview  (https://preview.mision13.com) with D1 + /api/wishlist + noindex
Runs in GitHub Actions on every push to main (Python 3 stdlib only, ~10 seconds).
"""

import base64
import hashlib
import json
import os
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

MAIN_WORKER = "mision13-website"
PREVIEW_WORKER = "mision13-preview"
D1_DATABASE_ID = "ab62e16f-9a1d-42f3-8027-fc2fc8b91034"
COMPATIBILITY_DATE = "2026-12-14"

EXCLUDED_DIRS = {".git", ".github", "node_modules", "__pycache__", "_preview_src"}
EXCLUDED_FILES = {
    ".nojekyll",
    "CNAME",
    "UPDATE_GUIDE.md",
    "worker.js",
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


def collect_assets(root: Path, skip_dirs):
    manifest = {}
    hash_to_file = {}
    pages = {"index.html", "404.html", "app.js", "robots.txt", "styles.css"}
    if root.name == "_preview_src":
        pages.add("catalog-data.js")
    else:
        pages.update({"privacy/index.html","terms/index.html","qr/index.html",
                      "site-config.js","sitemap.xml"})
    fonts = ("inter","chakra-petch") if root.name == "_preview_src" else ("inter","barlow-condensed","ibm-plex-mono")
    pages.update("assets/"+family+"-LICENSE.txt" for family in fonts)
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(root)
        if any(part in skip_dirs or part.startswith(".") for part in rel.parts[:-1]):
            continue
        if rel.name in EXCLUDED_FILES or rel.name.startswith("."):
            continue
        ext = path.suffix.lower()
        if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
            raise ValueError("Static asset points outside the website")
        if rel.as_posix() not in pages and not (
                rel.parts[0] == "assets" and ext in {".ico",".png",".jpg",".jpeg",".webp",".svg",".woff2"}):
            continue
        raw_bytes = path.read_bytes()
        ext_no_dot = ext[1:] if ext.startswith(".") else ""
        b64_str = base64.b64encode(raw_bytes).decode("ascii")
        file_hash = hashlib.sha256((b64_str + ext_no_dot).encode("utf-8")).hexdigest()[:32]
        web_path = "/" + "/".join(rel.parts)
        ctype = CONTENT_TYPE_MAP[ext]
        manifest[web_path] = {"hash": file_hash, "size": len(raw_bytes)}
        hash_to_file[file_hash] = (web_path, ctype, b64_str.encode("ascii"))
    if any("/" + page not in manifest for page in pages):
        raise ValueError("Missing a required public page or script")
    return manifest, hash_to_file


def deploy_worker(token, account_id, worker_name, src_dir: Path, skip_dirs, not_found_mode, run_worker_first):
    worker_bytes = (src_dir / "worker.js").read_bytes()
    manifest, hash_to_file = collect_assets(src_dir, skip_dirs)
    print(f"[{worker_name}] Collected {len(manifest)} static assets from {src_dir}")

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
        "observability": {"enabled": True, "traces": {"enabled": True}},
        "bindings": [
            {"name": "ASSETS", "type": "assets"},
            {"name": "DB", "type": "d1", "id": D1_DATABASE_ID},
        ],
        "assets": {
            "jwt": completion_jwt,
            "config": {
                # The direct-upload API expects the rule text in metadata, never as a public file.
                "_headers": (Path(__file__).resolve().parents[2] / "_headers").read_text(encoding="utf-8"),
                "html_handling": "auto-trailing-slash",
                "not_found_handling": not_found_mode,
                "run_worker_first": run_worker_first,
            },
        },
    }

    deploy_parts = [
        ("metadata", None, "application/json", json.dumps(metadata).encode("utf-8")),
        ("worker.js", "worker.js", "application/javascript+module", worker_bytes),
    ]
    deploy_body, deploy_ctype = build_multipart(deploy_parts)
    deploy_url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/workers/scripts/{worker_name}"
    status, dep_res = cf_request("PUT", deploy_url, token, body=deploy_body, content_type=deploy_ctype)
    if not dep_res.get("success"):
        print(f"[{worker_name}] Worker deployment failed", file=sys.stderr)
        sys.exit(1)
    print(f"[{worker_name}] Deployed successfully (HTTP {status})!")


def main():
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
    account_id = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "").strip()
    if not token or not account_id:
        print("Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID", file=sys.stderr)
        sys.exit(1)

    root = Path(__file__).resolve().parents[2]
    deploy_worker(
        token, account_id, MAIN_WORKER, root, EXCLUDED_DIRS,
        not_found_mode="404-page",
        run_worker_first=["/api/*", "/qr", "/qr/*"],
    )

    preview_dir = root / "_preview_src"
    if preview_dir.is_dir() and (preview_dir / "worker.js").is_file():
        deploy_worker(
            token, account_id, PREVIEW_WORKER, preview_dir, {"__pycache__", ".git"},
            not_found_mode="404-page",
            run_worker_first=True,
        )


if __name__ == "__main__":
    main()
