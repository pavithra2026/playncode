# api-mixed-workload - profile `smoke`

Generated 2026-12-23T06:55:59.729Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 42.2 s | 158 | 3.75 | 0.00 % | 100.00 % | 14.0 ms | 182.0 ms | 252.9 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 13 | 0.31 | 12.1 | 21.0 | 26.4 | 31.4 | 32.7 | 0.00 % | 284 |
| mix_health | 10 | 0.24 | 15.6 | 38.5 | 40.2 | 41.5 | 41.8 | 0.00 % | 120 |
| mix_lesson | 74 | 1.76 | 11.0 | 31.9 | 78.7 | 141.7 | 197.6 | 0.00 % | 757 |
| mix_login | 14 | 0.33 | 149.7 | 184.8 | 190.0 | 195.3 | 196.6 | 0.00 % | 145 |
| mix_quiz | 28 | 0.66 | 13.4 | 34.6 | 47.6 | 65.7 | 70.1 | 0.00 % | 472 |
| mix_register | 4 | 0.09 | 147.3 | 168.7 | 173.2 | 176.8 | 177.7 | 0.00 % | 56 |
| mix_reset | 5 | 0.12 | 153.1 | 176.9 | 182.9 | 187.8 | 189.0 | 0.00 % | 74 |
| setup_register | 10 | 0.24 | 174.4 | 327.1 | 330.7 | 333.7 | 334.4 | 0.00 % | 56 |

## Catalog cases: 4 passed, 1 failed, 53 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | PASSED | http_req_duration p(95)<1000 | p(95)=182.0 ms (n=158) |
| PERF-209 mixed workload error rate < 1 % (smoke) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 158 requests) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (148 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | PASSED | http_reqs rate>=3 | rate=3.747 |
| PERF-212 mixed workload p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-213 mixed workload p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-214 mixed workload error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-216 read endpoints p95 < 800 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | FAILED | med(http_req_duration{kind:auth}) <= 10 x med(http_req_duration{kind:read}) | 151.7 ms vs 11.9 ms (ratio 12.75) |
| PERF-221 error rate < 5 % over the whole stress run | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-226 read p95 < 2000 ms during stress phases | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-227 no HTTP 5xx during stress | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'smoke' (runs in: stress) | not evaluated in profile 'smoke' (runs in: stress) |
| PERF-230 baseline p95 < 1000 ms before the spike | SKIPPED | not evaluated in profile 'smoke' (runs in: spike) | not evaluated in profile 'smoke' (runs in: spike) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | SKIPPED | not evaluated in profile 'smoke' (runs in: spike) | not evaluated in profile 'smoke' (runs in: spike) |
| PERF-232 error rate < 10 % during the spike | SKIPPED | not evaluated in profile 'smoke' (runs in: spike) | not evaluated in profile 'smoke' (runs in: spike) |
| PERF-233 p95 < 1500 ms after the spike | SKIPPED | not evaluated in profile 'smoke' (runs in: spike) | not evaluated in profile 'smoke' (runs in: spike) |
| PERF-234 error rate < 1 % after the spike | SKIPPED | not evaluated in profile 'smoke' (runs in: spike) | not evaluated in profile 'smoke' (runs in: spike) |
| PERF-235 error rate < 1 % over 60 min soak | SKIPPED | not evaluated in profile 'smoke' (runs in: soak) | not evaluated in profile 'smoke' (runs in: soak) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | SKIPPED | not evaluated in profile 'smoke' (runs in: soak) | not evaluated in profile 'smoke' (runs in: soak) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | SKIPPED | not evaluated in profile 'smoke' (runs in: soak) | not evaluated in profile 'smoke' (runs in: soak) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | SKIPPED | not evaluated in profile 'smoke' (runs in: soak) | not evaluated in profile 'smoke' (runs in: soak) |
| PERF-239 checks > 99 % over the soak | SKIPPED | not evaluated in profile 'smoke' (runs in: soak) | not evaluated in profile 'smoke' (runs in: soak) |
| PERF-240 late soak throughput >= 10 req/s | SKIPPED | not evaluated in profile 'smoke' (runs in: soak) | not evaluated in profile 'smoke' (runs in: soak) |
| PERF-241 no HTTP 5xx during soak | SKIPPED | not evaluated in profile 'smoke' (runs in: soak) | not evaluated in profile 'smoke' (runs in: soak) |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | SKIPPED | not evaluated in profile 'smoke' (runs in: breakpoint) | not evaluated in profile 'smoke' (runs in: breakpoint) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'smoke' (runs in: scalability) | not evaluated in profile 'smoke' (runs in: scalability) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | SKIPPED | not evaluated in profile 'smoke' (runs in: recovery) | not evaluated in profile 'smoke' (runs in: recovery) |
| PERF-261 error rate < 10 % during the 100-VU burst | SKIPPED | not evaluated in profile 'smoke' (runs in: recovery) | not evaluated in profile 'smoke' (runs in: recovery) |
| PERF-262 p95 < 1500 ms within 2 min after stress | SKIPPED | not evaluated in profile 'smoke' (runs in: recovery) | not evaluated in profile 'smoke' (runs in: recovery) |
| PERF-263 error rate < 1 % after stress | SKIPPED | not evaluated in profile 'smoke' (runs in: recovery) | not evaluated in profile 'smoke' (runs in: recovery) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | SKIPPED | not evaluated in profile 'smoke' (runs in: recovery) | not evaluated in profile 'smoke' (runs in: recovery) |
| PERF-265 requests succeed again in the recovery phase | SKIPPED | not evaluated in profile 'smoke' (runs in: recovery) | not evaluated in profile 'smoke' (runs in: recovery) |
