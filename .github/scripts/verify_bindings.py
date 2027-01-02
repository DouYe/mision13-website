"""Exercise production and preview upload metadata locally, with no network or real credentials."""
import base64
import contextlib
from fnmatch import fnmatchcase
import io
import json
from pathlib import Path
from unittest.mock import patch

import deploy_cloudflare as deploy


def verify_components():
    # Namespace fixtures are synthetic, with all on-hand quantities private.
    rows = [group+"~"+c for group, colors in {
        "base":"red green blue white black yellow", "clone":"white black gray",
        "aracno":"red blue black", "filo":"whtred redblk whtblu",
        "unidad":"clear red purple", "stand":"black"}.items() for c in colors.split()]
    doc = {"version":1, "checkedAt":"2020-09-01T00:00:00Z",
           "items":[[k, "M13-DUMMY-"+str(i), i] for i, k in enumerate(rows)]}
    raw = json.dumps(doc)
    with patch.dict("os.environ", {"M13_MANUAL_CAPS":raw}, clear=True):
        assert not deploy.component_bindings(deploy.MAIN_WORKER)
        assert deploy.component_bindings(deploy.PREVIEW_WORKER, True) == [
            {"name":"M13_MANUAL_CAPS","type":"secret_text","text":raw}]
    for bad in ["", "{", "null", raw.replace('"stand~black"','"clone~black"'),
                raw.replace('"M13-DUMMY-1"', '"M13-DUMMY-0"'), raw.replace(', 1]', ', -1]')]:
        with patch.dict("os.environ", {"M13_MANUAL_CAPS":bad}, clear=True):
            try:
                deploy.component_bindings(deploy.PREVIEW_WORKER, True)
            except ValueError:
                continue
            raise AssertionError("Invalid private limit accepted")


def verify_opening(site):
    fake = "00000000-0000-4000-8000-000000000002"
    for invalid in ({"M13_OPENING_DB_ID": deploy.D1_DATABASE_ID}, {"M13_OPENING_DB_ID": "not-an-id"},
                    {"M13_OPENING_DB_ID": fake, "M13_PREVIEW_MEASUREMENT_DB_ID": fake}):
        with patch.dict("os.environ", invalid, clear=True):
            try:
                deploy.opening_bindings(deploy.PREVIEW_WORKER)
            except ValueError:
                continue
            raise AssertionError("Invalid opening database accepted")
    with patch.dict("os.environ", {"M13_OPENING_DB_ID": fake}, clear=True), \
            patch.object(deploy, "cf_request", return_value=(200, {"success":True,"result":{"jwt":"offline"}})), \
            patch.object(deploy, "build_multipart", wraps=deploy.build_multipart) as upload, \
            contextlib.redirect_stdout(io.StringIO()):
        assert deploy.opening_bindings(deploy.MAIN_WORKER) == []
        deploy.deploy_worker("local", "local", deploy.PREVIEW_WORKER, site, "404-page", True)
        info = json.loads(next(v for name, _, _, v in upload.call_args.args[0] if name == "metadata"))
        assert not info["observability"]["enabled"] and not info["observability"]["traces"]["enabled"]
        bindings = {b["name"]:b for b in info["bindings"]}
        assert set(bindings) == {"DB", "ASSETS", "OPENING_DB"}
        assert bindings["OPENING_DB"]["id"] == fake != bindings["DB"]["id"]


def verify_optional_counts(site):
    fake = "00000000-0000-4000-8000-000000000001"
    items = {"M13_PREVIEW_MEASUREMENT":"preview-v1","M13_PREVIEW_MEASUREMENT_DB_ID":fake,
             "M13_PREVIEW_INTERACTIONS":"shop-totals-v1","GITHUB_REF":"refs/heads/preview/shop-studio-20261228"}
    for bad in [{"GITHUB_REF":"refs/heads/main"}, {"GITHUB_REF":"refs/heads/preview/unrelated"},
                {"M13_PREVIEW_MEASUREMENT":""}, {"M13_PREVIEW_INTERACTIONS":"yes"},
                {"M13_PREVIEW_MEASUREMENT_DB_ID":""},{"M13_PREVIEW_MEASUREMENT_DB_ID":deploy.D1_DATABASE_ID}]:
        with patch.dict("os.environ", {**items, **bad}, clear=True):
            try:
                deploy.preview_stats_bindings(deploy.PREVIEW_WORKER)
            except ValueError:
                continue
            raise AssertionError("Unexpected interaction binding")
    with patch.dict("os.environ", {**items,"M13_PREVIEW_INTERACTIONS":""}, clear=True):
        stats = deploy.preview_stats_bindings(deploy.PREVIEW_WORKER)
        assert {b["name"] for b in stats} == {"SHOP_METRICS_DB","M13_ANALYTICS"}
    with patch.dict("os.environ", items, clear=True), \
            patch.object(deploy,"cf_request",return_value=(200, {"success":True,"result":{"jwt":"offline"}})), \
            patch.object(deploy,"build_multipart",wraps=deploy.build_multipart) as upload, \
            contextlib.redirect_stdout(io.StringIO()):
        assert deploy.preview_stats_bindings(deploy.MAIN_WORKER) == []
        deploy.deploy_worker("local","local",deploy.PREVIEW_WORKER,site,"404-page",True)
        info = json.loads(next(v for name, _, _, v in upload.call_args.args[0] if name=="metadata"))
        assert not info["observability"]["enabled"] and not info["observability"]["traces"]["enabled"]
        bindings = {b["name"]:b for b in info["bindings"]}
        assert set(bindings) == {"DB","ASSETS","SHOP_METRICS_DB","M13_ANALYTICS","M13_INTERACTIONS"}
        assert bindings["SHOP_METRICS_DB"]["id"] == fake != bindings["DB"]["id"]
        assert bindings["M13_INTERACTIONS"]["text"] == "shop-totals-v1"


def verify_optional_support(site):
    # No actual credentials or mail, even when this runs in CI.
    key = base64.urlsafe_b64encode(bytes(range(32))).decode().rstrip("=")
    items = {"M13_PREVIEW_SUPPORT": "verified-inbox-v1", "M13_PREVIEW_SUPPORT_KEY": key,
             "GITHUB_REF": "refs/heads/preview/shop-studio-20261228"}
    for bad in [{"GITHUB_REF":"refs/heads/main"}, {"GITHUB_REF":"refs/heads/preview/unrelated"},
                {"M13_PREVIEW_SUPPORT":""}, {"M13_PREVIEW_SUPPORT":"typo"},
                {"M13_PREVIEW_SUPPORT_KEY":""}, {"M13_PREVIEW_SUPPORT_KEY":"A"*43}]:
        with patch.dict("os.environ", {**items, **bad}, clear=True):
            try:
                deploy.preview_support_bindings(deploy.PREVIEW_WORKER)
            except ValueError:
                continue
            raise AssertionError("Expected the incomplete support config to fail closed")
    with patch.dict("os.environ", items, clear=True), \
            patch.object(deploy, "cf_request", return_value=(200, {"success":True,"result":{"jwt":"offline"}})), \
            patch.object(deploy, "build_multipart", wraps=deploy.build_multipart) as upload, \
            contextlib.redirect_stdout(io.StringIO()):
        assert deploy.preview_support_bindings(deploy.MAIN_WORKER) == []
        deploy.deploy_worker("local", "local", deploy.PREVIEW_WORKER, site, "404-page", True)
        parts = upload.call_args.args[0]
        info = json.loads(next(value for name, _, _, value in parts if name == "metadata"))
        assert all(key.encode() not in value for name, _, _, value in parts if name != "metadata")
        assert not info["observability"]["enabled"] and not info["observability"]["traces"]["enabled"]
        bindings = {binding["name"]: binding for binding in info["bindings"]}
        assert set(bindings) == {"DB","ASSETS","SHOP_SERVICE_KEY","SHOP_SUPPORT_RECIPIENT","SHOP_SUPPORT_FROM","SHOP_SUPPORT_MAIL"}
        assert bindings["SHOP_SERVICE_KEY"] == {"name":"SHOP_SERVICE_KEY","type":"secret_text","text":key}
        assert bindings["SHOP_SUPPORT_FROM"]["text"] == "info@mision13.com"
        assert bindings["SHOP_SUPPORT_RECIPIENT"]["text"] == "mision13store@outlook.com"
        assert bindings["SHOP_SUPPORT_MAIL"] == {
            "name":"SHOP_SUPPORT_MAIL", "type":"send_email",
            "allowed_sender_addresses":["info@mision13.com"],
            "allowed_destination_addresses":["mision13store@outlook.com"],
        }


def verify_preview_gift(site):
    import secrets
    key = secrets.token_urlsafe(32)
    raw = json.dumps({"version":1, "key":key, "verifier":secrets.token_urlsafe(32), "until":1})
    ref = "refs/heads/preview/gift-legends-20270101"
    cards = json.dumps([secrets.token_urlsafe(32) for _ in range(7)])
    for branch in ("refs/heads/main", "refs/heads/preview/test", ref):
        with patch.dict("os.environ", {"GITHUB_REF":branch,"M13_GIFT_PREVIEW":raw,"M13_GIFT_CARDS_PREVIEW":cards}, clear=True):
            assert not deploy.preview_gift_bindings(deploy.MAIN_WORKER)
            assert len(deploy.preview_gift_bindings(deploy.PREVIEW_WORKER)) == (2 if branch == ref else 0)
    with patch.dict("os.environ", {"GITHUB_REF":ref,"M13_GIFT_CARDS_PREVIEW":cards}, clear=True):
        assert not deploy.preview_gift_bindings(deploy.PREVIEW_WORKER)
    with patch.dict("os.environ", {"GITHUB_REF":ref,"M13_GIFT_PREVIEW":raw,"M13_GIFT_CARDS_PREVIEW":cards}, clear=True), \
            patch.object(deploy, "cf_request", return_value=(200, {"success":True,"result":{"jwt":"offline"}})), \
            patch.object(deploy, "build_multipart", wraps=deploy.build_multipart) as upload, \
            contextlib.redirect_stdout(io.StringIO()) as log:
        deploy.deploy_worker("local", "local", deploy.PREVIEW_WORKER, site, "404-page", True)
        parts = upload.call_args.args[0]
        info = json.loads(next(value for name, _, _, value in parts if name == "metadata"))
        assert all(key.encode() not in value for name, _, _, value in parts if name != "metadata")
        assert key not in log.getvalue()
        assert not info["observability"]["enabled"] and not info["observability"]["traces"]["enabled"]
        gifts = [entry for entry in info["bindings"] if entry["name"] == "M13_GIFT_PREVIEW"]
        assert gifts == [{"name":"M13_GIFT_PREVIEW", "type":"secret_text", "text":raw}]
        assert [e for e in info["bindings"] if e["name"] == "M13_GIFT_CARDS_PREVIEW"] == [
            {"name":"M13_GIFT_CARDS_PREVIEW","type":"secret_text","text":cards}]
        for value in json.loads(cards):
            assert value not in log.getvalue()
            assert all(value.encode() not in data for name, _, _, data in parts if name != "metadata")


def verify():
    verify_components()
    root = Path(__file__).resolve().parents[2]
    configs = deploy.prepare_sites(root)
    # Static, module and worker-level leaks must all stop a release before upload.
    brand, preview = configs
    verify_preview_gift(preview)
    verify_optional_support(preview)
    verify_optional_counts(preview)
    verify_opening(preview)
    fixture=b"https://www.aliexpress.us/item/1234567890123456.html"
    for contaminated in [
        (brand[0]+fixture,*brand[1:]),
        (*brand[:4],{**brand[4],"x.mjs":b"data-review-only"}),
        (*brand[:2],{"x":("/catalog/test.html","text/html",base64.b64encode(fixture))},*brand[3:]),
    ]:
        try:
            deploy.reject_review_links(contaminated)
        except ValueError:
            pass
        else:
            raise AssertionError("Review-link isolation failed")
    try:
        deploy.bind_catalog(brand[4], False, "{}")
    except ValueError:
        pass
    else:
        raise AssertionError("The main Worker accepted Shopify references")
    assert b"PREVIEW_LISTING_URLS" in preview[0]
    assert b"PREVIEW_LISTING_URLS" not in brand[0]
    assert b"DROP01_EXTRA_MAPPINGS" in preview[0]
    assert b"DROP01_EXTRA_MAPPINGS" not in brand[0]
    try:
        deploy.bind_extra_mappings(brand, '{"squad-base~red":{"product":"12000000000001","variant":"12000000000002","routing":"nss","status":"factory_oos"}}')
    except ValueError:
        pass
    else:
        raise AssertionError("The main Worker accepted extra Shopify mappings")
    extra_ok = deploy.bind_extra_mappings(preview, '{"squad-base~red":{"product":"12000000000001","variant":"12000000000002","routing":"nss","status":"factory_oos"}}')
    assert b"12000000000002" in extra_ok[0] and b"DROP01_EXTRA_MAPPINGS" not in extra_ok[0]
    assert b"DROP01_DEBUG_OPS" in preview[0] and b"DROP01_DEBUG_OPS" not in brand[0]
    assert b"DROP01_DEBUG_HASH" in preview[0] and b"DROP01_DEBUG_HASH" not in brand[0]
    try:
        deploy.bind_debug_ops(brand, '{"updatedAt":"x","nssFreshness":"x","rightsNotice":"x","nssComponents":{},"variants":{},"debugOnlyCatalog":[]}', "a" * 64)
    except ValueError:
        pass
    else:
        raise AssertionError("The main Worker accepted debug ops bindings")
    dbg_ok = deploy.bind_debug_ops(preview, '{"updatedAt":"x","nssFreshness":"x","rightsNotice":"x","nssComponents":{},"variants":{},"debugOnlyCatalog":[]}', "a" * 64)
    assert b"DROP01_DEBUG_OPS" not in dbg_ok[0] and b"DROP01_DEBUG_HASH" not in dbg_ok[0]
    capsule={"source":fixture.decode(),"handle":"test-minis-03","single":"12000000000001","four":"12000000000002"}
    combined=deploy.bind_capsule_review(preview, json.dumps(capsule))
    assert fixture in combined[0] and b"DROP01_CAPSULE_REVIEW" not in combined[0]
    for site,raw in [(brand,json.dumps(capsule)),(preview,"{}"),(preview,"[]"),(preview,json.dumps(capsule)[:-1]+',"single":"12000000000001"}')] + [
        (preview,json.dumps({**capsule,**change})) for change in ({"source":"https://example.org/"},{"handle":"test?qty=1"},
            {"single":capsule["four"]},{"single":None},{"four":"0"},{"four":"12345678912345:3"},{"other":True})]:
        try:
            deploy.bind_capsule_review(site,raw)
        except ValueError:
            pass
        else:
            raise AssertionError("Expected the capsule validation to stop this deployment")
    try:
        deploy.add_preview_links(brand,"{}")
    except ValueError:
        pass
    else:
        raise AssertionError("The main Worker accepted a listing map")
    actions = (root / ".github/workflows/deploy.yml").read_text(encoding="utf-8")
    if "FACEBOOK_APP_SECRET" in actions:
        raise ValueError("The Facebook credential must stay in the production dashboard")
    for worker, site in zip((deploy.MAIN_WORKER, deploy.PREVIEW_WORKER), configs, strict=True):
        is_main = worker == deploy.MAIN_WORKER
        if ("/previous-list.js" in site[1]) != is_main or (
                "frame-src 'self' https://www.mision13.com/previous-wishlist;" in site[3]) != is_main:
            raise ValueError("Check previous wishlist reader isolation")
        modules = site[4]
        if (".github/auth/facebook.mjs" in modules) != is_main or ("private-demo.mjs" in modules) != is_main:
            raise ValueError("Production-only module mounted on the wrong site")
        if any(path.startswith("/.github/") or path.endswith(".mjs") for path in site[1]):
            raise ValueError("A private server module appeared in the public manifest")
        with patch.dict("os.environ", {"LAUNCH_SHEETS_AUTH": "simulated"}, clear=True), \
                patch.object(deploy, "cf_request", return_value=(200, {"success": True, "result": {"jwt": "offline"}})), \
                patch.object(deploy, "build_multipart", wraps=deploy.build_multipart) as upload, \
                contextlib.redirect_stdout(io.StringIO()):
            routes = deploy.brand_worker_routes(site[1]) if is_main else True
            deploy.deploy_worker("local", "local", worker, site, "404-page", routes)
            parts = upload.call_args.args[0]
            metadata = json.loads(next(value for name, _, _, value in parts if name == "metadata"))
        first = metadata["assets"]["config"]["run_worker_first"]
        if is_main:
            def matches(path):
                return (any(fnmatchcase(path, pat) for pat in first if not pat.startswith("!"))
                        and not any(fnmatchcase(path, pat[1:]) for pat in first if pat.startswith("!")))
            for path in ["/", "/index.html", "/shop-assets/squad-red.jpg", "/try/shopify", "/api/account/session", "/api/launch/join", "/catalog/", "/previous-wishlist", "/qr", "/qr/5",
                         "/private-testing/example", "/products/mision13-escuadron-clasico", "/collections/iconos",
                         "/es-mx/collections/iconos", "/en", "/1234/orders/example", "/cart"]:
                if not matches(path):
                    raise ValueError(f"Missing Worker route for {path}")
            for path in ["/privacy/", "/terms/", "/assets/logo.png", "/catalog/assets/pic.jpg",
                         "/account.js", "/app.js", "/catalog/styles.css", "/sitemap.xml"]:
                if matches(path):
                    raise ValueError(f"Unexpected Worker invocation for {path}")
        elif first is not True:
            raise ValueError("Preview must retain its own routing")
        if metadata.get("keep_bindings", []) != (["secret_text"] if is_main else []):
            raise ValueError("Only production must preserve its dashboard secrets")
        supplied = {binding["name"] for binding in metadata["bindings"]}
        expected = {"DB", "ASSETS"} | ({"LAUNCH_SHEETS_AUTH","STOREFRONT"} if is_main else set())
        if supplied != expected:
            raise ValueError("Unexpected deployment binding")
        if is_main and (metadata["observability"]["enabled"] or metadata["observability"]["traces"]["enabled"]):
            raise ValueError("Do not enable request logging on account routes")
    print("Verified production and preview binding isolation offline.")


if __name__ == "__main__":
    verify()
