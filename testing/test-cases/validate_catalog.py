"""Validate the four test-case catalogs (see SCHEMA.md).

Checks: exactly 300 cases per file, IDs PREFIX-001..300 in order, all fields present and valid,
unique scenarios, unique IDs across all files, and every Automated case points at a real test.

Usage:  python testing/test-cases/validate_catalog.py [area ...]
Exit code 0 = valid.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOG = Path(__file__).resolve().parent / "catalog"
AREAS = {"mobile": "MOB", "website": "WEB", "security": "SEC", "performance": "PERF"}
REQUIRED = ["id", "platform", "module", "testing_type", "scenario", "preconditions", "steps",
            "test_data", "expected", "priority", "severity", "automation_status", "automation_ref", "remarks"]
PRIORITY = {"High", "Medium", "Low"}
SEVERITY = {"Critical", "Major", "Minor", "Trivial"}
AUTOMATION = {"Automated", "Manual", "Not Automatable"}


def validate(area: str, prefix: str, seen_ids: set) -> list[str]:
    path = CATALOG / f"{area}.json"
    if not path.exists():
        return [f"{area}: {path.name} missing"]
    try:
        cases = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return [f"{area}: invalid JSON: {e}"]
    errs = []
    if not isinstance(cases, list) or len(cases) != 300:
        errs.append(f"{area}: expected 300 cases, found {len(cases) if isinstance(cases, list) else 'non-list'}")
        if not isinstance(cases, list):
            return errs
    scenarios = {}
    file_cache: dict[str, str] = {}
    for i, c in enumerate(cases, 1):
        want = f"{prefix}-{i:03d}"
        cid = c.get("id", f"#{i}")
        if cid != want:
            errs.append(f"{area}: case {i} has id {cid}, expected {want}")
        if cid in seen_ids:
            errs.append(f"{cid}: duplicate id across catalogs")
        seen_ids.add(cid)
        for f in REQUIRED:
            if f not in c:
                errs.append(f"{cid}: missing field '{f}'")
        for f in ["platform", "module", "testing_type", "scenario", "preconditions", "test_data", "expected"]:
            if f in c and (not isinstance(c[f], str) or not c[f].strip()):
                errs.append(f"{cid}: '{f}' must be a non-empty string")
        if not isinstance(c.get("steps"), list) or not c.get("steps") or not all(isinstance(s, str) and s.strip() for s in c["steps"]):
            errs.append(f"{cid}: 'steps' must be a non-empty list of strings")
        if c.get("priority") not in PRIORITY:
            errs.append(f"{cid}: bad priority {c.get('priority')!r}")
        if c.get("severity") not in SEVERITY:
            errs.append(f"{cid}: bad severity {c.get('severity')!r}")
        if c.get("automation_status") not in AUTOMATION:
            errs.append(f"{cid}: bad automation_status {c.get('automation_status')!r}")
        key = re.sub(r"\s+", " ", str(c.get("scenario", "")).strip().lower())
        if key in scenarios:
            errs.append(f"{cid}: scenario duplicates {scenarios[key]}: {c.get('scenario')!r}")
        scenarios[key] = cid
        if c.get("automation_status") == "Automated":
            ref = c.get("automation_ref") or ""
            if "#" not in ref:
                errs.append(f"{cid}: Automated but automation_ref is not '<file>#<test>'")
                continue
            file, name = ref.split("#", 1)
            fp = ROOT / file
            if not fp.is_file():
                errs.append(f"{cid}: automation_ref file not found: {file}")
                continue
            text = file_cache.setdefault(file, fp.read_text(encoding="utf-8", errors="replace"))
            if name not in text:
                errs.append(f"{cid}: test '{name}' not found in {file}")
    return errs


def main() -> int:
    areas = sys.argv[1:] or list(AREAS)
    seen: set = set()
    all_errs = []
    for a in areas:
        errs = validate(a, AREAS[a], seen)
        all_errs += errs
        path = CATALOG / f"{a}.json"
        if path.exists() and not errs:
            cases = json.loads(path.read_text(encoding="utf-8"))
            auto = sum(c["automation_status"] == "Automated" for c in cases)
            print(f"OK  {a:<12} 300 cases, {auto} automated, {300 - auto} manual/not automatable")
    for e in all_errs[:200]:
        print("ERR", e)
    if len(all_errs) > 200:
        print(f"... {len(all_errs) - 200} more errors")
    return 1 if all_errs else 0


if __name__ == "__main__":
    sys.exit(main())
