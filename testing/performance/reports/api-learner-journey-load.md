# api-learner-journey - profile `load`

Generated 2026-12-23T07:17:18.213Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 123.8 s | 5595 | 45.21 | 0.00 % | 100.00 % | 22.7 ms | 228.0 ms | 379.6 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| journey_coding | 1119 | 9.04 | 18.0 | 57.1 | 95.2 | 237.1 | 653.0 | 0.00 % | 202 |
| journey_end | 373 | 3.01 | 16.0 | 50.4 | 83.0 | 224.4 | 470.1 | 0.00 % | 59 |
| journey_lesson | 1865 | 15.07 | 15.6 | 51.1 | 79.2 | 175.0 | 480.4 | 0.00 % | 768 |
| journey_login | 746 | 6.03 | 183.3 | 292.4 | 367.9 | 743.7 | 2137.9 | 0.00 % | 140 |
| journey_quiz | 1119 | 9.04 | 18.4 | 61.6 | 92.2 | 159.5 | 535.6 | 0.00 % | 483 |
| journey_register | 373 | 3.01 | 183.8 | 290.4 | 337.7 | 539.4 | 1852.6 | 0.00 % | 56 |

## Catalog cases: 9 passed, 0 failed, 9 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-137 new-learner journey p95 < 5 s (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-138 every journey step succeeds under load | PASSED | checks{perf:PERF-138} rate>0.99 | rate=100.00 % (373 pass / 0 fail) |
| PERF-139 journey register step p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-140 journey login step p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-141 journey lesson step p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-142 journey quiz step p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-143 journey coding step p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-144 end-of-course 404 returned in journeys under load | PASSED | checks{perf:PERF-144} rate>0.99 | rate=100.00 % (373 pass / 0 fail) |
| PERF-145 journey error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-146 at least 10 journeys completed (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-147 journey p95 < 10 s (load) | PASSED | journey_ms p(95)<10000 | p(95)=1388.0 ms (n=373) |
| PERF-148 journey error rate < 1 % (load) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 5595 requests) |
| PERF-149 at least 100 journeys completed (load) | PASSED | iterations count>=100 | count=373 |
| PERF-150 journey p95 < 10 s while holding 20 VUs (load) | PASSED | journey_ms{level:20} p(95)<10000 | p(95)=1346.8 ms (n=202) |
| PERF-151 returning learner login + resume succeeds | PASSED | checks{perf:PERF-151} rate>0.99 | rate=100.00 % (373 pass / 0 fail) |
| PERF-152 returning learner p95 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-153 python learner journey succeeds | PASSED | checks{perf:PERF-153} rate>0.99 | rate=100.00 % (38 pass / 0 fail) |
| PERF-154 html learner journey (no coding exercise) succeeds | PASSED | checks{perf:PERF-154} rate>0.99 | rate=100.00 % (37 pass / 0 fail) |
