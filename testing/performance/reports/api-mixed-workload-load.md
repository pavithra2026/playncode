# api-mixed-workload - profile `load`

Generated 2026-12-23T07:19:20.850Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 121.6 s | 3037 | 24.98 | 0.00 % | 100.00 % | 11.6 ms | 149.7 ms | 190.0 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 344 | 2.83 | 10.4 | 24.8 | 30.3 | 34.4 | 92.6 | 0.00 % | 282 |
| mix_health | 250 | 2.06 | 14.3 | 30.6 | 34.2 | 42.2 | 43.9 | 0.00 % | 121 |
| mix_lesson | 1206 | 9.92 | 9.4 | 22.1 | 28.5 | 36.2 | 60.0 | 0.00 % | 763 |
| mix_login | 293 | 2.41 | 134.5 | 166.5 | 193.0 | 274.3 | 426.5 | 0.00 % | 145 |
| mix_quiz | 623 | 5.12 | 10.7 | 24.1 | 31.0 | 37.6 | 73.7 | 0.00 % | 480 |
| mix_register | 157 | 1.29 | 129.4 | 165.0 | 181.2 | 231.6 | 655.7 | 0.00 % | 56 |
| mix_reset | 154 | 1.27 | 135.9 | 169.3 | 188.9 | 548.9 | 1838.7 | 0.00 % | 74 |
| setup_register | 10 | 0.08 | 135.9 | 167.9 | 191.5 | 210.4 | 215.1 | 0.00 % | 56 |

## Catalog cases: 9 passed, 1 failed, 48 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-209 mixed workload error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (3027 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-212 mixed workload p95 < 2000 ms (load) | PASSED | http_req_duration p(95)<2000 | p(95)=149.7 ms (n=3037) |
| PERF-213 mixed workload p99 < 3000 ms (load) | PASSED | http_req_duration p(99)<3000 | p(99)=190.0 ms (n=3037) |
| PERF-214 mixed workload error rate < 1 % (load) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 3037 requests) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | PASSED | http_reqs{level:20} count>=675 | count=1659 |
| PERF-216 read endpoints p95 < 800 ms (load) | PASSED | http_req_duration{kind:read} p(95)<800 | p(95)=30.3 ms (n=2423) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | PASSED | http_req_duration{kind:auth} p(95)<2500 | p(95)=187.8 ms (n=614) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | PASSED | http_req_duration{level:10} p(95)<1500 | p(95)=164.8 ms (n=637) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | PASSED | http_req_duration{level:20} p(95)<2000 | p(95)=141.1 ms (n=1659) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | FAILED | med(http_req_duration{kind:auth}) <= 10 x med(http_req_duration{kind:read}) | 134.1 ms vs 10.3 ms (ratio 13.01) |
| PERF-221 error rate < 5 % over the whole stress run | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-226 read p95 < 2000 ms during stress phases | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-227 no HTTP 5xx during stress | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'load' (runs in: stress) | not evaluated in profile 'load' (runs in: stress) |
| PERF-230 baseline p95 < 1000 ms before the spike | SKIPPED | not evaluated in profile 'load' (runs in: spike) | not evaluated in profile 'load' (runs in: spike) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | SKIPPED | not evaluated in profile 'load' (runs in: spike) | not evaluated in profile 'load' (runs in: spike) |
| PERF-232 error rate < 10 % during the spike | SKIPPED | not evaluated in profile 'load' (runs in: spike) | not evaluated in profile 'load' (runs in: spike) |
| PERF-233 p95 < 1500 ms after the spike | SKIPPED | not evaluated in profile 'load' (runs in: spike) | not evaluated in profile 'load' (runs in: spike) |
| PERF-234 error rate < 1 % after the spike | SKIPPED | not evaluated in profile 'load' (runs in: spike) | not evaluated in profile 'load' (runs in: spike) |
| PERF-235 error rate < 1 % over 60 min soak | SKIPPED | not evaluated in profile 'load' (runs in: soak) | not evaluated in profile 'load' (runs in: soak) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | SKIPPED | not evaluated in profile 'load' (runs in: soak) | not evaluated in profile 'load' (runs in: soak) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | SKIPPED | not evaluated in profile 'load' (runs in: soak) | not evaluated in profile 'load' (runs in: soak) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | SKIPPED | not evaluated in profile 'load' (runs in: soak) | not evaluated in profile 'load' (runs in: soak) |
| PERF-239 checks > 99 % over the soak | SKIPPED | not evaluated in profile 'load' (runs in: soak) | not evaluated in profile 'load' (runs in: soak) |
| PERF-240 late soak throughput >= 10 req/s | SKIPPED | not evaluated in profile 'load' (runs in: soak) | not evaluated in profile 'load' (runs in: soak) |
| PERF-241 no HTTP 5xx during soak | SKIPPED | not evaluated in profile 'load' (runs in: soak) | not evaluated in profile 'load' (runs in: soak) |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | SKIPPED | not evaluated in profile 'load' (runs in: breakpoint) | not evaluated in profile 'load' (runs in: breakpoint) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'load' (runs in: scalability) | not evaluated in profile 'load' (runs in: scalability) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | SKIPPED | not evaluated in profile 'load' (runs in: recovery) | not evaluated in profile 'load' (runs in: recovery) |
| PERF-261 error rate < 10 % during the 100-VU burst | SKIPPED | not evaluated in profile 'load' (runs in: recovery) | not evaluated in profile 'load' (runs in: recovery) |
| PERF-262 p95 < 1500 ms within 2 min after stress | SKIPPED | not evaluated in profile 'load' (runs in: recovery) | not evaluated in profile 'load' (runs in: recovery) |
| PERF-263 error rate < 1 % after stress | SKIPPED | not evaluated in profile 'load' (runs in: recovery) | not evaluated in profile 'load' (runs in: recovery) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | SKIPPED | not evaluated in profile 'load' (runs in: recovery) | not evaluated in profile 'load' (runs in: recovery) |
| PERF-265 requests succeed again in the recovery phase | SKIPPED | not evaluated in profile 'load' (runs in: recovery) | not evaluated in profile 'load' (runs in: recovery) |
