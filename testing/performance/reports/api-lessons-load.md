# api-lessons - profile `load`

Generated 2026-12-23T07:07:00.796Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 121.2 s | 16847 | 139.02 | 0.00 % | 100.00 % | 15.8 ms | 45.3 ms | 74.4 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| lesson_400 | 1276 | 10.53 | 9.0 | 21.0 | 27.8 | 45.7 | 70.6 | 0.00 % | 78 |
| lesson_404 | 1276 | 10.53 | 16.0 | 36.3 | 44.5 | 67.1 | 996.6 | 0.00 % | 59 |
| lesson_alias | 1276 | 10.53 | 18.1 | 41.2 | 53.2 | 81.7 | 202.4 | 0.00 % | 790 |
| lesson_detail | 11743 | 96.90 | 16.2 | 36.4 | 45.4 | 76.5 | 1063.2 | 0.00 % | 769 |
| lesson_lang_alias | 1276 | 10.53 | 17.2 | 37.9 | 48.4 | 72.0 | 1063.9 | 0.00 % | 769 |

## Catalog cases: 19 passed, 0 failed, 16 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-016 python lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-017 java lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-018 c lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-019 cpp lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-020 javascript lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-021 kotlin lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-022 php lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-023 sql lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-024 html lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-025 css lesson detail p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-026 every python lesson loads under load | PASSED | checks{perf:PERF-026} rate>0.99 | rate=100.00 % (128 pass / 0 fail) |
| PERF-027 every java lesson loads under load | PASSED | checks{perf:PERF-027} rate>0.99 | rate=100.00 % (128 pass / 0 fail) |
| PERF-028 every c lesson loads under load | PASSED | checks{perf:PERF-028} rate>0.99 | rate=100.00 % (128 pass / 0 fail) |
| PERF-029 every cpp lesson loads under load | PASSED | checks{perf:PERF-029} rate>0.99 | rate=100.00 % (128 pass / 0 fail) |
| PERF-030 every javascript lesson loads under load | PASSED | checks{perf:PERF-030} rate>0.99 | rate=100.00 % (128 pass / 0 fail) |
| PERF-031 every kotlin lesson loads under load | PASSED | checks{perf:PERF-031} rate>0.99 | rate=100.00 % (128 pass / 0 fail) |
| PERF-032 every php lesson loads under load | PASSED | checks{perf:PERF-032} rate>0.99 | rate=100.00 % (127 pass / 0 fail) |
| PERF-033 every sql lesson loads under load | PASSED | checks{perf:PERF-033} rate>0.99 | rate=100.00 % (127 pass / 0 fail) |
| PERF-034 every html lesson loads under load | PASSED | checks{perf:PERF-034} rate>0.99 | rate=100.00 % (127 pass / 0 fail) |
| PERF-035 every css lesson loads under load | PASSED | checks{perf:PERF-035} rate>0.99 | rate=100.00 % (127 pass / 0 fail) |
| PERF-036 lesson detail p50 < 120 ms all languages (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-037 lesson detail p99 < 800 ms all languages (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-038 get_lesson.php alias p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-039 get_lesson.php alias succeeds under load | PASSED | checks{perf:PERF-039} rate>0.99 | rate=100.00 % (1276 pass / 0 fail) |
| PERF-040 past-the-end 404 p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-041 past-the-end lesson returns 404 under load | PASSED | checks{perf:PERF-041} rate>0.99 | rate=100.00 % (1276 pass / 0 fail) |
| PERF-042 invalid lesson request 400 p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-043 invalid lesson request returns 400 under load | PASSED | checks{perf:PERF-043} rate>0.99 | rate=100.00 % (1276 pass / 0 fail) |
| PERF-044 lesson detail error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-045 lesson detail throughput >= 15 req/s (load) | PASSED | http_reqs{ep:lesson_detail} rate>=15 | rate=96.903 |
| PERF-046 lesson detail p95 < 600 ms (load) | PASSED | http_req_duration{ep:lesson_detail} p(95)<600 | p(95)=45.4 ms (n=11743) |
| PERF-047 lesson detail p99 < 1200 ms (load) | PASSED | http_req_duration{ep:lesson_detail} p(99)<1200 | p(99)=76.5 ms (n=11743) |
| PERF-048 largest lesson response < 50 KB | PASSED | resp_bytes{ep:lesson_detail} max<51200 | max=1085 (n=11743) |
| PERF-049 language aliases c++/js resolve under load | PASSED | checks{perf:PERF-049} rate>0.99 | rate=100.00 % (1276 pass / 0 fail) |
| PERF-050 lesson detail error rate < 1 % (load) | PASSED | http_req_failed{ep:lesson_detail} rate<0.01 | rate=0.00 % (0 failed of 11743 requests) |
