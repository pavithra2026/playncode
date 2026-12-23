# Scanner summary (redacted)

Generated 2026-12-23T06:52:55+00:00. Values of secrets are never included.

## semgrep

Total: **38** - ERROR: 6, WARNING: 32

Extra: `{"scan_errors": 5}`

| Severity | Rule | File | Line | Detail |
|---|---|---|---|---|
| WARNING | github-actions-mutable-action-tag | .github/actions/start-backend/action.yml | 6 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 25 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 26 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 28 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 31 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 51 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 53 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 55 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 61 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/mobile-tests.yml | 73 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/performance-tests.yml | 39 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/performance-tests.yml | 41 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/performance-tests.yml | 43 |  |
| ERROR | run-shell-injection | .github/workflows/performance-tests.yml | 52 |  |
| ERROR | run-shell-injection | .github/workflows/performance-tests.yml | 59 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/performance-tests.yml | 62 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/security-tests.yml | 36 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/security-tests.yml | 39 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/security-tests.yml | 41 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/security-tests.yml | 43 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/security-tests.yml | 45 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/security-tests.yml | 73 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/security-tests.yml | 75 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/website-tests.yml | 27 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/website-tests.yml | 28 |  |
| ERROR | run-shell-injection | .github/workflows/website-tests.yml | 44 |  |
| WARNING | github-actions-mutable-action-tag | .github/workflows/website-tests.yml | 49 |  |
| WARNING | playncode-android-allow-backup | app/src/main/AndroidManifest.xml | 8 |  |
| WARNING | exported_activity | app/src/main/AndroidManifest.xml | 17 |  |
| WARNING | playncode-java-buildconfig-secret | app/src/main/java/com/example/playncode/CodingActivity.java | 121 |  |
| WARNING | playncode-java-buildconfig-secret | app/src/main/java/com/example/playncode/FactsChatActivity.java | 36 |  |
| WARNING | playncode-android-cleartext | app/src/main/res/xml/network_security_config.xml | 3 |  |
| WARNING | playncode-android-cleartext | app/src/main/res/xml/network_security_config.xml | 14 |  |
| WARNING | playncode-php-cors-wildcard | backend/playncode_api/includes/bootstrap.php | 6 |  |
| WARNING | playncode-php-reset-without-token | backend/playncode_api/reset_password.php | 20 |  |
| ERROR | use-defused-xml-parse | testing/performance/tools/aggregate_reports.py | 71 |  |
| ERROR | use-defused-xml-parse | testing/test-cases/generate_workbook.py | 70 |  |
| ERROR | use-defused-xml-parse | testing/tools/junit_summary.py | 34 |  |

## trivy

Total: **0** - 

## gitleaks (working tree)

Total: **0** - 

## gitleaks (git history)

Total: **3** - HIGH: 3

| Severity | Rule | File | Line | Detail |
|---|---|---|---|---|
| HIGH | openrouter-api-key | app/src/main/java/com/example/playncode/FactsChatActivity.java | 35 | c9b2cde |
| HIGH | jdoodle-client-credential | app/src/main/java/com/example/playncode/CodingActivity.java | 119 | c9b2cde |
| HIGH | jdoodle-client-credential | app/src/main/java/com/example/playncode/CodingActivity.java | 120 | c9b2cde |

## npm audit

Total: **0** - 

Extra: `{"npm_metadata": {"info": 0, "low": 0, "moderate": 0, "high": 0, "critical": 0, "total": 0}}`

