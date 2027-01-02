# api-learner-journey - profile `smoke`

Generated 2027-01-02T09:16:39.022Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 41.8 s | 375 | 8.98 | 0.00 % | 100.00 % | 3.7 ms | 66.1 ms | 68.8 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| journey_coding | 75 | 1.80 | 3.7 | 4.4 | 4.7 | 12.5 | 13.2 | 0.00 % | 211 |
| journey_end | 25 | 0.60 | 2.4 | 2.5 | 2.7 | 3.5 | 3.8 | 0.00 % | 59 |
| journey_lesson | 125 | 2.99 | 3.1 | 3.9 | 4.4 | 12.2 | 12.6 | 0.00 % | 782 |
| journey_login | 50 | 1.20 | 65.4 | 67.6 | 69.6 | 70.5 | 70.6 | 0.00 % | 140 |
| journey_quiz | 75 | 1.80 | 3.8 | 4.1 | 4.8 | 12.6 | 12.6 | 0.00 % | 486 |
| journey_register | 25 | 0.60 | 65.2 | 66.3 | 66.5 | 67.2 | 67.4 | 0.00 % | 56 |

## Catalog cases: 14 passed, 0 failed, 4 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-137 new-learner journey p95 < 5 s (smoke) | PASSED | journey_ms p(95)<5000 | p(95)=197.9 ms (n=25) |
| PERF-138 every journey step succeeds under load | PASSED | checks{perf:PERF-138} rate>0.99 | rate=100.00 % (25 pass / 0 fail) |
| PERF-139 journey register step p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:journey_register} p(95)<1000 | p(95)=66.5 ms (n=25) |
| PERF-140 journey login step p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:journey_login} p(95)<800 | p(95)=69.6 ms (n=50) |
| PERF-141 journey lesson step p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:journey_lesson} p(95)<300 | p(95)=4.4 ms (n=125) |
| PERF-142 journey quiz step p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:journey_quiz} p(95)<300 | p(95)=4.8 ms (n=75) |
| PERF-143 journey coding step p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:journey_coding} p(95)<300 | p(95)=4.7 ms (n=75) |
| PERF-144 end-of-course 404 returned in journeys under load | PASSED | checks{perf:PERF-144} rate>0.99 | rate=100.00 % (25 pass / 0 fail) |
| PERF-145 journey error rate < 1 % (smoke) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 375 requests) |
| PERF-146 at least 10 journeys completed (smoke) | PASSED | iterations count>=10 | count=25 |
| PERF-147 journey p95 < 10 s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-148 journey error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-149 at least 100 journeys completed (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-150 journey p95 < 10 s while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-151 returning learner login + resume succeeds | PASSED | checks{perf:PERF-151} rate>0.99 | rate=100.00 % (25 pass / 0 fail) |
| PERF-152 returning learner p95 < 1500 ms (smoke) | PASSED | returning_ms p(95)<1500 | p(95)=72.0 ms (n=25) |
| PERF-153 python learner journey succeeds | PASSED | checks{perf:PERF-153} rate>0.99 | rate=100.00 % (3 pass / 0 fail) |
| PERF-154 html learner journey (no coding exercise) succeeds | PASSED | checks{perf:PERF-154} rate>0.99 | rate=100.00 % (2 pass / 0 fail) |
