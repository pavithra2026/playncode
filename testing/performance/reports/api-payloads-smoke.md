# api-payloads - profile `smoke`

Generated 2026-12-23T06:56:45.989Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 41.9 s | 982 | 23.46 | 0.00 % | 85.73 % | 15.1 ms | 175.2 ms | 221.2 ms | 4 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| pl_email_300 | 57 | 1.36 | 6.1 | 10.3 | 13.0 | 21.8 | 23.2 | 0.00 % | 65 |
| pl_huge_lesson_id | 57 | 1.36 | 12.2 | 28.8 | 32.7 | 86.0 | 96.5 | 0.00 % | 59 |
| pl_json_1mb | 57 | 1.36 | 30.6 | 52.2 | 59.0 | 68.1 | 70.4 | 0.00 % | 56 |
| pl_lang_10k | 57 | 1.36 | 1.1 | 3.1 | 3.7 | 11.8 | 12.3 | 0.00 % | 349 |
| pl_largest_lesson | 57 | 1.36 | 10.4 | 25.2 | 33.3 | 75.3 | 89.3 | 0.00 % | 1085 |
| pl_login_pw_1mb | 57 | 1.36 | 167.2 | 197.9 | 274.2 | 337.4 | 363.3 | 0.00 % | 137 |
| pl_many_fields | 57 | 1.36 | 12.8 | 26.9 | 32.6 | 39.0 | 42.5 | 0.00 % | 229 |
| pl_name_100 | 57 | 1.36 | 140.2 | 179.8 | 198.4 | 227.5 | 235.8 | 0.00 % | 56 |
| pl_name_101 | 57 | 1.36 | 6.6 | 11.7 | 15.3 | 16.5 | 17.3 | 0.00 % | 47 |
| pl_name_10k | 57 | 1.36 | 6.3 | 11.9 | 15.0 | 22.0 | 26.6 | 0.00 % | 47 |
| pl_name_1mb | 57 | 1.36 | 32.0 | 48.4 | 52.4 | 82.6 | 108.0 | 0.00 % | 47 |
| pl_pw_10k | 57 | 1.36 | 145.1 | 182.2 | 190.2 | 276.0 | 293.3 | 0.00 % | 56 |
| pl_pw_72 | 57 | 1.36 | 142.4 | 172.8 | 180.6 | 237.1 | 247.3 | 0.00 % | 56 |
| pl_unicode_name | 57 | 1.36 | 150.7 | 179.5 | 188.3 | 206.7 | 222.2 | 0.00 % | 56 |
| sweep | 184 | 4.40 | 10.6 | 27.5 | 30.2 | 39.0 | 50.1 | 0.00 % | 624 |

## Catalog cases: 14 passed, 2 failed, 0 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-180 100-char name registration accepted | PASSED | checks{perf:PERF-180} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-181 101-char name rejected | PASSED | checks{perf:PERF-181} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-182 10 KB name rejected without 5xx | PASSED | checks{perf:PERF-182} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-183 1 MB name rejected without 5xx | PASSED | checks{perf:PERF-183} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-184 1 MB registration body answered within 2 s (p95) | PASSED | http_req_duration{ep:pl_name_1mb} p(95)<2000 | p(95)=52.4 ms (n=57) |
| PERF-185 72-byte password registration accepted | PASSED | checks{perf:PERF-185} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-186 10 KB password handled without 5xx | PASSED | checks{perf:PERF-186} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-187 1 MB login password sharing the 72-byte prefix is rejected | FAILED | checks{perf:PERF-187} rate>0.99 | rate=0.00 % (0 pass / 57 fail) |
| PERF-188 300-char e-mail rejected without 5xx | PASSED | checks{perf:PERF-188} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-189 huge lesson_id gives 400/404 | PASSED | checks{perf:PERF-189} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-190 10 KB language parameter gives 400/404/414 | PASSED | checks{perf:PERF-190} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-191 1 MB JSON login body handled without 5xx | PASSED | checks{perf:PERF-191} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-192 unicode/emoji name registration accepted | PASSED | checks{perf:PERF-192} rate>0.99 | rate=100.00 % (57 pass / 0 fail) |
| PERF-193 2000 form fields handled without 5xx | FAILED | checks{perf:PERF-193} rate>0.99 | rate=0.00 % (0 pass / 57 fail) |
| PERF-194 sequential sweep of all 92 lessons + quizzes succeeds | PASSED | checks{perf:PERF-194} rate>0.99 | rate=100.00 % (1 pass / 0 fail) |
| PERF-195 sequential sweep of all 92 lessons + quizzes < 30 s | PASSED | sweep_ms max<30000 | max=2870.0 ms (n=1) |
