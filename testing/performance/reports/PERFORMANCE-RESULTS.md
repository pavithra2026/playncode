# PlayNCode performance results

## Latest run - 2027-01-02

The JUnit files, `SUMMARY-*.md` and the Excel results are from this run, on a test copy of the API with the rate limits off.

| Profile | Passed | Failed | Skipped (other profile) |
|---|---|---|---|
| smoke | 187 | 2 (PERF-120, 220) | 86 |
| load | 108 | 2 (PERF-220, 275) | 149 |
| stress | 19 | 0 | 49 |
| spike | 15 | 0 | 53 |
| recovery | 16 | 1 (PERF-275) | 51 |
| scalability | 20 | 0 | 48 |
| breakpoint | 19 | 1 (PERF-275) | 48 |
| soak (64 min) | 18 | 0 | 50 |

Server checks: 10 passed, 3 failed (PERF-286, 288, 298). Recovery, load and smoke were run again after the database
connection fix; the last run counts. Reasons: [DEFECTS-performance.md](../../documentation/DEFECTS-performance.md).

## Run of 2026-12-31

These numbers were replaced by the run above. The emulator and the other test suites were off.

| Profile | Cases in JUnit | Passed | Failed | Skipped (other profile / not applicable) |
|---|---|---|---|---|
| smoke (14:15-14:25) | 275 | **181** | **8** | 86 |
| load (14:25-14:59) | 259 | **87** | **23** | 149 |

* Failed in smoke: PERF-100, 111, 116, 117, 120, 187, 193, 198.
* Failed in load: PERF-026 to 035, 039, 041, 043, 049, 050, 114, 116, 117, 200, 202, 204, 206, 220.
* PERF-136 passes now (PD-03 fixed). PERF-198 (keep-alive against close, ratio 1.88, limit 1.25) passed on 2026-12-23
  and was measured once here; its times are a few milliseconds, so it can change between runs.
* **Repeated tests:** MySQL crashed at 14:40 during the first load run (PD-09). `api-quiz-coding`, `api-register` and
  `api-reset-password` had no database after that. They and `api-lessons`, which started while Windows was still
  short of ports, were repeated once at 14:45-14:59, each after the ports were free. The repeated results count.
* `api-payloads` is not part of the load results, as on 2026-12-23 (1 MB bodies x 20 users on a laptop).
* The resource numbers (`resources-load.*`) are from the first load run, including the crash.

The rest of this page describes the first run.

# First run - 2026-12-23

Only measured data is reported here. Profiles that were not executed are listed as such.
Detail per script: `<script>-<profile>.md`; combined tables: [SUMMARY-smoke.md](SUMMARY-smoke.md),
[SUMMARY-load.md](SUMMARY-load.md); resources: [resources-smoke.md](resources-smoke.md),
[resources-load.md](resources-load.md); JUnit: `junit-*-smoke.xml`, `junit-*-load.xml`.
Defects: [../../documentation/DEFECTS-performance.md](../../documentation/DEFECTS-performance.md).

## Environment (read before comparing numbers)

| Item | Value |
|---|---|
| Machine | Developer laptop, AMD Ryzen 7 7735HS (8 cores / 16 logical CPUs), 15.3 GB RAM, Windows 11 |
| API | XAMPP Apache 2.4.58 (mpm_winnt) + PHP 8.2.12 (OPcache **off**) + MariaDB 10.4.32, `http://localhost:8080/playncode_api` |
| Website | `vite preview` of `website/dist` on `http://127.0.0.1:4174` (local static server, not a production host) |
| Load generator | Grafana k6 v2.4.0 on the same laptop (client and server share CPU) |
| **Shared machine** | An Android emulator and the mobile / website / security test suites were running against the **same** Apache/MySQL at the same time. Latencies include their load; resource figures are whole-process numbers. |
| bcrypt | `PASSWORD_DEFAULT` (cost 10) |

Laptop numbers show relative cost, bottlenecks and regressions. They are **not** production capacity.

## Runs executed

| Run | Time (IST) | Profile | Scripts | Notes |
|---|---|---|---|---|
| Smoke #1 | 12:10-12:18 | smoke (1-3 VUs, 40 s each) | all 11 | Superseded: revealed 3 test-design problems (shared RUN_ID made e-mails collide between scripts; Apache's 414 for a 10 KB URL not accepted; `vite preview` refused to start beside another agent's preview). Fixed, then re-run. Its defect evidence is quoted in DEFECTS-performance.md. |
| **Smoke #2** | 12:21-12:29 | smoke | all 11 | Results below. |
| **Load** | 12:32-12:55 | load (10 then 20 VUs, 2 min each) | 10 (all except api-payloads) | Results below. api-payloads skipped in load (1 MB bodies x 20 VUs on a shared laptop). |
| Cleanup | after each run | - | - | `tools/cleanup-perf-users.ps1`: smoke #1 deleted 435, smoke #2 439, load 3030 `perf-%@playncode.test` rows; 0 left. No other row touched. |

### Not executed

| Profile | Reason |
|---|---|
| stress (150 VUs), spike (150 VUs), soak (60 min), breakpoint (300 VUs), scalability (80 VUs), recovery (100 VUs) | Heavy profiles; per the safety rules they require `-Confirm` and an otherwise idle machine. Scripts, thresholds and catalog cases exist (PERF-221..265) and are reported as *skipped* in JUnit. |
| Manual / Not Automatable cases PERF-276..300 | Need a person (Android Profiler, Lighthouse, disruptive restarts) or a system that does not exist (production host) or must not be loaded (JDoodle, OpenRouter). |

## Threshold outcomes (catalog cases)

| Profile | Cases in JUnit | Passed | Failed | Skipped (other profile / not applicable) |
|---|---|---|---|---|
| smoke | 275 (11 k6 scripts + resources) | **180** | **9** | 86 |
| load | 259 (10 k6 scripts + resources) | **102** | **8** | 149 |

Every automated case was evaluated in at least one of the two runs except the heavy-profile cases
(PERF-221..265 and the scalability/stress parts of the mixed workload) and `api-payloads` in load.

Failed in smoke: PERF-100, 111, 116, 117, 120, 136, 187, 193, 220.
Failed in load: PERF-114, 116, 117, 200, 202, 204, 206, 220.
All are explained in DEFECTS-performance.md (PD-01 ... PD-08); none was relaxed to make it pass.

## Per-endpoint latency

Milliseconds. Smoke = 1-3 VUs, load = 10 -> 20 VUs. Error rate = unexpected HTTP status / no response.

| Endpoint | Kind | Smoke p50 / p95 / p99 | Load p50 / p95 / p99 | Load req/s | Load errors |
|---|---|---|---|---|---|
| GET / (health) | DB read | 13.6 / 36.2 / 40.9 | 21.1 / 51.6 / 81.8 | 25.6 | 0 % |
| getLessonDetail.php (all 92 lessons) | DB read | 10.1 / 32.6 / 65.3 | 16.2 / 45.4 / 76.5 | 96.9 | 0 % |
| getLessonDetail.php past the end (404) | DB read | 9.5 / 30.5 / 36.9 | 16.0 / 44.5 / 67.1 | 10.5 | 0 % |
| get_quiz.php | DB read | 10.0 / 29.7 / 61.3 | 16.1 / 46.1 / 78.9 | 17.4 | 0 % |
| get_coding.php | DB read | 9.7 / 28.9 / 34.7 | 15.7 / 46.0 / 492.0 | 17.4 | 0 % |
| login.php (correct password) | bcrypt | 140.3 / 195.0 / 597.0 | 160.5 / 400.2 / 748.0 | 8.5 | 0 % |
| login.php (wrong password) | bcrypt | 139.4 / 197.1 / 237.8 | 157.1 / 367.9 / 706.9 | 8.5 | 0 % |
| login.php (unknown e-mail) | no bcrypt | 10.7 / 35.4 / 49.8 | 15.6 / 98.2 / 226.0 | 8.5 | 0 % |
| register.php (new account) | bcrypt + INSERT | 146.7 / 205.4 / 233.0 | 169.8 / 547.2 / 1887.0 | 9.3 | 0 % |
| register.php (5 parallel duplicates) | bcrypt | 162.9 / 323.6 / 383.6 | 194.6 / 579.9 / 2235.4 | 9.6 | **80 % / 74.9 % (HTTP 500)** |
| /reset-password | bcrypt + UPDATE | 147.9 / 198.6 / 279.1 | 233.7 / 978.9 / 1473.8 | 6.2 | 0 % |
| /reset-password (unknown e-mail) | bcrypt (wasted) | 138.3 / 202.2 / 221.5 | 207.1 / 674.8 / 1211.8 | 6.2 | 0 % |
| validation rejects (missing field, short password, GET 405) | no DB | 5-8 / 10-18 / 18-47 | 6-12 / 24-160 / 57-416 | - | 0 % |
| Website index.html | static | 3.8 / 29.6 / 70.3 | 16.6 / 93.1 / 131.7 | 11.6 | 0 % |
| Website JS bundle (271 KB) | static | 36.9 / 82.1 / 116.4 | 35.9 / 139.3 / 191.0 | 11.6 | 0 % |

Workflow / page level:

| Measure | Smoke | Load |
|---|---|---|
| New-learner journey (register, login, 3 x lesson+quiz+coding, last lesson, 404), server time p95 | 1058.5 ms | 1388.0 ms (373 journeys, 0 errors) |
| Returning learner (login + resume) p95 | 403.6 ms | - |
| Full page load (HTML + CSS + JS + 3 fonts + 9 images + 2 icons, 6 parallel) p95 | 180.3 ms | 305.0 ms |
| Page weight / main JS bundle | 730 729 B / 271 168 B | same |
| Sequential sweep of all 92 lessons + quizzes (1 client) | 2.87 s | - |
| Mixed workload (72 % reads, 20 % auth) p95 / p99 / errors | 182.0 / 252.9 ms / 0 % | 149.7 / 190.0 ms / 0 % at 25 req/s |

Throughput reached in load (2 min, 20 VUs, 0.5 s think time): lessons 139 req/s, website 209 req/s,
login script 51 req/s (8.5 successful logins/s), register script 84 req/s (9.3 new accounts/s).

## Resource consumption (Windows, sampled every 2 s)

| Profile | httpd avg / peak CPU (% of machine) | httpd peak working set | mysqld avg / peak CPU | mysqld peak working set | MySQL Threads_connected peak |
|---|---|---|---|---|---|
| smoke | 2.9 % / 12.8 % | 142.7 MB | 0.3 % / 3.2 % | 50.9 MB | 5 |
| load | 8.4 % / 42.9 % | 216.9 MB | 1.3 % / 11.6 % | 54.3 MB | 28 |

All 10 resource cases (PERF-266..275) passed in both runs. Memory growth over the load run: httpd +69.6 MB,
mysqld -0.7 MB (2-minute runs are too short to judge leaks - that is the soak profile's job).

## Bottlenecks

1. **bcrypt (login / register / reset)** - median p50 of bcrypt endpoints 146.7 ms (smoke) / 174.2 ms (load)
   vs 10-16 ms for DB reads and 6 ms for requests rejected before hashing; 13-27x more expensive per request
   (PERF-120, PERF-220 fail). The httpd CPU peaks (36-43 % of the whole 16-thread machine, 12:40-12:45) occurred during the
   bcrypt-heavy scripts. Capacity of the API is set by auth requests/s, not by lesson reads.
2. **New MySQL TCP connection per request + Windows ephemeral ports** - at ~150 req/s (connection test,
   20 VUs with 10/30-request parallel bursts and `Connection: close`) Windows ran out of ephemeral ports
   for 13 s (12:51:08-12:51:21): k6 could not connect and PHP could not reach MySQL
   (`SQLSTATE[HY000] [2002] Only one usage of each socket address`, 620 lines in Apache's error.log);
   2 869 failed requests, PERF-200/202/204/206 fail (PD-08).
3. **Duplicate-registration race** returns HTTP 500 (PD-01) - not a speed problem but the only source of
   5xx in normal (non-burst) load.
4. DB reads are not a bottleneck at this data volume: 92 lessons, largest lesson response 1 085 bytes,
   p95 < 50 ms at 20 VUs, 0 errors; MySQL CPU stayed below 12 %.

## Recommendations

1. Fix PD-01 (catch duplicate-key error -> "already exists") and PD-02/PD-03 (constant-time login, hash only
   for existing accounts on reset).
2. Rate-limit login/register/reset (also security F-04) and plan capacity on bcrypt throughput
   (~8-9 bcrypt requests/s per script at 20 VUs here while sharing the laptop).
3. Reuse database connections (`PDO::ATTR_PERSISTENT => true`) or connect via a local socket/pipe; on
   Windows hosts consider a wider dynamic port range. Re-run `api-connections` at load afterwards.
4. Turn off `display_errors` / `display_startup_errors` and enable OPcache in any shared or production php.ini.
5. Run the heavy profiles (`stress`, `spike`, `soak`, `scalability`, `recovery`, `breakpoint`) on an idle
   machine or staging server with `-Confirm`, one at a time, and record the results here.

## Caveats

* The emulator and three other test suites used the same Apache/MySQL during these runs, and the load
  generator ran on the same CPU. Expect noise of tens of milliseconds in p95/p99.
* The port-exhaustion window (12:51:08-12:51:21) was caused by this suite's connection test and may have
  made requests from the other suites fail during those 13 seconds.
* Smoke runs have small samples (e.g. n = 18 journeys), so their p99 values are close to the maximum.
