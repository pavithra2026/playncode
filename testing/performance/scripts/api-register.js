// Workload: registration load on POST register.php (duplicate check + bcrypt password_hash + INSERT).
// Every iteration creates ONE new account perf-<run>-<vu>-<iter>@playncode.test (form body) and one
// perf-<run>-json<vu>-<iter>@playncode.test (JSON body); run tools/cleanup-perf-users.* afterwards.
// Every 5th iteration also fires 5 parallel registrations of the same new e-mail (race condition).
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-register.js
import http from 'k6/http';
import exec from 'k6/execution';
import { scenario, tagIteration, think, baseSetup, API_BASE } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, apiPost, perfCheck, json, urlencode, serverErrors, respBytes } from './lib/http.js';
import { PASSWORD, perfEmail, repeat } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-101", "key": "rg_p50", "name": "PERF-101 registration p50 < 500 ms (smoke)", "metric": "http_req_duration{ep:register}", "expr": "med<500", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "Median registration time (duplicate check + bcrypt password_hash + INSERT) at smoke load"},
  {"id": "PERF-102", "key": "rg_p95", "name": "PERF-102 registration p95 < 1000 ms (smoke)", "metric": "http_req_duration{ep:register}", "expr": "p(95)<1000", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "95th percentile registration time at smoke load"},
  {"id": "PERF-103", "key": "rg_p99", "name": "PERF-103 registration p99 < 1500 ms (smoke)", "metric": "http_req_duration{ep:register}", "expr": "p(99)<1500", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "99th percentile registration time at smoke load"},
  {"id": "PERF-104", "key": "register_ok", "name": "PERF-104 new registrations succeed under load", "metric": "checks{perf:PERF-104}", "expr": "rate>0.99", "profiles": ["*"], "module": "Registration (bcrypt)", "type": "Functional under load", "priority": "High", "severity": "Critical", "data": "perf-<run>-<vu>-<iter>@playncode.test / PerfTest#2026", "scenario": "Every unique perf- e-mail registers successfully under every load profile (one registered account per iteration)"},
  {"id": "PERF-105", "key": "rg_dup_p95", "name": "PERF-105 duplicate-email reject p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:register_dup}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "Duplicate e-mail is rejected by the SELECT before hashing, so it answers fast"},
  {"id": "PERF-106", "key": "register_dup", "name": "PERF-106 duplicate e-mail rejected under load", "metric": "checks{perf:PERF-106}", "expr": "rate>0.99", "profiles": ["*"], "module": "Registration (bcrypt)", "type": "Functional under load", "priority": "High", "severity": "Major", "scenario": "Duplicate e-mail keeps being rejected with the right message under load"},
  {"id": "PERF-107", "key": "rg_bad_p95", "name": "PERF-107 invalid-email reject p95 < 150 ms (smoke)", "metric": "http_req_duration{ep:register_bad_email}", "expr": "p(95)<150", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Invalid e-mail is rejected before touching the database"},
  {"id": "PERF-108", "key": "rg_short_p95", "name": "PERF-108 short-password reject p95 < 150 ms (smoke)", "metric": "http_req_duration{ep:register_short_pw}", "expr": "p(95)<150", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Short password is rejected before touching the database"},
  {"id": "PERF-109", "key": "rg_long_p95", "name": "PERF-109 101-char name reject p95 < 150 ms (smoke)", "metric": "http_req_duration{ep:register_long_name}", "expr": "p(95)<150", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Over-long name (101 characters) is rejected before touching the database"},
  {"id": "PERF-110", "key": "rg_miss_p95", "name": "PERF-110 missing-field reject p95 < 150 ms (smoke)", "metric": "http_req_duration{ep:register_missing}", "expr": "p(95)<150", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Missing registration fields are rejected fast"},
  {"id": "PERF-111", "key": "rg_err", "name": "PERF-111 registration error rate < 1 % (smoke)", "metric": "http_req_failed{kind:auth}", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all registration requests at smoke load"},
  {"id": "PERF-112", "key": "rg_load_p95", "name": "PERF-112 registration p95 < 2500 ms (load)", "metric": "http_req_duration{ep:register}", "expr": "p(95)<2500", "profiles": ["load"], "module": "Registration (bcrypt)", "type": "Load", "priority": "High", "severity": "Major", "scenario": "Registration p95 under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-113", "key": "rg_load_p99", "name": "PERF-113 registration p99 < 4000 ms (load)", "metric": "http_req_duration{ep:register}", "expr": "p(99)<4000", "profiles": ["load"], "module": "Registration (bcrypt)", "type": "Load", "priority": "Medium", "severity": "Major", "scenario": "Registration p99 under the light load profile"},
  {"id": "PERF-114", "key": "rg_load_err", "name": "PERF-114 registration error rate < 1 % (load)", "metric": "http_req_failed{kind:auth}", "expr": "rate<0.01", "profiles": ["load"], "module": "Registration (bcrypt)", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all registration requests under the light load profile"},
  {"id": "PERF-115", "key": "rg_load_rps", "name": "PERF-115 registrations >= 2 per second (load)", "metric": "http_reqs{ep:register}", "expr": "rate>=2", "profiles": ["load"], "module": "Registration (bcrypt)", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "Registration throughput: at least 2 new accounts per second averaged over the load profile"},
  {"id": "PERF-116", "key": "register_race", "name": "PERF-116 parallel duplicate registrations: 1 success, 0 server errors", "metric": "checks{perf:PERF-116}", "expr": "rate>0.99", "profiles": ["*"], "module": "Registration (bcrypt)", "type": "Concurrency", "priority": "High", "severity": "Major", "data": "5 parallel POSTs with perf-<run>-race<vu>-<iter>@playncode.test", "scenario": "Five simultaneous registrations of the same new e-mail (check-then-insert race) must give exactly one success and no HTTP 5xx"},
  {"id": "PERF-117", "key": "rg_race_5xx", "name": "PERF-117 no server errors from concurrent duplicate registrations", "metric": "server_errors{ep:register_race}", "expr": "count<1", "profiles": ["*"], "module": "Registration (bcrypt)", "type": "Concurrency", "priority": "High", "severity": "Major", "scenario": "Count of HTTP 5xx answers produced by the parallel duplicate-registration race"},
  {"id": "PERF-118", "key": "register_json", "name": "PERF-118 JSON-body registration succeeds under load", "metric": "checks{perf:PERF-118}", "expr": "rate>0.99", "profiles": ["*"], "module": "Registration (bcrypt)", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Registration with a JSON body (instead of form data) keeps working under load"},
  {"id": "PERF-119", "key": "rg_json_p95", "name": "PERF-119 JSON-body registration p95 < 1000 ms (smoke)", "metric": "http_req_duration{ep:register_json}", "expr": "p(95)<1000", "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "JSON-body registration p95 at smoke load"},
  {"id": "PERF-120", "key": "rg_bcrypt", "name": "PERF-120 registration p50 <= 20x validation-reject p50 (bcrypt cost)", "kind": "compare", "a": "http_req_duration{ep:register}", "b": "http_req_duration{ep:register_missing}", "stat": "med", "factor": 20, "profiles": ["smoke"], "module": "Registration (bcrypt)", "type": "Bottleneck / timing analysis", "priority": "Medium", "severity": "Major", "scenario": "Share of bcrypt hashing in registration time: successful registration median compared with the no-database validation-reject median"},
];
// @cases-end
const K = keyed(CASES);

export const options = buildOptions(CASES, { register: scenario('run') },
  ['register', 'register_json', 'register_dup', 'register_bad_email', 'register_short_pw', 'register_long_name',
    'register_missing', 'register_get', 'register_race']);

export function setup() {
  return baseSetup('reg');
}

export function run(d) {
  tagIteration();
  const email = perfEmail(d.runId);
  const r = apiPost('/register.php', { name: 'Perf Register', email, password: PASSWORD }, 'register');
  perfCheck(K.register_ok, json(r), { 'register: new account created': (b) => !!b && b.status === 'success' });
  think(0.2);

  const dup = apiPost('/register.php', { name: 'Perf Register', email, password: PASSWORD }, 'register_dup');
  perfCheck(K.register_dup, json(dup), { 'register: duplicate e-mail rejected': (b) => !!b && b.message === 'An account with this email already exists' });

  const be = apiPost('/register.php', { name: 'Perf', email: 'not-an-email', password: PASSWORD }, 'register_bad_email');
  perfCheck(K.register_bad_email, json(be), { 'register: invalid e-mail rejected': (b) => !!b && b.message === 'Please enter a valid email address' });

  const sp = apiPost('/register.php', { name: 'Perf', email: perfEmail(d.runId, undefined, undefined, 'short'), password: '123' }, 'register_short_pw');
  perfCheck(K.register_short_pw, json(sp), { 'register: short password rejected': (b) => !!b && b.message === 'Password must be at least 6 characters' });

  const ln = apiPost('/register.php', { name: repeat('N', 101), email: perfEmail(d.runId, undefined, undefined, 'long'), password: PASSWORD }, 'register_long_name');
  perfCheck(K.register_long_name, json(ln), { 'register: 101-character name rejected': (b) => !!b && b.message === 'Name is too long' });

  const ms = apiPost('/register.php', { name: '', email: '', password: '' }, 'register_missing');
  perfCheck(K.register_missing, json(ms), { 'register: missing fields rejected': (b) => !!b && b.message === 'All fields are required' });

  const js = apiPost('/register.php', { name: 'Perf Json', email: perfEmail(d.runId, undefined, undefined, 'json'), password: PASSWORD }, 'register_json', { json: true });
  perfCheck(K.register_json, json(js), { 'register: JSON body accepted': (b) => !!b && b.status === 'success' });

  const g = apiGet('/register.php', 'register_get', { kind: 'auth', expected: [405] });
  perfCheck(K.register_get, g, { 'register: GET is HTTP 405': (x) => x.status === 405 });

  if (exec.vu.iterationInScenario % 5 === 0) {
    // Five simultaneous registrations of the same brand-new e-mail: exactly one may succeed, none may 5xx.
    const raceEmail = perfEmail(d.runId, undefined, undefined, 'race');
    const body = urlencode({ name: 'Perf Race', email: raceEmail, password: PASSWORD });
    const req = {
      method: 'POST', url: `${API_BASE}/register.php`, body,
      params: { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, tags: { ep: 'register_race', kind: 'auth' }, responseCallback: http.expectedStatuses(200) },
    };
    const rs = http.batch([req, req, req, req, req]);
    let successes = 0;
    let fivexx = 0;
    for (const x of rs) {
      respBytes.add(x.body ? x.body.length : 0, { ep: 'register_race' });
      if (x.status === 0 || x.status >= 500) { fivexx++; serverErrors.add(1, { ep: 'register_race' }); }
      const b = json(x);
      if (b && b.status === 'success') successes++;
    }
    perfCheck(K.register_race, { successes, fivexx }, {
      'register: 5 parallel duplicates -> exactly 1 success, 0 server errors': (v) => v.successes === 1 && v.fivexx === 0,
    });
  }
  think();
}

export const handleSummary = summaryHandler('api-register', CASES);
