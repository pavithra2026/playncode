"""Mark formerly manual cases as Automated once a test with their ID exists.

  python testing/test-cases/link_automation.py

Reads the device, server, machine and web-vitals checks, finds the case IDs in their test names and writes
automation_status / automation_ref in catalog/*.json (and in performance/cases/manual-cases.json, the source
of those cases). Run it after testing/security/tools/build_catalog.py or testing/performance/tools/build_catalog.py.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
JAVA = "testing/mobile/src/main/java/com/example/playncode/qa/tests/"
FILES = ["testing/mobile/device-checks/test_device_checks.py", "testing/mobile/device-checks/test_layouts.py",
         "testing/security/tests/test_machine_checks.py", "testing/security/tests/test_api_auth_access.py",
         "testing/performance/server-checks/test_server_checks.py", "testing/website/live-checks/test_live_site.py",
         "testing/website/tests/17-web-vitals.spec.ts", *(JAVA + f for f in ("DeviceResourceTest.java", "CodingTest.java", "ChatTest.java", "QuizTest.java"))]
REMARKS = {
    "MOB-207": "Needs a backend started with PLAYNCODE_RUN_CODE=off; skipped on one with JDoodle keys",
    "MOB-218": "Needs a build with any openrouter.apiKey; the phone is offline, so nothing is sent",
}


def refs():
    out = {}
    for f in FILES:
        text = (ROOT / f).read_text(encoding="utf-8")
        names = re.findall(r"(?:def (test_\w+)|public void (\w+)|test\('(\[[A-Z]+-\d+\][^']*)')", text)
        for name in (next(filter(None, n)) for n in names):
            for prefix, num in re.findall(r"(MOB|WEB|SEC|PERF)[_-](\d{3})", name):
                out.setdefault(f"{prefix}-{num}", f"{f}#{name}")
    return out


def main():
    found = refs()
    targets = sorted((ROOT / "testing/test-cases/catalog").glob("*.json")) + [ROOT / "testing/performance/cases/manual-cases.json"]
    for path in targets:
        raw = path.read_bytes().decode("utf-8")
        cases = json.loads(raw)
        changed = 0
        for c in cases:
            if c["id"] in found and c.get("automation_status") != "Automated":
                c["automation_status"], c["automation_ref"] = "Automated", found[c["id"]]
                c["remarks"] = ""
                changed += 1
            if c["id"] in REMARKS:
                c["remarks"] = REMARKS[c["id"]]
        text = json.dumps(cases, ensure_ascii=False, indent=2) + "\n"
        if changed:
            path.write_bytes((text.replace("\n", "\r\n") if "\r\n" in raw else text).encode("utf-8"))
        print(f"{path.name}: {changed} cases linked")


if __name__ == "__main__":
    main()
