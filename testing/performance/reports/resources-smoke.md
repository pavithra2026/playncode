# Server resources during profile `smoke`

Source: `resources-smoke.csv` (sampled by resource-monitor.ps1). CPU % is of the whole machine.

| Process | Samples | Avg CPU % | Peak CPU % | Peak working set MB | Working-set growth MB | Handle growth | Peak MySQL Threads_connected |
|---|---|---|---|---|---|---|---|
| httpd | 203 | 2.9 | 12.8 | 142.7 | 18.6 | 30 | n/a |
| mysqld | 203 | 0.3 | 3.2 | 50.9 | 1.9 | 14 | 5 |

| Case | Result | Detail |
|---|---|---|
| PERF-266 resource sampler collected >= 5 samples | PASSED | samples=203.0 (limit >= 5) |
| PERF-267 httpd peak working set < 1024 MB | PASSED | peak_ws_mb=142.7 (limit < 1024) |
| PERF-268 mysqld peak working set < 1024 MB | PASSED | peak_ws_mb=50.9 (limit < 1024) |
| PERF-269 httpd average CPU < 50 % of the machine | PASSED | avg_cpu_pct=2.9 (limit < 50) |
| PERF-270 mysqld average CPU < 25 % of the machine | PASSED | avg_cpu_pct=0.3 (limit < 25) |
| PERF-271 httpd peak CPU < 90 % of the machine | PASSED | peak_cpu_pct=12.8 (limit < 90) |
| PERF-272 httpd memory growth < 100 MB over the run | PASSED | ws_growth_mb=18.6 (limit < 100) |
| PERF-273 mysqld memory growth < 100 MB over the run | PASSED | ws_growth_mb=1.9 (limit < 100) |
| PERF-274 httpd handle growth < 500 over the run | PASSED | handles_growth=30.0 (limit < 500) |
| PERF-275 MySQL Threads_connected peak < 100 (max_connections 151) | PASSED | peak_threads_connected=5.0 (limit < 100) |
