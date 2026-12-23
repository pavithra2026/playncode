# api-quiz-coding - profile `smoke`

Generated 2026-12-23T06:57:27.023Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.5 s | 348 | 8.59 | 0.00 % | 100.00 % | 9.5 ms | 30.5 ms | 46.2 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| coding,lang:cpp | 12 | n/a | 9.4 | 14.1 | 19.4 | 24.4 | 25.7 | n/a | n/a |
| coding,lang:c | 12 | n/a | 9.3 | 14.9 | 15.8 | 16.2 | 16.3 | n/a | n/a |
| coding,lang:javascript | 12 | n/a | 10.4 | 22.3 | 26.5 | 30.0 | 30.8 | n/a | n/a |
| coding,lang:java | 12 | n/a | 11.6 | 24.0 | 27.4 | 29.8 | 30.3 | n/a | n/a |
| coding,lang:kotlin | 12 | n/a | 9.8 | 29.8 | 37.6 | 43.1 | 44.5 | n/a | n/a |
| coding,lang:php | 11 | n/a | 10.0 | 15.2 | 21.9 | 27.3 | 28.6 | n/a | n/a |
| coding,lang:python | 12 | n/a | 9.4 | 16.4 | 22.7 | 28.4 | 29.8 | n/a | n/a |
| coding,lang:sql | 11 | n/a | 9.5 | 14.0 | 20.7 | 26.1 | 27.5 | n/a | n/a |
| coding | 116 | 2.86 | 9.7 | 23.9 | 28.9 | 34.7 | 44.5 | 0.00 % | 226 |
| quiz,lang:cpp | 12 | n/a | 10.0 | 12.2 | 13.6 | 15.0 | 15.3 | n/a | n/a |
| quiz,lang:css | 11 | n/a | 11.5 | 30.9 | 33.9 | 36.3 | 36.9 | n/a | n/a |
| quiz,lang:c | 12 | n/a | 9.8 | 18.5 | 21.1 | 23.1 | 23.6 | n/a | n/a |
| quiz,lang:html | 11 | n/a | 10.4 | 11.6 | 12.4 | 13.0 | 13.2 | n/a | n/a |
| quiz,lang:javascript | 12 | n/a | 8.9 | 25.5 | 27.8 | 29.0 | 29.3 | n/a | n/a |
| quiz,lang:java | 12 | n/a | 9.2 | 13.1 | 20.1 | 27.0 | 28.7 | n/a | n/a |
| quiz,lang:kotlin | 12 | n/a | 9.5 | 23.3 | 44.2 | 64.0 | 68.9 | n/a | n/a |
| quiz,lang:php | 11 | n/a | 10.8 | 18.0 | 27.3 | 34.8 | 36.6 | n/a | n/a |
| quiz,lang:python | 12 | n/a | 9.3 | 20.8 | 40.8 | 60.0 | 64.8 | n/a | n/a |
| quiz,lang:sql | 11 | n/a | 10.1 | 22.8 | 32.0 | 39.5 | 41.3 | n/a | n/a |
| quiz_empty | 116 | 2.86 | 8.5 | 28.5 | 31.2 | 47.1 | 71.4 | 0.00 % | 2 |
| quiz | 116 | 2.86 | 10.0 | 22.0 | 29.7 | 61.3 | 68.9 | 0.00 % | 479 |

## Catalog cases: 27 passed, 0 failed, 3 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-051 python quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:python} p(95)<300 | p(95)=40.8 ms (n=12) |
| PERF-052 java quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:java} p(95)<300 | p(95)=20.1 ms (n=12) |
| PERF-053 c quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:c} p(95)<300 | p(95)=21.1 ms (n=12) |
| PERF-054 cpp quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:cpp} p(95)<300 | p(95)=13.6 ms (n=12) |
| PERF-055 javascript quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:javascript} p(95)<300 | p(95)=27.8 ms (n=12) |
| PERF-056 kotlin quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:kotlin} p(95)<300 | p(95)=44.2 ms (n=12) |
| PERF-057 php quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:php} p(95)<300 | p(95)=27.3 ms (n=11) |
| PERF-058 sql quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:sql} p(95)<300 | p(95)=32.0 ms (n=11) |
| PERF-059 html quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:html} p(95)<300 | p(95)=12.4 ms (n=11) |
| PERF-060 css quiz p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:quiz,lang:css} p(95)<300 | p(95)=33.9 ms (n=11) |
| PERF-061 python coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:python} p(95)<300 | p(95)=22.7 ms (n=12) |
| PERF-062 java coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:java} p(95)<300 | p(95)=27.4 ms (n=12) |
| PERF-063 c coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:c} p(95)<300 | p(95)=15.8 ms (n=12) |
| PERF-064 cpp coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:cpp} p(95)<300 | p(95)=19.4 ms (n=12) |
| PERF-065 javascript coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:javascript} p(95)<300 | p(95)=26.5 ms (n=12) |
| PERF-066 kotlin coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:kotlin} p(95)<300 | p(95)=37.6 ms (n=12) |
| PERF-067 php coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:php} p(95)<300 | p(95)=21.9 ms (n=11) |
| PERF-068 sql coding exercise p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:coding,lang:sql} p(95)<300 | p(95)=20.7 ms (n=11) |
| PERF-069 html/css coding returns [] under load | PASSED | checks{perf:PERF-069} rate>0.99 | rate=100.00 % (22 pass / 0 fail) |
| PERF-070 quiz returns exactly 3 questions under load | PASSED | checks{perf:PERF-070} rate>0.99 | rate=100.00 % (116 pass / 0 fail) |
| PERF-071 quiz options and A-D answer intact under load | PASSED | checks{perf:PERF-071} rate>0.99 | rate=100.00 % (116 pass / 0 fail) |
| PERF-072 coding exercise complete under load | PASSED | checks{perf:PERF-072} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-073 quiz p99 < 800 ms (smoke) | PASSED | http_req_duration{ep:quiz} p(99)<800 | p(99)=61.3 ms (n=116) |
| PERF-074 quiz + coding error rate < 1 % (smoke) | PASSED | http_req_failed{kind:read} rate<0.01 | rate=0.00 % (0 failed of 348 requests) |
| PERF-075 quiz p95 < 600 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-076 coding p95 < 600 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-077 quiz throughput >= 8 req/s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-078 unknown lesson quiz returns [] under load | PASSED | checks{perf:PERF-078} rate>0.99 | rate=100.00 % (116 pass / 0 fail) |
| PERF-079 unknown-lesson quiz p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:quiz_empty} p(95)<200 | p(95)=31.2 ms (n=116) |
| PERF-080 quiz response body < 20 KB | PASSED | resp_bytes{ep:quiz} max<20480 | max=585 (n=116) |
