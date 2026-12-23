// Workload: connection handling - HTTP keep-alive reuse vs. a new TCP connection per request
// (Connection: close), parallel connections per client (batches of 10 and 30), more requests on one
// connection than Apache's MaxKeepAliveRequests (100), and a request after the 5 s KeepAliveTimeout.
// Uses the cheap health endpoint so the network/server connection layer dominates.
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-connections.js
import http from 'k6/http';
import exec from 'k6/execution';
import { sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { scenario, tagIteration, think, baseSetup, API_BASE } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, perfCheck, serverErrors } from './lib/http.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-196", "key": "cn_reuse", "name": "PERF-196 keep-alive connect time avg < 1 ms", "metric": "http_req_connecting{ep:conn_keepalive}", "expr": "avg<1", "profiles": ["*"], "module": "Connections", "type": "Connection reuse", "priority": "Medium", "severity": "Major", "scenario": "With keep-alive, almost no request pays a TCP connect (Apache KeepAlive On)"},
  {"id": "PERF-197", "key": "cn_close_p95", "name": "PERF-197 Connection: close p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:conn_close}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Connections", "type": "Connection handling", "priority": "Medium", "severity": "Major", "scenario": "Health requests that open a new TCP connection every time (Connection: close) p95 at smoke load"},
  {"id": "PERF-198", "key": "cn_cmp", "name": "PERF-198 keep-alive p50 <= 1.25x close p50", "kind": "compare", "a": "http_req_duration{ep:conn_keepalive}", "b": "http_req_duration{ep:conn_close}", "stat": "med", "factor": 1.25, "profiles": ["smoke"], "module": "Connections", "type": "Connection reuse", "priority": "Low", "severity": "Minor", "scenario": "Reused connections are not slower than new connections; 25 % tolerance because a loopback TCP connect costs well under 1 ms and medians differ by noise"},
  {"id": "PERF-199", "key": "cn_b10", "name": "PERF-199 10 parallel requests complete p95 < 1000 ms (smoke)", "metric": "batch_ms{size:10}", "expr": "p(95)<1000", "profiles": ["smoke"], "module": "Connections", "type": "Connection limits", "priority": "Medium", "severity": "Major", "scenario": "Wall time of a batch of 10 parallel health requests from one client at smoke load"},
  {"id": "PERF-200", "key": "conn_batch30_ok", "name": "PERF-200 30 parallel requests per client all succeed", "metric": "checks{perf:PERF-200}", "expr": "rate>0.99", "profiles": ["*"], "module": "Connections", "type": "Connection limits", "priority": "Medium", "severity": "Major", "scenario": "A burst of 30 parallel connections from one client is fully served"},
  {"id": "PERF-201", "key": "conn_long_seq", "name": "PERF-201 150 sequential requests (> MaxKeepAliveRequests) succeed", "metric": "checks{perf:PERF-201}", "expr": "rate>0.99", "profiles": ["*"], "module": "Connections", "type": "Connection limits", "priority": "Medium", "severity": "Major", "scenario": "150 back-to-back requests on one client (Apache recycles the connection after 100) all succeed"},
  {"id": "PERF-202", "key": "conn_after_idle", "name": "PERF-202 request after keep-alive timeout succeeds", "metric": "checks{perf:PERF-202}", "expr": "rate>0.99", "profiles": ["*"], "module": "Connections", "type": "Connection handling", "priority": "Low", "severity": "Minor", "scenario": "After 6 s idle (KeepAliveTimeout 5 s) the next request transparently reconnects and succeeds"},
  {"id": "PERF-203", "key": "cn_err", "name": "PERF-203 connection-test error rate < 1 % (smoke)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Connections", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all connection-handling requests at smoke load"},
  {"id": "PERF-204", "key": "cn_load_err", "name": "PERF-204 error rate < 1 % with 20 VUs x 30 parallel (load)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["load"], "module": "Connections", "type": "Connection limits", "priority": "High", "severity": "Critical", "scenario": "Error rate while up to 20 virtual users each open up to 30 parallel connections (600 concurrent sockets)"},
  {"id": "PERF-205", "key": "cn_load_b10", "name": "PERF-205 10 parallel requests p95 < 3000 ms (load)", "metric": "batch_ms{size:10}", "expr": "p(95)<3000", "profiles": ["load"], "module": "Connections", "type": "Connection limits", "priority": "Medium", "severity": "Major", "scenario": "Batch-of-10 wall time p95 under the light load profile"},
  {"id": "PERF-206", "key": "cn_5xx", "name": "PERF-206 no 5xx / dropped connections in connection tests", "metric": "server_errors", "expr": "count<1", "profiles": ["*"], "module": "Connections", "type": "Connection limits", "priority": "High", "severity": "Critical", "scenario": "No HTTP 5xx or connection failures (e.g. MySQL 'too many connections') during connection tests"},
  {"id": "PERF-207", "key": "cn_blocked", "name": "PERF-207 keep-alive request blocked time p95 < 10 ms (smoke)", "metric": "http_req_blocked{ep:conn_keepalive}", "expr": "p(95)<10", "profiles": ["smoke"], "module": "Connections", "type": "Connection handling", "priority": "Low", "severity": "Minor", "scenario": "Time a keep-alive request waits for a connection slot at smoke load"},
];
// @cases-end
const K = keyed(CASES);

const batchMs = new Trend('batch_ms', true); // wall time of one parallel batch

export const options = buildOptions(CASES, { connections: scenario('run') },
  ['conn_keepalive', 'conn_close', 'conn_batch10', 'conn_batch30', 'conn_long_seq', 'conn_after_idle'],
  { batch: 30, batchPerHost: 30 });

export function setup() {
  return baseSetup('conn');
}

function batchOf(n, ep) {
  const reqs = [];
  for (let i = 0; i < n; i++) {
    reqs.push({ method: 'GET', url: `${API_BASE}/`, params: { tags: { ep, kind: 'read', size: String(n) }, responseCallback: http.expectedStatuses(200) } });
  }
  const t0 = Date.now();
  const rs = http.batch(reqs);
  batchMs.add(Date.now() - t0, { size: String(n) });
  let ok = true;
  for (const r of rs) {
    if (r.status !== 200) ok = false;
    if (r.status === 0 || r.status >= 500) serverErrors.add(1, { ep });
  }
  return ok;
}

export function run() {
  tagIteration();
  const iter = exec.vu.iterationInScenario;

  if (iter === 0) {
    // 150 back-to-back requests: more than MaxKeepAliveRequests=100, so Apache closes the
    // connection once mid-way and the client must transparently reconnect.
    let ok = true;
    for (let i = 0; i < 150; i++) ok = apiGet('/', 'conn_long_seq').status === 200 && ok;
    perfCheck(K.conn_long_seq, ok, { 'conn: 150 sequential requests on one client all succeed': (v) => v });
  }

  let ka = true;
  for (let i = 0; i < 10; i++) ka = apiGet('/', 'conn_keepalive').status === 200 && ka;
  perfCheck(K.conn_keepalive_ok, ka, { 'conn: keep-alive requests succeed': (v) => v });

  let cl = true;
  for (let i = 0; i < 10; i++) cl = apiGet('/', 'conn_close', { headers: { Connection: 'close' } }).status === 200 && cl;
  perfCheck(K.conn_close_ok, cl, { 'conn: Connection: close requests succeed': (v) => v });

  perfCheck(K.conn_batch10_ok, batchOf(10, 'conn_batch10'), { 'conn: 10 parallel requests all succeed': (v) => v });
  if (iter % 3 === 0) {
    perfCheck(K.conn_batch30_ok, batchOf(30, 'conn_batch30'), { 'conn: 30 parallel requests all succeed': (v) => v });
  }

  if (iter % 4 === 1) {
    sleep(6); // longer than Apache KeepAliveTimeout (5 s): server has closed the idle connection
    const r = apiGet('/', 'conn_after_idle');
    perfCheck(K.conn_after_idle, r, { 'conn: request after keep-alive timeout succeeds': (x) => x.status === 200 });
  }
  think();
}

export const handleSummary = summaryHandler('api-connections', CASES);
