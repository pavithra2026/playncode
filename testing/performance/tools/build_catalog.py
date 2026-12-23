"""Build testing/test-cases/catalog/performance.json (PERF-001..PERF-300) from the case lists that
live next to the code that executes them:

  * testing/performance/scripts/*.js         -> `export const CASES = [...]` between // @cases-begin/end
  * testing/performance/tools/analyze_resources.py -> `CASES = [...]` between # @cases-begin/end
  * testing/performance/cases/manual-cases.json    -> Manual / Not Automatable cases

So a threshold and its catalog entry can never drift apart: edit the case in the script, re-run
    python testing/performance/tools/build_catalog.py
    python testing/test-cases/validate_catalog.py performance
"""
import json
import re
from pathlib import Path

PERF = Path(__file__).resolve().parents[1]
ROOT = PERF.parents[1]
OUT = ROOT / "testing" / "test-cases" / "catalog" / "performance.json"
PROFILES = json.loads((PERF / "scenarios" / "profiles.json").read_text(encoding="utf-8"))
MARK = re.compile(r"@cases-begin\n(.*?)\n(?://|#) @cases-end", re.S)


def extract(path: Path):
    m = MARK.search(path.read_text(encoding="utf-8"))
    if not m:
        return []
    body = m.group(1).strip()
    body = re.sub(r"^(export const CASES =|CASES =)\s*", "", body).rstrip(";")
    body = re.sub(r",\s*\]$", "]", body)  # trailing comma
    return json.loads(body)


def vus(p):
    stages = PROFILES[p]["stages"]
    return f"up to {max(s['target'] for s in stages)} virtual users"


def duration(p):
    total = 0
    for s in PROFILES[p]["stages"]:
        for v, u in re.findall(r"(\d+)(h|m|s)", s["duration"]):
            total += int(v) * {"h": 3600, "m": 60, "s": 1}[u]
    return f"{total // 60} min {total % 60} s" if total >= 60 else f"{total} s"


def profile_text(profiles):
    p = "smoke" if "*" in profiles else profiles[0]
    extra = " (also evaluated in every other profile)" if "*" in profiles else ""
    return p, f"{p} profile: {vus(p)}, {duration(p)}{extra}"


STAT = {"med": "median", "avg": "average", "max": "maximum", "min": "minimum", "p(90)": "p90", "p(95)": "p95", "p(99)": "p99",
        "rate": "rate", "count": "count"}
METRIC = {
    "http_req_duration": "response time", "http_req_waiting": "time to first byte", "http_req_connecting": "TCP connect time",
    "http_req_blocked": "time blocked waiting for a connection", "http_req_failed": "HTTP error rate", "http_reqs": "request throughput",
    "checks": "check pass rate", "resp_bytes": "response body size (bytes)", "server_errors": "server errors (5xx / connection failures)",
    "journey_ms": "learner-journey server time", "returning_ms": "returning-learner server time", "page_load_ms": "full page load time",
    "page_bytes": "page weight (bytes)", "js_bytes": "JS bundle size (bytes)", "batch_ms": "parallel batch wall time",
    "sweep_ms": "92-lesson sweep wall time", "iterations": "completed iterations",
}


def criterion(c):
    if c.get("kind") == "compare":
        return f"{STAT.get(c['stat'], c['stat'])} of {c['a']} is at most {c['factor']}x the {STAT.get(c['stat'], c['stat'])} of {c['b']}"
    base = c["metric"].split("{")[0]
    tags = c["metric"][len(base):]
    m = re.match(r"([a-z]+(?:\(\d+\))?)\s*(<=|>=|<|>)\s*([\d.]+)", c["expr"])
    stat, op, val = m.groups()
    what = METRIC.get(base, base)
    if base == "http_req_failed" or (base == "checks" and stat == "rate"):
        v = f"{float(val) * 100:g} %"
    elif base in ("http_reqs",) and stat == "rate":
        v = f"{val} req/s"
    elif base.endswith("_ms") or base.startswith("http_req_"):
        v = f"{val} ms"
    else:
        v = val
    opw = {"<": "below", "<=": "at most", ">": "above", ">=": "at least"}[op]
    scope = f" for {tags.strip('{}')}" if tags else ""
    return f"{what}{scope} {STAT.get(stat, stat)} {opw} {v} (k6 threshold `{c['metric']}: {c['expr']}`)"


def from_script(script, c):
    rel = f"testing/performance/scripts/{script}.js"
    p, ptext = profile_text(c["profiles"])
    web = script == "web-pages"
    pre = ("Website built (npm --prefix website run build) and served by `npm --prefix website run preview -- --port 4174`; k6 installed"
           if web else "PlayNCode API running at API_BASE (XAMPP Apache + MySQL, seeded playncode DB with 92 lessons); k6 installed")
    if PROFILES[p].get("requiresConfirm"):
        pre += f"; heavier profile '{p}' must be confirmed explicitly (-Confirm / --confirm) and run on an otherwise idle machine"
    runner = f"testing/performance/run-performance-tests.ps1 -Profile {p}{' -Confirm' if PROFILES[p].get('requiresConfirm') else ''} -Scripts {script}"
    steps = [
        "Start the prerequisites (see testing/performance/README.md)",
        f"Run: {runner}  (or: k6 run -e PROFILE={p} {rel})",
        f"k6 drives the '{script}' workload with the {ptext}",
        f"Open testing/performance/reports/junit-{script}-{p}.xml and find testcase '{c['name']}' (also in {script}-{p}.md)",
    ]
    data = c.get("data") or ("Static build in website/dist; asset names discovered from index.html" if web
                             else "Load-test accounts perf-<run>-<vu>-<iter>@playncode.test (removed by tools/cleanup-perf-users)" if script in (
                                 "api-register", "api-learner-journey", "api-reset-password", "api-login", "api-payloads", "api-mixed-workload")
                             else "Seeded lessons: python 10, java 12, c 7, cpp 11, javascript 10, kotlin 9, php 10, sql 8, html 9, css 6")
    return {
        "id": c["id"], "platform": "Website" if web else "API", "module": c["module"], "testing_type": c["type"],
        "scenario": c["scenario"], "preconditions": pre, "steps": steps, "test_data": data,
        "expected": f"{criterion(c)} ({ptext})",
        "priority": c["priority"], "severity": c["severity"], "automation_status": "Automated",
        "automation_ref": f"{rel}#{c['name']}",
        "remarks": "" if "*" in c["profiles"] or c["profiles"] == ["smoke"] else f"Evaluated only when PROFILE={', '.join(c['profiles'])}",
    }


def from_resources(c):
    rel = "testing/performance/tools/analyze_resources.py"
    return {
        "id": c["id"], "platform": "API", "module": c["module"], "testing_type": c["type"], "scenario": c["scenario"],
        "preconditions": "Windows + XAMPP; run through run-performance-tests.ps1, which starts tools/resource-monitor.ps1 (Get-Process sampling every 2 s) for the run",
        "steps": ["Run: testing/performance/run-performance-tests.ps1 -Profile smoke (any profile)",
                  "resource-monitor.ps1 samples httpd/mysqld CPU, working set, handles and MySQL Threads_connected into reports/resources-<profile>.csv",
                  "analyze_resources.py evaluates the limits",
                  f"Open testing/performance/reports/junit-resources-<profile>.xml and find testcase '{c['name']}'"],
        "test_data": "Process names httpd, mysqld; CPU normalised to all logical CPUs",
        "expected": f"{c['stat']} of {c['process']} {c['op']} {c['limit']} during any profile run",
        "priority": c["priority"], "severity": c["severity"], "automation_status": "Automated",
        "automation_ref": f"{rel}#{c['name']}",
        "remarks": "Windows/XAMPP only (skipped on CI). Process totals include load from any other suite using the same Apache/MySQL.",
    }


def main():
    cases = []
    for js in sorted((PERF / "scripts").glob("*.js")):
        for c in extract(js):
            cases.append(from_script(js.stem, c))
    for c in extract(PERF / "tools" / "analyze_resources.py"):
        cases.append(from_resources(c))
    for c in json.loads((PERF / "cases" / "manual-cases.json").read_text(encoding="utf-8")):
        d = {k: c[k] for k in ["id", "platform", "module", "testing_type", "scenario", "preconditions", "steps", "test_data", "expected",
                               "priority", "severity", "automation_status"]}
        d["automation_ref"] = ""
        d["remarks"] = c.get("remarks", "")
        cases.append(d)
    cases.sort(key=lambda x: x["id"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(cases, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    auto = sum(c["automation_status"] == "Automated" for c in cases)
    print(f"wrote {OUT.relative_to(ROOT)}: {len(cases)} cases, {auto} automated, {len(cases) - auto} manual/not automatable")


if __name__ == "__main__":
    main()
