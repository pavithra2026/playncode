# Load profiles

All profiles live in [`profiles.json`](profiles.json) and are shared by every k6 script.
Pick one with `-e PROFILE=<name>` (k6) or `-Profile <name>` / first argument (runner scripts).
Each profile is a `ramping-vus` scenario (stages ramp the number of **virtual users**, i.e. concurrent
simulated clients - not registered accounts). Every metric sample is tagged with the stage's
`phase` and, while a stage holds a constant number of VUs, `level` (that VU count), so thresholds
such as `http_req_duration{phase:spike}` or `http_req_duration{level:40}` measure a single step.

| Profile | Virtual users | Duration | Phases / levels tagged | Needs confirm | Purpose |
|---|---|---|---|---|---|
| `smoke` (default) | 1 -> 3 | 40 s | warm-up, ramp-up, steady (level 3) | no | Sanity + baseline latencies; safe anywhere |
| `load` | 10, then 20 | 2 min | ramp-up, steady (levels 10, 20) | no | Light expected traffic |
| `stress` | 20 -> 50 -> 100 -> 150 | 13 min | baseline, stress (levels 20/50/100/150) | **yes** | Behaviour beyond expected traffic |
| `spike` | 5 -> 150 in 10 s -> 5 | ~5 min | baseline, spike, post-spike | **yes** | Sudden surge and settle-down |
| `soak` | 20 | 64 min | soak-early, soak-mid, soak-late | **yes** | Endurance, drift, leaks |
| `breakpoint` | 25, 50, 75, 100, 150, 200, 250, 300 | ~8 min | breakpoint (one level per step) | **yes** | Capacity search; aborts at 20 % errors |
| `scalability` | 1, 5, 10, 20, 40, 80 | ~6 min | scalability (one level per step) | **yes** | Latency-vs-concurrency curve |
| `recovery` | 5 -> 100 -> 5 | ~6.5 min | baseline, stress, recovery | **yes** | Return to baseline after stress |

Safety brake in every profile: k6 aborts the run if the overall HTTP error rate stays above 50 %
(20 % for `breakpoint`) for 20 s - the suite runs on a shared laptop.
