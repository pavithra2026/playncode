# api-mixed-workload - profile `spike`

Generated 2027-01-02T08:23:43.282Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sudden surge: 5 virtual users, jump to 150 within 10 s, hold 1 min, drop back to 5 and watch 2 min of post-spike behaviour. About 5 min.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 300.8 s | 22666 | 75.36 | 0.00 % | 100.00 % | 2.7 ms | 58.2 ms | 63.1 ms | 150 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 2741 | 9.11 | 2.8 | 3.4 | 3.6 | 4.4 | 12.5 | 0.00 % | 278 |
| mix_health | 1796 | 5.97 | 3.0 | 3.7 | 3.9 | 4.5 | 8.1 | 0.00 % | 108 |
| mix_lesson | 9048 | 30.08 | 2.5 | 3.0 | 3.3 | 4.0 | 12.8 | 0.00 % | 759 |
| mix_login | 2236 | 7.43 | 56.7 | 62.0 | 63.9 | 68.2 | 71.3 | 0.00 % | 146 |
| mix_quiz | 4560 | 15.16 | 2.8 | 3.4 | 3.7 | 4.4 | 14.2 | 0.00 % | 480 |
| mix_register | 1153 | 3.83 | 56.5 | 61.8 | 63.6 | 67.8 | 73.5 | 0.00 % | 56 |
| mix_reset | 1122 | 3.73 | 2.5 | 3.0 | 3.2 | 3.8 | 6.2 | 0.00 % | 78 |
| setup_register | 10 | 0.03 | 52.1 | 53.9 | 57.7 | 60.6 | 61.4 | 0.00 % | 56 |

## Catalog cases: 6 passed, 0 failed, 52 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'spike' (runs in: smoke) | not evaluated in profile 'spike' (runs in: smoke) |
| PERF-209 mixed workload error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'spike' (runs in: smoke) | not evaluated in profile 'spike' (runs in: smoke) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (22656 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | SKIPPED | not evaluated in profile 'spike' (runs in: smoke) | not evaluated in profile 'spike' (runs in: smoke) |
| PERF-212 mixed workload p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-213 mixed workload p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-214 mixed workload error rate < 1 % (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-216 read endpoints p95 < 800 ms (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'spike' (runs in: load) | not evaluated in profile 'spike' (runs in: load) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | SKIPPED | not evaluated in profile 'spike' (runs in: smoke, load) | not evaluated in profile 'spike' (runs in: smoke, load) |
| PERF-221 error rate < 5 % over the whole stress run | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-226 read p95 < 2000 ms during stress phases | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-227 no HTTP 5xx during stress | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'spike' (runs in: stress) | not evaluated in profile 'spike' (runs in: stress) |
| PERF-230 baseline p95 < 1000 ms before the spike | PASSED | http_req_duration{phase:baseline} p(95)<1000 | p(95)=55.9 ms (n=589) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | PASSED | http_req_duration{phase:spike} p(95)<5000 | p(95)=58.7 ms (n=19183) |
| PERF-232 error rate < 10 % during the spike | PASSED | http_req_failed{phase:spike} rate<0.1 | rate=0.00 % (0 failed of 19183 requests) |
| PERF-233 p95 < 1500 ms after the spike | PASSED | http_req_duration{phase:post-spike} p(95)<1500 | p(95)=55.5 ms (n=2705) |
| PERF-234 error rate < 1 % after the spike | PASSED | http_req_failed{phase:post-spike} rate<0.01 | rate=0.00 % (0 failed of 2705 requests) |
| PERF-235 error rate < 1 % over 60 min soak | SKIPPED | not evaluated in profile 'spike' (runs in: soak) | not evaluated in profile 'spike' (runs in: soak) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | SKIPPED | not evaluated in profile 'spike' (runs in: soak) | not evaluated in profile 'spike' (runs in: soak) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | SKIPPED | not evaluated in profile 'spike' (runs in: soak) | not evaluated in profile 'spike' (runs in: soak) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | SKIPPED | not evaluated in profile 'spike' (runs in: soak) | not evaluated in profile 'spike' (runs in: soak) |
| PERF-239 checks > 99 % over the soak | SKIPPED | not evaluated in profile 'spike' (runs in: soak) | not evaluated in profile 'spike' (runs in: soak) |
| PERF-240 late soak throughput >= 10 req/s | SKIPPED | not evaluated in profile 'spike' (runs in: soak) | not evaluated in profile 'spike' (runs in: soak) |
| PERF-241 no HTTP 5xx during soak | SKIPPED | not evaluated in profile 'spike' (runs in: soak) | not evaluated in profile 'spike' (runs in: soak) |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | SKIPPED | not evaluated in profile 'spike' (runs in: breakpoint) | not evaluated in profile 'spike' (runs in: breakpoint) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'spike' (runs in: scalability) | not evaluated in profile 'spike' (runs in: scalability) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | SKIPPED | not evaluated in profile 'spike' (runs in: recovery) | not evaluated in profile 'spike' (runs in: recovery) |
| PERF-261 error rate < 10 % during the 100-VU burst | SKIPPED | not evaluated in profile 'spike' (runs in: recovery) | not evaluated in profile 'spike' (runs in: recovery) |
| PERF-262 p95 < 1500 ms within 2 min after stress | SKIPPED | not evaluated in profile 'spike' (runs in: recovery) | not evaluated in profile 'spike' (runs in: recovery) |
| PERF-263 error rate < 1 % after stress | SKIPPED | not evaluated in profile 'spike' (runs in: recovery) | not evaluated in profile 'spike' (runs in: recovery) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | SKIPPED | not evaluated in profile 'spike' (runs in: recovery) | not evaluated in profile 'spike' (runs in: recovery) |
| PERF-265 requests succeed again in the recovery phase | SKIPPED | not evaluated in profile 'spike' (runs in: recovery) | not evaluated in profile 'spike' (runs in: recovery) |
