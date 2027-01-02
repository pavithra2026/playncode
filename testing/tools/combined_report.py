"""Results of the four test suites for GitHub Actions. Numbers come only from real JUnit reports.

  python testing/tools/combined_report.py gate website
      After one suite: writes its summary. Fails when a test failed that is not listed in testing/known-issues.json.

  python testing/tools/combined_report.py combine --ci ci --out combined-report
      After all suites: one summary, the Excel workbook, HTML and JSON.

Some cases cannot run on GitHub's computers (XAMPP settings, hour-long load tests, JDoodle). For those the
combined report uses the last run on the developer's PC (the reports committed in testing/*/reports) and says so.
"""
import argparse
import html
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "testing/test-cases"))
from generate_workbook import CATALOG, SHEETS, build, collect_results  # noqa: E402

KNOWN = json.loads((ROOT / "testing/known-issues.json").read_text(encoding="utf-8"))
TITLES = {"website": "Website Tests (Playwright)", "mobile": "Android App Tests (Espresso)",
          "security": "Vulnerability & Security Scan", "performance": "API Load & Performance Tests (k6)"}


def say(text):
    print(text)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(text + "\n")


def cell(text):
    return text.replace("|", "/").replace("\n", " ")[:200]


def gate(area):
    results = collect_results()
    prefix = SHEETS[area][1]
    # the phone suite also measures a few PERF and SEC cases, so look at every result of this folder
    mine = {k: v for k, v in results.items() if k.startswith(prefix) or area == "mobile"}
    count = {s: sum(v[0] == s for v in mine.values()) for s in ("Passed", "Failed", "Skipped")}
    say(f"## {TITLES[area]}\n\n**Cases run here:** {count['Passed'] + count['Failed']} | **Passed:** {count['Passed']} | "
        f"**Failed:** {count['Failed']} | **Skipped here:** {count['Skipped']}\n")
    failed = {k: v for k, v in sorted(mine.items()) if v[0] == "Failed"}
    new = [k for k in failed if k not in KNOWN]
    if failed:
        say("| Failed case | Known issue | Message |\n|---|---|---|")
        for k, v in failed.items():
            say(f"| {k} | {cell(KNOWN.get(k, 'NO - new failure'))} | {cell(v[1])} |")
    for k in new:
        print(f"::error title={k} failed::{cell(failed[k][1])}")
    if not count["Passed"]:
        print("::error::No passed test was found in the reports, so the suite did not really run")
        return 1
    return 1 if new else 0


def combine(ci_dir, out):
    out.mkdir(parents=True, exist_ok=True)
    ci = {k: v for k, v in collect_results(ci_dir).items() if v[0] != "Skipped"}
    pc = collect_results()
    merged = {k: (*v[:2], v[2] + " (GitHub run)") for k, v in ci.items()}
    merged |= {k: (*v[:2], v[2] + " (run on the developer's PC)") for k, v in pc.items() if k not in merged}
    build(merged, out / "MASTER_SOFTWARE_TEST_REPORT.xlsx", "results")

    rows, totals = [], [0] * 6
    for area in TITLES:
        ids = [c["id"] for c in json.loads((CATALOG / f"{area}.json").read_text(encoding="utf-8"))]
        status = [merged.get(i, ("Not Executed",))[0] for i in ids]
        row = [len(ids), status.count("Passed"), status.count("Failed"),
               len(ids) - status.count("Passed") - status.count("Failed"),
               sum(i in ci for i in ids), sum(i in merged and i not in ci for i in ids)]
        rows.append((TITLES[area], row))
        totals = [a + b for a, b in zip(totals, row)]
    say("# PlayNCode - Automated Test Results Summary\n")
    for n, (title, r) in enumerate(rows, 1):
        say(f"### {n}. {title}\n- **Total Tests:** {r[0]} | **Passed:** {r[1]} | **Failed:** {r[2]} | **Not Run:** {r[3]}\n")
    head = ["Suite", "Total", "Passed", "Failed", "Not run", "Run on GitHub", "Run on PC"]
    say("| " + " | ".join(head) + " |\n|---|" + "---:|" * 6)
    for title, r in rows + [("**All suites**", totals)]:
        say(f"| {title} | " + " | ".join(map(str, r)) + " |")
    say("\n\"Run on PC\": cases GitHub's computers cannot run (XAMPP settings, hour-long load tests, JDoodle); their last "
        "result from the developer's PC is used.\n")
    failed = {k: v for k, v in sorted(merged.items()) if v[0] == "Failed"}
    if failed:
        say("<details><summary>Failed cases</summary>\n\n| Case | Reason |\n|---|---|")
        for k, v in failed.items():
            say(f"| {k} | {cell(KNOWN.get(k, v[1]))} |")
        say("\n</details>\n")
    say("Download the `full-test-suite-report` artifact below for `MASTER_SOFTWARE_TEST_REPORT.xlsx`, HTML and JSON.")

    (out / "results.json").write_text(json.dumps({k: {"status": v[0], "actual": v[1], "evidence": v[2]} for k, v in sorted(merged.items())}, indent=1), encoding="utf-8")
    body = "".join(f"<tr><td>{k}</td><td class={v[0]}>{v[0]}</td><td>{html.escape(v[1])}</td><td>{html.escape(v[2])}</td></tr>" for k, v in sorted(merged.items()))
    table = "".join("<tr>" + "".join(f"<td>{x}</td>" for x in [t.strip("*"), *r]) + "</tr>" for t, r in rows + [("All suites", totals)])
    (out / "report.html").write_text(
        "<!doctype html><meta charset=utf-8><title>PlayNCode test report</title><style>body{font:14px system-ui;margin:2rem}"
        "table{border-collapse:collapse;margin:1rem 0}td,th{border:1px solid #ccd;padding:4px 8px;text-align:left}.Passed{color:#067647}.Failed{color:#b42318}</style>"
        "<h1>PlayNCode test report</h1><table><tr>" + "".join(f"<th>{h}</th>" for h in head) + f"</tr>{table}</table>"
        f"<table><tr><th>Case<th>Status<th>Result<th>Evidence</tr>{body}</table>", encoding="utf-8")
    return 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["gate", "combine"])
    ap.add_argument("area", nargs="?", choices=list(TITLES))
    ap.add_argument("--ci", type=Path, default=Path("ci"))
    ap.add_argument("--out", type=Path, default=Path("combined-report"))
    a = ap.parse_args()
    sys.exit(gate(a.area) if a.mode == "gate" else combine(a.ci.resolve(), a.out))
