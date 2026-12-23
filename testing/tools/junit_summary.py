"""Summarise JUnit XML reports as Markdown (for GitHub step summaries and local reports).

  python testing/tools/junit_summary.py "Mobile tests" testing/mobile/reports            >> $GITHUB_STEP_SUMMARY
  python testing/tools/junit_summary.py "Security" testing/security/reports --fail-on-failures

Counts passed / failed / skipped per report, lists failed tests (first line of the message, secrets
redacted), and the case IDs (MOB-/WEB-/SEC-/PERF-xxx) they cover. Only real results are counted:
a case with no testcase element is "not executed", never "passed".
"""
import argparse
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ID_RE = re.compile(r"(?<![A-Za-z0-9])(MOB|WEB|SEC|PERF)[-_](\d{3})(?!\d)")
SECRET_RE = re.compile(r"(?i)(secret|password|passwd|api[_-]?key|token|authorization)\s*[:=]\s*\S+")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("title")
    ap.add_argument("paths", nargs="+", help="JUnit XML files or folders to search recursively")
    ap.add_argument("--fail-on-failures", action="store_true")
    a = ap.parse_args()

    files = []
    for p in map(Path, a.paths):
        files += sorted(p.rglob("*.xml")) if p.is_dir() else ([p] if p.exists() else [])
    passed = failed = skipped = 0
    case_ids, failures, seconds = set(), [], 0.0
    for f in files:
        try:
            root = ET.parse(f).getroot()  # nosemgrep: use-defused-xml-parse -- parses our own locally generated JUnit reports, not untrusted input
        except ET.ParseError:
            continue
        for tc in root.iter("testcase"):
            name = tc.get("name", "")
            cls = tc.get("classname", "")
            case_ids |= {f"{m.group(1)}-{m.group(2)}" for m in ID_RE.finditer(f"{cls} {name}")}
            try:
                seconds += float(tc.get("time") or 0)
            except ValueError:
                pass
            bad = tc.find("failure") if tc.find("failure") is not None else tc.find("error")
            if bad is not None:
                failed += 1
                msg = (bad.get("message") or bad.text or "").strip().splitlines()
                failures.append((name, SECRET_RE.sub(r"\1=<redacted>", msg[0] if msg else "")[:160]))
            elif tc.find("skipped") is not None:
                skipped += 1
            else:
                passed += 1

    total = passed + failed + skipped
    executed = passed + failed
    rate = f"{passed / executed:.1%}" if executed else "n/a"
    icon = "✅" if failed == 0 and total else ("❌" if failed else "⚪")
    print(f"## {icon} {a.title}\n")
    if not total:
        print("_No JUnit results were found, so nothing is reported as executed._\n")
        return 1 if a.fail_on_failures else 0
    print("| Tests | Passed | Failed | Skipped | Pass rate | Case IDs covered | Duration |")
    print("|---:|---:|---:|---:|---:|---:|---:|")
    print(f"| {total} | {passed} | {failed} | {skipped} | {rate} | {len(case_ids)} | {seconds:.0f}s |\n")
    if failures:
        print("<details><summary>Failed tests</summary>\n")
        print("| Test | Message |\n|---|---|")
        for n, m in failures[:100]:
            print(f"| `{n[:100]}` | {m.replace('|', '/')} |")
        if len(failures) > 100:
            print(f"| … | {len(failures) - 100} more |")
        print("\n</details>\n")
    print(f"_Reports: {', '.join(str(f) for f in files[:10])}{' …' if len(files) > 10 else ''}_\n")
    return 1 if (a.fail_on_failures and failed) else 0


if __name__ == "__main__":
    sys.exit(main())
