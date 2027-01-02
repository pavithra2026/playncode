# Server resources during profile `soak`

Source: `resources-soak.csv` (sampled by resource-monitor.ps1). CPU % is of the whole machine.

| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |
|---|---|---|---|---|---|---|---|
| httpd | 1863 | 2.4 | 5.1 | 196.0 | 1.3 | 3 | n/a |
| mysqld | 1863 | 0.2 | 0.9 | 57.0 | 0.7 | -1 | 23 |

| Case | Result | Detail |
|---|---|---|
| PERF-266 resource sampler collected >= 5 samples | PASSED | samples=1863.0 (limit >= 5) |
| PERF-267 httpd peak working set < 1024 MB | PASSED | peak_ws_mb=196.0 (limit < 1024) |
| PERF-268 mysqld peak working set < 1024 MB | PASSED | peak_ws_mb=57.0 (limit < 1024) |
| PERF-269 httpd average CPU < 50 % of the machine | PASSED | avg_cpu_pct=2.4 (limit < 50) |
| PERF-270 mysqld average CPU < 25 % of the machine | PASSED | avg_cpu_pct=0.2 (limit < 25) |
| PERF-271 httpd peak CPU < 90 % of the machine | PASSED | peak_cpu_pct=5.1 (limit < 90) |
| PERF-272 httpd memory growth < 100 MB over the run | PASSED | ws_growth_mb=1.3 (limit < 100) |
| PERF-273 mysqld memory growth < 100 MB over the run | PASSED | ws_growth_mb=0.7 (limit < 100) |
| PERF-274 httpd handle growth < 500 over the run | PASSED | handles_growth=3.0 (limit < 500) |
| PERF-275 MySQL Threads_connected peak < 100 (max_connections 151) | PASSED | peak_threads_connected=23.0 (limit < 100) |
