"""Evaluate server resource consumption sampled by resource-monitor.ps1 during a k6 run.

Reads  testing/performance/reports/resources-<profile>.csv
Writes testing/performance/reports/junit-resources-<profile>.xml  (one testcase per PERF case below)
       testing/performance/reports/resources-<profile>.md

Usage:  python testing/performance/tools/analyze_resources.py <profile> [csv]
CPU % is normalised to the whole machine (100 % = every logical CPU busy).
Caveat: process-level numbers include anything else using the same Apache/MySQL at the time.
"""
import csv
import sys
from datetime import datetime
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

REPORTS = Path(__file__).resolve().parents[1] / "reports"

# @cases-begin
CASES = [
    {"id": "PERF-266", "key": "r_samples", "name": "PERF-266 resource sampler collected >= 5 samples", "process": "httpd", "stat": "samples", "op": ">=", "limit": 5, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "Low", "severity": "Minor", "scenario": "Resource sampler (Get-Process every 2 s) captured httpd data for the run"},
    {"id": "PERF-267", "key": "r_httpd_ws", "name": "PERF-267 httpd peak working set < 1024 MB", "process": "httpd", "stat": "peak_ws_mb", "op": "<", "limit": 1024, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "High", "severity": "Major", "scenario": "Peak memory (working set) of all Apache httpd processes during the run"},
    {"id": "PERF-268", "key": "r_mysqld_ws", "name": "PERF-268 mysqld peak working set < 1024 MB", "process": "mysqld", "stat": "peak_ws_mb", "op": "<", "limit": 1024, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "High", "severity": "Major", "scenario": "Peak memory (working set) of MySQL/MariaDB during the run"},
    {"id": "PERF-269", "key": "r_httpd_cpu", "name": "PERF-269 httpd average CPU < 50 % of the machine", "process": "httpd", "stat": "avg_cpu_pct", "op": "<", "limit": 50, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "High", "severity": "Major", "scenario": "Average CPU used by Apache/PHP (bcrypt runs here) as a share of all logical CPUs"},
    {"id": "PERF-270", "key": "r_mysqld_cpu", "name": "PERF-270 mysqld average CPU < 25 % of the machine", "process": "mysqld", "stat": "avg_cpu_pct", "op": "<", "limit": 25, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "Medium", "severity": "Major", "scenario": "Average CPU used by MySQL as a share of all logical CPUs"},
    {"id": "PERF-271", "key": "r_httpd_peak_cpu", "name": "PERF-271 httpd peak CPU < 90 % of the machine", "process": "httpd", "stat": "peak_cpu_pct", "op": "<", "limit": 90, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "Medium", "severity": "Major", "scenario": "Peak 2-second CPU usage of Apache/PHP as a share of all logical CPUs"},
    {"id": "PERF-272", "key": "r_httpd_growth", "name": "PERF-272 httpd memory growth < 100 MB over the run", "process": "httpd", "stat": "ws_growth_mb", "op": "<", "limit": 100, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "Medium", "severity": "Major", "scenario": "Apache working-set growth from first to last sample (leak indicator, most meaningful in soak)"},
    {"id": "PERF-273", "key": "r_mysqld_growth", "name": "PERF-273 mysqld memory growth < 100 MB over the run", "process": "mysqld", "stat": "ws_growth_mb", "op": "<", "limit": 100, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "Medium", "severity": "Major", "scenario": "MySQL working-set growth from first to last sample (leak indicator, most meaningful in soak)"},
    {"id": "PERF-274", "key": "r_httpd_handles", "name": "PERF-274 httpd handle growth < 500 over the run", "process": "httpd", "stat": "handles_growth", "op": "<", "limit": 500, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "Low", "severity": "Minor", "scenario": "Growth in OS handles held by Apache (socket/file-handle leak indicator)"},
    {"id": "PERF-275", "key": "r_mysql_threads", "name": "PERF-275 MySQL Threads_connected peak < 100 (max_connections 151)", "process": "mysqld", "stat": "peak_threads_connected", "op": "<", "limit": 100, "profiles": ["*"], "module": "Server resources", "type": "Resource consumption", "priority": "High", "severity": "Critical", "scenario": "Peak concurrent MySQL connections (one per in-flight PHP request) stays well below max_connections=151"},
]
# @cases-end


def load(path):
    rows = {"httpd": [], "mysqld": []}
    with open(path, newline="", encoding="ascii", errors="replace") as f:
        for r in csv.DictReader(f):
            if r.get("process") in rows:
                rows[r["process"]].append(r)
    return rows


def ts(r):
    return datetime.fromisoformat(r["timestamp"][:26])


def stats(rows):
    if len(rows) < 2:
        return None
    cpus = int(rows[0]["logical_cpus"] or 1)
    pct = []
    for a, b in zip(rows, rows[1:]):
        dt = (ts(b) - ts(a)).total_seconds()
        dc = float(b["cpu_seconds"]) - float(a["cpu_seconds"])
        if dt > 0 and dc >= 0:
            pct.append(100.0 * dc / (dt * cpus))
    ws = [float(r["working_set_mb"]) for r in rows]
    hs = [int(r["handles"]) for r in rows]
    tc = [int(r["mysql_threads_connected"]) for r in rows if r.get("mysql_threads_connected", "").strip().isdigit()]
    return {
        "samples": len(rows),
        "avg_cpu_pct": sum(pct) / len(pct) if pct else 0.0,
        "peak_cpu_pct": max(pct) if pct else 0.0,
        "peak_ws_mb": max(ws),
        "ws_growth_mb": ws[-1] - ws[0],
        "handles_growth": hs[-1] - hs[0],
        "peak_threads_connected": max(tc) if tc else None,
    }


def evaluate(case, s):
    proc_stats = s.get(case["process"])
    if proc_stats is None:
        return "skipped", f"no samples for {case['process']}", None
    value = proc_stats.get(case["stat"])
    if value is None:
        return "skipped", f"{case['stat']} not available", None
    limit = case["limit"]
    ok = value < limit if case["op"] == "<" else value >= limit
    return ("passed" if ok else "failed"), f"{case['stat']}={value:.1f} (limit {case['op']} {limit})", value


def main():
    profile = sys.argv[1] if len(sys.argv) > 1 else "smoke"
    path = Path(sys.argv[2]) if len(sys.argv) > 2 else REPORTS / f"resources-{profile}.csv"
    if not path.exists():
        print(f"no resource CSV at {path} - resource cases not evaluated")
        return 0
    rows = load(path)
    s = {p: stats(r) for p, r in rows.items()}
    s = {p: v for p, v in s.items() if v}
    results = []
    for c in CASES:
        applies = "*" in c["profiles"] or profile in c["profiles"]
        if not applies:
            results.append((c, "skipped", f"not evaluated in profile {profile}"))
            continue
        status, msg, _ = evaluate(c, s)
        results.append((c, status, msg))
    fails = sum(r[1] == "failed" for r in results)
    skips = sum(r[1] == "skipped" for r in results)
    xml = ['<?xml version="1.0" encoding="UTF-8"?>',
           f'<testsuites name="playncode-performance" tests="{len(results)}" failures="{fails}" skipped="{skips}">',
           f'  <testsuite name="perf.resources.{profile}" tests="{len(results)}" failures="{fails}" skipped="{skips}" errors="0">']
    for c, status, msg in results:
        xml.append(f'    <testcase classname="perf.resources" name={quoteattr(c["name"])} time="0">')
        if status == "failed":
            xml.append(f'      <failure message={quoteattr(msg)}/>')
        elif status == "skipped":
            xml.append(f'      <skipped message={quoteattr(msg)}/>')
        else:
            xml.append(f'      <system-out>{escape(msg)}</system-out>')
        xml.append('    </testcase>')
    xml += ['  </testsuite>', '</testsuites>', '']
    (REPORTS / f"junit-resources-{profile}.xml").write_text("\n".join(xml), encoding="utf-8")
    md = [f"# Server resources during profile `{profile}`", "",
          f"Source: `{path.name}` (sampled by resource-monitor.ps1). CPU % is of the whole machine.", "",
          "| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |",
          "|---|---|---|---|---|---|---|---|"]
    for p, v in s.items():
        md.append(f"| {p} | {v['samples']} | {v['avg_cpu_pct']:.1f} | {v['peak_cpu_pct']:.1f} | {v['peak_ws_mb']:.1f} | "
                  f"{v['ws_growth_mb']:.1f} | {v['handles_growth']} | {v['peak_threads_connected'] if v['peak_threads_connected'] is not None else 'n/a'} |")
    md += ["", "| Case | Result | Detail |", "|---|---|---|"]
    md += [f"| {c['name']} | {st.upper()} | {m} |" for c, st, m in results]
    (REPORTS / f"resources-{profile}.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("\n".join(md))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
