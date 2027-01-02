# api-payloads - profile `smoke`

Generated 2027-01-02T09:19:24.833Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.3 s | 1500 | 37.19 | 0.00 % | 100.00 % | 2.6 ms | 66.2 ms | 69.4 ms | 4 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| pl_email_300 | 94 | 2.33 | 2.2 | 2.8 | 3.0 | 3.2 | 3.7 | 0.00 % | 65 |
| pl_huge_lesson_id | 94 | 2.33 | 2.4 | 2.9 | 3.0 | 3.0 | 3.1 | 0.00 % | 59 |
| pl_json_1mb | 94 | 2.33 | 61.5 | 69.3 | 75.6 | 82.4 | 83.7 | 0.00 % | 56 |
| pl_lang_10k | 94 | 2.33 | 0.0 | 0.5 | 0.8 | 1.0 | 1.1 | 0.00 % | 248 |
| pl_largest_lesson | 94 | 2.33 | 2.6 | 3.3 | 3.6 | 4.5 | 7.5 | 0.00 % | 1085 |
| pl_login_pw_1mb | 94 | 2.33 | 62.4 | 66.3 | 67.3 | 70.5 | 92.3 | 0.00 % | 56 |
| pl_many_fields | 94 | 2.33 | 55.8 | 59.2 | 60.0 | 61.0 | 61.1 | 0.00 % | 56 |
| pl_name_100 | 94 | 2.33 | 64.9 | 68.7 | 69.3 | 79.1 | 79.1 | 0.00 % | 56 |
| pl_name_101 | 94 | 2.33 | 2.1 | 2.4 | 2.5 | 2.7 | 3.3 | 0.00 % | 47 |
| pl_name_10k | 94 | 2.33 | 1.6 | 2.2 | 2.4 | 2.7 | 3.9 | 0.00 % | 47 |
| pl_name_1mb | 94 | 2.33 | 10.9 | 12.7 | 13.4 | 14.1 | 14.7 | 0.00 % | 47 |
| pl_pw_10k | 94 | 2.33 | 2.1 | 2.5 | 2.6 | 3.1 | 3.2 | 0.00 % | 75 |
| pl_pw_72 | 94 | 2.33 | 64.6 | 66.6 | 67.7 | 69.0 | 69.1 | 0.00 % | 56 |
| pl_unicode_name | 94 | 2.33 | 64.5 | 66.2 | 67.3 | 68.1 | 68.4 | 0.00 % | 56 |
| sweep | 184 | 4.56 | 2.3 | 2.6 | 2.7 | 2.9 | 3.0 | 0.00 % | 624 |

## Catalog cases: 16 passed, 0 failed, 0 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-180 100-char name registration accepted | PASSED | checks{perf:PERF-180} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-181 101-char name rejected | PASSED | checks{perf:PERF-181} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-182 10 KB name rejected without 5xx | PASSED | checks{perf:PERF-182} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-183 1 MB name rejected without 5xx | PASSED | checks{perf:PERF-183} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-184 1 MB registration body answered within 2 s (p95) | PASSED | http_req_duration{ep:pl_name_1mb} p(95)<2000 | p(95)=13.4 ms (n=94) |
| PERF-185 72-byte password registration accepted | PASSED | checks{perf:PERF-185} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-186 10 KB password handled without 5xx | PASSED | checks{perf:PERF-186} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-187 1 MB login password sharing the 72-byte prefix is rejected | PASSED | checks{perf:PERF-187} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-188 300-char e-mail rejected without 5xx | PASSED | checks{perf:PERF-188} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-189 huge lesson_id gives 400/404 | PASSED | checks{perf:PERF-189} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-190 10 KB language parameter gives 400/404/414 | PASSED | checks{perf:PERF-190} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-191 1 MB JSON login body handled without 5xx | PASSED | checks{perf:PERF-191} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-192 unicode/emoji name registration accepted | PASSED | checks{perf:PERF-192} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-193 2000 form fields handled without 5xx | PASSED | checks{perf:PERF-193} rate>0.99 | rate=100.00 % (94 pass / 0 fail) |
| PERF-194 sequential sweep of all 92 lessons + quizzes succeeds | PASSED | checks{perf:PERF-194} rate>0.99 | rate=100.00 % (1 pass / 0 fail) |
| PERF-195 sequential sweep of all 92 lessons + quizzes < 30 s | PASSED | sweep_ms max<30000 | max=445.0 ms (n=1) |
