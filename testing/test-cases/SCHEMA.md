# Test case catalog format

The 1,200 test cases live in four JSON files, one per area. They are the **single source of truth**:
the Excel workbook is generated from them, and every case marked `Automated` points at the test
code that executes it.

| File | IDs | Platform |
|---|---|---|
| `catalog/mobile.json` | MOB-001 … MOB-300 | Android app |
| `catalog/website.json` | WEB-001 … WEB-300 | Website |
| `catalog/security.json` | SEC-001 … SEC-300 | API / Android app / Website / Repository |
| `catalog/performance.json` | PERF-001 … PERF-300 | API / Website |

Each file is a JSON array of exactly 300 objects:

```json
{
  "id": "MOB-001",
  "platform": "Android app",
  "module": "Launch",
  "testing_type": "Functional",
  "scenario": "Cold start shows the splash screen",
  "preconditions": "App installed; backend running",
  "steps": ["Force-stop the app", "Launch PlayNCode from the launcher"],
  "test_data": "N/A",
  "expected": "SplashActivity is displayed, then OnboardingActivity within 5 s",
  "priority": "High",
  "severity": "Critical",
  "automation_status": "Automated",
  "automation_ref": "testing/mobile/src/main/java/.../LaunchTest.java#coldStartShowsSplash",
  "remarks": ""
}
```

| Field | Allowed values / rules |
|---|---|
| `priority` | `High`, `Medium`, `Low` |
| `severity` | `Critical`, `Major`, `Minor`, `Trivial` |
| `automation_status` | `Automated`, `Manual`, `Not Automatable` |
| `automation_ref` | Required when `Automated`: `<repo-relative file>#<test name>`. The file must exist and contain the test name. |
| `scenario` | Must be unique within the file (case-insensitive) |
| `steps` | Non-empty list of strings |

Columns that are filled at execution time (Actual Result, Execution Status, Evidence Reference)
are **not** in the catalog; the workbook starts them as blank / `Not Executed`.

Validate with:

```powershell
python testing/test-cases/validate_catalog.py
```
