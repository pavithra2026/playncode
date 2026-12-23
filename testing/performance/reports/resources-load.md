# Server resources during profile `load`

Source: `resources-load.csv` (sampled by resource-monitor.ps1). CPU % is of the whole machine.

| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |
|---|---|---|---|---|---|---|---|
| httpd | 514 | 8.4 | 42.9 | 216.9 | 69.6 | 226 | n/a |
| mysqld | 514 | 1.3 | 11.6 | 54.3 | -0.7 | -1 | 28 |

| Case | Result | Detail |
|---|---|---|
| PERF-266 resource sampler collected >= 5 samples | PASSED | samples=514.0 (limit >= 5) |
| PERF-267 httpd peak working set < 1024 MB | PASSED | peak_ws_mb=216.9 (limit < 1024) |
| PERF-268 mysqld peak working set < 1024 MB | PASSED | peak_ws_mb=54.3 (limit < 1024) |
| PERF-269 httpd average CPU < 50 % of the machine | PASSED | avg_cpu_pct=8.4 (limit < 50) |
| PERF-270 mysqld average CPU < 25 % of the machine | PASSED | avg_cpu_pct=1.3 (limit < 25) |
| PERF-271 httpd peak CPU < 90 % of the machine | PASSED | peak_cpu_pct=42.9 (limit < 90) |
| PERF-272 httpd memory growth < 100 MB over the run | PASSED | ws_growth_mb=69.6 (limit < 100) |
| PERF-273 mysqld memory growth < 100 MB over the run | PASSED | ws_growth_mb=-0.7 (limit < 100) |
| PERF-274 httpd handle growth < 500 over the run | PASSED | handles_growth=226.0 (limit < 500) |
| PERF-275 MySQL Threads_connected peak < 100 (max_connections 151) | PASSED | peak_threads_connected=28.0 (limit < 100) |
