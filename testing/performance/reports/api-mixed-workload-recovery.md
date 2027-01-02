# api-mixed-workload - profile `recovery`

Generated 2027-01-02T08:35:33.054Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Recovery after stress: 5 virtual users baseline, 100 for 2.5 min, back to 5 and verify latency/error rate return to baseline within 2 min. About 6.5 min.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 385.7 s | 29861 | 77.42 | 0.00 % | 100.00 % | 2.9 ms | 56.8 ms | 63.0 ms | 100 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 3541 | 9.18 | 2.9 | 3.6 | 3.8 | 7.5 | 573.0 | 0.00 % | 279 |
| mix_health | 2336 | 6.06 | 3.2 | 3.8 | 4.0 | 5.9 | 517.6 | 0.00 % | 108 |
| mix_lesson | 11998 | 31.11 | 2.6 | 3.2 | 3.4 | 5.1 | 677.9 | 0.00 % | 760 |
| mix_login | 2978 | 7.72 | 54.7 | 60.1 | 62.3 | 789.1 | 2146.1 | 0.00 % | 146 |
| mix_quiz | 5974 | 15.49 | 2.9 | 3.6 | 3.8 | 5.8 | 716.0 | 0.00 % | 481 |
| mix_register | 1527 | 3.96 | 54.8 | 60.1 | 62.7 | 1139.1 | 2102.8 | 0.00 % | 56 |
| mix_reset | 1497 | 3.88 | 2.5 | 3.1 | 3.3 | 4.5 | 508.8 | 0.00 % | 78 |
| setup_register | 10 | 0.03 | 52.8 | 57.4 | 69.5 | 79.1 | 81.5 | 0.00 % | 56 |

## Catalog cases: 7 passed, 0 failed, 51 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'recovery' (runs in: smoke) | not evaluated in profile 'recovery' (runs in: smoke) |
| PERF-209 mixed workload error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'recovery' (runs in: smoke) | not evaluated in profile 'recovery' (runs in: smoke) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (29851 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | SKIPPED | not evaluated in profile 'recovery' (runs in: smoke) | not evaluated in profile 'recovery' (runs in: smoke) |
| PERF-212 mixed workload p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-213 mixed workload p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-214 mixed workload error rate < 1 % (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-216 read endpoints p95 < 800 ms (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'recovery' (runs in: load) | not evaluated in profile 'recovery' (runs in: load) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | SKIPPED | not evaluated in profile 'recovery' (runs in: smoke, load) | not evaluated in profile 'recovery' (runs in: smoke, load) |
| PERF-221 error rate < 5 % over the whole stress run | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-226 read p95 < 2000 ms during stress phases | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-227 no HTTP 5xx during stress | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'recovery' (runs in: stress) | not evaluated in profile 'recovery' (runs in: stress) |
| PERF-230 baseline p95 < 1000 ms before the spike | SKIPPED | not evaluated in profile 'recovery' (runs in: spike) | not evaluated in profile 'recovery' (runs in: spike) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | SKIPPED | not evaluated in profile 'recovery' (runs in: spike) | not evaluated in profile 'recovery' (runs in: spike) |
| PERF-232 error rate < 10 % during the spike | SKIPPED | not evaluated in profile 'recovery' (runs in: spike) | not evaluated in profile 'recovery' (runs in: spike) |
| PERF-233 p95 < 1500 ms after the spike | SKIPPED | not evaluated in profile 'recovery' (runs in: spike) | not evaluated in profile 'recovery' (runs in: spike) |
| PERF-234 error rate < 1 % after the spike | SKIPPED | not evaluated in profile 'recovery' (runs in: spike) | not evaluated in profile 'recovery' (runs in: spike) |
| PERF-235 error rate < 1 % over 60 min soak | SKIPPED | not evaluated in profile 'recovery' (runs in: soak) | not evaluated in profile 'recovery' (runs in: soak) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | SKIPPED | not evaluated in profile 'recovery' (runs in: soak) | not evaluated in profile 'recovery' (runs in: soak) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | SKIPPED | not evaluated in profile 'recovery' (runs in: soak) | not evaluated in profile 'recovery' (runs in: soak) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | SKIPPED | not evaluated in profile 'recovery' (runs in: soak) | not evaluated in profile 'recovery' (runs in: soak) |
| PERF-239 checks > 99 % over the soak | SKIPPED | not evaluated in profile 'recovery' (runs in: soak) | not evaluated in profile 'recovery' (runs in: soak) |
| PERF-240 late soak throughput >= 10 req/s | SKIPPED | not evaluated in profile 'recovery' (runs in: soak) | not evaluated in profile 'recovery' (runs in: soak) |
| PERF-241 no HTTP 5xx during soak | SKIPPED | not evaluated in profile 'recovery' (runs in: soak) | not evaluated in profile 'recovery' (runs in: soak) |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | SKIPPED | not evaluated in profile 'recovery' (runs in: breakpoint) | not evaluated in profile 'recovery' (runs in: breakpoint) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'recovery' (runs in: scalability) | not evaluated in profile 'recovery' (runs in: scalability) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | PASSED | http_req_duration{phase:baseline} p(95)<1000 | p(95)=56.4 ms (n=583) |
| PERF-261 error rate < 10 % during the 100-VU burst | PASSED | http_req_failed{phase:stress} rate<0.1 | rate=0.00 % (0 failed of 26362 requests) |
| PERF-262 p95 < 1500 ms within 2 min after stress | PASSED | http_req_duration{phase:recovery} p(95)<1500 | p(95)=56.5 ms (n=1174) |
| PERF-263 error rate < 1 % after stress | PASSED | http_req_failed{phase:recovery} rate<0.01 | rate=0.00 % (0 failed of 1174 requests) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | PASSED | p(95)(http_req_duration{phase:recovery}) <= 1.5 x p(95)(http_req_duration{phase:baseline}) | 56.5 ms vs 56.4 ms (ratio 1.00) |
| PERF-265 requests succeed again in the recovery phase | PASSED | checks{perf:PERF-265} rate>0.99 | rate=100.00 % (1174 pass / 0 fail) |
