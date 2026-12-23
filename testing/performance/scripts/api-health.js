// Workload: health endpoint GET /playncode_api/ (PHP + 4 COUNT(*) queries on MySQL).
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-health.js
import { scenario, tagIteration, think, baseSetup } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, perfCheck, json } from './lib/http.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-001", "key": "h1", "name": "PERF-001 health p50 < 100 ms (smoke)", "metric": "http_req_duration{ep:health}", "expr": "med<100", "profiles": ["smoke"], "module": "Health endpoint", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "Median response time of GET / (health with 4 COUNT queries) at 1-3 virtual users"},
  {"id": "PERF-002", "key": "h2", "name": "PERF-002 health p95 < 250 ms (smoke)", "metric": "http_req_duration{ep:health}", "expr": "p(95)<250", "profiles": ["smoke"], "module": "Health endpoint", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "95th percentile response time of the health endpoint at smoke load"},
  {"id": "PERF-003", "key": "h3", "name": "PERF-003 health p99 < 500 ms (smoke)", "metric": "http_req_duration{ep:health}", "expr": "p(99)<500", "profiles": ["smoke"], "module": "Health endpoint", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "99th percentile response time of the health endpoint at smoke load"},
  {"id": "PERF-004", "key": "h4", "name": "PERF-004 health error rate < 1 % (smoke)", "metric": "http_req_failed{ep:health}", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Health endpoint", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of the health endpoint at smoke load"},
  {"id": "PERF-005", "key": "health_ok", "name": "PERF-005 health returns HTTP 200 + status ok in > 99 % of calls", "metric": "checks{perf:PERF-005}", "expr": "rate>0.99", "profiles": ["*"], "module": "Health endpoint", "type": "Functional under load", "priority": "High", "severity": "Critical", "scenario": "Health endpoint keeps answering status ok under every load profile"},
  {"id": "PERF-006", "key": "health_counts", "name": "PERF-006 health DB counts stay 92/276/77 under load", "metric": "checks{perf:PERF-006}", "expr": "rate>0.99", "profiles": ["*"], "module": "Health endpoint", "type": "Data integrity under load", "priority": "Medium", "severity": "Major", "scenario": "Health endpoint reports 92 lessons, 276 quiz and 77 coding questions while under load (DB reads consistent)"},
  {"id": "PERF-007", "key": "h7", "name": "PERF-007 health throughput >= 2 req/s (smoke)", "metric": "http_reqs{ep:health}", "expr": "rate>=2", "profiles": ["smoke"], "module": "Health endpoint", "type": "Throughput", "priority": "Low", "severity": "Minor", "scenario": "Minimum sustained throughput of the health endpoint with 1-3 virtual users and 0.5 s think time"},
  {"id": "PERF-008", "key": "h8", "name": "PERF-008 health p95 < 500 ms at 20 VUs (load)", "metric": "http_req_duration{ep:health}", "expr": "p(95)<500", "profiles": ["load"], "module": "Health endpoint", "type": "Load", "priority": "High", "severity": "Major", "scenario": "Health endpoint 95th percentile under the light load profile (10 -> 20 virtual users)"},
  {"id": "PERF-009", "key": "h9", "name": "PERF-009 health error rate < 1 % (load)", "metric": "http_req_failed{ep:health}", "expr": "rate<0.01", "profiles": ["load"], "module": "Health endpoint", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "Health endpoint error rate under the light load profile"},
  {"id": "PERF-010", "key": "h10", "name": "PERF-010 health throughput >= 10 req/s (load)", "metric": "http_reqs{ep:health}", "expr": "rate>=10", "profiles": ["load"], "module": "Health endpoint", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "Health endpoint sustains at least 10 requests/s averaged over the load profile"},
  {"id": "PERF-011", "key": "h11", "name": "PERF-011 health TTFB p95 < 200 ms (smoke)", "metric": "http_req_waiting{ep:health}", "expr": "p(95)<200", "profiles": ["smoke"], "module": "Health endpoint", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "Server processing time (time to first byte) of the health endpoint at smoke load"},
  {"id": "PERF-012", "key": "h12", "name": "PERF-012 health TCP connect avg < 5 ms (smoke)", "metric": "http_req_connecting{ep:health}", "expr": "avg<5", "profiles": ["smoke"], "module": "Health endpoint", "type": "Connection handling", "priority": "Low", "severity": "Minor", "scenario": "Average TCP connect time is near zero because keep-alive connections are reused"},
  {"id": "PERF-013", "key": "h13", "name": "PERF-013 health response body < 2 KB", "metric": "resp_bytes{ep:health}", "expr": "max<2048", "profiles": ["*"], "module": "Health endpoint", "type": "Payload size", "priority": "Low", "severity": "Minor", "scenario": "Health response stays small (no unbounded data in the body)"},
  {"id": "PERF-014", "key": "h14", "name": "PERF-014 health p95 < 400 ms while holding 10 VUs (load)", "metric": "http_req_duration{ep:health,level:10}", "expr": "p(95)<400", "profiles": ["load"], "module": "Health endpoint", "type": "Concurrency", "priority": "Medium", "severity": "Major", "scenario": "Health endpoint p95 measured only while 10 concurrent virtual users are held"},
  {"id": "PERF-015", "key": "h15", "name": "PERF-015 health p95 < 500 ms while holding 20 VUs (load)", "metric": "http_req_duration{ep:health,level:20}", "expr": "p(95)<500", "profiles": ["load"], "module": "Health endpoint", "type": "Concurrency", "priority": "Medium", "severity": "Major", "scenario": "Health endpoint p95 measured only while 20 concurrent virtual users are held"},
];
// @cases-end
const K = keyed(CASES);

export const options = buildOptions(CASES, { health: scenario('run') }, ['health']);

export function setup() {
  return baseSetup('hlth');
}

export function run() {
  tagIteration();
  const res = apiGet('/', 'health');
  const body = json(res);
  perfCheck(K.health_ok, res, {
    'health: HTTP 200 and status ok': (r) => r.status === 200 && body && body.status === 'ok',
  });
  perfCheck(K.health_counts, body, {
    'health: 92 lessons, 276 quiz and 77 coding questions': (b) => !!b && b.counts && b.counts.lessons === 92
      && b.counts.quiz_questions === 276 && b.counts.coding_questions === 77,
  });
  think();
}

export const handleSummary = summaryHandler('api-health', CASES);
