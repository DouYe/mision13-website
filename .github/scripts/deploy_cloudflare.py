#!/usr/bin/env python3
"""
Zero-dependency Cloudflare Workers Static Assets Direct Upload deploy script.
Runs in GitHub Actions on every push to main (Python 3 stdlib only, ~5 seconds).
"""

import base64
import hashlib
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

WORKER_NAME = "mision13-website"
D1_DATABASE_ID = "ab62e16f-9a1d-42f3-8027-fc2fc8b91034"
COMPATIBILITY_DATE = "2026-01-01"

EXCLUDED_DIRS = {".git", ".github", "node_modules", "__pycache__"}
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
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw)
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        print(f"HTTP {e.code} on {method} {url}:\n{err_body}", file=sys.stderr)
        sys.exit(1)


def build_multipart(parts):
    """Build multipart/form-data body from list of (name, filename, content_type, data_bytes)."""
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


def collect_assets(root: Path):
    manifest = {}
    hash_to_file = {}
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(root)
        if any(part in EXCLUDED_DIRS or part.startswith(".") for part in rel.parts[:-1]):
            continue
        if rel.name in EXCLUDED_FILES or rel.name.startswith("."):
            continue
        raw_bytes = path.read_bytes()
        ext = path.suffix.lower()
        ext_no_dot = ext[1:] if ext.startswith(".") else ""
        b64_str = base64.b64encode(raw_bytes).decode("ascii")
        file_hash = hashlib.sha256((b64_str + ext_no_dot).encode("utf-8")).hexdigest()[:32]
        web_path = "/" + "/".join(rel.parts)
        ctype = CONTENT_TYPE_MAP.get(ext) or mimetypes.guess_type(str(path))[0] or "application/octet-stream"
        manifest[web_path] = {"hash": file_hash, "size": len(raw_bytes)}
        hash_to_file[file_hash] = (web_path, ctype, b64_str.encode("ascii"))
    return manifest, hash_to_file


def main():
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
    account_id = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "").strip()
    if not token or not account_id:
        print("Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID", file=sys.stderr)
        sys.exit(1)

    root = Path(__file__).resolve().parents[2]
    worker_path = root / "worker.js"
    worker_bytes = worker_path.read_bytes()

    manifest, hash_to_file = collect_assets(root)
    print(f"Collected {len(manifest)} static assets from {root}")

    # 1. Start assets upload session
    session_url = (
        f"https://api.cloudflare.com/client/v4/accounts/{account_id}"
        f"/workers/scripts/{WORKER_NAME}/assets-upload-session"
    )
    _, session_res = cf_request("POST", session_url, token, body={"manifest": manifest})
    if not session_res.get("success"):
        print("Upload session failed:", session_res, file=sys.stderr)
        sys.exit(1)

    result = session_res["result"]
    upload_jwt = result["jwt"]
    buckets = result.get("buckets") or []
    print(f"Upload session ready: {len(buckets)} bucket(s) to upload")

    # 2. Upload any missing asset buckets
    completion_jwt = upload_jwt
    upload_url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/workers/assets/upload?base64=true"
    for idx, bucket in enumerate(buckets, 1):
        parts = []
        for h in bucket:
            web_path, ctype, b64_bytes = hash_to_file[h]
            parts.append((h, h, ctype, b64_bytes))
        body, mp_ctype = build_multipart(parts)
        status, up_res = cf_request("POST", upload_url, upload_jwt, body=body, content_type=mp_ctype)
        if not up_res.get("success"):
            print(f"Bucket {idx} upload failed:", up_res, file=sys.stderr)
            sys.exit(1)
        if up_res.get("result") and up_res["result"].get("jwt"):
            completion_jwt = up_res["result"]["jwt"]
        print(f"Uploaded bucket {idx}/{len(buckets)} ({len(bucket)} files, HTTP {status})")

    # 3. Deploy Worker script + static assets + D1 binding
    metadata = {
        "main_module": "worker.js",
        "compatibility_date": COMPATIBILITY_DATE,
        "observability": {"enabled": True},
        "bindings": [
            {"name": "ASSETS", "type": "assets"},
            {"name": "DB", "type": "d1", "id": D1_DATABASE_ID},
        ],
        "assets": {
            "jwt": completion_jwt,
            "config": {
                "html_handling": "auto-trailing-slash",
                "not_found_handling": "404-page",
                "run_worker_first": ["/api/*"],
            },
        },
    }

    deploy_parts = [
        ("metadata", None, "application/json", json.dumps(metadata).encode("utf-8")),
        ("worker.js", "worker.js", "application/javascript+module", worker_bytes),
    ]
    deploy_body, deploy_ctype = build_multipart(deploy_parts)
    deploy_url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/workers/scripts/{WORKER_NAME}"
    status, dep_res = cf_request("PUT", deploy_url, token, body=deploy_body, content_type=deploy_ctype)
    if not dep_res.get("success"):
        print("Worker deployment failed:", dep_res, file=sys.stderr)
        sys.exit(1)
    print(f"Deployed {WORKER_NAME} successfully (HTTP {status})!")


if __name__ == "__main__":
    main()
