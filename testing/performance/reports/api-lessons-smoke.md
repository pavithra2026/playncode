# api-lessons - profile `smoke`

Generated 2026-12-23T06:54:30.881Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.1 s | 938 | 23.37 | 0.00 % | 100.00 % | 9.8 ms | 31.2 ms | 63.4 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| lesson_400 | 71 | 1.77 | 5.8 | 9.0 | 12.1 | 18.2 | 26.1 | 0.00 % | 78 |
| lesson_404 | 71 | 1.77 | 9.5 | 22.3 | 30.5 | 36.9 | 37.9 | 0.00 % | 59 |
| lesson_alias | 71 | 1.77 | 9.7 | 25.8 | 29.4 | 33.9 | 38.0 | 0.00 % | 799 |
| lesson_detail,lang:cpp | 77 | n/a | 9.8 | 28.6 | 30.9 | 46.7 | 73.9 | n/a | n/a |
| lesson_detail,lang:css | 42 | n/a | 10.2 | 26.6 | 28.4 | 29.3 | 29.8 | n/a | n/a |
| lesson_detail,lang:c | 49 | n/a | 10.3 | 30.8 | 38.6 | 65.7 | 70.4 | n/a | n/a |
| lesson_detail,lang:html | 63 | n/a | 10.8 | 32.9 | 64.4 | 215.2 | 369.4 | n/a | n/a |
| lesson_detail,lang:javascript | 70 | n/a | 9.9 | 19.5 | 29.1 | 34.8 | 38.7 | n/a | n/a |
| lesson_detail,lang:java | 84 | n/a | 10.2 | 27.1 | 32.2 | 38.8 | 54.7 | n/a | n/a |
| lesson_detail,lang:kotlin | 63 | n/a | 10.6 | 17.4 | 27.2 | 59.8 | 87.6 | n/a | n/a |
| lesson_detail,lang:php | 70 | n/a | 10.0 | 25.7 | 29.2 | 31.6 | 31.6 | n/a | n/a |
| lesson_detail,lang:python | 80 | n/a | 9.3 | 22.2 | 28.1 | 36.2 | 39.1 | n/a | n/a |
| lesson_detail,lang:sql | 56 | n/a | 10.9 | 32.3 | 37.1 | 195.8 | 367.1 | n/a | n/a |
| lesson_detail | 654 | 16.29 | 10.1 | 28.2 | 32.6 | 65.3 | 369.4 | 0.00 % | 769 |
| lesson_lang_alias | 71 | 1.77 | 9.6 | 27.6 | 30.4 | 82.5 | 91.5 | 0.00 % | 764 |

## Catalog cases: 31 passed, 0 failed, 4 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-016 python lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:python} p(95)<300 | p(95)=28.1 ms (n=80) |
| PERF-017 java lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:java} p(95)<300 | p(95)=32.2 ms (n=84) |
| PERF-018 c lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:c} p(95)<300 | p(95)=38.6 ms (n=49) |
| PERF-019 cpp lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:cpp} p(95)<300 | p(95)=30.9 ms (n=77) |
| PERF-020 javascript lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:javascript} p(95)<300 | p(95)=29.1 ms (n=70) |
| PERF-021 kotlin lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:kotlin} p(95)<300 | p(95)=27.2 ms (n=63) |
| PERF-022 php lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:php} p(95)<300 | p(95)=29.2 ms (n=70) |
| PERF-023 sql lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:sql} p(95)<300 | p(95)=37.1 ms (n=56) |
| PERF-024 html lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:html} p(95)<300 | p(95)=64.4 ms (n=63) |
| PERF-025 css lesson detail p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_detail,lang:css} p(95)<300 | p(95)=28.4 ms (n=42) |
| PERF-026 every python lesson loads under load | PASSED | checks{perf:PERF-026} rate>0.99 | rate=100.00 % (8 pass / 0 fail) |
| PERF-027 every java lesson loads under load | PASSED | checks{perf:PERF-027} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-028 every c lesson loads under load | PASSED | checks{perf:PERF-028} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-029 every cpp lesson loads under load | PASSED | checks{perf:PERF-029} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-030 every javascript lesson loads under load | PASSED | checks{perf:PERF-030} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-031 every kotlin lesson loads under load | PASSED | checks{perf:PERF-031} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-032 every php lesson loads under load | PASSED | checks{perf:PERF-032} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-033 every sql lesson loads under load | PASSED | checks{perf:PERF-033} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-034 every html lesson loads under load | PASSED | checks{perf:PERF-034} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-035 every css lesson loads under load | PASSED | checks{perf:PERF-035} rate>0.99 | rate=100.00 % (7 pass / 0 fail) |
| PERF-036 lesson detail p50 < 120 ms all languages (smoke) | PASSED | http_req_duration{ep:lesson_detail} med<120 | med=10.1 ms (n=654) |
| PERF-037 lesson detail p99 < 800 ms all languages (smoke) | PASSED | http_req_duration{ep:lesson_detail} p(99)<800 | p(99)=65.3 ms (n=654) |
| PERF-038 get_lesson.php alias p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_alias} p(95)<300 | p(95)=29.4 ms (n=71) |
| PERF-039 get_lesson.php alias succeeds under load | PASSED | checks{perf:PERF-039} rate>0.99 | rate=100.00 % (71 pass / 0 fail) |
| PERF-040 past-the-end 404 p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:lesson_404} p(95)<300 | p(95)=30.5 ms (n=71) |
| PERF-041 past-the-end lesson returns 404 under load | PASSED | checks{perf:PERF-041} rate>0.99 | rate=100.00 % (71 pass / 0 fail) |
| PERF-042 invalid lesson request 400 p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:lesson_400} p(95)<200 | p(95)=12.1 ms (n=71) |
| PERF-043 invalid lesson request returns 400 under load | PASSED | checks{perf:PERF-043} rate>0.99 | rate=100.00 % (71 pass / 0 fail) |
| PERF-044 lesson detail error rate < 1 % (smoke) | PASSED | http_req_failed{ep:lesson_detail} rate<0.01 | rate=0.00 % (0 failed of 654 requests) |
| PERF-045 lesson detail throughput >= 15 req/s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-046 lesson detail p95 < 600 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-047 lesson detail p99 < 1200 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-048 largest lesson response < 50 KB | PASSED | resp_bytes{ep:lesson_detail} max<51200 | max=1085 (n=654) |
| PERF-049 language aliases c++/js resolve under load | PASSED | checks{perf:PERF-049} rate>0.99 | rate=100.00 % (71 pass / 0 fail) |
| PERF-050 lesson detail error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
