// Workload: authentication load on POST login.php (bcrypt password_verify = CPU-bound).
// setup() registers ONE load-test account perf-<run>-login0-0@playncode.test that every virtual user
// logs in with (many virtual users, one registered account). Wrong-password / unknown-email /
// missing-field / GET paths are measured separately.
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-login.js
import { scenario, tagIteration, think, baseSetup } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, apiPost, perfCheck, json } from './lib/http.js';
import { PASSWORD, perfEmail } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-081", "key": "lg_p50", "name": "PERF-081 login p50 < 400 ms (smoke)", "metric": "http_req_duration{ep:login_ok}", "expr": "med<400", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "Median successful login time (SELECT + bcrypt password_verify + UPDATE last_login_at) at smoke load"},
  {"id": "PERF-082", "key": "lg_p95", "name": "PERF-082 login p95 < 800 ms (smoke)", "metric": "http_req_duration{ep:login_ok}", "expr": "p(95)<800", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "95th percentile successful login time at smoke load"},
  {"id": "PERF-083", "key": "lg_p99", "name": "PERF-083 login p99 < 1500 ms (smoke)", "metric": "http_req_duration{ep:login_ok}", "expr": "p(99)<1500", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "99th percentile successful login time at smoke load"},
  {"id": "PERF-084", "key": "login_ok", "name": "PERF-084 correct login succeeds under load", "metric": "checks{perf:PERF-084}", "expr": "rate>0.99", "profiles": ["*"], "module": "Login (bcrypt)", "type": "Functional under load", "priority": "High", "severity": "Critical", "scenario": "Correct credentials keep succeeding (and never return the password hash) under every load profile; many virtual users share one registered account"},
  {"id": "PERF-085", "key": "lg_bad_p95", "name": "PERF-085 wrong-password login p95 < 800 ms (smoke)", "metric": "http_req_duration{ep:login_badpw}", "expr": "p(95)<800", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "Wrong-password login (bcrypt verify fails) p95 at smoke load"},
  {"id": "PERF-086", "key": "login_badpw", "name": "PERF-086 wrong password gives generic error under load", "metric": "checks{perf:PERF-086}", "expr": "rate>0.99", "profiles": ["*"], "module": "Login (bcrypt)", "type": "Functional under load", "priority": "High", "severity": "Major", "scenario": "Wrong password keeps returning 'Invalid email or password' under load"},
  {"id": "PERF-087", "key": "lg_unk_p95", "name": "PERF-087 unknown-email login p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:login_unknown}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Unknown-email login (no bcrypt) p95 at smoke load"},
  {"id": "PERF-088", "key": "login_unknown", "name": "PERF-088 unknown e-mail gives the same generic error under load", "metric": "checks{perf:PERF-088}", "expr": "rate>0.99", "profiles": ["*"], "module": "Login (bcrypt)", "type": "Functional under load", "priority": "Medium", "severity": "Major", "scenario": "Unknown e-mail keeps returning the same generic message under load"},
  {"id": "PERF-089", "key": "lg_miss_p95", "name": "PERF-089 missing-field login p95 < 150 ms (smoke)", "metric": "http_req_duration{ep:login_missing}", "expr": "p(95)<150", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Missing-field login is rejected before touching the database, fast"},
  {"id": "PERF-090", "key": "login_missing", "name": "PERF-090 missing-field login rejected under load", "metric": "checks{perf:PERF-090}", "expr": "rate>0.99", "profiles": ["*"], "module": "Login (bcrypt)", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Missing email/password keeps being rejected under load"},
  {"id": "PERF-091", "key": "login_get", "name": "PERF-091 GET login.php returns 405 under load", "metric": "checks{perf:PERF-091}", "expr": "rate>0.99", "profiles": ["*"], "module": "Login (bcrypt)", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "GET on login.php keeps returning HTTP 405 under load"},
  {"id": "PERF-092", "key": "lg_err", "name": "PERF-092 login error rate < 1 % (smoke)", "metric": "http_req_failed{kind:auth}", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all login requests at smoke load"},
  {"id": "PERF-093", "key": "lg_load_p95", "name": "PERF-093 login p95 < 2000 ms (load)", "metric": "http_req_duration{ep:login_ok}", "expr": "p(95)<2000", "profiles": ["load"], "module": "Login (bcrypt)", "type": "Load", "priority": "High", "severity": "Major", "scenario": "Successful login p95 under the light load profile (10 -> 20 VUs, CPU-bound bcrypt)"},
  {"id": "PERF-094", "key": "lg_load_p99", "name": "PERF-094 login p99 < 3000 ms (load)", "metric": "http_req_duration{ep:login_ok}", "expr": "p(99)<3000", "profiles": ["load"], "module": "Login (bcrypt)", "type": "Load", "priority": "Medium", "severity": "Major", "scenario": "Successful login p99 under the light load profile"},
  {"id": "PERF-095", "key": "lg_load_err", "name": "PERF-095 login error rate < 1 % (load)", "metric": "http_req_failed{kind:auth}", "expr": "rate<0.01", "profiles": ["load"], "module": "Login (bcrypt)", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all login requests under the light load profile"},
  {"id": "PERF-096", "key": "lg_load_rps", "name": "PERF-096 successful logins >= 3 per second (load)", "metric": "http_reqs{ep:login_ok}", "expr": "rate>=3", "profiles": ["load"], "module": "Login (bcrypt)", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "Authentication throughput: at least 3 successful logins per second averaged over the load profile"},
  {"id": "PERF-097", "key": "lg_l20", "name": "PERF-097 login p95 < 2500 ms while holding 20 VUs (load)", "metric": "http_req_duration{ep:login_ok,level:20}", "expr": "p(95)<2500", "profiles": ["load"], "module": "Login (bcrypt)", "type": "Concurrency", "priority": "Medium", "severity": "Major", "scenario": "Successful login p95 measured only while 20 concurrent virtual users are held"},
  {"id": "PERF-098", "key": "lg_case_p95", "name": "PERF-098 upper-case e-mail login p95 < 800 ms (smoke)", "metric": "http_req_duration{ep:login_case}", "expr": "p(95)<800", "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Login with the e-mail in upper case (strtolower + bcrypt) p95 at smoke load"},
  {"id": "PERF-099", "key": "login_case", "name": "PERF-099 case-insensitive e-mail login works under load", "metric": "checks{perf:PERF-099}", "expr": "rate>0.99", "profiles": ["*"], "module": "Login (bcrypt)", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Login with an upper-case e-mail keeps succeeding under load"},
  {"id": "PERF-100", "key": "lg_timing", "name": "PERF-100 wrong-password vs unknown-email p50 ratio <= 2 (timing side channel)", "kind": "compare", "a": "http_req_duration{ep:login_badpw}", "b": "http_req_duration{ep:login_unknown}", "stat": "med", "factor": 2, "profiles": ["smoke"], "module": "Login (bcrypt)", "type": "Bottleneck / timing analysis", "priority": "Medium", "severity": "Major", "scenario": "Response-time gap between wrong-password (bcrypt runs) and unknown-email (bcrypt skipped) logins; a large gap reveals which e-mails are registered"},
];
// @cases-end
const K = keyed(CASES);

export const options = buildOptions(CASES, { login: scenario('run') },
  ['login_ok', 'login_case', 'login_badpw', 'login_unknown', 'login_missing', 'login_get', 'setup_register']);

export function setup() {
  const d = baseSetup('login');
  d.email = perfEmail(d.runId, 0, 0, 'login');
  const r = apiPost('/register.php', { name: 'Perf Login User', email: d.email, password: PASSWORD }, 'setup_register');
  const b = json(r);
  if (!b || b.status !== 'success') throw new Error(`setup: could not register ${d.email}: ${r.status} ${r.body}`);
  return d;
}

export function run(d) {
  tagIteration();
  const ok = apiPost('/login.php', { email: d.email, password: PASSWORD }, 'login_ok');
  const ob = json(ok);
  perfCheck(K.login_ok, ob, { 'login: correct credentials succeed and return the user': (b) => !!b && b.status === 'success' && b.user && b.user.email === d.email && !('password_hash' in b.user) });
  think(0.2);

  const up = apiPost('/login.php', { email: d.email.toUpperCase(), password: PASSWORD }, 'login_case');
  perfCheck(K.login_case, json(up), { 'login: e-mail is case-insensitive': (b) => !!b && b.status === 'success' });
  think(0.2);

  const bad = apiPost('/login.php', { email: d.email, password: 'wrong-password' }, 'login_badpw');
  const bb = json(bad);
  perfCheck(K.login_badpw, bb, { 'login: wrong password gives the generic error': (b) => !!b && b.status === 'error' && b.message === 'Invalid email or password' });

  const unk = apiPost('/login.php', { email: `perf-nobody-${d.runId}@playncode.test`, password: PASSWORD }, 'login_unknown');
  perfCheck(K.login_unknown, json(unk), { 'login: unknown e-mail gives the same generic error': (b) => !!b && b.status === 'error' && b.message === 'Invalid email or password' });

  const miss = apiPost('/login.php', { email: '', password: '' }, 'login_missing');
  perfCheck(K.login_missing, json(miss), { 'login: missing fields rejected': (b) => !!b && b.message === 'Please enter email and password' });

  const g = apiGet('/login.php', 'login_get', { kind: 'auth', expected: [405] });
  perfCheck(K.login_get, g, { 'login: GET is HTTP 405': (r) => r.status === 405 });
  think();
}

export const handleSummary = summaryHandler('api-login', CASES);
