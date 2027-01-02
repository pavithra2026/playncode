# Server resources during profile `recovery`

Source: `resources-recovery.csv` (sampled by resource-monitor.ps1). CPU % is of the whole machine.

| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |
|---|---|---|---|---|---|---|---|
| httpd | 188 | 4.8 | 17.9 | 272.7 | 13.0 | 1 | n/a |
| mysqld | 188 | 0.4 | 1.5 | 66.6 | -1.9 | 16 | 103 |

| Case | Result | Detail |
|---|---|---|
| PERF-266 resource sampler collected >= 5 samples | PASSED | samples=188.0 (limit >= 5) |
| PERF-267 httpd peak working set < 1024 MB | PASSED | peak_ws_mb=272.7 (limit < 1024) |
| PERF-268 mysqld peak working set < 1024 MB | PASSED | peak_ws_mb=66.6 (limit < 1024) |
| PERF-269 httpd average CPU < 50 % of the machine | PASSED | avg_cpu_pct=4.8 (limit < 50) |
| PERF-270 mysqld average CPU < 25 % of the machine | PASSED | avg_cpu_pct=0.4 (limit < 25) |
| PERF-271 httpd peak CPU < 90 % of the machine | PASSED | peak_cpu_pct=17.9 (limit < 90) |
| PERF-272 httpd memory growth < 100 MB over the run | PASSED | ws_growth_mb=13.0 (limit < 100) |
| PERF-273 mysqld memory growth < 100 MB over the run | PASSED | ws_growth_mb=-1.9 (limit < 100) |
| PERF-274 httpd handle growth < 500 over the run | PASSED | handles_growth=1.0 (limit < 500) |
| PERF-275 MySQL Threads_connected peak < 100 (max_connections 151) | FAILED | peak_threads_connected=103.0 (limit < 100) |
