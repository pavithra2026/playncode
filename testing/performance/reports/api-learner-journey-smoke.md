# api-learner-journey - profile `smoke`

Generated 2026-12-23T06:53:47.032Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.4 s | 270 | 6.69 | 0.00 % | 100.00 % | 20.2 ms | 164.4 ms | 394.8 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| journey_coding | 54 | 1.34 | 16.9 | 35.4 | 39.8 | 796.9 | 1442.1 | 0.00 % | 224 |
| journey_end | 18 | 0.45 | 15.1 | 29.0 | 31.7 | 40.5 | 42.8 | 0.00 % | 59 |
| journey_lesson | 90 | 2.23 | 12.8 | 28.3 | 32.6 | 54.0 | 153.8 | 0.00 % | 776 |
| journey_login | 36 | 0.89 | 144.4 | 217.8 | 378.5 | 414.1 | 420.3 | 0.00 % | 138 |
| journey_quiz | 54 | 1.34 | 20.7 | 45.1 | 102.4 | 295.0 | 391.4 | 0.00 % | 483 |
| journey_register | 18 | 0.45 | 144.7 | 195.7 | 214.1 | 247.5 | 255.8 | 0.00 % | 56 |

## Catalog cases: 14 passed, 0 failed, 4 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-137 new-learner journey p95 < 5 s (smoke) | PASSED | journey_ms p(95)<5000 | p(95)=1058.5 ms (n=18) |
| PERF-138 every journey step succeeds under load | PASSED | checks{perf:PERF-138} rate>0.99 | rate=100.00 % (18 pass / 0 fail) |
| PERF-139 journey register step p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:journey_register} p(95)<1000 | p(95)=214.1 ms (n=18) |
| PERF-140 journey login step p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:journey_login} p(95)<800 | p(95)=378.5 ms (n=36) |
| PERF-141 journey lesson step p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:journey_lesson} p(95)<300 | p(95)=32.6 ms (n=90) |
| PERF-142 journey quiz step p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:journey_quiz} p(95)<300 | p(95)=102.4 ms (n=54) |
| PERF-143 journey coding step p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:journey_coding} p(95)<300 | p(95)=39.8 ms (n=54) |
| PERF-144 end-of-course 404 returned in journeys under load | PASSED | checks{perf:PERF-144} rate>0.99 | rate=100.00 % (18 pass / 0 fail) |
| PERF-145 journey error rate < 1 % (smoke) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 270 requests) |
| PERF-146 at least 10 journeys completed (smoke) | PASSED | iterations count>=10 | count=18 |
| PERF-147 journey p95 < 10 s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-148 journey error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-149 at least 100 journeys completed (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-150 journey p95 < 10 s while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-151 returning learner login + resume succeeds | PASSED | checks{perf:PERF-151} rate>0.99 | rate=100.00 % (18 pass / 0 fail) |
| PERF-152 returning learner p95 < 1500 ms (smoke) | PASSED | returning_ms p(95)<1500 | p(95)=403.6 ms (n=18) |
| PERF-153 python learner journey succeeds | PASSED | checks{perf:PERF-153} rate>0.99 | rate=100.00 % (2 pass / 0 fail) |
| PERF-154 html learner journey (no coding exercise) succeeds | PASSED | checks{perf:PERF-154} rate>0.99 | rate=100.00 % (1 pass / 0 fail) |
