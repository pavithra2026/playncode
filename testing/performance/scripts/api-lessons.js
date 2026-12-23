// Workload: lesson browsing. Each iteration reads a whole course (every lesson of one language,
// round-robin over the 10 languages = all 92 DB-backed lessons), then the "past the end" 404,
// an invalid request (400), the legacy get_lesson.php alias and a language alias (c++ / js).
// Run:  k6 run -e PROFILE=smoke testing/performance/scripts/api-lessons.js
import { scenario, tagIteration, think, baseSetup } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, perfCheck, json } from './lib/http.js';
import { COURSES, pickLanguage, pickLesson } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-016", "key": "lp_python", "name": "PERF-016 python lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:python}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "High", "severity": "Major", "data": "language=python, lesson_id=1..10", "scenario": "getLessonDetail.php p95 for the python course (10 lessons read from MySQL) at smoke load"},
  {"id": "PERF-017", "key": "lp_java", "name": "PERF-017 java lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:java}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "High", "severity": "Major", "data": "language=java, lesson_id=1..12", "scenario": "getLessonDetail.php p95 for the java course (12 lessons read from MySQL) at smoke load"},
  {"id": "PERF-018", "key": "lp_c", "name": "PERF-018 c lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:c}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=c, lesson_id=1..7", "scenario": "getLessonDetail.php p95 for the c course (7 lessons read from MySQL) at smoke load"},
  {"id": "PERF-019", "key": "lp_cpp", "name": "PERF-019 cpp lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:cpp}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=cpp, lesson_id=1..11", "scenario": "getLessonDetail.php p95 for the cpp course (11 lessons read from MySQL) at smoke load"},
  {"id": "PERF-020", "key": "lp_javascript", "name": "PERF-020 javascript lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:javascript}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=javascript, lesson_id=1..10", "scenario": "getLessonDetail.php p95 for the javascript course (10 lessons read from MySQL) at smoke load"},
  {"id": "PERF-021", "key": "lp_kotlin", "name": "PERF-021 kotlin lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:kotlin}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=kotlin, lesson_id=1..9", "scenario": "getLessonDetail.php p95 for the kotlin course (9 lessons read from MySQL) at smoke load"},
  {"id": "PERF-022", "key": "lp_php", "name": "PERF-022 php lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:php}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=php, lesson_id=1..10", "scenario": "getLessonDetail.php p95 for the php course (10 lessons read from MySQL) at smoke load"},
  {"id": "PERF-023", "key": "lp_sql", "name": "PERF-023 sql lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:sql}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=sql, lesson_id=1..8", "scenario": "getLessonDetail.php p95 for the sql course (8 lessons read from MySQL) at smoke load"},
  {"id": "PERF-024", "key": "lp_html", "name": "PERF-024 html lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:html}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=html, lesson_id=1..9", "scenario": "getLessonDetail.php p95 for the html course (9 lessons read from MySQL) at smoke load"},
  {"id": "PERF-025", "key": "lp_css", "name": "PERF-025 css lesson detail p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_detail,lang:css}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "data": "language=css, lesson_id=1..6", "scenario": "getLessonDetail.php p95 for the css course (6 lessons read from MySQL) at smoke load"},
  {"id": "PERF-026", "key": "course_python", "name": "PERF-026 every python lesson loads under load", "metric": "checks{perf:PERF-026}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=python, lesson_id=1..10", "scenario": "Reading the full python course (10 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-027", "key": "course_java", "name": "PERF-027 every java lesson loads under load", "metric": "checks{perf:PERF-027}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=java, lesson_id=1..12", "scenario": "Reading the full java course (12 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-028", "key": "course_c", "name": "PERF-028 every c lesson loads under load", "metric": "checks{perf:PERF-028}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=c, lesson_id=1..7", "scenario": "Reading the full c course (7 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-029", "key": "course_cpp", "name": "PERF-029 every cpp lesson loads under load", "metric": "checks{perf:PERF-029}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=cpp, lesson_id=1..11", "scenario": "Reading the full cpp course (11 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-030", "key": "course_javascript", "name": "PERF-030 every javascript lesson loads under load", "metric": "checks{perf:PERF-030}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=javascript, lesson_id=1..10", "scenario": "Reading the full javascript course (10 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-031", "key": "course_kotlin", "name": "PERF-031 every kotlin lesson loads under load", "metric": "checks{perf:PERF-031}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=kotlin, lesson_id=1..9", "scenario": "Reading the full kotlin course (9 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-032", "key": "course_php", "name": "PERF-032 every php lesson loads under load", "metric": "checks{perf:PERF-032}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=php, lesson_id=1..10", "scenario": "Reading the full php course (10 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-033", "key": "course_sql", "name": "PERF-033 every sql lesson loads under load", "metric": "checks{perf:PERF-033}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=sql, lesson_id=1..8", "scenario": "Reading the full sql course (8 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-034", "key": "course_html", "name": "PERF-034 every html lesson loads under load", "metric": "checks{perf:PERF-034}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=html, lesson_id=1..9", "scenario": "Reading the full html course (9 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-035", "key": "course_css", "name": "PERF-035 every css lesson loads under load", "metric": "checks{perf:PERF-035}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Data volume", "priority": "High", "severity": "Critical", "data": "language=css, lesson_id=1..6", "scenario": "Reading the full css course (6 lessons) returns status success with the right lesson id for every lesson, in every profile"},
  {"id": "PERF-036", "key": "l_p50", "name": "PERF-036 lesson detail p50 < 120 ms all languages (smoke)", "metric": "http_req_duration{ep:lesson_detail}", "expr": "med<120", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "Median getLessonDetail.php response time across all 92 lessons at smoke load"},
  {"id": "PERF-037", "key": "l_p99", "name": "PERF-037 lesson detail p99 < 800 ms all languages (smoke)", "metric": "http_req_duration{ep:lesson_detail}", "expr": "p(99)<800", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "99th percentile getLessonDetail.php response time across all 92 lessons at smoke load"},
  {"id": "PERF-038", "key": "l_alias_p95", "name": "PERF-038 get_lesson.php alias p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_alias}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Legacy get_lesson.php alias (defaults to python) p95 at smoke load"},
  {"id": "PERF-039", "key": "lesson_alias", "name": "PERF-039 get_lesson.php alias succeeds under load", "metric": "checks{perf:PERF-039}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Legacy get_lesson.php alias returns a python lesson under load"},
  {"id": "PERF-040", "key": "l_404_p95", "name": "PERF-040 past-the-end 404 p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:lesson_404}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Medium", "severity": "Major", "scenario": "Response time of the 'one past the last lesson' 404 that the app uses to show 'No more lessons'"},
  {"id": "PERF-041", "key": "lesson_404", "name": "PERF-041 past-the-end lesson returns 404 under load", "metric": "checks{perf:PERF-041}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Functional under load", "priority": "High", "severity": "Major", "scenario": "One past the last lesson keeps returning HTTP 404 (not 500) under load"},
  {"id": "PERF-042", "key": "l_400_p95", "name": "PERF-042 invalid lesson request 400 p95 < 200 ms (smoke)", "metric": "http_req_duration{ep:lesson_400}", "expr": "p(95)<200", "profiles": ["smoke"], "module": "Lessons", "type": "Response time", "priority": "Low", "severity": "Minor", "scenario": "Validation-reject path (missing lesson_id/language -> 400) answers fast"},
  {"id": "PERF-043", "key": "lesson_400", "name": "PERF-043 invalid lesson request returns 400 under load", "metric": "checks{perf:PERF-043}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Missing lesson_id/language keeps returning HTTP 400 under load"},
  {"id": "PERF-044", "key": "l_err", "name": "PERF-044 lesson detail error rate < 1 % (smoke)", "metric": "http_req_failed{ep:lesson_detail}", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Lessons", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of getLessonDetail.php at smoke load"},
  {"id": "PERF-045", "key": "l_rps", "name": "PERF-045 lesson detail throughput >= 15 req/s (load)", "metric": "http_reqs{ep:lesson_detail}", "expr": "rate>=15", "profiles": ["load"], "module": "Lessons", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "getLessonDetail.php sustains at least 15 requests/s averaged over the load profile"},
  {"id": "PERF-046", "key": "l_load_p95", "name": "PERF-046 lesson detail p95 < 600 ms (load)", "metric": "http_req_duration{ep:lesson_detail}", "expr": "p(95)<600", "profiles": ["load"], "module": "Lessons", "type": "Load", "priority": "High", "severity": "Major", "scenario": "getLessonDetail.php p95 under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-047", "key": "l_load_p99", "name": "PERF-047 lesson detail p99 < 1200 ms (load)", "metric": "http_req_duration{ep:lesson_detail}", "expr": "p(99)<1200", "profiles": ["load"], "module": "Lessons", "type": "Load", "priority": "Medium", "severity": "Major", "scenario": "getLessonDetail.php p99 under the light load profile"},
  {"id": "PERF-048", "key": "l_size", "name": "PERF-048 largest lesson response < 50 KB", "metric": "resp_bytes{ep:lesson_detail}", "expr": "max<51200", "profiles": ["*"], "module": "Lessons", "type": "Payload size", "priority": "Low", "severity": "Minor", "scenario": "No lesson response body exceeds 50 KB (mobile data usage)"},
  {"id": "PERF-049", "key": "lesson_lang_alias", "name": "PERF-049 language aliases c++/js resolve under load", "metric": "checks{perf:PERF-049}", "expr": "rate>0.99", "profiles": ["*"], "module": "Lessons", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Language aliases c++ and js normalise to cpp/javascript under load"},
  {"id": "PERF-050", "key": "l_load_err", "name": "PERF-050 lesson detail error rate < 1 % (load)", "metric": "http_req_failed{ep:lesson_detail}", "expr": "rate<0.01", "profiles": ["load"], "module": "Lessons", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of getLessonDetail.php under the light load profile"},
];
// @cases-end
const K = keyed(CASES);

export const options = buildOptions(CASES, { lessons: scenario('run') },
  ['lesson_detail', 'lesson_404', 'lesson_400', 'lesson_alias', 'lesson_lang_alias']);

export function setup() {
  return baseSetup('les');
}

export function run() {
  tagIteration();
  const lang = pickLanguage();
  const n = COURSES[lang];
  let courseOk = true;
  for (let i = 1; i <= n; i++) {
    const res = apiGet(`/getLessonDetail.php?lesson_id=${i}&language=${lang}`, 'lesson_detail', { tags: { lang } });
    const b = json(res);
    courseOk = courseOk && res.status === 200 && !!b && b.status === 'success' && b.data && b.data.id === i && !!b.data.title;
    think(0.05);
  }
  perfCheck(K[`course_${lang}`], courseOk, { [`lessons: every ${lang} lesson loads (200, status success, right id)`]: (v) => v });

  const end = apiGet(`/getLessonDetail.php?lesson_id=${n + 1}&language=${lang}`, 'lesson_404', { expected: [404] });
  perfCheck(K.lesson_404, end, { 'lessons: one past the last lesson is HTTP 404': (r) => r.status === 404 });

  const bad = apiGet('/getLessonDetail.php?lesson_id=0&language=', 'lesson_400', { expected: [400] });
  perfCheck(K.lesson_400, bad, { 'lessons: missing lesson_id/language is HTTP 400': (r) => r.status === 400 });

  const alias = apiGet(`/get_lesson.php?lesson_id=${pickLesson('python')}`, 'lesson_alias');
  const ab = json(alias);
  perfCheck(K.lesson_alias, alias, { 'lessons: get_lesson.php alias defaults to python': (r) => r.status === 200 && !!ab && ab.status === 'success' });

  const la = Math.random() < 0.5 ? ['c++', 'cpp'] : ['js', 'javascript'];
  const lr = apiGet(`/getLessonDetail.php?lesson_id=1&language=${encodeURIComponent(la[0])}`, 'lesson_lang_alias');
  const lb = json(lr);
  perfCheck(K.lesson_lang_alias, lr, { 'lessons: language aliases c++/js resolve': (r) => r.status === 200 && !!lb && lb.status === 'success' });
  think();
}

export const handleSummary = summaryHandler('api-lessons', CASES);
