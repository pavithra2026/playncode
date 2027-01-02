"""Static checks of the website build/sources and of the repository, plus gates on scanner reports
(SEC-240 .. SEC-271). Secrets are never printed: only file, line/commit and length.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

import pytest

from helpers import REPO_ROOT

WEB = REPO_ROOT / "website"
DIST = WEB / "dist"
SRC = WEB / "src"
API_DIR = REPO_ROOT / "backend/playncode_api"

SECRET_PATTERNS = {
    "openrouter-key": r"sk-or-v1-[0-9a-f]{32,}",
    "aws-access-key": r"AKIA[0-9A-Z]{16}",
    "private-key": r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    "github-token": r"gh[pousr]_[A-Za-z0-9]{36}",
    "google-api-key": r"AIza[0-9A-Za-z_\-]{35}",
    "jdoodle-literal": r"(?i)client_?(?:id|secret)\s*=\s*\"[0-9a-f]{20,}\"",
    "generic-assignment": r"(?i)(?:api[_-]?key|secret|token)\s*[:=]\s*[\"'][A-Za-z0-9_\-]{24,}[\"']",
}


def _dist_files():
    if not DIST.is_dir():
        pytest.skip("website/dist not built (cd website && npm run build)")
    return [p for p in DIST.rglob("*") if p.is_file() and p.suffix in (".js", ".html", ".css", ".map", ".json", ".txt")]


def _src_files():
    return [p for p in SRC.rglob("*") if p.suffix in (".ts", ".tsx", ".js", ".jsx", ".html")]


def _scan(files, patterns=SECRET_PATTERNS):
    hits = []
    for p in files:
        text = p.read_text(encoding="utf-8", errors="replace")
        for rule, rx in patterns.items():
            for m in re.finditer(rx, text):
                hits.append((p.relative_to(REPO_ROOT).as_posix(), text[:m.start()].count("\n") + 1, rule))
    return hits


# ---------------------------------------------------------------- Website (SEC-240 .. SEC-251)
def test_SEC_240_no_source_maps_in_website_build():
    maps = [p.name for p in _dist_files() if p.suffix == ".map"]
    js = " ".join(p.read_text(encoding="utf-8", errors="replace") for p in _dist_files() if p.suffix == ".js")
    assert not maps and "sourceMappingURL" not in js, maps


def test_SEC_241_no_secrets_in_website_bundle():
    assert not _scan(_dist_files())


def test_SEC_242_no_local_or_private_endpoints_in_bundle():
    rx = {"private-endpoint": r"https?://(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)[:/]"}
    assert not _scan(_dist_files(), rx)


def test_SEC_243_no_third_party_scripts_in_index_html():
    html = (DIST / "index.html").read_text(encoding="utf-8") if DIST.is_dir() else pytest.skip("no dist")
    ext = re.findall(r'<script[^>]+src="(https?://[^"]+)"', html)
    assert not ext, f"external scripts without SRI review: {ext}"


def test_SEC_244_no_mixed_content_urls_in_build():
    rx = {"http-url": r"[\"'(]http://(?!www\.w3\.org)[^\"' )]+"}
    assert not _scan(_dist_files(), rx)


def test_SEC_245_target_blank_links_use_noopener():
    bad = []
    for p in _src_files():
        for i, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
            if "_blank" in line and "noopener" not in line:
                bad.append((p.relative_to(REPO_ROOT).as_posix(), i))
    assert not bad, bad


def test_SEC_246_no_dangerously_set_inner_html():
    assert not [p.name for p in _src_files() if "dangerouslySetInnerHTML" in p.read_text(encoding="utf-8")]


def test_SEC_247_no_eval_or_function_constructor():
    rx = re.compile(r"\beval\s*\(|new\s+Function\s*\(|setTimeout\s*\(\s*['\"]")
    assert not [p.name for p in _src_files() if rx.search(p.read_text(encoding="utf-8"))]


def test_SEC_248_download_and_source_links_use_https():
    cfg = (SRC / "config.ts").read_text(encoding="utf-8")
    urls = re.findall(r"Url:\s*'([^']+)'", cfg)
    assert urls and all(u.startswith("https://") for u in urls), urls


def _report(name):
    for d in (REPO_ROOT / "testing/security/reports", REPO_ROOT / "testing/security/reports/raw"):
        if (d / name).is_file():
            return json.loads((d / name).read_text(encoding="utf-8", errors="replace") or "{}")
    pytest.skip(f"{name} not found - run testing/security/run-security-tests.(ps1|sh) to produce scanner reports first")


def test_SEC_249_npm_audit_no_high_or_critical():
    rep = _report("npm-audit.json")
    vulns = rep.get("metadata", {}).get("vulnerabilities", {})
    assert vulns.get("high", 0) == 0 and vulns.get("critical", 0) == 0, vulns


def test_SEC_250_website_lockfile_committed():
    out = subprocess.run(["git", "ls-files", "website/package-lock.json"], cwd=REPO_ROOT, capture_output=True, text=True).stdout
    assert out.strip() == "website/package-lock.json"


def test_SEC_251_website_declares_content_security_policy():
    html = (DIST / "index.html").read_text(encoding="utf-8") if DIST.is_dir() else pytest.skip("no dist")
    assert "Content-Security-Policy" in html, (
        "FINDING: website/dist/index.html has no <meta http-equiv=\"Content-Security-Policy\"> - static hosting "
        "(e.g. GitHub Pages) cannot add the header, so the page has no CSP at all")


# ---------------------------------------------------------------- Repository (SEC-252 .. SEC-271)
def _git(*args) -> str:
    return subprocess.run(["git", *args], cwd=REPO_ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout


def test_SEC_252_gitignore_covers_local_properties():
    lines = [l.strip() for l in (REPO_ROOT / ".gitignore").read_text(encoding="utf-8").splitlines()]
    assert "local.properties" in lines or "/local.properties" in lines


def test_SEC_253_local_properties_not_tracked():
    assert _git("ls-files", "local.properties", "frontend/local.properties").strip() == ""


def test_SEC_254_no_secrets_in_tracked_files():
    files = [REPO_ROOT / f for f in _git("ls-files").splitlines()
             if Path(f).suffix in (".java", ".kt", ".kts", ".php", ".ts", ".tsx", ".js", ".json", ".xml", ".properties", ".md", ".yml", ".yaml", ".toml", ".sh", ".ps1", ".bat", ".env", ".txt")
             and (REPO_ROOT / f).is_file() and "node_modules" not in f]
    hits = _scan(files)
    assert not hits, f"secret-like values (values redacted) at {hits}"


def _history_hits(rule_rx: str):
    """Search every added line in git history; return [(commit, file)] without the secret value."""
    log = _git("log", "--all", "-p", "--no-color", "--format=commit %H")
    commit = file = None
    hits = []
    rx = re.compile(rule_rx)
    for line in log.splitlines():
        if line.startswith("commit "):
            commit = line.split()[1][:7]
        elif line.startswith("+++ b/"):
            file = line[6:]
        elif line.startswith("+") and rx.search(line):
            hits.append((commit, file))
    return sorted(set(hits))


def test_SEC_255_git_history_has_no_openrouter_key():
    hits = _history_hits(r"sk-or-v1-[0-9a-f]{32,}")
    assert not hits, (f"FINDING: OpenRouter API key committed in git history at (commit, file) {hits}; value redacted. "
                      "Rewriting history is not enough - revoke/rotate the key at openrouter.ai")


def test_SEC_256_git_history_has_no_jdoodle_credentials():
    hits = _history_hits(r"(?i)client(?:Id|Secret)\s*=\s*\"[0-9a-f]{20,}\"")
    assert not hits, (f"FINDING: JDoodle clientId/clientSecret literals committed in git history at (commit, file) {hits}; "
                      "values redacted. Rotate the JDoodle credentials")


def test_SEC_257_no_keystores_or_env_files_tracked():
    tracked = _git("ls-files").splitlines()
    bad = [f for f in tracked if re.search(r"\.(jks|keystore|p12|pem|key)$|(^|/)\.env(\.|$)|google-services\.json$", f)]
    assert not bad, bad


def test_SEC_258_api_database_account_is_not_passwordless_root():
    cfg = (API_DIR / "includes/config.php").read_text(encoding="utf-8")
    user = re.search(r"'DB_USER',\s*getenv\('[A-Z_]+'\)\s*\?:\s*'([^']*)'", cfg).group(1)
    empty_pw = re.search(r"'DB_PASS'.*:\s*''\)", cfg) is not None
    assert not (user == "root" and empty_pw), (
        "FINDING: backend/playncode_api/includes/config.php defaults to MySQL user 'root' with an EMPTY password - the "
        "API runs with full DB privileges (no least privilege) and the DB has no password")


def test_SEC_259_no_sql_built_from_request_input():
    rx = re.compile(r"(query|exec|prepare)\s*\([^;]*(\$_(GET|POST|REQUEST)|input\()")
    hits = [(p.name, l) for p in API_DIR.rglob("*.php") for l, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1) if rx.search(line)]
    assert not hits, hits


def test_SEC_260_display_errors_disabled():
    assert "ini_set('display_errors', '0')" in (API_DIR / "includes/bootstrap.php").read_text(encoding="utf-8")


def test_SEC_261_passwords_hashed_with_password_hash():
    assert "password_hash(" in (API_DIR / "register.php").read_text(encoding="utf-8")
    assert "password_hash(" in (API_DIR / "reset_password.php").read_text(encoding="utf-8")
    assert "password_verify(" in (API_DIR / "login.php").read_text(encoding="utf-8")


def test_SEC_262_no_weak_hash_functions():
    hits = [p.name for p in API_DIR.rglob("*.php") if re.search(r"\b(md5|sha1|crypt)\s*\(", p.read_text(encoding="utf-8"))]
    assert not hits, hits


def test_SEC_263_pdo_native_prepares():
    assert "PDO::ATTR_EMULATE_PREPARES => false" in (API_DIR / "includes/bootstrap.php").read_text(encoding="utf-8")


def test_SEC_264_exception_handler_returns_generic_message():
    text = (API_DIR / "includes/bootstrap.php").read_text(encoding="utf-8")
    handler = text.split("set_exception_handler", 1)[1]
    assert "error_log(" in handler and "getMessage()" not in handler.split("error_log", 1)[1].split("\n", 1)[1]


def test_SEC_265_htaccess_blocks_includes():
    assert re.search(r"RewriteRule \^includes/ - \[F", (API_DIR / ".htaccess").read_text(encoding="utf-8"))


def test_SEC_266_htaccess_disables_directory_indexes():
    assert "Options -Indexes" in (API_DIR / ".htaccess").read_text(encoding="utf-8")


def test_SEC_267_trivy_no_high_or_critical_vulnerabilities():
    rep = _report("trivy.json")
    bad = [(r.get("Target"), v.get("VulnerabilityID"), v.get("Severity")) for r in rep.get("Results", []) or []
           for v in r.get("Vulnerabilities", []) or [] if v.get("Severity") in ("HIGH", "CRITICAL")]
    assert not bad, bad


def test_SEC_268_trivy_no_high_or_critical_misconfigurations():
    rep = _report("trivy.json")
    bad = [(r.get("Target"), m.get("ID"), m.get("Severity")) for r in rep.get("Results", []) or []
           for m in r.get("Misconfigurations", []) or [] if m.get("Severity") in ("HIGH", "CRITICAL") and m.get("Status") == "FAIL"]
    assert not bad, bad


def test_SEC_269_semgrep_no_error_severity_findings():
    rep = _report("semgrep.json")
    # Gate on product code only; findings in the test framework itself (testing/, .github/) are listed in
    # scanner-summary.md and FINDINGS.md section "Test-framework observations".
    bad = [(r["path"].replace("\\", "/"), r["start"]["line"], r["check_id"].split(".")[-1]) for r in rep.get("results", [])
           if r.get("extra", {}).get("severity") == "ERROR" and not r["path"].replace("\\", "/").startswith(("testing/", ".github/"))]
    assert not bad, f"semgrep ERROR findings in application code: {bad}"


def test_SEC_270_gitleaks_working_tree_clean():
    rep = _report("gitleaks-dir.json")
    hits = [(f.get("File"), f.get("StartLine"), f.get("RuleID")) for f in (rep if isinstance(rep, list) else [])]
    assert not hits, f"gitleaks findings in working tree (redacted): {hits}"


def test_SEC_271_local_properties_example_has_no_real_values():
    text = (REPO_ROOT / "frontend/local.properties.example").read_text(encoding="utf-8")
    m = re.search(r"^openrouter\.apiKey=(.*)$", text, re.M)
    assert m and m.group(1).strip() == "", "openrouter.apiKey has a value in the tracked example file"
    text = (REPO_ROOT / "backend/playncode_api/includes/run_config.example.php").read_text(encoding="utf-8")
    for key in ("clientId", "clientSecret"):
        m = re.search(rf"'{key}'\s*=>\s*'(.*?)'", text)
        assert m and m.group(1) == "", f"{key} has a value in the tracked example file"
