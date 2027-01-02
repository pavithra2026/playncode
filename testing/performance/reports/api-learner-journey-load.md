# api-learner-journey - profile `load`

Generated 2027-01-02T08:58:41.764Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 122.6 s | 6990 | 56.99 | 0.00 % | 100.00 % | 3.0 ms | 52.8 ms | 57.4 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| journey_coding | 1398 | 11.40 | 3.0 | 3.6 | 3.8 | 4.2 | 20.8 | 0.00 % | 202 |
| journey_end | 466 | 3.80 | 2.0 | 2.5 | 2.9 | 3.6 | 4.2 | 0.00 % | 59 |
| journey_lesson | 2330 | 19.00 | 2.5 | 3.2 | 3.4 | 3.7 | 6.0 | 0.00 % | 768 |
| journey_login | 932 | 7.60 | 51.0 | 55.6 | 57.4 | 59.3 | 61.2 | 0.00 % | 141 |
| journey_quiz | 1398 | 11.40 | 3.1 | 3.6 | 3.8 | 4.2 | 7.3 | 0.00 % | 483 |
| journey_register | 466 | 3.80 | 50.6 | 55.3 | 57.3 | 69.9 | 78.0 | 0.00 % | 56 |

## Catalog cases: 9 passed, 0 failed, 9 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-137 new-learner journey p95 < 5 s (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-138 every journey step succeeds under load | PASSED | checks{perf:PERF-138} rate>0.99 | rate=100.00 % (466 pass / 0 fail) |
| PERF-139 journey register step p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-140 journey login step p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-141 journey lesson step p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-142 journey quiz step p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-143 journey coding step p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-144 end-of-course 404 returned in journeys under load | PASSED | checks{perf:PERF-144} rate>0.99 | rate=100.00 % (466 pass / 0 fail) |
| PERF-145 journey error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-146 at least 10 journeys completed (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-147 journey p95 < 10 s (load) | PASSED | journey_ms p(95)<10000 | p(95)=143.8 ms (n=466) |
| PERF-148 journey error rate < 1 % (load) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 6990 requests) |
| PERF-149 at least 100 journeys completed (load) | PASSED | iterations count>=100 | count=466 |
| PERF-150 journey p95 < 10 s while holding 20 VUs (load) | PASSED | journey_ms{level:20} p(95)<10000 | p(95)=140.2 ms (n=252) |
| PERF-151 returning learner login + resume succeeds | PASSED | checks{perf:PERF-151} rate>0.99 | rate=100.00 % (466 pass / 0 fail) |
| PERF-152 returning learner p95 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-153 python learner journey succeeds | PASSED | checks{perf:PERF-153} rate>0.99 | rate=100.00 % (47 pass / 0 fail) |
| PERF-154 html learner journey (no coding exercise) succeeds | PASSED | checks{perf:PERF-154} rate>0.99 | rate=100.00 % (46 pass / 0 fail) |
