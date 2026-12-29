// Workload: password reset (POST /reset-password via the .htaccess rewrite and reset_password.php).
// setup() registers 5 load-test accounts perf-<run>-reset<i>-0@playncode.test; virtual users share
// them. Since 2026-12-29 a reset needs a one-time code sent by email (max 5 an hour per account), so a
// successful reset cannot be repeated under load. Each iteration checks that a reset without a code is
// refused and the password still works, then the unknown-account / short / missing-field / GET paths.
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-reset-password.js
import exec from 'k6/execution';
import { scenario, tagIteration, think, baseSetup } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, apiPost, perfCheck, json } from './lib/http.js';
import { PASSWORD, NEW_PASSWORD, perfEmail } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-121", "key": "rs_p50", "name": "PERF-121 reset p50 < 500 ms (smoke)", "metric": "http_req_duration{ep:reset_rewrite}", "expr": "med<500", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "Median time to refuse a /reset-password without an emailed code at smoke load"},
  {"id": "PERF-122", "key": "rs_p95", "name": "PERF-122 reset p95 < 1000 ms (smoke)", "metric": "http_req_duration{ep:reset_rewrite}", "expr": "p(95)<1000", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Response time", "priority": "High", "severity": "Major", "scenario": "95th percentile /reset-password time at smoke load"},
  {"id": "PERF-123", "key": "rs_p99", "name": "PERF-123 reset p99 < 1500 ms (smoke)", "metric": "http_req_duration{ep:reset_rewrite}", "expr": "p(99)<1500", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "99th percentile /reset-password time at smoke load"},
  {"id": "PERF-124", "key": "reset_rewrite", "name": "PERF-124 /reset-password without a code is refused under load", "metric": "checks{perf:PERF-124}", "expr": "rate>0.99", "profiles": ["*"], "module": "Password reset (bcrypt)", "type": "Functional under load", "priority": "High", "severity": "Critical", "scenario": "/reset-password (Apache rewrite) keeps refusing resets without an emailed code under load"},
  {"id": "PERF-125", "key": "reset_php", "name": "PERF-125 reset_password.php without a code is refused under load", "metric": "checks{perf:PERF-125}", "expr": "rate>0.99", "profiles": ["*"], "module": "Password reset (bcrypt)", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Direct reset_password.php keeps refusing resets without an emailed code under load"},
  {"id": "PERF-126", "key": "rs_php_p95", "name": "PERF-126 reset_password.php p95 < 1000 ms (smoke)", "metric": "http_req_duration{ep:reset_php}", "expr": "p(95)<1000", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Direct reset_password.php p95 at smoke load"},
  {"id": "PERF-127", "key": "rs_unk_p95", "name": "PERF-127 unknown-account reset p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:reset_unknown}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "Reset for an e-mail with no account should be as cheap as a lookup (no hashing)"},
  {"id": "PERF-128", "key": "reset_unknown", "name": "PERF-128 unknown-account reset rejected under load", "metric": "checks{perf:PERF-128}", "expr": "rate>0.99", "profiles": ["*"], "module": "Password reset (bcrypt)", "type": "Functional under load", "priority": "Medium", "severity": "Major", "scenario": "Reset for an unknown e-mail gets the same refusal as a real account under load"},
  {"id": "PERF-129", "key": "rs_short_p95", "name": "PERF-129 short-password reset reject p95 < 150 ms (smoke)", "metric": "http_req_duration{ep:reset_short}", "expr": "p(95)<150", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Short new password is rejected before any database work"},
  {"id": "PERF-130", "key": "rs_miss_p95", "name": "PERF-130 missing-field reset reject p95 < 150 ms (smoke)", "metric": "http_req_duration{ep:reset_missing}", "expr": "p(95)<150", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Missing reset fields are rejected fast"},
  {"id": "PERF-131", "key": "reset_get", "name": "PERF-131 GET /reset-password returns 405 under load", "metric": "checks{perf:PERF-131}", "expr": "rate>0.99", "profiles": ["*"], "module": "Password reset (bcrypt)", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "GET on /reset-password keeps returning HTTP 405 under load"},
  {"id": "PERF-132", "key": "rs_err", "name": "PERF-132 reset error rate < 1 % (smoke)", "metric": "http_req_failed{kind:auth}", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all password-reset requests at smoke load"},
  {"id": "PERF-133", "key": "rs_load_p95", "name": "PERF-133 reset p95 < 2500 ms (load)", "metric": "http_req_duration{ep:reset_rewrite}", "expr": "p(95)<2500", "profiles": ["load"], "module": "Password reset (bcrypt)", "type": "Load", "priority": "High", "severity": "Major", "scenario": "/reset-password p95 under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-134", "key": "rs_load_err", "name": "PERF-134 reset error rate < 1 % (load)", "metric": "http_req_failed{kind:auth}", "expr": "rate<0.01", "profiles": ["load"], "module": "Password reset (bcrypt)", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all password-reset requests under the light load profile"},
  {"id": "PERF-135", "key": "reset_login", "name": "PERF-135 login still works after a refused reset under load", "metric": "checks{perf:PERF-135}", "expr": "rate>0.99", "profiles": ["*"], "module": "Password reset (bcrypt)", "type": "Functional under load", "priority": "High", "severity": "Critical", "scenario": "Immediately after a refused reset, login with the unchanged password succeeds under load"},
  {"id": "PERF-136", "key": "rs_waste", "name": "PERF-136 unknown-account reset p50 <= 3x short-password reject p50", "kind": "compare", "a": "http_req_duration{ep:reset_unknown}", "b": "http_req_duration{ep:reset_short}", "stat": "med", "factor": 3, "profiles": ["smoke"], "module": "Password reset (bcrypt)", "type": "Bottleneck / timing analysis", "priority": "Medium", "severity": "Major", "scenario": "CPU wasted on resets for non-existent accounts: unknown-account reset median compared with the no-database validation-reject median"},
];
// @cases-end
const K = keyed(CASES);
const ACCOUNTS = 5;
const NEEDS_CODE = 'Please verify the code sent to your email first';

export const options = buildOptions(CASES, { reset: scenario('run') },
  ['reset_rewrite', 'reset_php', 'reset_login', 'reset_unknown', 'reset_short', 'reset_missing', 'reset_get', 'setup_register']);

export function setup() {
  const d = baseSetup('rst');
  d.emails = [];
  for (let i = 0; i < ACCOUNTS; i++) {
    const email = perfEmail(d.runId, i, 0, 'reset');
    const b = json(apiPost('/register.php', { name: 'Perf Reset User', email, password: PASSWORD }, 'setup_register'));
    if (!b || b.status !== 'success') throw new Error(`setup: could not register ${email}`);
    d.emails.push(email);
  }
  return d;
}

export function run(d) {
  tagIteration();
  const email = d.emails[exec.vu.idInTest % ACCOUNTS];
  const a = apiPost('/reset-password', { email, new_password: NEW_PASSWORD }, 'reset_rewrite');
  perfCheck(K.reset_rewrite, json(a), { 'reset: /reset-password without a code is refused': (b) => !!b && b.message === NEEDS_CODE });
  think(0.2);

  const p = apiPost('/reset_password.php', { email, new_password: NEW_PASSWORD }, 'reset_php');
  perfCheck(K.reset_php, json(p), { 'reset: reset_password.php without a code is refused': (b) => !!b && b.message === NEEDS_CODE });

  const l = apiPost('/login.php', { email, password: PASSWORD }, 'reset_login');
  perfCheck(K.reset_login, json(l), { 'reset: login with the unchanged password works': (b) => !!b && b.status === 'success' });

  const u = apiPost('/reset-password', { email: `perf-nobody-${d.runId}@playncode.test`, new_password: NEW_PASSWORD }, 'reset_unknown');
  perfCheck(K.reset_unknown, json(u), { 'reset: unknown e-mail rejected': (b) => !!b && b.message === NEEDS_CODE });

  const s = apiPost('/reset-password', { email, new_password: '123' }, 'reset_short');
  perfCheck(K.reset_short, json(s), { 'reset: short password rejected': (b) => !!b && b.message === 'Password must be at least 6 characters' });

  const m = apiPost('/reset-password', { email: '', new_password: '' }, 'reset_missing');
  perfCheck(K.reset_missing, json(m), { 'reset: missing fields rejected': (b) => !!b && b.message === 'All fields are required' });

  const g = apiGet('/reset-password', 'reset_get', { kind: 'auth', expected: [405] });
  perfCheck(K.reset_get, g, { 'reset: GET is HTTP 405': (r) => r.status === 405 });
  think();
}

export const handleSummary = summaryHandler('api-reset-password', CASES);
