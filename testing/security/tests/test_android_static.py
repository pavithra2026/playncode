"""Static security checks of the Android app: manifest, network security config, Gradle, sources, APK
(SEC-204 .. SEC-239). Secret VALUES are never printed - only key names, files and lengths.
"""
from __future__ import annotations

import re
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

import pytest

from helpers import REPO_ROOT

APP = REPO_ROOT / "frontend" / "app"
MANIFEST = APP / "src/main/AndroidManifest.xml"
NSC = APP / "src/main/res/xml/network_security_config.xml"
GRADLE = APP / "build.gradle.kts"
JAVA = APP / "src/main/java"
LAYOUTS = APP / "src/main/res/layout"
APK = APP / "build/outputs/apk/debug/app-debug.apk"
LOCAL_PROPS = REPO_ROOT / "frontend" / "local.properties"
A = "{http://schemas.android.com/apk/res/android}"


@pytest.fixture(scope="module")
def manifest():
    return ET.parse(MANIFEST).getroot()  # nosemgrep: use-defused-xml-parse -- parses this repository's own Android XML files, not untrusted input


@pytest.fixture(scope="module")
def nsc():
    return ET.parse(NSC).getroot()  # nosemgrep: use-defused-xml-parse -- parses this repository's own Android XML files, not untrusted input


@pytest.fixture(scope="module")
def gradle():
    return GRADLE.read_text(encoding="utf-8")


@pytest.fixture(scope="module")
def java_sources():
    return {p: p.read_text(encoding="utf-8", errors="replace") for p in JAVA.rglob("*.java")}


def rel(p: Path) -> str:
    return p.relative_to(REPO_ROOT).as_posix()


def test_SEC_204_allow_backup_disabled(manifest):
    app = manifest.find("application")
    assert app.get(A + "allowBackup") != "true", (
        "FINDING: android:allowBackup=\"true\" (frontend/app/src/main/AndroidManifest.xml) - SharedPreferences with the "
        "logged-in user's id/name/email can be extracted with adb backup / device transfer")


def test_SEC_205_only_launcher_activity_exported(manifest):
    exported = []
    for act in manifest.iter("activity"):
        has_filter = act.find("intent-filter") is not None
        if act.get(A + "exported") == "true" or (act.get(A + "exported") is None and has_filter):
            exported.append(act.get(A + "name"))
    assert exported == [".SplashActivity"], f"exported activities: {exported}"


SENSITIVE = ["LoginActivity", "SignupActivity", "ResetPasswordActivity", "HomeActivity", "ProfileActivity",
             "EditProfileActivity", "SettingsActivity", "CodingActivity", "FactsChatActivity", "SubscriptionActivity"]


@pytest.mark.parametrize("name", SENSITIVE, ids=[f"SEC-{206 + i:03d}-{n}-not-exported" for i, n in enumerate(SENSITIVE)])
def test_sensitive_activity_not_exported(manifest, name):
    acts = {a.get(A + "name"): a for a in manifest.iter("activity")}
    act = acts.get("." + name)
    assert act is not None, f"{name} not declared"
    exported = act.get(A + "exported")
    assert exported != "true", f"{name} is exported"
    if exported is None:
        assert act.find("intent-filter") is None, f"{name} has an intent-filter and no explicit exported=false"


def test_SEC_216_no_exported_services_receivers_providers(manifest):
    for tag in ("service", "receiver", "provider"):
        for c in manifest.iter(tag):
            assert c.get(A + "exported") != "true", f"exported {tag}: {c.get(A + 'name')}"


def test_SEC_217_only_internet_permission_requested(manifest):
    perms = [p.get(A + "name") for p in manifest.iter("uses-permission")]
    assert perms == ["android.permission.INTERNET"], perms


DANGEROUS = ["CAMERA", "READ_CONTACTS", "ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION", "RECORD_AUDIO", "READ_SMS",
             "READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE", "READ_PHONE_STATE", "SYSTEM_ALERT_WINDOW", "REQUEST_INSTALL_PACKAGES"]


def test_SEC_218_no_dangerous_permissions(manifest):
    perms = " ".join(p.get(A + "name") for p in manifest.iter("uses-permission"))
    assert not [d for d in DANGEROUS if d in perms]


def test_SEC_219_cleartext_traffic_not_permitted_globally(nsc):
    base = nsc.find("base-config")
    assert base is None or base.get("cleartextTrafficPermitted") != "true", (
        "FINDING: <base-config cleartextTrafficPermitted=\"true\"> in res/xml/network_security_config.xml - the app "
        "may send login/register/reset-password credentials over plain HTTP to any host")


def test_SEC_220_no_hardcoded_private_ip_in_network_config():
    text = NSC.read_text(encoding="utf-8")
    ips = re.findall(r">\s*(\d+\.\d+\.\d+\.\d+)\s*<", text)
    private = [ip for ip in ips if ip != "10.0.2.2"]
    assert not private, f"FINDING: developer LAN IP(s) hard-coded in network_security_config.xml: {private}"


def test_SEC_221_only_system_trust_anchors(nsc):
    srcs = [c.get("src") for c in nsc.iter("certificates")]
    assert "user" not in srcs, "user-installed CAs trusted (eases MITM)"


def test_SEC_222_manifest_does_not_set_uses_cleartext_traffic(manifest):
    assert manifest.find("application").get(A + "usesCleartextTraffic") != "true"


def test_SEC_223_api_base_url_uses_https(gradle):
    m = re.search(r'"API_BASE_URL",\s*"\\"(\w+)://', gradle)
    assert m, "API_BASE_URL buildConfigField not found"
    assert m.group(1) == "https", (
        "FINDING: frontend/app/build.gradle.kts builds API_BASE_URL as http://<host>:<port>/playncode_api/ - credentials and "
        "user data travel unencrypted")


def test_SEC_224_third_party_endpoints_use_https(java_sources):
    bad = [(rel(p), u) for p, t in java_sources.items() for u in re.findall(r'"(http://[^"]+)"', t)]
    assert not bad, bad


def test_SEC_225_release_build_is_minified(gradle):
    release = gradle.split("release {", 1)[1].split("}", 1)[0]
    assert "isMinifyEnabled = true" in release, (
        "FINDING: release buildType has isMinifyEnabled = false - no R8 shrinking/obfuscation, so BuildConfig keys and "
        "logic are trivially readable after decompilation")


def test_SEC_226_release_build_not_debuggable(gradle):
    assert not re.search(r"isDebuggable\s*=\s*true", gradle.split("release {", 1)[1].split("}", 1)[0])


def _apk():
    if not APK.is_file():
        pytest.skip(f"{rel(APK)} not built (run ./gradlew assembleDebug in frontend/)")
    return zipfile.ZipFile(APK)


def test_SEC_227_debug_apk_is_flagged_debuggable_and_must_not_ship():
    """The compiled manifest of the debug APK carries android:debuggable - expected for debug builds;
    this check confirms the APK under test is a debug build that must never be distributed."""
    with _apk() as z:
        axml = z.read("AndroidManifest.xml")
    assert "debuggable".encode("utf-16-le") in axml or b"debuggable" in axml


def _local_secret(key: str) -> str:
    if not LOCAL_PROPS.is_file():
        return ""
    for line in LOCAL_PROPS.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.strip().startswith(key + "="):
            return line.split("=", 1)[1].strip()
    return ""


KEYS = [("SEC-228", "JDOODLE_CLIENT_ID", "jdoodle.clientId"),
        ("SEC-229", "JDOODLE_CLIENT_SECRET", "jdoodle.clientSecret"),
        ("SEC-230", "OPENROUTER_API_KEY", "openrouter.apiKey")]


@pytest.mark.parametrize("cid,field,prop", KEYS, ids=[f"{c}-apk-embeds-{f}" for c, f, _ in KEYS])
def test_apk_does_not_embed_third_party_key(cid, field, prop):
    with _apk() as z:
        dex = b"".join(z.read(n) for n in z.namelist() if n.endswith(".dex"))
    assert field.encode() in dex, f"BuildConfig.{field} not found in APK - build layout changed?"
    value = _local_secret(prop)
    if not value:
        return  # key empty at build time -> BuildConfig holds "" (nothing to leak); recorded as pass
    leaked, n = value.encode() in dex, len(value)  # computed separately so pytest never prints the secret
    value = None
    assert not leaked, (
        f"FINDING: BuildConfig.{field} ({prop} from local.properties, value <REDACTED len={n}>) is "
        f"embedded as a plain string in {rel(APK)} - anyone with the APK can extract and abuse the key")


SECRET_RES = [r'(?i)(client_?secret|api_?key|clientId|token)\s*=\s*"[A-Za-z0-9_\-]{12,}"', r"sk-or-v1-[0-9a-f]{20,}",
              r"AKIA[0-9A-Z]{16}", r"-----BEGIN (RSA |EC )?PRIVATE KEY-----"]


def test_SEC_231_no_hardcoded_secrets_in_java_sources(java_sources):
    hits = [(rel(p), t[:m.start()].count("\n") + 1) for p, t in java_sources.items() for rx in SECRET_RES for m in re.finditer(rx, t)]
    assert not hits, f"hard-coded secret-like literals at (file, line): {hits}"


def test_SEC_232_no_insecure_webview_usage(java_sources):
    bad = [rel(p) for p, t in java_sources.items() if re.search(r"addJavascriptInterface|setAllowFileAccessFromFileURLs\(true|setAllowUniversalAccessFromFileURLs\(true", t)]
    assert not bad, bad


def test_SEC_233_shared_preferences_private(java_sources):
    bad = [rel(p) for p, t in java_sources.items() if re.search(r"MODE_WORLD_(READABLE|WRITEABLE)", t)]
    assert not bad
    pm = (JAVA / "com/example/playncode/network/PrefManager.java").read_text(encoding="utf-8")
    assert "Context.MODE_PRIVATE" in pm


def test_SEC_234_no_logging_of_secrets(java_sources):
    rx = re.compile(r"Log\.[vdiwe]\([^;]*(password|passwd|secret|apiKey|API_KEY|clientSecret)", re.I)
    hits = [(rel(p), t[:m.start()].count("\n") + 1) for p, t in java_sources.items() for m in rx.finditer(t)]
    assert not hits, f"sensitive values logged at {hits}"


def test_SEC_235_password_not_persisted_locally(java_sources):
    hits = [rel(p) for p, t in java_sources.items() if re.search(r"put(String)?\(\s*\"?[A-Z_a-z]*pass", t, re.I)]
    assert not hits, f"password written to SharedPreferences in {hits}"


def test_SEC_236_no_trust_all_tls(java_sources):
    rx = re.compile(r"X509TrustManager|ALLOW_ALL_HOSTNAME_VERIFIER|hostnameVerifier\s*\(|checkServerTrusted\s*\([^)]*\)\s*\{\s*\}")
    hits = [rel(p) for p, t in java_sources.items() if rx.search(t)]
    assert not hits, f"custom/trust-all TLS handling in {hits}"


def test_SEC_237_password_fields_masked():
    for layout, ids in {"activity_login.xml": ["et_password"], "activity_signup.xml": ["et_password", "et_confirm_password"],
                        "activity_reset_password.xml": ["etPassword", "etConfirmPassword"]}.items():
        root = ET.parse(LAYOUTS / layout).getroot()  # nosemgrep: use-defused-xml-parse -- parses this repository's own Android XML files, not untrusted input
        found = {e.get(A + "id", "").split("/")[-1]: e for e in root.iter()}
        for i in ids:
            assert i in found, f"{layout}: {i} missing"
            assert "textPassword" in (found[i].get(A + "inputType") or ""), f"{layout}: {i} not textPassword"


def test_SEC_238_no_deep_link_intent_filters(manifest):
    data = [d.attrib for d in manifest.iter("data")]
    assert not data, f"deep links declared (validate their input): {data}"


def test_SEC_239_sdk_levels_current(gradle):
    min_sdk = int(re.search(r"minSdk\s*=\s*(\d+)", gradle).group(1))
    target = int(re.search(r"targetSdk\s*=\s*(\d+)", gradle).group(1))
    assert min_sdk >= 24 and target >= 34, (min_sdk, target)
