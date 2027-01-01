"""Deploy an isolated, authenticated phone review. There are no production paths here."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import time
import urllib.error
import urllib.request

from deploy_cloudflare import build_multipart

REF = "refs/heads/preview/phone-shop-two-20261231"
LIMIT = 24 * 1024 * 1024
# Verify both the sealed resource count and the exact destination before any write.
# Only package integrity hashes are pinned here. Access keys never enter CI.
SHOP_ONE = "ade6c860b2784c7dca5e1670810964a0735d7db4a0aa43b6d2c5d373d7f82dcf"
PREVIOUS_ONE = "30bfcd4f1bd2afbd385e3d71bbaa0a1578b64ceafad834f8287796df2b2d6f8a"
TEST_DIGEST = "d686b9673d2fad3a8c6bbddd9253abf080313b642f5547864e20c0a799a8362b"
SHOP_TWO = "770b5872d8d306266631b2484fc6b45291536f107870fcf12685879851f204a6"
REVIEWS = {
    SHOP_TWO: ("m13-review-c0f8306ba6ee", 197),
    SHOP_ONE: ("m13-review-68315ed60e12", 134),
    PREVIOUS_ONE: ("m13-review-68315ed60e12", 134),
    "c0f8306ba6ee0809f5e9dd6bf868c58205b02782f18e70239a619e532062609a": ("m13-review-c0f8306ba6ee", 197),
    "68315ed60e12a74965d4dc432e308da575fc27965f2353e32b226a8b06ea85ee": ("m13-review-68315ed60e12", 134),
    "cf1332db33e412a4a7afa1d4c6d18ad7a04c7ef631a5eb95147144e9231538f6": ("m13-review-c0f8306ba6ee", 197),
}


def check(ok, what):
    if not ok:
        raise RuntimeError(what)


class DenyRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def read(url, method="GET", headers=None, body=None, limit=LIMIT):
    request = urllib.request.Request(url, method=method, data=body,
                                     headers={"User-Agent": "Mision13-Isolated-Preview/1", **(headers or {})})
    with urllib.request.build_opener(DenyRedirect).open(request, timeout=90) as response:
        result = response.read(limit + 1)
    check(len(result) <= limit, "Response too large")
    return result


def unpack(blob, expected):
    check(expected in REVIEWS, "Unapproved package revision")
    check(len(blob) <= LIMIT and hashlib.sha256(blob).hexdigest() == expected, "Digest mismatch")
    check(blob.startswith(b"PHONE1\n") and blob[71:72] == b"\n", "Invalid package format")
    digest = blob[7:71].decode("ascii")
    check(re.fullmatch(r"[0-9a-f]{64}", digest), "Invalid digest")
    manifest, files, offset = {}, {}, 72
    while offset < len(blob):
        check(len(blob) >= offset + 36, "Incomplete file header")
        key = blob[offset:offset+32].hex()
        size = int.from_bytes(blob[offset+32:offset+36], "big")
        offset += 36
        check(28 < size < 8 * 1024 * 1024 and offset + size <= len(blob), "Invalid asset size")
        path = "/" + key + ".bin"
        payload = blob[offset:offset+size]
        offset += size
        tag = hashlib.sha256(payload).hexdigest()[:32]
        check(path not in manifest and tag not in files, "Duplicate asset")
        manifest[path] = {"hash": tag, "size": size}
        files[tag] = payload
    check(len(files) == REVIEWS[expected][1], "Unexpected asset count")
    return digest, manifest, files


def deploy(blob, expected):
    if blob is not None:
        digest, manifest, files = unpack(blob, expected)
    account = os.environ["CLOUDFLARE_ACCOUNT_ID"].strip()
    api_key = os.environ["CLOUDFLARE_API_TOKEN"].strip()
    check(re.fullmatch(r"[a-f0-9]{32}", account) and api_key, "Missing deploy credentials")
    root = "https://api.cloudflare.com/client/v4/accounts/" + account + "/workers"
    check(expected in REVIEWS, "Unapproved review")
    name = REVIEWS[expected][0]
    check(re.fullmatch("m13-review-[0-9a-f]{12}", name), "Invalid review name")
    script = "/scripts/" + name

    def api(path, method="GET", data=None, ctype=None, auth=None):
        if isinstance(data, dict):
            data, ctype = json.dumps(data).encode(), "application/json"
        headers = {"Authorization": "Bearer " + (auth or api_key)}
        if ctype:
            headers["Content-Type"] = ctype
        try:
            response = json.loads(read(root + path, method, headers, data, limit=4*1024*1024))
        except urllib.error.HTTPError as exc:
            try:
                codes = [int(row["code"]) for row in json.load(exc).get("errors", [])]
            except Exception:
                codes = []
            raise RuntimeError(f"{method} {path}: HTTP {exc.code} {codes}") from None
        check(response.get("success") is True, "Cloudflare API failure at " + path)
        return response.get("result")

    domain = api("/subdomain").get("subdomain", "")
    check(re.fullmatch(r"[a-z0-9-]{1,63}", domain), "Requires existing workers.dev access")
    host = name + "." + domain + ".workers.dev"
    if blob is None and expected == SHOP_ONE:
        check(name == "m13-review-68315ed60e12", "Unexpected review name")
        status = api(script + "/subdomain")
        check(status.get("enabled") is True and not status.get("previews_enabled"), "Unexpected destination")
        details = next((s for s in api("/scripts") if s.get("id")==name), None)
        check(details is not None, "Missing isolated Worker")
        tag = details.get("migration_tag")
        check(tag in (None, "", "test-counts-v1"), "Unrecognized migration")
        current=api(script+"/settings")
        public={row["name"]:row.get("text") for row in current.get("bindings",[]) if row.get("type")=="plain_text"}
        check(public.get("PHOTO_CHECKOUT")=="on" and public.get("PREVIEW_HOST")==host and
              re.fullmatch("[a-f0-9]{64}",public.get("ACCESS_DIGEST","")), "Release first photo shop before enabling review counts")
        # Only the opt-in testing secret's digest is stored. No user data,
        # access keys, existing shop services or customer database are bound.
        metadata = {
            "main_module":"phone.mjs","compatibility_date":"2026-12-14",
            "observability":{"enabled":False,"logs":{"enabled":False},"traces":{"enabled":False}},
            "keep_assets":True,
            "bindings":[{"type":"assets","name":"ASSETS"},
                        *[{"type":"plain_text","name":k,"text":public[k]} for k in ("ACCESS_DIGEST","PREVIEW_HOST","PHOTO_CHECKOUT")],
                        {"type":"plain_text","name":"TESTER_DIGEST","text":TEST_DIGEST},
                        {"type":"durable_object_namespace","name":"REVIEW_COUNTS","class_name":"ReviewCounts"}]
        }
        if not tag:
            metadata["migrations"]={"new_tag":"test-counts-v1","steps":[{"new_sqlite_classes":["ReviewCounts"]}]}
        code=Path(__file__).with_name("phone_review.mjs").read_bytes()
        body,ctype=build_multipart([
            ("metadata", None, "application/json", json.dumps(metadata).encode()),
            ("phone.mjs", "phone.mjs", "application/javascript+module", code)
        ])
        api(script,"PUT",body,ctype)
        print("Enabled isolated first-shop search tests only.",flush=True)
        return
    if blob is None:
        check(name == "m13-review-c0f8306ba6ee", "Only the original isolated review may be refreshed")
        status = api(script + "/subdomain")
        check(status.get("enabled") is True and not status.get("previews_enabled"), "Unexpected destination")
        metadata = {
            "main_module": "phone.mjs",
            "compatibility_date": "2026-12-14",
            "observability": {"enabled": False, "logs": {"enabled": False}, "traces": {"enabled": False}},
            "keep_assets": True,
            "keep_bindings": ["plain_text"],
            "bindings": [{"name": "ASSETS", "type": "assets"}]
        }
        code = Path(__file__).with_name("phone_review.mjs").read_bytes()
        body, ctype = build_multipart([
            ("metadata", None, "application/json", json.dumps(metadata).encode()),
            ("phone.mjs", "phone.mjs", "application/javascript+module", code)
        ])
        api(script, "PUT", body, ctype)
        print("Updated existing isolated review only. Review host:", host, flush=True)
        return
    first = expected in (SHOP_ONE, PREVIOUS_ONE)
    updating = name == "m13-review-c0f8306ba6ee" or first
    if updating:
        status = api(script + "/subdomain")
        check(status.get("enabled") is True and not status.get("previews_enabled"), "Unexpected destination")
        if expected == SHOP_TWO:
            # Retain the existing preview key and isolated host. No customer
            # database, tracking, account or order-processing bindings.
            rows = api(script + "/settings").get("bindings", [])
            public = {r.get("name"):r.get("text") for r in rows if r.get("type")=="plain_text"}
            previous = {"ACCESS_DIGEST": digest, "PREVIEW_HOST": host}
            check(name == "m13-review-c0f8306ba6ee" and
                  public in (previous, dict(previous, PHOTO_CHECKOUT="on")) and
                  len(rows) == len(public)+1 and
                  any(r.get("type")=="assets" and r.get("name")=="ASSETS" for r in rows),
                  "Second preview access or bindings changed")
        if first:
            current=api(script + "/settings")
            rows=current.get("bindings",[])
            # Preserve the same host-only access, original isolated review namespace,
            # and opt-in key. No database migration, counter read or public Worker.
            expected_keys={"ACCESS_DIGEST":digest,"PREVIEW_HOST":host,
                           "TESTER_DIGEST":TEST_DIGEST,"PHOTO_CHECKOUT":"on"}
            actual_keys={r.get("name"):r.get("text") for r in rows if r.get("type")=="plain_text"}
            other=[r for r in rows if r.get("type")!="plain_text"]
            check(name=="m13-review-68315ed60e12" and actual_keys==expected_keys and
                  len(rows)==6 and len(other)==2 and
                  any(r.get("type")=="assets" and r.get("name")=="ASSETS" for r in other) and
                  any(r.get("type")=="durable_object_namespace" and r.get("name")=="REVIEW_COUNTS"
                      and r.get("class_name")=="ReviewCounts" and r.get("script_name") in (None,"",name)
                      for r in other), "Review access or bindings changed")
    else:
        check(not any(row.get("id") == name for row in api("/scripts")), "Review already exists; verify it first")
    print("Checked isolated destination and package. Sealed files:", len(files), flush=True)
    session = api(script + "/assets-upload-session", "POST", {"manifest": manifest})
    session_key = completion = session["jwt"]
    for bucket in session.get("buckets") or []:
        parts = [(k, k, "application/octet-stream", base64.b64encode(files[k])) for k in bucket]
        body, content_type = build_multipart(parts)
        result = api("/assets/upload?base64=true", "POST", body, content_type, session_key)
        if result and result.get("jwt"):
            completion = result["jwt"]
    metadata = {
        "main_module": "phone.mjs",
        "compatibility_date": "2026-12-14",
        "observability": {"enabled": False, "logs": {"enabled": False}, "traces": {"enabled": False}},
        "bindings": [
            {"name": "ASSETS", "type": "assets"},
            {"name": "ACCESS_DIGEST", "type": "plain_text", "text": digest},
            {"name": "PREVIEW_HOST", "type": "plain_text", "text": host},
            *([{"name":"PHOTO_CHECKOUT","type":"plain_text","text":"on"}] if expected==SHOP_TWO else []),
            *([{"name":"PHOTO_CHECKOUT","type":"plain_text","text":"on"},
               {"name":"TESTER_DIGEST","type":"plain_text","text":TEST_DIGEST},
               {"name":"REVIEW_COUNTS","type":"durable_object_namespace","class_name":"ReviewCounts"}]
              if first else [])
        ],
        "assets": {"jwt": completion, "config": {
            "html_handling": "none", "not_found_handling": "none", "run_worker_first": True
        }}
    }
    code = Path(__file__).with_name("phone_review.mjs").read_bytes()
    body, ctype = build_multipart([
        ("metadata", None, "application/json", json.dumps(metadata).encode()),
        ("phone.mjs", "phone.mjs", "application/javascript+module", code)
    ])
    api(script, "PUT", body, ctype)
    print("Uploaded isolated Worker:", name, flush=True)
    if not updating:
        api(script + "/subdomain", "POST", {"enabled": True, "previews_enabled": False})
    status = api(script + "/subdomain")
    check(status.get("enabled") is True and not status.get("previews_enabled"), "Check review route")
    print("Review host:", host, flush=True)


def fetch_review(source, digest):
    # Accept only the tunnel slug printed by cloudflared, with its optional
    # zone. The HTTPS suffix, port, package identity and endpoint are fixed.
    check(re.fullmatch(r"[a-z0-9][a-z0-9-]{2,61}[a-z0-9](?:\.z1)?", source), "Invalid transfer host")
    check(digest in REVIEWS, "Unapproved package revision")
    url = "https://" + source + ".trycloudflare.com/" + digest + ".bin"
    for attempt in range(3):
        try:
            return read(url)
        except urllib.error.HTTPError:
            raise
        except urllib.error.URLError as exc:
            if attempt == 2:
                raise RuntimeError("Temporary transfer failed: " + type(exc.reason).__name__) from None
            time.sleep(7 * (attempt + 1))


def main():
    check(os.environ.get("GITHUB_REPOSITORY") == "DouYe/mision13-website"
          and os.environ.get("GITHUB_REF") == REF
          and os.environ.get("GITHUB_EVENT_NAME") == "workflow_dispatch", "Wrong repository, ref or event")
    digest = os.environ.get("REVIEW_SHA256", "")
    check(re.fullmatch("[a-f0-9]{64}", digest), "Invalid review hash")
    bundle = Path(os.environ["RUNNER_TEMP"]) / "review.bin"
    if sys.argv[1:] == ["stage"]:
        source = os.environ.get("REVIEW_TRANSFER", "")
        blob = fetch_review(source, digest)
        unpack(blob, digest)
        with bundle.open("xb") as out:
            out.write(blob)
        print("Verified sealed, non-executable resource package")
    elif sys.argv[1:] == ["publish"]:
        deploy(bundle.read_bytes(), digest)
    elif sys.argv[1:] == ["refresh"]:
        deploy(None, digest)
    else:
        raise RuntimeError("Unknown command")


if __name__ == "__main__":
    try:
        main()
    except RuntimeError as err:
        sys.exit(str(err))
    except Exception as err:
        sys.exit("Review stopped: " + type(err).__name__)
