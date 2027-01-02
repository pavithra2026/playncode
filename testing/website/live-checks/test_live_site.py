"""Response headers of the published website (GitHub Pages).

  python -m pytest testing/website/live-checks --junitxml=testing/website/reports/junit-live-site.xml
"""
import os
import re

import requests

SITE = os.environ.get("PLAYNCODE_LIVE_SITE", "https://pavithra2026.github.io/playncode/")


def test_WEB_289_live_site_sends_security_headers():
    h = requests.get(SITE, timeout=20).headers
    csp = h.get("Content-Security-Policy", "")
    missing = [n for n, ok in {
        "Content-Security-Policy": bool(csp), "X-Content-Type-Options": h.get("X-Content-Type-Options") == "nosniff",
        "frame-ancestors / X-Frame-Options": "frame-ancestors" in csp or "X-Frame-Options" in h,
        "Strict-Transport-Security": "Strict-Transport-Security" in h}.items() if not ok]
    assert not missing, f"FINDING: missing on the live site: {missing}. GitHub Pages does not let a site set headers"


def test_PERF_283_live_assets_compressed_and_cached():
    html = requests.get(SITE, timeout=20).text
    asset = re.search(r'src="([^"]+/assets/index-[^"]+\.js)"', html).group(1)
    h = requests.get(requests.compat.urljoin(SITE, asset), headers={"Accept-Encoding": "br, gzip"}, timeout=20).headers
    age = int((re.search(r"max-age=(\d+)", h.get("Cache-Control", "")) or [0, 0])[1])
    assert h.get("Content-Encoding") in ("br", "gzip"), h.get("Content-Encoding")
    assert age >= 31536000, f"FINDING: assets are cached for only {age} s; GitHub Pages does not let a site change this"
