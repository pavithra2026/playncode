# api-quiz-coding - profile `load`

Generated 2027-01-02T09:06:47.789Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.6 s | 6969 | 57.81 | 0.00 % | 100.00 % | 3.1 ms | 4.3 ms | 7.0 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| coding | 2323 | 19.27 | 3.4 | 4.1 | 4.3 | 5.2 | 51.5 | 0.00 % | 222 |
| quiz_empty | 2323 | 19.27 | 2.2 | 2.9 | 3.3 | 9.4 | 44.5 | 0.00 % | 2 |
| quiz | 2323 | 19.27 | 3.5 | 4.2 | 4.5 | 7.3 | 39.8 | 0.00 % | 480 |

## Catalog cases: 9 passed, 0 failed, 21 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-051 python quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-052 java quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-053 c quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-054 cpp quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-055 javascript quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-056 kotlin quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-057 php quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-058 sql quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-059 html quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-060 css quiz p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-061 python coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-062 java coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-063 c coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-064 cpp coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-065 javascript coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-066 kotlin coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-067 php coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-068 sql coding exercise p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-069 html/css coding returns [] under load | PASSED | checks{perf:PERF-069} rate>0.99 | rate=100.00 % (464 pass / 0 fail) |
| PERF-070 quiz returns exactly 3 questions under load | PASSED | checks{perf:PERF-070} rate>0.99 | rate=100.00 % (2323 pass / 0 fail) |
| PERF-071 quiz options and A-D answer intact under load | PASSED | checks{perf:PERF-071} rate>0.99 | rate=100.00 % (2323 pass / 0 fail) |
| PERF-072 coding exercise complete under load | PASSED | checks{perf:PERF-072} rate>0.99 | rate=100.00 % (1859 pass / 0 fail) |
| PERF-073 quiz p99 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-074 quiz + coding error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-075 quiz p95 < 600 ms (load) | PASSED | http_req_duration{ep:quiz} p(95)<600 | p(95)=4.5 ms (n=2323) |
| PERF-076 coding p95 < 600 ms (load) | PASSED | http_req_duration{ep:coding} p(95)<600 | p(95)=4.3 ms (n=2323) |
| PERF-077 quiz throughput >= 8 req/s (load) | PASSED | http_reqs{ep:quiz} rate>=8 | rate=19.269 |
| PERF-078 unknown lesson quiz returns [] under load | PASSED | checks{perf:PERF-078} rate>0.99 | rate=100.00 % (2323 pass / 0 fail) |
| PERF-079 unknown-lesson quiz p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-080 quiz response body < 20 KB | PASSED | resp_bytes{ep:quiz} max<20480 | max=585 (n=2323) |
