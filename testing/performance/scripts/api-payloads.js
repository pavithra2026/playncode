// Workload: large and edge-case payloads - oversized fields, huge bodies, unicode, many form
// fields - plus a sequential sweep over all 92 lessons + quizzes (data volume). The goal is that the
// server rejects or handles them quickly and never answers 5xx / drops the connection.
// Accounts created here (accepted payloads) use perf-<run>-...@playncode.test e-mails.
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-payloads.js
import { Trend } from 'k6/metrics';
import { scenario, tagIteration, think, baseSetup } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, apiPost, perfCheck, json, urlencode } from './lib/http.js';
import { COURSES, LANGUAGES, PASSWORD, perfEmail, repeat } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-180", "key": "pl_name_100", "name": "PERF-180 100-char name registration accepted", "metric": "checks{perf:PERF-180}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Boundary payload", "priority": "Medium", "severity": "Major", "data": "name = 100 x 'N'", "scenario": "Registration with a name of exactly 100 characters (column limit) is accepted"},
  {"id": "PERF-181", "key": "pl_name_101", "name": "PERF-181 101-char name rejected", "metric": "checks{perf:PERF-181}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Boundary payload", "priority": "Medium", "severity": "Major", "data": "name = 101 x 'N'", "scenario": "Registration with a 101-character name is rejected with 'Name is too long'"},
  {"id": "PERF-182", "key": "pl_name_10k", "name": "PERF-182 10 KB name rejected without 5xx", "metric": "checks{perf:PERF-182}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "Medium", "severity": "Major", "data": "name = 10 240 x 'N'", "scenario": "Registration with a 10 KB name is rejected cleanly"},
  {"id": "PERF-183", "key": "pl_name_1mb", "name": "PERF-183 1 MB name rejected without 5xx", "metric": "checks{perf:PERF-183}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "High", "severity": "Major", "data": "name = 1 048 576 x 'N'", "scenario": "Registration with a 1 MB name is rejected cleanly (no 5xx, no dropped connection)"},
  {"id": "PERF-184", "key": "pl_1mb_p95", "name": "PERF-184 1 MB registration body answered within 2 s (p95)", "metric": "http_req_duration{ep:pl_name_1mb}", "expr": "p(95)<2000", "profiles": ["smoke"], "module": "Large & edge payloads", "type": "Large payload", "priority": "Medium", "severity": "Major", "scenario": "Response time for a 1 MB form body (upload + parse + reject)"},
  {"id": "PERF-185", "key": "pl_pw_72", "name": "PERF-185 72-byte password registration accepted", "metric": "checks{perf:PERF-185}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Boundary payload", "priority": "Medium", "severity": "Major", "data": "password = 72 x 'p'", "scenario": "Registration with a 72-byte password (bcrypt input limit) succeeds"},
  {"id": "PERF-186", "key": "pl_pw_10k", "name": "PERF-186 10 KB password handled without 5xx", "metric": "checks{perf:PERF-186}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "Medium", "severity": "Major", "data": "password = 10 240 x 'p'", "scenario": "Registration with a 10 KB password is handled (bcrypt) without a server error"},
  {"id": "PERF-187", "key": "pl_login_pw_1mb", "name": "PERF-187 1 MB login password sharing the 72-byte prefix is rejected", "metric": "checks{perf:PERF-187}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "High", "severity": "Critical", "data": "account password = 72 x p; login password = 1 048 576 x p", "scenario": "Login to an account whose password is 72 x p, using a 1 MB password of p characters (same first 72 bytes), must be rejected with the generic error and no 5xx (large body + bcrypt 72-byte truncation)"},
  {"id": "PERF-188", "key": "pl_email_300", "name": "PERF-188 300-char e-mail rejected without 5xx", "metric": "checks{perf:PERF-188}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "Medium", "severity": "Major", "data": "local part 69 chars, 4 x 63-char domain labels", "scenario": "Registration with a 300-character e-mail (longer than VARCHAR(190)) is rejected cleanly"},
  {"id": "PERF-189", "key": "pl_huge_lesson_id", "name": "PERF-189 huge lesson_id gives 400/404", "metric": "checks{perf:PERF-189}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Boundary payload", "priority": "Medium", "severity": "Major", "data": "lesson_id=99999999999999999999999", "scenario": "A 23-digit lesson_id (integer overflow) is answered with 400/404, not 500"},
  {"id": "PERF-190", "key": "pl_lang_10k", "name": "PERF-190 10 KB language parameter gives 400/404/414", "metric": "checks{perf:PERF-190}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "Low", "severity": "Minor", "data": "language = 10 240 x 'L'", "scenario": "A 10 KB language query parameter is refused with 400/404 by PHP or 414 by Apache (LimitRequestLine), never 5xx"},
  {"id": "PERF-191", "key": "pl_json_1mb", "name": "PERF-191 1 MB JSON login body handled without 5xx", "metric": "checks{perf:PERF-191}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "Medium", "severity": "Major", "data": "JSON {email, password, junk: 1 MB}", "scenario": "Login with a 1 MB JSON body is answered with the generic error, not 500"},
  {"id": "PERF-192", "key": "pl_unicode_name", "name": "PERF-192 unicode/emoji name registration accepted", "metric": "checks{perf:PERF-192}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Boundary payload", "priority": "Low", "severity": "Minor", "data": "name = 'பவித்ரா 😀 Ünïcødé'", "scenario": "Registration with a Tamil + emoji + accented name (utf8mb4) succeeds"},
  {"id": "PERF-193", "key": "pl_many_fields", "name": "PERF-193 2000 form fields handled without 5xx", "metric": "checks{perf:PERF-193}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Large payload", "priority": "Low", "severity": "Minor", "scenario": "Login body with 2000 extra form fields (above PHP max_input_vars=1000) is handled without a server error"},
  {"id": "PERF-194", "key": "sweep_ok", "name": "PERF-194 sequential sweep of all 92 lessons + quizzes succeeds", "metric": "checks{perf:PERF-194}", "expr": "rate>0.99", "profiles": ["*"], "module": "Large & edge payloads", "type": "Data volume", "priority": "High", "severity": "Major", "scenario": "One client reads every lesson and its quiz (184 requests) with no failure"},
  {"id": "PERF-195", "key": "pl_sweep_ms", "name": "PERF-195 sequential sweep of all 92 lessons + quizzes < 30 s", "metric": "sweep_ms", "expr": "max<30000", "profiles": ["*"], "module": "Large & edge payloads", "type": "Data volume", "priority": "Medium", "severity": "Major", "scenario": "Wall time for one client to read all 92 lessons and quizzes sequentially"},
];
// @cases-end
const K = keyed(CASES);

const sweepMs = new Trend('sweep_ms', true); // sequential read of all 92 lessons + their quizzes

const MB = 1024 * 1024;
const NAME_10K = repeat('N', 10 * 1024);
const NAME_1M = repeat('N', MB);
const PW_10K = repeat('p', 10 * 1024);
const PW_1M = repeat('p', MB);
const EMAIL_300 = `perf-${repeat('x', 64)}@${repeat('d', 63)}.${repeat('e', 63)}.${repeat('f', 63)}.${repeat('g', 40)}.playncode.test`;
const LANG_10K = repeat('L', 10 * 1024);

export const options = buildOptions(CASES, {
  payloads: scenario('run'),
  sweep: { executor: 'per-vu-iterations', vus: 1, iterations: 1, exec: 'sweep', maxDuration: '5m' },
}, ['pl_name_100', 'pl_name_101', 'pl_name_10k', 'pl_name_1mb', 'pl_pw_72', 'pl_pw_10k', 'pl_login_pw_1mb', 'pl_email_300',
  'pl_huge_lesson_id', 'pl_lang_10k', 'pl_json_1mb', 'pl_unicode_name', 'pl_many_fields', 'pl_largest_lesson', 'sweep']);

export function setup() {
  return baseSetup('pl');
}

const msg = (r) => { const b = json(r); return b ? b.message : null; };
const no5xx = (r) => r.status > 0 && r.status < 500;

export function run(d) {
  tagIteration();
  const r100 = apiPost('/register.php', { name: repeat('N', 100), email: perfEmail(d.runId, undefined, undefined, 'n100'), password: PASSWORD }, 'pl_name_100');
  perfCheck(K.pl_name_100, r100, { 'payload: 100-character name accepted': (r) => msg(r) === 'Registration successful' });

  const r101 = apiPost('/register.php', { name: repeat('N', 101), email: perfEmail(d.runId, undefined, undefined, 'n101'), password: PASSWORD }, 'pl_name_101');
  perfCheck(K.pl_name_101, r101, { 'payload: 101-character name rejected': (r) => msg(r) === 'Name is too long' });

  const r10k = apiPost('/register.php', { name: NAME_10K, email: perfEmail(d.runId, undefined, undefined, 'n10k'), password: PASSWORD }, 'pl_name_10k');
  perfCheck(K.pl_name_10k, r10k, { 'payload: 10 KB name rejected without 5xx': (r) => no5xx(r) && msg(r) === 'Name is too long' });

  const r1m = apiPost('/register.php', { name: NAME_1M, email: perfEmail(d.runId, undefined, undefined, 'n1m'), password: PASSWORD }, 'pl_name_1mb');
  perfCheck(K.pl_name_1mb, r1m, { 'payload: 1 MB name rejected without 5xx': (r) => no5xx(r) && msg(r) === 'Name is too long' });

  const p72 = apiPost('/register.php', { name: 'Perf P72', email: perfEmail(d.runId, undefined, undefined, 'p72'), password: repeat('p', 72) }, 'pl_pw_72');
  perfCheck(K.pl_pw_72, p72, { 'payload: 72-byte password accepted': (r) => msg(r) === 'Registration successful' });

  const p10k = apiPost('/register.php', { name: 'Perf P10k', email: perfEmail(d.runId, undefined, undefined, 'p10k'), password: PW_10K }, 'pl_pw_10k');
  perfCheck(K.pl_pw_10k, p10k, { 'payload: 10 KB password handled without 5xx': (r) => no5xx(r) && !!json(r) });

  const l1m = apiPost('/login.php', { email: perfEmail(d.runId, undefined, undefined, 'p72'), password: PW_1M }, 'pl_login_pw_1mb');
  perfCheck(K.pl_login_pw_1mb, l1m, { 'payload: 1 MB login password rejected without 5xx': (r) => no5xx(r) && msg(r) === 'Invalid email or password' });

  const e300 = apiPost('/register.php', { name: 'Perf Long Email', email: EMAIL_300, password: PASSWORD }, 'pl_email_300');
  perfCheck(K.pl_email_300, e300, { 'payload: 300-character e-mail rejected without 5xx': (r) => no5xx(r) && msg(r) === 'Please enter a valid email address' });

  const big = apiGet('/getLessonDetail.php?lesson_id=99999999999999999999999&language=python', 'pl_huge_lesson_id', { expected: [400, 404] });
  perfCheck(K.pl_huge_lesson_id, big, { 'payload: huge lesson_id gives 400/404 quickly': (r) => r.status === 400 || r.status === 404 });

  const lang = apiGet(`/getLessonDetail.php?lesson_id=1&language=${LANG_10K}`, 'pl_lang_10k', { expected: [400, 404, 414] });
  perfCheck(K.pl_lang_10k, lang, { 'payload: 10 KB language parameter gives 400/404/414 (no 5xx)': (r) => [400, 404, 414].includes(r.status) });

  const j1m = apiPost('/login.php', { email: 'perf-nobody@playncode.test', password: 'x', junk: NAME_1M }, 'pl_json_1mb', { json: true });
  perfCheck(K.pl_json_1mb, j1m, { 'payload: 1 MB JSON body handled without 5xx': (r) => no5xx(r) && msg(r) === 'Invalid email or password' });

  const uni = apiPost('/register.php', { name: 'பவித்ரா 😀 Ünïcødé', email: perfEmail(d.runId, undefined, undefined, 'uni'), password: PASSWORD }, 'pl_unicode_name');
  perfCheck(K.pl_unicode_name, uni, { 'payload: unicode/emoji name accepted': (r) => msg(r) === 'Registration successful' });

  const fields = { email: 'perf-nobody@playncode.test', password: 'wrong-password' };
  for (let i = 0; i < 2000; i++) fields[`f${i}`] = 'x';
  const many = apiPost('/login.php', urlencode(fields), 'pl_many_fields');
  perfCheck(K.pl_many_fields, many, { 'payload: 2000 form fields handled without 5xx': (r) => no5xx(r) && !!json(r) });

  const largest = apiGet('/getLessonDetail.php?lesson_id=11&language=java', 'pl_largest_lesson');
  perfCheck(K.pl_largest_lesson, largest, { 'payload: largest lesson (java 11) loads': (r) => r.status === 200 && msg(r) === 'Lesson loaded' });
  think();
}

export function sweep() {
  tagIteration();
  const start = Date.now();
  let ok = true;
  for (const lang of LANGUAGES) {
    for (let i = 1; i <= COURSES[lang]; i++) {
      const l = apiGet(`/getLessonDetail.php?lesson_id=${i}&language=${lang}`, 'sweep');
      const q = apiGet(`/get_quiz.php?lesson_id=${i}&language=${lang}`, 'sweep');
      const qb = json(q);
      ok = ok && l.status === 200 && Array.isArray(qb) && qb.length === 3;
    }
  }
  sweepMs.add(Date.now() - start);
  perfCheck(K.sweep_ok, ok, { 'payload: sweep of all 92 lessons and quizzes succeeded': (v) => v });
}

export const handleSummary = summaryHandler('api-payloads', CASES);
