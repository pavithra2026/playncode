-- Removes ONLY the accounts created by the performance tests:
--   perf-<run>-<vu>-<iter>@playncode.test  (and the perf-<run>-login0-0@..., reset<i>, mix<i>, json, race, ... variants)
-- No other row of any table is touched.
-- Run:  C:\xampp\mysql\bin\mysql.exe -uroot playncode < testing/performance/tools/cleanup-perf-users.sql
SELECT COUNT(*) AS perf_users_before FROM users WHERE email LIKE 'perf-%@playncode.test';
DELETE FROM users WHERE email LIKE 'perf-%@playncode.test';
SELECT ROW_COUNT() AS perf_users_deleted;
SELECT COUNT(*) AS perf_users_after FROM users WHERE email LIKE 'perf-%@playncode.test';
