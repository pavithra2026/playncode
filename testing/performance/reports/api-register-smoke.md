# api-register - profile `smoke`

Generated 2027-01-02T09:20:47.489Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.8 s | 918 | 22.51 | 0.00 % | 100.00 % | 2.2 ms | 71.3 ms | 92.0 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| register_bad_email | 101 | 2.48 | 1.6 | 2.1 | 2.2 | 2.5 | 7.0 | 0.00 % | 65 |
| register_dup | 101 | 2.48 | 3.2 | 3.8 | 4.7 | 12.5 | 45.7 | 0.00 % | 72 |
| register_get | 101 | 2.48 | 1.9 | 2.2 | 2.5 | 2.6 | 5.5 | 0.00 % | 57 |
| register_json | 101 | 2.48 | 63.7 | 66.7 | 68.3 | 69.5 | 72.4 | 0.00 % | 56 |
| register_long_name | 101 | 2.48 | 1.7 | 2.2 | 2.4 | 3.1 | 3.6 | 0.00 % | 47 |
| register_missing | 101 | 2.48 | 1.6 | 2.1 | 2.3 | 2.8 | 2.8 | 0.00 % | 54 |
| register_race | 110 | 2.70 | 69.7 | 81.5 | 91.3 | 108.0 | 109.3 | 0.00 % | 69 |
| register_short_pw | 101 | 2.48 | 1.7 | 2.2 | 2.6 | 2.6 | 3.0 | 0.00 % | 69 |
| register | 101 | 2.48 | 65.1 | 71.2 | 79.5 | 779.3 | 1213.0 | 0.00 % | 56 |

## Catalog cases: 15 passed, 1 failed, 4 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-101 registration p50 < 500 ms (smoke) | PASSED | http_req_duration{ep:register} med<500 | med=65.1 ms (n=101) |
| PERF-102 registration p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:register} p(95)<1000 | p(95)=79.5 ms (n=101) |
| PERF-103 registration p99 < 1500 ms (smoke) | PASSED | http_req_duration{ep:register} p(99)<1500 | p(99)=779.3 ms (n=101) |
| PERF-104 new registrations succeed under load | PASSED | checks{perf:PERF-104} rate>0.99 | rate=100.00 % (101 pass / 0 fail) |
| PERF-105 duplicate-email reject p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:register_dup} p(95)<300 | p(95)=4.7 ms (n=101) |
| PERF-106 duplicate e-mail rejected under load | PASSED | checks{perf:PERF-106} rate>0.99 | rate=100.00 % (101 pass / 0 fail) |
| PERF-107 invalid-email reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_bad_email} p(95)<150 | p(95)=2.2 ms (n=101) |
| PERF-108 short-password reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_short_pw} p(95)<150 | p(95)=2.6 ms (n=101) |
| PERF-109 101-char name reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_long_name} p(95)<150 | p(95)=2.4 ms (n=101) |
| PERF-110 missing-field reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_missing} p(95)<150 | p(95)=2.3 ms (n=101) |
| PERF-111 registration error rate < 1 % (smoke) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 918 requests) |
| PERF-112 registration p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-113 registration p99 < 4000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-114 registration error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-115 registrations >= 2 per second (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-116 parallel duplicate registrations: 1 success, 0 server errors | PASSED | checks{perf:PERF-116} rate>0.99 | rate=100.00 % (22 pass / 0 fail) |
| PERF-117 no server errors from concurrent duplicate registrations | PASSED | server_errors{ep:register_race} count<1 | count=0 |
| PERF-118 JSON-body registration succeeds under load | PASSED | checks{perf:PERF-118} rate>0.99 | rate=100.00 % (101 pass / 0 fail) |
| PERF-119 JSON-body registration p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:register_json} p(95)<1000 | p(95)=68.3 ms (n=101) |
| PERF-120 registration p50 <= 20x validation-reject p50 (bcrypt cost) | FAILED | med(http_req_duration{ep:register}) <= 20 x med(http_req_duration{ep:register_missing}) | 65.1 ms vs 1.6 ms (ratio 41.02) |
