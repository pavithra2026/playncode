# api-mixed-workload - profile `stress`

Generated 2027-01-02T08:18:23.807Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Beyond expected traffic: stepped 20 -> 50 -> 100 -> 150 virtual users, 2 min hold per step, 13 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 780.6 s | 112300 | 143.86 | 0.00 % | 100.00 % | 2.8 ms | 57.3 ms | 63.0 ms | 150 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 13637 | 17.47 | 2.8 | 3.4 | 3.6 | 4.5 | 1050.9 | 0.00 % | 279 |
| mix_health | 8896 | 11.40 | 3.1 | 3.7 | 3.9 | 4.7 | 1064.1 | 0.00 % | 108 |
| mix_lesson | 44760 | 57.34 | 2.5 | 3.0 | 3.2 | 4.0 | 748.7 | 0.00 % | 760 |
| mix_login | 11378 | 14.58 | 55.1 | 61.3 | 63.4 | 68.8 | 1899.9 | 0.00 % | 146 |
| mix_quiz | 22429 | 28.73 | 2.8 | 3.5 | 3.6 | 4.3 | 964.9 | 0.00 % | 481 |
| mix_register | 5567 | 7.13 | 55.4 | 61.3 | 63.3 | 69.0 | 1915.3 | 0.00 % | 56 |
| mix_reset | 5623 | 7.20 | 2.5 | 3.0 | 3.1 | 3.7 | 140.8 | 0.00 % | 78 |
| setup_register | 10 | 0.01 | 51.6 | 54.0 | 60.5 | 65.6 | 66.9 | 0.00 % | 56 |

## Catalog cases: 10 passed, 0 failed, 48 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'stress' (runs in: smoke) | not evaluated in profile 'stress' (runs in: smoke) |
| PERF-209 mixed workload error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'stress' (runs in: smoke) | not evaluated in profile 'stress' (runs in: smoke) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (112290 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | SKIPPED | not evaluated in profile 'stress' (runs in: smoke) | not evaluated in profile 'stress' (runs in: smoke) |
| PERF-212 mixed workload p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-213 mixed workload p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-214 mixed workload error rate < 1 % (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-216 read endpoints p95 < 800 ms (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'stress' (runs in: load) | not evaluated in profile 'stress' (runs in: load) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | SKIPPED | not evaluated in profile 'stress' (runs in: smoke, load) | not evaluated in profile 'stress' (runs in: smoke, load) |
| PERF-221 error rate < 5 % over the whole stress run | PASSED | http_req_failed rate<0.05 | rate=0.00 % (0 failed of 112300 requests) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | PASSED | http_req_duration{level:50} p(95)<2500 | p(95)=52.5 ms (n=11674) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | PASSED | http_req_duration{level:100} p(95)<4000 | p(95)=56.4 ms (n=23442) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | PASSED | http_req_duration{level:150} p(95)<6000 | p(95)=59.6 ms (n=35001) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | PASSED | http_req_failed{level:150} rate<0.1 | rate=0.00 % (0 failed of 35001 requests) |
| PERF-226 read p95 < 2000 ms during stress phases | PASSED | http_req_duration{kind:read,phase:stress} p(95)<2000 | p(95)=3.5 ms (n=56022) |
| PERF-227 no HTTP 5xx during stress | PASSED | server_errors count<1 | count=0 |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | PASSED | http_reqs{level:150} count>=3600 | count=35001 |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | PASSED | http_req_duration{kind:auth,level:150} p(95)<8000 | p(95)=64.7 ms (n=6937) |
| PERF-230 baseline p95 < 1000 ms before the spike | SKIPPED | not evaluated in profile 'stress' (runs in: spike) | not evaluated in profile 'stress' (runs in: spike) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | SKIPPED | not evaluated in profile 'stress' (runs in: spike) | not evaluated in profile 'stress' (runs in: spike) |
| PERF-232 error rate < 10 % during the spike | SKIPPED | not evaluated in profile 'stress' (runs in: spike) | not evaluated in profile 'stress' (runs in: spike) |
| PERF-233 p95 < 1500 ms after the spike | SKIPPED | not evaluated in profile 'stress' (runs in: spike) | not evaluated in profile 'stress' (runs in: spike) |
| PERF-234 error rate < 1 % after the spike | SKIPPED | not evaluated in profile 'stress' (runs in: spike) | not evaluated in profile 'stress' (runs in: spike) |
| PERF-235 error rate < 1 % over 60 min soak | SKIPPED | not evaluated in profile 'stress' (runs in: soak) | not evaluated in profile 'stress' (runs in: soak) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | SKIPPED | not evaluated in profile 'stress' (runs in: soak) | not evaluated in profile 'stress' (runs in: soak) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | SKIPPED | not evaluated in profile 'stress' (runs in: soak) | not evaluated in profile 'stress' (runs in: soak) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | SKIPPED | not evaluated in profile 'stress' (runs in: soak) | not evaluated in profile 'stress' (runs in: soak) |
| PERF-239 checks > 99 % over the soak | SKIPPED | not evaluated in profile 'stress' (runs in: soak) | not evaluated in profile 'stress' (runs in: soak) |
| PERF-240 late soak throughput >= 10 req/s | SKIPPED | not evaluated in profile 'stress' (runs in: soak) | not evaluated in profile 'stress' (runs in: soak) |
| PERF-241 no HTTP 5xx during soak | SKIPPED | not evaluated in profile 'stress' (runs in: soak) | not evaluated in profile 'stress' (runs in: soak) |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | SKIPPED | not evaluated in profile 'stress' (runs in: breakpoint) | not evaluated in profile 'stress' (runs in: breakpoint) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'stress' (runs in: scalability) | not evaluated in profile 'stress' (runs in: scalability) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | SKIPPED | not evaluated in profile 'stress' (runs in: recovery) | not evaluated in profile 'stress' (runs in: recovery) |
| PERF-261 error rate < 10 % during the 100-VU burst | SKIPPED | not evaluated in profile 'stress' (runs in: recovery) | not evaluated in profile 'stress' (runs in: recovery) |
| PERF-262 p95 < 1500 ms within 2 min after stress | SKIPPED | not evaluated in profile 'stress' (runs in: recovery) | not evaluated in profile 'stress' (runs in: recovery) |
| PERF-263 error rate < 1 % after stress | SKIPPED | not evaluated in profile 'stress' (runs in: recovery) | not evaluated in profile 'stress' (runs in: recovery) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | SKIPPED | not evaluated in profile 'stress' (runs in: recovery) | not evaluated in profile 'stress' (runs in: recovery) |
| PERF-265 requests succeed again in the recovery phase | SKIPPED | not evaluated in profile 'stress' (runs in: recovery) | not evaluated in profile 'stress' (runs in: recovery) |
