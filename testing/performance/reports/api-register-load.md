# api-register - profile `load`

Generated 2027-01-02T09:08:49.290Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.8 s | 17373 | 143.82 | 0.00 % | 100.00 % | 2.4 ms | 72.3 ms | 89.7 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| register_bad_email | 1926 | 15.94 | 1.8 | 2.5 | 2.9 | 6.0 | 47.7 | 0.00 % | 65 |
| register_dup | 1926 | 15.94 | 2.9 | 4.0 | 6.2 | 26.9 | 46.9 | 0.00 % | 72 |
| register_get | 1926 | 15.94 | 2.0 | 2.6 | 3.0 | 5.5 | 50.1 | 0.00 % | 57 |
| register_json | 1926 | 15.94 | 60.4 | 69.4 | 75.5 | 91.0 | 116.7 | 0.00 % | 56 |
| register_long_name | 1926 | 15.94 | 1.8 | 2.5 | 2.8 | 5.0 | 24.2 | 0.00 % | 47 |
| register_missing | 1926 | 15.94 | 1.7 | 2.4 | 2.8 | 4.7 | 25.0 | 0.00 % | 54 |
| register_race | 1965 | 16.27 | 67.8 | 81.9 | 91.7 | 112.2 | 142.1 | 0.00 % | 69 |
| register_short_pw | 1926 | 15.94 | 1.8 | 2.5 | 2.9 | 4.6 | 38.6 | 0.00 % | 69 |
| register | 1926 | 15.94 | 61.4 | 72.4 | 80.3 | 98.2 | 145.2 | 0.00 % | 56 |

## Catalog cases: 9 passed, 0 failed, 11 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-101 registration p50 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-102 registration p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-103 registration p99 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-104 new registrations succeed under load | PASSED | checks{perf:PERF-104} rate>0.99 | rate=100.00 % (1926 pass / 0 fail) |
| PERF-105 duplicate-email reject p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-106 duplicate e-mail rejected under load | PASSED | checks{perf:PERF-106} rate>0.99 | rate=100.00 % (1926 pass / 0 fail) |
| PERF-107 invalid-email reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-108 short-password reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-109 101-char name reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-110 missing-field reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-111 registration error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-112 registration p95 < 2500 ms (load) | PASSED | http_req_duration{ep:register} p(95)<2500 | p(95)=80.3 ms (n=1926) |
| PERF-113 registration p99 < 4000 ms (load) | PASSED | http_req_duration{ep:register} p(99)<4000 | p(99)=98.2 ms (n=1926) |
| PERF-114 registration error rate < 1 % (load) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 17373 requests) |
| PERF-115 registrations >= 2 per second (load) | PASSED | http_reqs{ep:register} rate>=2 | rate=15.944 |
| PERF-116 parallel duplicate registrations: 1 success, 0 server errors | PASSED | checks{perf:PERF-116} rate>0.99 | rate=100.00 % (393 pass / 0 fail) |
| PERF-117 no server errors from concurrent duplicate registrations | PASSED | server_errors{ep:register_race} count<1 | count=0 |
| PERF-118 JSON-body registration succeeds under load | PASSED | checks{perf:PERF-118} rate>0.99 | rate=100.00 % (1926 pass / 0 fail) |
| PERF-119 JSON-body registration p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-120 registration p50 <= 20x validation-reject p50 (bcrypt cost) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
