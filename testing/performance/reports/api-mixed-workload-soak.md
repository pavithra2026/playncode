# api-mixed-workload - profile `soak`

Generated 2027-01-02T10:26:15.523Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Endurance: 20 virtual users for 60 min (split into early/mid/late thirds to detect degradation and leaks). 64 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 3841.0 s | 145022 | 37.76 | 0.00 % | 100.00 % | 3.4 ms | 65.4 ms | 70.4 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 17437 | 4.54 | 3.4 | 4.2 | 4.6 | 12.3 | 1605.6 | 0.00 % | 280 |
| mix_health | 11470 | 2.99 | 3.6 | 4.4 | 4.7 | 9.1 | 442.7 | 0.00 % | 108 |
| mix_lesson | 58258 | 15.17 | 3.0 | 3.7 | 3.9 | 7.4 | 896.9 | 0.00 % | 760 |
| mix_login | 14419 | 3.75 | 64.3 | 67.1 | 68.8 | 74.3 | 2061.6 | 0.00 % | 146 |
| mix_quiz | 28991 | 7.55 | 3.5 | 4.2 | 4.6 | 12.2 | 905.0 | 0.00 % | 481 |
| mix_register | 7144 | 1.86 | 64.9 | 72.9 | 74.2 | 77.2 | 1319.6 | 0.00 % | 56 |
| mix_reset | 7293 | 1.90 | 2.9 | 3.5 | 3.6 | 4.4 | 180.3 | 0.00 % | 78 |
| setup_register | 10 | 0.00 | 65.2 | 66.1 | 66.7 | 67.1 | 67.3 | 0.00 % | 56 |

## Catalog cases: 8 passed, 0 failed, 50 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'soak' (runs in: smoke) | not evaluated in profile 'soak' (runs in: smoke) |
| PERF-209 mixed workload error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'soak' (runs in: smoke) | not evaluated in profile 'soak' (runs in: smoke) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (145012 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | SKIPPED | not evaluated in profile 'soak' (runs in: smoke) | not evaluated in profile 'soak' (runs in: smoke) |
| PERF-212 mixed workload p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-213 mixed workload p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-214 mixed workload error rate < 1 % (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-216 read endpoints p95 < 800 ms (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'soak' (runs in: load) | not evaluated in profile 'soak' (runs in: load) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | SKIPPED | not evaluated in profile 'soak' (runs in: smoke, load) | not evaluated in profile 'soak' (runs in: smoke, load) |
| PERF-221 error rate < 5 % over the whole stress run | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-226 read p95 < 2000 ms during stress phases | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-227 no HTTP 5xx during stress | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'soak' (runs in: stress) | not evaluated in profile 'soak' (runs in: stress) |
| PERF-230 baseline p95 < 1000 ms before the spike | SKIPPED | not evaluated in profile 'soak' (runs in: spike) | not evaluated in profile 'soak' (runs in: spike) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | SKIPPED | not evaluated in profile 'soak' (runs in: spike) | not evaluated in profile 'soak' (runs in: spike) |
| PERF-232 error rate < 10 % during the spike | SKIPPED | not evaluated in profile 'soak' (runs in: spike) | not evaluated in profile 'soak' (runs in: spike) |
| PERF-233 p95 < 1500 ms after the spike | SKIPPED | not evaluated in profile 'soak' (runs in: spike) | not evaluated in profile 'soak' (runs in: spike) |
| PERF-234 error rate < 1 % after the spike | SKIPPED | not evaluated in profile 'soak' (runs in: spike) | not evaluated in profile 'soak' (runs in: spike) |
| PERF-235 error rate < 1 % over 60 min soak | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 145022 requests) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | PASSED | http_req_duration{phase:soak-early} p(95)<2000 | p(95)=65.3 ms (n=46782) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | PASSED | http_req_duration{phase:soak-late} p(95)<2000 | p(95)=65.5 ms (n=46765) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | PASSED | p(95)(http_req_duration{phase:soak-late}) <= 1.5 x p(95)(http_req_duration{phase:soak-early}) | 65.5 ms vs 65.3 ms (ratio 1.00) |
| PERF-239 checks > 99 % over the soak | PASSED | checks rate>0.99 | rate=100.00 % (145012 pass / 0 fail) |
| PERF-240 late soak throughput >= 10 req/s | PASSED | http_reqs{phase:soak-late} count>=12000 | count=46765 |
| PERF-241 no HTTP 5xx during soak | PASSED | server_errors count<1 | count=0 |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | SKIPPED | not evaluated in profile 'soak' (runs in: breakpoint) | not evaluated in profile 'soak' (runs in: breakpoint) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'soak' (runs in: scalability) | not evaluated in profile 'soak' (runs in: scalability) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | SKIPPED | not evaluated in profile 'soak' (runs in: recovery) | not evaluated in profile 'soak' (runs in: recovery) |
| PERF-261 error rate < 10 % during the 100-VU burst | SKIPPED | not evaluated in profile 'soak' (runs in: recovery) | not evaluated in profile 'soak' (runs in: recovery) |
| PERF-262 p95 < 1500 ms within 2 min after stress | SKIPPED | not evaluated in profile 'soak' (runs in: recovery) | not evaluated in profile 'soak' (runs in: recovery) |
| PERF-263 error rate < 1 % after stress | SKIPPED | not evaluated in profile 'soak' (runs in: recovery) | not evaluated in profile 'soak' (runs in: recovery) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | SKIPPED | not evaluated in profile 'soak' (runs in: recovery) | not evaluated in profile 'soak' (runs in: recovery) |
| PERF-265 requests succeed again in the recovery phase | SKIPPED | not evaluated in profile 'soak' (runs in: recovery) | not evaluated in profile 'soak' (runs in: recovery) |
