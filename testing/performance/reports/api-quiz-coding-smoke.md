# api-quiz-coding - profile `smoke`

Generated 2027-01-02T09:20:06.010Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.8 s | 360 | 8.83 | 0.00 % | 100.00 % | 3.5 ms | 4.5 ms | 12.9 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| coding,lang:cpp | 12 | n/a | 3.7 | 4.1 | 4.5 | 5.0 | 5.1 | n/a | n/a |
| coding,lang:c | 12 | n/a | 3.8 | 4.0 | 4.0 | 4.0 | 4.0 | n/a | n/a |
| coding,lang:javascript | 12 | n/a | 3.5 | 4.0 | 4.0 | 4.0 | 4.0 | n/a | n/a |
| coding,lang:java | 12 | n/a | 3.9 | 4.5 | 7.8 | 10.9 | 11.7 | n/a | n/a |
| coding,lang:kotlin | 12 | n/a | 3.6 | 4.1 | 6.2 | 8.4 | 8.9 | n/a | n/a |
| coding,lang:php | 12 | n/a | 4.1 | 4.7 | 7.1 | 9.4 | 10.0 | n/a | n/a |
| coding,lang:python | 12 | n/a | 3.7 | 5.8 | 9.4 | 12.8 | 13.6 | n/a | n/a |
| coding,lang:sql | 12 | n/a | 3.7 | 4.0 | 4.1 | 4.2 | 4.2 | n/a | n/a |
| coding | 120 | 2.94 | 3.7 | 4.2 | 4.7 | 11.3 | 13.6 | 0.00 % | 226 |
| quiz,lang:cpp | 12 | n/a | 3.8 | 4.5 | 8.4 | 12.1 | 13.1 | n/a | n/a |
| quiz,lang:css | 12 | n/a | 3.8 | 4.2 | 4.7 | 5.1 | 5.2 | n/a | n/a |
| quiz,lang:c | 12 | n/a | 3.7 | 4.2 | 8.1 | 11.9 | 12.8 | n/a | n/a |
| quiz,lang:html | 12 | n/a | 4.0 | 4.7 | 7.1 | 9.4 | 10.0 | n/a | n/a |
| quiz,lang:javascript | 12 | n/a | 3.5 | 3.8 | 4.1 | 4.4 | 4.4 | n/a | n/a |
| quiz,lang:java | 12 | n/a | 3.8 | 4.7 | 8.4 | 12.1 | 13.0 | n/a | n/a |
| quiz,lang:kotlin | 12 | n/a | 3.9 | 4.0 | 4.1 | 4.3 | 4.3 | n/a | n/a |
| quiz,lang:php | 12 | n/a | 3.7 | 4.1 | 4.1 | 4.2 | 4.2 | n/a | n/a |
| quiz,lang:python | 12 | n/a | 3.9 | 4.4 | 8.2 | 11.9 | 12.8 | n/a | n/a |
| quiz,lang:sql | 12 | n/a | 3.8 | 4.3 | 7.8 | 11.1 | 11.9 | n/a | n/a |
| quiz_empty | 120 | 2.94 | 2.3 | 2.6 | 2.8 | 4.1 | 20.5 | 0.00 % | 2 |
| quiz | 120 | 2.94 | 3.8 | 4.4 | 5.4 | 12.9 | 13.1 | 0.00 % | 483 |

## Catalog cases: 27 passed, 0 failed, 3 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-051 python quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:python} p(95)<300 | p(95)=8.2 ms (n=12) |
| PERF-052 java quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:java} p(95)<300 | p(95)=8.4 ms (n=12) |
| PERF-053 c quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:c} p(95)<300 | p(95)=8.1 ms (n=12) |
| PERF-054 cpp quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:cpp} p(95)<300 | p(95)=8.4 ms (n=12) |
| PERF-055 javascript quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:javascript} p(95)<300 | p(95)=4.1 ms (n=12) |
| PERF-056 kotlin quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:kotlin} p(95)<300 | p(95)=4.1 ms (n=12) |
| PERF-057 php quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:php} p(95)<300 | p(95)=4.1 ms (n=12) |
| PERF-058 sql quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:sql} p(95)<300 | p(95)=7.8 ms (n=12) |
| PERF-059 html quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:html} p(95)<300 | p(95)=7.1 ms (n=12) |
| PERF-060 css quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:css} p(95)<300 | p(95)=4.7 ms (n=12) |
| PERF-061 python coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:python} p(95)<300 | p(95)=9.4 ms (n=12) |
| PERF-062 java coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:java} p(95)<300 | p(95)=7.8 ms (n=12) |
| PERF-063 c coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:c} p(95)<300 | p(95)=4.0 ms (n=12) |
| PERF-064 cpp coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:cpp} p(95)<300 | p(95)=4.5 ms (n=12) |
| PERF-065 javascript coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:javascript} p(95)<300 | p(95)=4.0 ms (n=12) |
| PERF-066 kotlin coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:kotlin} p(95)<300 | p(95)=6.2 ms (n=12) |
| PERF-067 php coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:php} p(95)<300 | p(95)=7.1 ms (n=12) |
| PERF-068 sql coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:sql} p(95)<300 | p(95)=4.1 ms (n=12) |
| PERF-069 html/css coding returns [] under load | PASSED | checks{perf:PERF-069} rate>0.99 | rate=100.00 % (24 pass / 0 fail) |
| PERF-070 quiz returns exactly 3 questions under load | PASSED | checks{perf:PERF-070} rate>0.99 | rate=100.00 % (120 pass / 0 fail) |
| PERF-071 quiz options and A-D answer intact under load | PASSED | checks{perf:PERF-071} rate>0.99 | rate=100.00 % (120 pass / 0 fail) |
| PERF-072 coding exercise complete under load | PASSED | checks{perf:PERF-072} rate>0.99 | rate=100.00 % (96 pass / 0 fail) |
| PERF-073 quiz p99 < 800 ms (smoke) | PASSED | http_req_duration{ep:quiz} p(99)<800 | p(99)=12.9 ms (n=120) |
| PERF-074 quiz + coding error rate < 1 % (smoke) | PASSED | http_req_failed{kind:read} rate<0.01 | rate=0.00 % (0 failed of 360 requests) |
| PERF-075 quiz p95 < 600 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-076 coding p95 < 600 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-077 quiz throughput >= 8 req/s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-078 unknown lesson quiz returns [] under load | PASSED | checks{perf:PERF-078} rate>0.99 | rate=100.00 % (120 pass / 0 fail) |
| PERF-079 unknown-lesson quiz p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:quiz_empty} p(95)<200 | p(95)=2.8 ms (n=120) |
| PERF-080 quiz response body < 20 KB | PASSED | resp_bytes{ep:quiz} max<20480 | max=585 (n=120) |
