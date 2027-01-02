# api-mixed-workload - profile `scalability`

Generated 2027-01-02T08:41:42.715Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Latency-vs-concurrency curve: holds 1, 5, 10, 20, 40 and 80 virtual users for 50 s each (10 s ramps). About 6 min.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 365.6 s | 18341 | 50.17 | 0.00 % | 100.00 % | 2.9 ms | 53.6 ms | 58.6 ms | 80 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 2220 | 6.07 | 3.0 | 3.6 | 3.8 | 4.5 | 30.7 | 0.00 % | 279 |
| mix_health | 1489 | 4.07 | 3.2 | 3.9 | 4.1 | 5.3 | 27.8 | 0.00 % | 108 |
| mix_lesson | 7454 | 20.39 | 2.6 | 3.2 | 3.4 | 4.0 | 30.7 | 0.00 % | 759 |
| mix_login | 1831 | 5.01 | 51.9 | 57.8 | 59.1 | 63.8 | 81.9 | 0.00 % | 146 |
| mix_quiz | 3584 | 9.80 | 3.0 | 3.7 | 3.9 | 4.8 | 30.6 | 0.00 % | 481 |
| mix_register | 887 | 2.43 | 51.9 | 57.6 | 58.9 | 63.1 | 71.7 | 0.00 % | 56 |
| mix_reset | 866 | 2.37 | 2.5 | 3.0 | 3.2 | 3.7 | 6.2 | 0.00 % | 78 |
| setup_register | 10 | 0.03 | 52.7 | 55.3 | 59.4 | 62.8 | 63.6 | 0.00 % | 56 |

## Catalog cases: 10 passed, 0 failed, 48 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'scalability' (runs in: smoke) | not evaluated in profile 'scalability' (runs in: smoke) |
| PERF-209 mixed workload error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'scalability' (runs in: smoke) | not evaluated in profile 'scalability' (runs in: smoke) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (18331 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | SKIPPED | not evaluated in profile 'scalability' (runs in: smoke) | not evaluated in profile 'scalability' (runs in: smoke) |
| PERF-212 mixed workload p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-213 mixed workload p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-214 mixed workload error rate < 1 % (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-216 read endpoints p95 < 800 ms (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'scalability' (runs in: load) | not evaluated in profile 'scalability' (runs in: load) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | SKIPPED | not evaluated in profile 'scalability' (runs in: smoke, load) | not evaluated in profile 'scalability' (runs in: smoke, load) |
| PERF-221 error rate < 5 % over the whole stress run | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-226 read p95 < 2000 ms during stress phases | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-227 no HTTP 5xx during stress | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'scalability' (runs in: stress) | not evaluated in profile 'scalability' (runs in: stress) |
| PERF-230 baseline p95 < 1000 ms before the spike | SKIPPED | not evaluated in profile 'scalability' (runs in: spike) | not evaluated in profile 'scalability' (runs in: spike) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | SKIPPED | not evaluated in profile 'scalability' (runs in: spike) | not evaluated in profile 'scalability' (runs in: spike) |
| PERF-232 error rate < 10 % during the spike | SKIPPED | not evaluated in profile 'scalability' (runs in: spike) | not evaluated in profile 'scalability' (runs in: spike) |
| PERF-233 p95 < 1500 ms after the spike | SKIPPED | not evaluated in profile 'scalability' (runs in: spike) | not evaluated in profile 'scalability' (runs in: spike) |
| PERF-234 error rate < 1 % after the spike | SKIPPED | not evaluated in profile 'scalability' (runs in: spike) | not evaluated in profile 'scalability' (runs in: spike) |
| PERF-235 error rate < 1 % over 60 min soak | SKIPPED | not evaluated in profile 'scalability' (runs in: soak) | not evaluated in profile 'scalability' (runs in: soak) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | SKIPPED | not evaluated in profile 'scalability' (runs in: soak) | not evaluated in profile 'scalability' (runs in: soak) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | SKIPPED | not evaluated in profile 'scalability' (runs in: soak) | not evaluated in profile 'scalability' (runs in: soak) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | SKIPPED | not evaluated in profile 'scalability' (runs in: soak) | not evaluated in profile 'scalability' (runs in: soak) |
| PERF-239 checks > 99 % over the soak | SKIPPED | not evaluated in profile 'scalability' (runs in: soak) | not evaluated in profile 'scalability' (runs in: soak) |
| PERF-240 late soak throughput >= 10 req/s | SKIPPED | not evaluated in profile 'scalability' (runs in: soak) | not evaluated in profile 'scalability' (runs in: soak) |
| PERF-241 no HTTP 5xx during soak | SKIPPED | not evaluated in profile 'scalability' (runs in: soak) | not evaluated in profile 'scalability' (runs in: soak) |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | SKIPPED | not evaluated in profile 'scalability' (runs in: breakpoint) | not evaluated in profile 'scalability' (runs in: breakpoint) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | PASSED | http_req_duration{level:1} p(95)<300 | p(95)=55.5 ms (n=99) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | PASSED | http_req_duration{level:5} p(95)<500 | p(95)=55.8 ms (n=492) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | PASSED | http_req_duration{level:10} p(95)<800 | p(95)=50.9 ms (n=977) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | PASSED | http_req_duration{level:20} p(95)<1500 | p(95)=52.0 ms (n=1959) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | PASSED | http_req_duration{level:40} p(95)<3000 | p(95)=51.8 ms (n=3924) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | PASSED | http_req_duration{level:80} p(95)<6000 | p(95)=54.5 ms (n=7857) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | PASSED | p(95)(http_req_duration{level:20}) <= 8 x p(95)(http_req_duration{level:1}) | 52.0 ms vs 55.5 ms (ratio 0.94) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | PASSED | http_req_failed{level:40} rate<0.01 | rate=0.00 % (0 failed of 3924 requests) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | PASSED | http_req_failed{level:80} rate<0.05 | rate=0.00 % (0 failed of 7857 requests) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | SKIPPED | not evaluated in profile 'scalability' (runs in: recovery) | not evaluated in profile 'scalability' (runs in: recovery) |
| PERF-261 error rate < 10 % during the 100-VU burst | SKIPPED | not evaluated in profile 'scalability' (runs in: recovery) | not evaluated in profile 'scalability' (runs in: recovery) |
| PERF-262 p95 < 1500 ms within 2 min after stress | SKIPPED | not evaluated in profile 'scalability' (runs in: recovery) | not evaluated in profile 'scalability' (runs in: recovery) |
| PERF-263 error rate < 1 % after stress | SKIPPED | not evaluated in profile 'scalability' (runs in: recovery) | not evaluated in profile 'scalability' (runs in: recovery) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | SKIPPED | not evaluated in profile 'scalability' (runs in: recovery) | not evaluated in profile 'scalability' (runs in: recovery) |
| PERF-265 requests succeed again in the recovery phase | SKIPPED | not evaluated in profile 'scalability' (runs in: recovery) | not evaluated in profile 'scalability' (runs in: recovery) |
