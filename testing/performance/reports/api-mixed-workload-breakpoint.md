# api-mixed-workload - profile `breakpoint`

Generated 2027-01-02T08:50:03.804Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Capacity search: steps of 25 -> 300 virtual users (15 s ramp + 45 s hold each). Aborts automatically once the error rate passes 20 %. About 8 min.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 495.9 s | 100034 | 201.71 | 0.00 % | 100.00 % | 2.8 ms | 59.9 ms | 72.8 ms | 300 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| mix_coding | 11843 | 23.88 | 2.8 | 3.5 | 3.7 | 30.1 | 49590.1 | 0.00 % | 280 |
| mix_health | 8005 | 16.14 | 3.1 | 3.7 | 4.0 | 29.6 | 50275.1 | 0.00 % | 108 |
| mix_lesson | 40213 | 81.09 | 2.5 | 3.1 | 3.3 | 14.2 | 49991.8 | 0.00 % | 760 |
| mix_login | 10003 | 20.17 | 57.2 | 63.9 | 66.8 | 1008.8 | 49850.6 | 0.00 % | 146 |
| mix_quiz | 20035 | 40.40 | 2.9 | 3.5 | 3.7 | 22.7 | 49839.2 | 0.00 % | 480 |
| mix_register | 5021 | 10.12 | 57.3 | 64.1 | 67.1 | 1135.6 | 45234.3 | 0.00 % | 56 |
| mix_reset | 4904 | 9.89 | 2.5 | 3.0 | 3.3 | 5.2 | 50184.7 | 0.00 % | 78 |
| setup_register | 10 | 0.02 | 51.5 | 54.7 | 60.7 | 65.5 | 66.8 | 0.00 % | 56 |

## Catalog cases: 10 passed, 0 failed, 48 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-208 mixed workload p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: smoke) | not evaluated in profile 'breakpoint' (runs in: smoke) |
| PERF-209 mixed workload error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: smoke) | not evaluated in profile 'breakpoint' (runs in: smoke) |
| PERF-210 mixed requests answered successfully (> 99 %) | PASSED | checks{perf:PERF-210} rate>0.99 | rate=100.00 % (100024 pass / 0 fail) |
| PERF-211 mixed throughput >= 3 req/s (smoke) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: smoke) | not evaluated in profile 'breakpoint' (runs in: smoke) |
| PERF-212 mixed workload p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-213 mixed workload p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-214 mixed workload error rate < 1 % (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-215 mixed throughput >= 15 req/s at 20 VUs (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-216 read endpoints p95 < 800 ms (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-217 bcrypt endpoints p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: load) | not evaluated in profile 'breakpoint' (runs in: load) |
| PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: smoke, load) | not evaluated in profile 'breakpoint' (runs in: smoke, load) |
| PERF-221 error rate < 5 % over the whole stress run | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-222 p95 < 2500 ms at 50 VUs (stress) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-223 p95 < 4000 ms at 100 VUs (stress) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-224 p95 < 6000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-225 error rate < 10 % at 150 VUs (stress) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-226 read p95 < 2000 ms during stress phases | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-227 no HTTP 5xx during stress | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-228 throughput >= 30 req/s at 150 VUs (stress) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: stress) | not evaluated in profile 'breakpoint' (runs in: stress) |
| PERF-230 baseline p95 < 1000 ms before the spike | SKIPPED | not evaluated in profile 'breakpoint' (runs in: spike) | not evaluated in profile 'breakpoint' (runs in: spike) |
| PERF-231 p95 < 5000 ms during the 150-VU spike | SKIPPED | not evaluated in profile 'breakpoint' (runs in: spike) | not evaluated in profile 'breakpoint' (runs in: spike) |
| PERF-232 error rate < 10 % during the spike | SKIPPED | not evaluated in profile 'breakpoint' (runs in: spike) | not evaluated in profile 'breakpoint' (runs in: spike) |
| PERF-233 p95 < 1500 ms after the spike | SKIPPED | not evaluated in profile 'breakpoint' (runs in: spike) | not evaluated in profile 'breakpoint' (runs in: spike) |
| PERF-234 error rate < 1 % after the spike | SKIPPED | not evaluated in profile 'breakpoint' (runs in: spike) | not evaluated in profile 'breakpoint' (runs in: spike) |
| PERF-235 error rate < 1 % over 60 min soak | SKIPPED | not evaluated in profile 'breakpoint' (runs in: soak) | not evaluated in profile 'breakpoint' (runs in: soak) |
| PERF-236 p95 < 2000 ms in the first 20 min of soak | SKIPPED | not evaluated in profile 'breakpoint' (runs in: soak) | not evaluated in profile 'breakpoint' (runs in: soak) |
| PERF-237 p95 < 2000 ms in the last 20 min of soak | SKIPPED | not evaluated in profile 'breakpoint' (runs in: soak) | not evaluated in profile 'breakpoint' (runs in: soak) |
| PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: soak) | not evaluated in profile 'breakpoint' (runs in: soak) |
| PERF-239 checks > 99 % over the soak | SKIPPED | not evaluated in profile 'breakpoint' (runs in: soak) | not evaluated in profile 'breakpoint' (runs in: soak) |
| PERF-240 late soak throughput >= 10 req/s | SKIPPED | not evaluated in profile 'breakpoint' (runs in: soak) | not evaluated in profile 'breakpoint' (runs in: soak) |
| PERF-241 no HTTP 5xx during soak | SKIPPED | not evaluated in profile 'breakpoint' (runs in: soak) | not evaluated in profile 'breakpoint' (runs in: soak) |
| PERF-242 error rate < 5 % at 25 VUs (breakpoint) | PASSED | http_req_failed{level:25} rate<0.05 | rate=0.00 % (0 failed of 2209 requests) |
| PERF-243 error rate < 5 % at 50 VUs (breakpoint) | PASSED | http_req_failed{level:50} rate<0.05 | rate=0.00 % (0 failed of 4398 requests) |
| PERF-244 error rate < 5 % at 100 VUs (breakpoint) | PASSED | http_req_failed{level:100} rate<0.05 | rate=0.00 % (0 failed of 8797 requests) |
| PERF-245 error rate < 5 % at 150 VUs (breakpoint) | PASSED | http_req_failed{level:150} rate<0.05 | rate=0.00 % (0 failed of 13187 requests) |
| PERF-246 error rate < 5 % at 200 VUs (breakpoint) | PASSED | http_req_failed{level:200} rate<0.05 | rate=0.00 % (0 failed of 13047 requests) |
| PERF-247 p95 < 3000 ms at 50 VUs (breakpoint) | PASSED | http_req_duration{level:50} p(95)<3000 | p(95)=52.0 ms (n=4398) |
| PERF-248 p95 < 3000 ms at 100 VUs (breakpoint) | PASSED | http_req_duration{level:100} p(95)<3000 | p(95)=56.4 ms (n=8797) |
| PERF-249 p95 < 3000 ms at 200 VUs (breakpoint) | PASSED | http_req_duration{level:200} p(95)<3000 | p(95)=63.1 ms (n=13047) |
| PERF-250 breakpoint run stays under the 20 % abort error rate | PASSED | http_req_failed rate<0.2 | rate=0.00 % (0 failed of 100034 requests) |
| PERF-251 p95 < 300 ms at 1 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-252 p95 < 500 ms at 5 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-253 p95 < 800 ms at 10 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-254 p95 < 1500 ms at 20 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-255 p95 < 3000 ms at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-256 p95 < 6000 ms at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-258 error rate < 1 % at 40 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-259 error rate < 5 % at 80 VUs (scalability) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: scalability) | not evaluated in profile 'breakpoint' (runs in: scalability) |
| PERF-260 baseline p95 < 1000 ms before stress (recovery) | SKIPPED | not evaluated in profile 'breakpoint' (runs in: recovery) | not evaluated in profile 'breakpoint' (runs in: recovery) |
| PERF-261 error rate < 10 % during the 100-VU burst | SKIPPED | not evaluated in profile 'breakpoint' (runs in: recovery) | not evaluated in profile 'breakpoint' (runs in: recovery) |
| PERF-262 p95 < 1500 ms within 2 min after stress | SKIPPED | not evaluated in profile 'breakpoint' (runs in: recovery) | not evaluated in profile 'breakpoint' (runs in: recovery) |
| PERF-263 error rate < 1 % after stress | SKIPPED | not evaluated in profile 'breakpoint' (runs in: recovery) | not evaluated in profile 'breakpoint' (runs in: recovery) |
| PERF-264 recovery p95 <= 1.5x baseline p95 | SKIPPED | not evaluated in profile 'breakpoint' (runs in: recovery) | not evaluated in profile 'breakpoint' (runs in: recovery) |
| PERF-265 requests succeed again in the recovery phase | SKIPPED | not evaluated in profile 'breakpoint' (runs in: recovery) | not evaluated in profile 'breakpoint' (runs in: recovery) |
