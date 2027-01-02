# Server resources during profile `load`

Source: `resources-load.csv` (sampled by resource-monitor.ps1). CPU % is of the whole machine.

| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |
|---|---|---|---|---|---|---|---|
| httpd | 591 | 6.0 | 46.7 | 237.5 | -48.8 | 81 | n/a |
| mysqld | 591 | 0.3 | 2.3 | 61.6 | -4.8 | 5 | 149 |

| Case | Result | Detail |
|---|---|---|
| PERF-266 resource sampler collected >= 5 samples | PASSED | samples=591.0 (limit >= 5) |
| PERF-267 httpd peak working set < 1024 MB | PASSED | peak_ws_mb=237.5 (limit < 1024) |
| PERF-268 mysqld peak working set < 1024 MB | PASSED | peak_ws_mb=61.6 (limit < 1024) |
| PERF-269 httpd average CPU < 50 % of the machine | PASSED | avg_cpu_pct=6.0 (limit < 50) |
| PERF-270 mysqld average CPU < 25 % of the machine | PASSED | avg_cpu_pct=0.3 (limit < 25) |
| PERF-271 httpd peak CPU < 90 % of the machine | PASSED | peak_cpu_pct=46.7 (limit < 90) |
| PERF-272 httpd memory growth < 100 MB over the run | PASSED | ws_growth_mb=-48.8 (limit < 100) |
| PERF-273 mysqld memory growth < 100 MB over the run | PASSED | ws_growth_mb=-4.8 (limit < 100) |
| PERF-274 httpd handle growth < 500 over the run | PASSED | handles_growth=81.0 (limit < 500) |
| PERF-275 MySQL Threads_connected peak < 100 (max_connections 151) | FAILED | peak_threads_connected=149.0 (limit < 100) |
