# api-register - profile `load`

Generated 2026-12-23T07:13:07.705Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.7 s | 10168 | 84.27 | 8.55 % | 97.54 % | 12.3 ms | 302.6 ms | 707.1 ms | 20 | 869 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| register_bad_email | 1126 | 9.33 | 6.4 | 22.3 | 38.7 | 131.4 | 1465.3 | 0.00 % | 65 |
| register_dup | 1126 | 9.33 | 17.6 | 71.4 | 122.4 | 302.7 | 1982.6 | 0.00 % | 72 |
| register_get | 1126 | 9.33 | 6.2 | 20.5 | 31.9 | 108.6 | 510.9 | 0.00 % | 57 |
| register_json | 1126 | 9.33 | 174.2 | 338.9 | 462.9 | 850.1 | 2151.5 | 0.00 % | 56 |
| register_long_name | 1126 | 9.33 | 6.1 | 18.1 | 32.4 | 82.7 | 522.5 | 0.00 % | 47 |
| register_missing | 1126 | 9.33 | 6.1 | 16.1 | 24.4 | 57.3 | 963.2 | 0.00 % | 54 |
| register_race | 1160 | 9.61 | 194.6 | 397.1 | 579.9 | 2235.4 | 2371.9 | 74.91 % | 88 |
| register_short_pw | 1126 | 9.33 | 6.5 | 18.5 | 32.6 | 120.7 | 999.0 | 0.00 % | 69 |
| register | 1126 | 9.33 | 169.8 | 357.5 | 547.2 | 1887.0 | 2747.1 | 0.00 % | 56 |

## Catalog cases: 6 passed, 3 failed, 11 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-101 registration p50 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-102 registration p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-103 registration p99 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-104 new registrations succeed under load | PASSED | checks{perf:PERF-104} rate>0.99 | rate=100.00 % (1126 pass / 0 fail) |
| PERF-105 duplicate-email reject p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-106 duplicate e-mail rejected under load | PASSED | checks{perf:PERF-106} rate>0.99 | rate=100.00 % (1126 pass / 0 fail) |
| PERF-107 invalid-email reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-108 short-password reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-109 101-char name reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-110 missing-field reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-111 registration error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-112 registration p95 < 2500 ms (load) | PASSED | http_req_duration{ep:register} p(95)<2500 | p(95)=547.2 ms (n=1126) |
| PERF-113 registration p99 < 4000 ms (load) | PASSED | http_req_duration{ep:register} p(99)<4000 | p(99)=1887.0 ms (n=1126) |
| PERF-114 registration error rate < 1 % (load) | FAILED | http_req_failed{kind:auth} rate<0.01 | rate=8.55 % (869 failed of 10168 requests) |
| PERF-115 registrations >= 2 per second (load) | PASSED | http_reqs{ep:register} rate>=2 | rate=9.332 |
| PERF-116 parallel duplicate registrations: 1 success, 0 server errors | FAILED | checks{perf:PERF-116} rate>0.99 | rate=2.16 % (5 pass / 227 fail) |
| PERF-117 no server errors from concurrent duplicate registrations | FAILED | server_errors{ep:register_race} count<1 | count=869 |
| PERF-118 JSON-body registration succeeds under load | PASSED | checks{perf:PERF-118} rate>0.99 | rate=100.00 % (1126 pass / 0 fail) |
| PERF-119 JSON-body registration p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-120 registration p50 <= 20x validation-reject p50 (bcrypt cost) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
