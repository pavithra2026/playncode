// Workload: end-to-end learner journey as the Android app performs it:
//   register -> login -> lessons 1..3 (detail + quiz + coding each) -> last lesson -> "no more lessons" (404)
// then a returning learner: login again -> resume at lesson 4.
// Each iteration creates ONE account perf-<run>-<vu>-<iter>@playncode.test (cleanup script removes them).
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-learner-journey.js
import { Trend } from 'k6/metrics';
import { scenario, tagIteration, think, baseSetup } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiPost, apiGet, perfCheck, json } from './lib/http.js';
import { COURSES, PASSWORD, perfEmail, pickLanguage } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-137", "key": "j_p95", "name": "PERF-137 new-learner journey p95 < 5 s (smoke)", "metric": "journey_ms", "expr": "p(95)<5000", "profiles": ["smoke"], "module": "Learner journey", "type": "Workflow", "priority": "High", "severity": "Critical", "scenario": "Total server time of the full new-learner journey (register, login, 3 lessons with quiz and coding, last lesson, 404) at smoke load"},
  {"id": "PERF-138", "key": "journey_ok", "name": "PERF-138 every journey step succeeds under load", "metric": "checks{perf:PERF-138}", "expr": "rate>0.99", "profiles": ["*"], "module": "Learner journey", "type": "Workflow", "priority": "High", "severity": "Critical", "scenario": "All steps of the new-learner journey succeed in every load profile"},
  {"id": "PERF-139", "key": "j_reg", "name": "PERF-139 journey register step p95 < 1000 ms (smoke)", "metric": "http_req_duration{ep:journey_register}", "expr": "p(95)<1000", "profiles": ["smoke"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "Register step of the learner journey p95 at smoke load"},
  {"id": "PERF-140", "key": "j_login", "name": "PERF-140 journey login step p95 < 800 ms (smoke)", "metric": "http_req_duration{ep:journey_login}", "expr": "p(95)<800", "profiles": ["smoke"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "Login steps of the learner journey p95 at smoke load"},
  {"id": "PERF-141", "key": "j_lesson", "name": "PERF-141 journey lesson step p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:journey_lesson}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "Lesson-detail steps of the learner journey p95 at smoke load"},
  {"id": "PERF-142", "key": "j_quiz", "name": "PERF-142 journey quiz step p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:journey_quiz}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "Quiz steps of the learner journey p95 at smoke load"},
  {"id": "PERF-143", "key": "j_coding", "name": "PERF-143 journey coding step p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:journey_coding}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "Coding-exercise steps of the learner journey p95 at smoke load"},
  {"id": "PERF-144", "key": "journey_end", "name": "PERF-144 end-of-course 404 returned in journeys under load", "metric": "checks{perf:PERF-144}", "expr": "rate>0.99", "profiles": ["*"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "After the last lesson the API keeps answering 404 (app shows 'No more lessons') under load"},
  {"id": "PERF-145", "key": "j_err", "name": "PERF-145 journey error rate < 1 % (smoke)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Learner journey", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate across the whole learner journey at smoke load"},
  {"id": "PERF-146", "key": "j_iter", "name": "PERF-146 at least 10 journeys completed (smoke)", "metric": "iterations", "expr": "count>=10", "profiles": ["smoke"], "module": "Learner journey", "type": "Throughput", "priority": "Low", "severity": "Minor", "scenario": "Number of complete learner journeys finished during the 40 s smoke profile"},
  {"id": "PERF-147", "key": "j_load_p95", "name": "PERF-147 journey p95 < 10 s (load)", "metric": "journey_ms", "expr": "p(95)<10000", "profiles": ["load"], "module": "Learner journey", "type": "Load", "priority": "High", "severity": "Major", "scenario": "Total journey server time p95 under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-148", "key": "j_load_err", "name": "PERF-148 journey error rate < 1 % (load)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["load"], "module": "Learner journey", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate across learner journeys under the light load profile"},
  {"id": "PERF-149", "key": "j_load_iter", "name": "PERF-149 at least 100 journeys completed (load)", "metric": "iterations", "expr": "count>=100", "profiles": ["load"], "module": "Learner journey", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "Number of complete learner journeys during the 2-minute load profile"},
  {"id": "PERF-150", "key": "j_l20", "name": "PERF-150 journey p95 < 10 s while holding 20 VUs (load)", "metric": "journey_ms{level:20}", "expr": "p(95)<10000", "profiles": ["load"], "module": "Learner journey", "type": "Concurrency", "priority": "Medium", "severity": "Major", "scenario": "Journey time p95 measured only while 20 concurrent virtual users are held"},
  {"id": "PERF-151", "key": "returning_ok", "name": "PERF-151 returning learner login + resume succeeds", "metric": "checks{perf:PERF-151}", "expr": "rate>0.99", "profiles": ["*"], "module": "Learner journey", "type": "Workflow", "priority": "High", "severity": "Major", "scenario": "Returning learner (log in again, resume at lesson 4) succeeds under load"},
  {"id": "PERF-152", "key": "j_ret", "name": "PERF-152 returning learner p95 < 1500 ms (smoke)", "metric": "returning_ms", "expr": "p(95)<1500", "profiles": ["smoke"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "Server time for a returning learner to log in and open the resumed lesson at smoke load"},
  {"id": "PERF-153", "key": "journey_python", "name": "PERF-153 python learner journey succeeds", "metric": "checks{perf:PERF-153}", "expr": "rate>0.99", "profiles": ["*"], "module": "Learner journey", "type": "Workflow", "priority": "Medium", "severity": "Major", "scenario": "Learner journey through the python course succeeds (most popular course)"},
  {"id": "PERF-154", "key": "journey_html", "name": "PERF-154 html learner journey (no coding exercise) succeeds", "metric": "checks{perf:PERF-154}", "expr": "rate>0.99", "profiles": ["*"], "module": "Learner journey", "type": "Workflow", "priority": "Low", "severity": "Minor", "scenario": "Learner journey through the html course, which has no coding exercises, succeeds"},
];
// @cases-end
const K = keyed(CASES);

const journeyMs = new Trend('journey_ms', true);    // whole new-learner journey (excl. think time)
const returningMs = new Trend('returning_ms', true); // returning learner: login + resume lesson

export const options = buildOptions(CASES, { journey: scenario('run') },
  ['journey_register', 'journey_login', 'journey_lesson', 'journey_quiz', 'journey_coding', 'journey_end']);

export function setup() {
  return baseSetup('jny');
}

export function run(d) {
  tagIteration();
  const lang = pickLanguage();
  const email = perfEmail(d.runId);
  let ok = true;
  let spent = 0;
  const t = (res) => { spent += res.timings.duration; return res; };

  const reg = json(t(apiPost('/register.php', { name: 'Perf Learner', email, password: PASSWORD }, 'journey_register', { tags: { lang } })));
  ok = ok && !!reg && reg.status === 'success';
  think(0.3);
  const log = json(t(apiPost('/login.php', { email, password: PASSWORD }, 'journey_login', { tags: { lang } })));
  ok = ok && !!log && log.status === 'success';
  think(0.3);

  for (let i = 1; i <= 3; i++) {
    const l = json(t(apiGet(`/getLessonDetail.php?lesson_id=${i}&language=${lang}`, 'journey_lesson', { tags: { lang } })));
    ok = ok && !!l && l.status === 'success';
    think(0.2);
    const q = json(t(apiGet(`/get_quiz.php?lesson_id=${i}&language=${lang}`, 'journey_quiz', { tags: { lang } })));
    ok = ok && Array.isArray(q) && q.length === 3;
    think(0.2);
    const c = json(t(apiGet(`/get_coding.php?lesson_id=${i}&language=${lang}`, 'journey_coding', { tags: { lang } })));
    ok = ok && Array.isArray(c);
    think(0.2);
  }
  const last = COURSES[lang];
  const lastRes = json(t(apiGet(`/getLessonDetail.php?lesson_id=${last}&language=${lang}`, 'journey_lesson', { tags: { lang } })));
  ok = ok && !!lastRes && lastRes.status === 'success';
  const end = t(apiGet(`/getLessonDetail.php?lesson_id=${last + 1}&language=${lang}`, 'journey_end', { expected: [404], tags: { lang } }));
  perfCheck(K.journey_end, end, { 'journey: after the last lesson the API answers 404 (app shows "No more lessons")': (r) => r.status === 404 });
  journeyMs.add(spent, { lang });
  perfCheck(K.journey_ok, ok, { 'journey: every step of the new-learner journey succeeded': (v) => v });
  perfCheck(K[`journey_${lang}`], ok, { [`journey: ${lang} course journey succeeded`]: (v) => v });
  think();

  // Returning learner
  let back = 0;
  const r1 = apiPost('/login.php', { email, password: PASSWORD }, 'journey_login', { tags: { lang } });
  back += r1.timings.duration;
  const r2 = apiGet(`/getLessonDetail.php?lesson_id=${Math.min(4, last)}&language=${lang}`, 'journey_lesson', { tags: { lang } });
  back += r2.timings.duration;
  returningMs.add(back, { lang });
  perfCheck(K.returning_ok, [json(r1), json(r2)], { 'journey: returning learner logs in and resumes': (v) => !!v[0] && v[0].status === 'success' && !!v[1] && v[1].status === 'success' });
  think();
}

export const handleSummary = summaryHandler('api-learner-journey', CASES);
