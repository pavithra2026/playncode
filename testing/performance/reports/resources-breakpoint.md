# Server resources during profile `breakpoint`

Source: `resources-breakpoint.csv` (sampled by resource-monitor.ps1). CPU % is of the whole machine.

| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |
|---|---|---|---|---|---|---|---|
| httpd | 241 | 13.0 | 23.3 | 272.5 | -36.0 | 230 | n/a |
| mysqld | 241 | 0.9 | 2.1 | 68.5 | 1.9 | 76 | 152 |

| Case | Result | Detail |
|---|---|---|
| PERF-266 resource sampler collected >= 5 samples | PASSED | samples=241.0 (limit >= 5) |
| PERF-267 httpd peak working set < 1024 MB | PASSED | peak_ws_mb=272.5 (limit < 1024) |
| PERF-268 mysqld peak working set < 1024 MB | PASSED | peak_ws_mb=68.5 (limit < 1024) |
| PERF-269 httpd average CPU < 50 % of the machine | PASSED | avg_cpu_pct=13.0 (limit < 50) |
| PERF-270 mysqld average CPU < 25 % of the machine | PASSED | avg_cpu_pct=0.9 (limit < 25) |
| PERF-271 httpd peak CPU < 90 % of the machine | PASSED | peak_cpu_pct=23.3 (limit < 90) |
| PERF-272 httpd memory growth < 100 MB over the run | PASSED | ws_growth_mb=-36.0 (limit < 100) |
| PERF-273 mysqld memory growth < 100 MB over the run | PASSED | ws_growth_mb=1.9 (limit < 100) |
| PERF-274 httpd handle growth < 500 over the run | PASSED | handles_growth=230.0 (limit < 500) |
| PERF-275 MySQL Threads_connected peak < 100 (max_connections 151) | FAILED | peak_threads_connected=152.0 (limit < 100) |
