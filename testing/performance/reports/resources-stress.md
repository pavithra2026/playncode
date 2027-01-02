# Server resources during profile `stress`

Source: `resources-stress.csv` (sampled by resource-monitor.ps1). CPU % is of the whole machine.

| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |
|---|---|---|---|---|---|---|---|
| httpd | 380 | 9.0 | 22.6 | 230.1 | 42.2 | 11 | n/a |
| mysqld | 380 | 0.6 | 1.9 | 58.9 | 4.9 | 16 | n/a |

| Case | Result | Detail |
|---|---|---|
| PERF-266 resource sampler collected >= 5 samples | PASSED | samples=380.0 (limit >= 5) |
| PERF-267 httpd peak working set < 1024 MB | PASSED | peak_ws_mb=230.1 (limit < 1024) |
| PERF-268 mysqld peak working set < 1024 MB | PASSED | peak_ws_mb=58.9 (limit < 1024) |
| PERF-269 httpd average CPU < 50 % of the machine | PASSED | avg_cpu_pct=9.0 (limit < 50) |
| PERF-270 mysqld average CPU < 25 % of the machine | PASSED | avg_cpu_pct=0.6 (limit < 25) |
| PERF-271 httpd peak CPU < 90 % of the machine | PASSED | peak_cpu_pct=22.6 (limit < 90) |
| PERF-272 httpd memory growth < 100 MB over the run | PASSED | ws_growth_mb=42.2 (limit < 100) |
| PERF-273 mysqld memory growth < 100 MB over the run | PASSED | ws_growth_mb=4.9 (limit < 100) |
| PERF-274 httpd handle growth < 500 over the run | PASSED | handles_growth=11.0 (limit < 500) |
| PERF-275 MySQL Threads_connected peak < 100 (max_connections 151) | SKIPPED | peak_threads_connected not available |
