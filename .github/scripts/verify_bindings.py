"""Exercise production and preview upload metadata locally, with no network or real credentials."""
import contextlib
import io
import json
from pathlib import Path
from unittest.mock import patch

import deploy_cloudflare as deploy


def verify():
    root = Path(__file__).resolve().parents[2]
    configs = deploy.prepare_sites(root)
    actions = (root / ".github/workflows/deploy.yml").read_text(encoding="utf-8")
    if "FACEBOOK_APP_SECRET" in actions:
        raise ValueError("The Facebook credential must stay in the production dashboard")
    for worker, site in zip((deploy.MAIN_WORKER, deploy.PREVIEW_WORKER), configs, strict=True):
        is_main = worker == deploy.MAIN_WORKER
        modules = site[4]
        if (".github/auth/facebook.mjs" in modules) != is_main:
            raise ValueError("Facebook module mounted on the wrong site")
        if any(path.startswith("/.github/") or path.endswith(".mjs") for path in site[1]):
            raise ValueError("A private server module appeared in the public manifest")
        with patch.dict("os.environ", {"LAUNCH_SHEETS_AUTH": "simulated"}, clear=True), \
                patch.object(deploy, "cf_request", return_value=(200, {"success": True, "result": {"jwt": "offline"}})), \
                patch.object(deploy, "build_multipart", wraps=deploy.build_multipart) as upload, \
                contextlib.redirect_stdout(io.StringIO()):
            deploy.deploy_worker("local", "local", worker, site, "404-page", ["/api/*"])
            parts = upload.call_args.args[0]
            metadata = json.loads(next(value for name, _, _, value in parts if name == "metadata"))
        if metadata.get("keep_bindings", []) != (["secret_text"] if is_main else []):
            raise ValueError("Only production must preserve its dashboard secrets")
        supplied = {binding["name"] for binding in metadata["bindings"]}
        expected = {"DB", "ASSETS"} | ({"LAUNCH_SHEETS_AUTH"} if is_main else set())
        if supplied != expected:
            raise ValueError("Unexpected deployment binding")
        if is_main and (metadata["observability"]["enabled"] or metadata["observability"]["traces"]["enabled"]):
            raise ValueError("Do not enable request logging on account routes")
    print("Verified production and preview binding isolation offline.")


if __name__ == "__main__":
    verify()
