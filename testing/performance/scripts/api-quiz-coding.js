// Workload: quiz and coding-exercise fetches (DB joins per lesson), round-robin over languages.
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-quiz-coding.js
import { scenario, tagIteration, think, baseSetup } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, perfCheck, json } from './lib/http.js';
import { pickLanguage, pickLesson } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-051", "key": "q_python", "name": "PERF-051 python quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:python}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=python, random lesson 1..10", "scenario": "get_quiz.php p95 for python lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-052", "key": "q_java", "name": "PERF-052 java quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:java}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=java, random lesson 1..12", "scenario": "get_quiz.php p95 for java lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-053", "key": "q_c", "name": "PERF-053 c quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:c}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=c, random lesson 1..7", "scenario": "get_quiz.php p95 for c lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-054", "key": "q_cpp", "name": "PERF-054 cpp quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:cpp}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=cpp, random lesson 1..11", "scenario": "get_quiz.php p95 for cpp lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-055", "key": "q_javascript", "name": "PERF-055 javascript quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:javascript}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=javascript, random lesson 1..10", "scenario": "get_quiz.php p95 for javascript lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-056", "key": "q_kotlin", "name": "PERF-056 kotlin quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:kotlin}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=kotlin, random lesson 1..9", "scenario": "get_quiz.php p95 for kotlin lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-057", "key": "q_php", "name": "PERF-057 php quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:php}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=php, random lesson 1..10", "scenario": "get_quiz.php p95 for php lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-058", "key": "q_sql", "name": "PERF-058 sql quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:sql}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=sql, random lesson 1..8", "scenario": "get_quiz.php p95 for sql lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-059", "key": "q_html", "name": "PERF-059 html quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:html}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=html, random lesson 1..9", "scenario": "get_quiz.php p95 for html lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-060", "key": "q_css", "name": "PERF-060 css quiz p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:quiz,lang:css}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=css, random lesson 1..6", "scenario": "get_quiz.php p95 for css lessons (3 questions per lesson from MySQL) at smoke load"},
  {"id": "PERF-061", "key": "c_python", "name": "PERF-061 python coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:python}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=python, random lesson 1..10", "scenario": "get_coding.php p95 for python lessons at smoke load"},
  {"id": "PERF-062", "key": "c_java", "name": "PERF-062 java coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:java}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=java, random lesson 1..12", "scenario": "get_coding.php p95 for java lessons at smoke load"},
  {"id": "PERF-063", "key": "c_c", "name": "PERF-063 c coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:c}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=c, random lesson 1..7", "scenario": "get_coding.php p95 for c lessons at smoke load"},
  {"id": "PERF-064", "key": "c_cpp", "name": "PERF-064 cpp coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:cpp}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=cpp, random lesson 1..11", "scenario": "get_coding.php p95 for cpp lessons at smoke load"},
  {"id": "PERF-065", "key": "c_javascript", "name": "PERF-065 javascript coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:javascript}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=javascript, random lesson 1..10", "scenario": "get_coding.php p95 for javascript lessons at smoke load"},
  {"id": "PERF-066", "key": "c_kotlin", "name": "PERF-066 kotlin coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:kotlin}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=kotlin, random lesson 1..9", "scenario": "get_coding.php p95 for kotlin lessons at smoke load"},
  {"id": "PERF-067", "key": "c_php", "name": "PERF-067 php coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:php}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=php, random lesson 1..10", "scenario": "get_coding.php p95 for php lessons at smoke load"},
  {"id": "PERF-068", "key": "c_sql", "name": "PERF-068 sql coding exercise p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:coding,lang:sql}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=sql, random lesson 1..8", "scenario": "get_coding.php p95 for sql lessons at smoke load"},
  {"id": "PERF-069", "key": "coding_web_empty", "name": "PERF-069 html/css coding returns [] under load", "metric": "checks{perf:PERF-069}", "expr": "rate>0.99", "profiles": ["*"], "module": "Quiz & coding", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "get_coding.php keeps returning an empty list for html/css lessons (no exercise) under load"},
  {"id": "PERF-070", "key": "quiz_three", "name": "PERF-070 quiz returns exactly 3 questions under load", "metric": "checks{perf:PERF-070}", "expr": "rate>0.99", "profiles": ["*"], "module": "Quiz & coding", "type": "Data integrity under load", "priority": "High", "severity": "Critical", "scenario": "Every quiz response under load contains exactly 3 questions"},
  {"id": "PERF-071", "key": "quiz_options", "name": "PERF-071 quiz options and A-D answer intact under load", "metric": "checks{perf:PERF-071}", "expr": "rate>0.99", "profiles": ["*"], "module": "Quiz & coding", "type": "Data integrity under load", "priority": "High", "severity": "Major", "scenario": "Every quiz question under load has 4 options and correct_option A-D"},
  {"id": "PERF-072", "key": "coding_one", "name": "PERF-072 coding exercise complete under load", "metric": "checks{perf:PERF-072}", "expr": "rate>0.99", "profiles": ["*"], "module": "Quiz & coding", "type": "Data integrity under load", "priority": "High", "severity": "Major", "scenario": "Every coding response under load has one exercise with starter code and expected output"},
  {"id": "PERF-073", "key": "q_p99", "name": "PERF-073 quiz p99 < 800 ms (smoke)", "metric": "http_req_duration{ep:quiz}", "expr": "p(99)<800", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "get_quiz.php 99th percentile across languages at smoke load"},
  {"id": "PERF-074", "key": "qc_err", "name": "PERF-074 quiz + coding error rate < 1 % (smoke)", "metric": "http_req_failed{kind:read}", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of quiz and coding reads at smoke load"},
  {"id": "PERF-075", "key": "q_load", "name": "PERF-075 quiz p95 < 600 ms (load)", "metric": "http_req_duration{ep:quiz}", "expr": "p(95)<600", "profiles": ["load"], "module": "Quiz & coding", "type": "Load", "priority": "High", "severity": "Major", "scenario": "get_quiz.php p95 under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-076", "key": "c_load", "name": "PERF-076 coding p95 < 600 ms (load)", "metric": "http_req_duration{ep:coding}", "expr": "p(95)<600", "profiles": ["load"], "module": "Quiz & coding", "type": "Load", "priority": "High", "severity": "Major", "scenario": "get_coding.php p95 under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-077", "key": "qc_rps", "name": "PERF-077 quiz throughput >= 8 req/s (load)", "metric": "http_reqs{ep:quiz}", "expr": "rate>=8", "profiles": ["load"], "module": "Quiz & coding", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "get_quiz.php sustains at least 8 requests/s averaged over the load profile"},
  {"id": "PERF-078", "key": "quiz_empty", "name": "PERF-078 unknown lesson quiz returns [] under load", "metric": "checks{perf:PERF-078}", "expr": "rate>0.99", "profiles": ["*"], "module": "Quiz & coding", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "get_quiz.php for a non-existent lesson keeps returning [] with HTTP 200 under load"},
  {"id": "PERF-079", "key": "q_empty_p95", "name": "PERF-079 unknown-lesson quiz p95 < 200 ms (smoke)", "metric": "http_req_duration{ep:quiz_empty}", "expr": "p(95)<200", "profiles": ["smoke"], "module": "Quiz & coding", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Empty-result path (lesson not found, no quiz query) answers fast"},
  {"id": "PERF-080", "key": "q_size", "name": "PERF-080 quiz response body < 20 KB", "metric": "resp_bytes{ep:quiz}", "expr": "max<20480", "profiles": ["*"], "module": "Quiz & coding", "type": "Payload size", "priority": "Low", "severity": "Minor", "scenario": "No quiz response body exceeds 20 KB"},
];
// @cases-end
const K = keyed(CASES);

export const options = buildOptions(CASES, { quizcoding: scenario('run') }, ['quiz', 'coding', 'quiz_empty']);

export function setup() {
  return baseSetup('qc');
}

export function run() {
  tagIteration();
  const lang = pickLanguage();
  const lesson = pickLesson(lang);

  const q = apiGet(`/get_quiz.php?lesson_id=${lesson}&language=${lang}`, 'quiz', { tags: { lang } });
  const qb = json(q);
  perfCheck(K.quiz_three, qb, { 'quiz: exactly 3 questions per lesson': (b) => Array.isArray(b) && b.length === 3 });
  perfCheck(K.quiz_options, qb, {
    'quiz: correct_option is A-D and all 4 options present': (b) => Array.isArray(b) && b.length > 0
      && b.every((x) => /^[ABCD]$/.test(x.correct_option) && x.option_a && x.option_b && x.option_c && x.option_d),
  });
  think(0.2);

  const c = apiGet(`/get_coding.php?lesson_id=${lesson}&language=${lang}`, 'coding', { tags: { lang } });
  const cb = json(c);
  if (lang === 'html' || lang === 'css') {
    perfCheck(K.coding_web_empty, cb, { 'coding: html/css lessons return []': (b) => Array.isArray(b) && b.length === 0 });
  } else {
    perfCheck(K.coding_one, cb, {
      'coding: one exercise with starter code and expected output': (b) => Array.isArray(b) && b.length === 1
        && !!b[0].starter_code && typeof b[0].expected_output === 'string' && b[0].expected_output.length > 0,
    });
  }

  const e = apiGet(`/get_quiz.php?lesson_id=999&language=${lang}`, 'quiz_empty');
  perfCheck(K.quiz_empty, e, { 'quiz: unknown lesson returns [] with HTTP 200': (r) => r.status === 200 && r.body.trim() === '[]' });
  think();
}

export const handleSummary = summaryHandler('api-quiz-coding', CASES);
