"""Summarise raw scanner output into REDACTED, commit-safe reports.

Reads testing/security/reports/raw/{semgrep,trivy,gitleaks-dir,gitleaks-history,npm-audit}.json and
writes testing/security/reports/scanner-summary.json + scanner-summary.md containing only
tool, rule id, severity, file and line - never matched text or secret values.
"""
from __future__ import annotations

import collections
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

SEC = Path(__file__).resolve().parents[1]
RAW = SEC / "reports" / "raw"
OUT = SEC / "reports"


def load(name):
    p = RAW / name
    if not p.is_file() or p.stat().st_size == 0:
        return None
    try:
        return json.loads(p.read_text(encoding="utf-8", errors="replace"))
    except json.JSONDecodeError:
        return None


def semgrep(d):
    items = [{"rule": r["check_id"].split(".")[-1], "severity": r.get("extra", {}).get("severity", "?"),
              "file": r["path"].replace("\\", "/"), "line": r["start"]["line"]} for r in d.get("results", [])]
    return items, {"scan_errors": len(d.get("errors", []))}


def trivy(d):
    items = []
    for res in d.get("Results", []) or []:
        tgt = res.get("Target")
        for v in res.get("Vulnerabilities", []) or []:
            items.append({"kind": "vulnerability", "rule": v.get("VulnerabilityID"), "severity": v.get("Severity"),
                          "file": tgt, "line": None, "package": f"{v.get('PkgName')}@{v.get('InstalledVersion')}",
                          "fixed": v.get("FixedVersion")})
        for m in res.get("Misconfigurations", []) or []:
            if m.get("Status") == "FAIL":
                items.append({"kind": "misconfig", "rule": m.get("ID"), "severity": m.get("Severity"), "file": tgt,
                              "line": (m.get("CauseMetadata") or {}).get("StartLine"), "title": m.get("Title")})
        for s in res.get("Secrets", []) or []:
            items.append({"kind": "secret", "rule": s.get("RuleID"), "severity": s.get("Severity"), "file": tgt,
                          "line": s.get("StartLine"), "title": s.get("Title")})  # Match/Code deliberately dropped
    return items, {}


def gitleaks(d):
    items = [{"rule": f.get("RuleID"), "severity": "HIGH", "file": f.get("File"), "line": f.get("StartLine"),
              "commit": (f.get("Commit") or "")[:7] or None} for f in (d or [])]
    return items, {}


def npm(d):
    meta = d.get("metadata", {}).get("vulnerabilities", {})
    items = [{"rule": name, "severity": v.get("severity", "?").upper(), "file": "website/package-lock.json", "line": None,
              "range": v.get("range")} for name, v in (d.get("vulnerabilities") or {}).items()]
    return items, {"npm_metadata": meta}


TOOLS = [("semgrep", "semgrep.json", semgrep), ("trivy", "trivy.json", trivy), ("gitleaks (working tree)", "gitleaks-dir.json", gitleaks),
         ("gitleaks (git history)", "gitleaks-history.json", gitleaks), ("npm audit", "npm-audit.json", npm)]


def main() -> int:
    summary = {"generated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "tools": {}}
    md = ["# Scanner summary (redacted)", "", f"Generated {summary['generated']}. Values of secrets are never included.", ""]
    for tool, fname, fn in TOOLS:
        d = load(fname)
        if d is None:
            summary["tools"][tool] = {"status": "not run"}
            md += [f"## {tool}", "", "Not run (tool unavailable or report missing).", ""]
            continue
        items, extra = fn(d)
        sev = collections.Counter(str(i.get("severity")).upper() for i in items)
        summary["tools"][tool] = {"status": "run", "total": len(items), "by_severity": dict(sev), **extra, "findings": items}
        md += [f"## {tool}", "", f"Total: **{len(items)}** - " + ", ".join(f"{k}: {v}" for k, v in sorted(sev.items())), ""]
        if extra:
            md += [f"Extra: `{json.dumps(extra)}`", ""]
        if items:
            md += ["| Severity | Rule | File | Line | Detail |", "|---|---|---|---|---|"]
            for i in items[:200]:
                detail = i.get("package") or i.get("title") or i.get("commit") or i.get("range") or ""
                md.append(f"| {i.get('severity')} | {i.get('rule')} | {i.get('file')} | {i.get('line') or ''} | {detail} |")
            if len(items) > 200:
                md.append(f"| ... | {len(items) - 200} more in scanner-summary.json | | | |")
            md.append("")
    (OUT / "scanner-summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    (OUT / "scanner-summary.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    for tool, info in summary["tools"].items():
        print(f"{tool:26s} {info.get('status'):8s} total={info.get('total', '-')} {info.get('by_severity', '')}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
