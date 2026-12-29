// Workload: realistic traffic mix used for load, stress, spike, soak, breakpoint, scalability and
// recovery profiles. Per iteration one request is drawn from:
//   40 % lesson detail | 20 % quiz | 12 % coding | 8 % health   (kind=read)
//   10 % login | 5 % register (new perf- account) | 5 % password reset (perf- account)   (kind=auth)
// Samples are tagged with phase and level (VU count of the current hold stage), so thresholds can
// target e.g. http_req_duration{phase:spike} or http_req_duration{level:40}.
// Run:  k6 run -e PROFILE=load testing/performance/scripts/api-mixed-workload.js
//       heavier profiles: use the runner with -Confirm / --confirm
import { scenario, tagIteration, think, baseSetup, currentStage } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { apiGet, apiPost, perfCheck, json } from './lib/http.js';
import { PASSWORD, perfEmail, pickLanguage, pickLesson, CODING_LANGUAGES } from './lib/data.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-208", "key": "mx_s_p95", "name": "PERF-208 mixed workload p95 < 1000 ms (smoke)", "metric": "http_req_duration", "expr": "p(95)<1000", "profiles": ["smoke"], "module": "Mixed workload", "type": "Baseline", "priority": "High", "severity": "Major", "scenario": "Overall p95 of the realistic traffic mix (72 % reads, 20 % auth, 8 % health) at smoke load"},
  {"id": "PERF-209", "key": "mx_s_err", "name": "PERF-209 mixed workload error rate < 1 % (smoke)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Mixed workload", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of the traffic mix at smoke load"},
  {"id": "PERF-210", "key": "mix_ok", "name": "PERF-210 mixed requests answered successfully (> 99 %)", "metric": "checks{perf:PERF-210}", "expr": "rate>0.99", "profiles": ["*"], "module": "Mixed workload", "type": "Functional under load", "priority": "High", "severity": "Critical", "scenario": "Every request of the traffic mix returns a successful body in every profile (applies to stress/spike/soak too)"},
  {"id": "PERF-211", "key": "mx_s_rps", "name": "PERF-211 mixed throughput >= 3 req/s (smoke)", "metric": "http_reqs", "expr": "rate>=3", "profiles": ["smoke"], "module": "Mixed workload", "type": "Throughput", "priority": "Low", "severity": "Minor", "scenario": "Requests per second of the traffic mix with 1-3 virtual users"},
  {"id": "PERF-212", "key": "mx_l_p95", "name": "PERF-212 mixed workload p95 < 2000 ms (load)", "metric": "http_req_duration", "expr": "p(95)<2000", "profiles": ["load"], "module": "Mixed workload", "type": "Load", "priority": "High", "severity": "Major", "scenario": "Overall p95 of the traffic mix under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-213", "key": "mx_l_p99", "name": "PERF-213 mixed workload p99 < 3000 ms (load)", "metric": "http_req_duration", "expr": "p(99)<3000", "profiles": ["load"], "module": "Mixed workload", "type": "Load", "priority": "Medium", "severity": "Major", "scenario": "Overall p99 of the traffic mix under the light load profile"},
  {"id": "PERF-214", "key": "mx_l_err", "name": "PERF-214 mixed workload error rate < 1 % (load)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["load"], "module": "Mixed workload", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of the traffic mix under the light load profile"},
  {"id": "PERF-215", "key": "mx_l_rps", "name": "PERF-215 mixed throughput >= 15 req/s at 20 VUs (load)", "metric": "http_reqs{level:20}", "expr": "count>=675", "profiles": ["load"], "module": "Mixed workload", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "At least 675 requests (15 req/s) served during the 45 s hold at 20 virtual users"},
  {"id": "PERF-216", "key": "mx_l_read", "name": "PERF-216 read endpoints p95 < 800 ms (load)", "metric": "http_req_duration{kind:read}", "expr": "p(95)<800", "profiles": ["load"], "module": "Mixed workload", "type": "Load", "priority": "High", "severity": "Major", "scenario": "p95 of lesson/quiz/coding/health reads within the mix under the light load profile"},
  {"id": "PERF-217", "key": "mx_l_auth", "name": "PERF-217 bcrypt endpoints p95 < 2500 ms (load)", "metric": "http_req_duration{kind:auth}", "expr": "p(95)<2500", "profiles": ["load"], "module": "Mixed workload", "type": "Load", "priority": "High", "severity": "Major", "scenario": "p95 of login/register/reset within the mix under the light load profile"},
  {"id": "PERF-218", "key": "mx_l10", "name": "PERF-218 mixed p95 < 1500 ms while holding 10 VUs (load)", "metric": "http_req_duration{level:10}", "expr": "p(95)<1500", "profiles": ["load"], "module": "Mixed workload", "type": "Concurrency", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 while 10 concurrent virtual users are held"},
  {"id": "PERF-219", "key": "mx_l20", "name": "PERF-219 mixed p95 < 2000 ms while holding 20 VUs (load)", "metric": "http_req_duration{level:20}", "expr": "p(95)<2000", "profiles": ["load"], "module": "Mixed workload", "type": "Concurrency", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 while 20 concurrent virtual users are held"},
  {"id": "PERF-220", "key": "mx_bottleneck", "name": "PERF-220 auth p50 <= 10x read p50 (bcrypt bottleneck share)", "kind": "compare", "a": "http_req_duration{kind:auth}", "b": "http_req_duration{kind:read}", "stat": "med", "factor": 10, "profiles": ["smoke", "load"], "module": "Mixed workload", "type": "Bottleneck identification", "priority": "Medium", "severity": "Major", "scenario": "Bottleneck identification: median of bcrypt endpoints (login/register/reset) compared with median of DB reads in the same run"},
  {"id": "PERF-221", "key": "st_err", "name": "PERF-221 error rate < 5 % over the whole stress run", "metric": "http_req_failed", "expr": "rate<0.05", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate across the stepped stress profile 20 -> 150 VUs"},
  {"id": "PERF-222", "key": "st_50", "name": "PERF-222 p95 < 2500 ms at 50 VUs (stress)", "metric": "http_req_duration{level:50}", "expr": "p(95)<2500", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 while 50 concurrent virtual users are held"},
  {"id": "PERF-223", "key": "st_100", "name": "PERF-223 p95 < 4000 ms at 100 VUs (stress)", "metric": "http_req_duration{level:100}", "expr": "p(95)<4000", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 while 100 concurrent virtual users are held"},
  {"id": "PERF-224", "key": "st_150", "name": "PERF-224 p95 < 6000 ms at 150 VUs (stress)", "metric": "http_req_duration{level:150}", "expr": "p(95)<6000", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 while 150 concurrent virtual users are held"},
  {"id": "PERF-225", "key": "st_150_err", "name": "PERF-225 error rate < 10 % at 150 VUs (stress)", "metric": "http_req_failed{level:150}", "expr": "rate<0.1", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate while 150 concurrent virtual users are held"},
  {"id": "PERF-226", "key": "st_read", "name": "PERF-226 read p95 < 2000 ms during stress phases", "metric": "http_req_duration{kind:read,phase:stress}", "expr": "p(95)<2000", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "Medium", "severity": "Major", "scenario": "Lesson/quiz/coding reads stay responsive while bcrypt endpoints saturate the CPU"},
  {"id": "PERF-227", "key": "st_5xx", "name": "PERF-227 no HTTP 5xx during stress", "metric": "server_errors", "expr": "count<1", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "High", "severity": "Critical", "scenario": "No server errors (MySQL connection exhaustion, PHP fatal) during the stress profile"},
  {"id": "PERF-228", "key": "st_rps", "name": "PERF-228 throughput >= 30 req/s at 150 VUs (stress)", "metric": "http_reqs{level:150}", "expr": "count>=3600", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "Medium", "severity": "Major", "scenario": "At least 3600 requests (30 req/s) served during the 2-minute hold at 150 virtual users"},
  {"id": "PERF-229", "key": "st_auth", "name": "PERF-229 bcrypt endpoints p95 < 8000 ms at 150 VUs (stress)", "metric": "http_req_duration{kind:auth,level:150}", "expr": "p(95)<8000", "profiles": ["stress"], "module": "Mixed workload", "type": "Stress", "priority": "Medium", "severity": "Major", "scenario": "Login/register/reset p95 while 150 concurrent virtual users are held"},
  {"id": "PERF-230", "key": "sp_base", "name": "PERF-230 baseline p95 < 1000 ms before the spike", "metric": "http_req_duration{phase:baseline}", "expr": "p(95)<1000", "profiles": ["spike"], "module": "Mixed workload", "type": "Spike", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 in the 5-VU baseline before the spike"},
  {"id": "PERF-231", "key": "sp_p95", "name": "PERF-231 p95 < 5000 ms during the 150-VU spike", "metric": "http_req_duration{phase:spike}", "expr": "p(95)<5000", "profiles": ["spike"], "module": "Mixed workload", "type": "Spike", "priority": "High", "severity": "Major", "scenario": "Traffic-mix p95 during the sudden jump to 150 virtual users"},
  {"id": "PERF-232", "key": "sp_err", "name": "PERF-232 error rate < 10 % during the spike", "metric": "http_req_failed{phase:spike}", "expr": "rate<0.1", "profiles": ["spike"], "module": "Mixed workload", "type": "Spike", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate during the 150-VU spike"},
  {"id": "PERF-233", "key": "sp_post", "name": "PERF-233 p95 < 1500 ms after the spike", "metric": "http_req_duration{phase:post-spike}", "expr": "p(95)<1500", "profiles": ["spike"], "module": "Mixed workload", "type": "Spike", "priority": "High", "severity": "Major", "scenario": "Traffic-mix p95 in the 2 minutes after load drops back to 5 VUs"},
  {"id": "PERF-234", "key": "sp_post_err", "name": "PERF-234 error rate < 1 % after the spike", "metric": "http_req_failed{phase:post-spike}", "expr": "rate<0.01", "profiles": ["spike"], "module": "Mixed workload", "type": "Spike", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate in the 2 minutes after the spike"},
  {"id": "PERF-235", "key": "so_err", "name": "PERF-235 error rate < 1 % over 60 min soak", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["soak"], "module": "Mixed workload", "type": "Endurance", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate across the 60-minute soak at 20 virtual users"},
  {"id": "PERF-236", "key": "so_early", "name": "PERF-236 p95 < 2000 ms in the first 20 min of soak", "metric": "http_req_duration{phase:soak-early}", "expr": "p(95)<2000", "profiles": ["soak"], "module": "Mixed workload", "type": "Endurance", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 during the first third of the soak"},
  {"id": "PERF-237", "key": "so_late", "name": "PERF-237 p95 < 2000 ms in the last 20 min of soak", "metric": "http_req_duration{phase:soak-late}", "expr": "p(95)<2000", "profiles": ["soak"], "module": "Mixed workload", "type": "Endurance", "priority": "High", "severity": "Major", "scenario": "Traffic-mix p95 during the last third of the soak"},
  {"id": "PERF-238", "key": "so_drift", "name": "PERF-238 late soak p95 <= 1.5x early soak p95 (no degradation)", "kind": "compare", "a": "http_req_duration{phase:soak-late}", "b": "http_req_duration{phase:soak-early}", "stat": "p(95)", "factor": 1.5, "profiles": ["soak"], "module": "Mixed workload", "type": "Endurance", "priority": "High", "severity": "Major", "scenario": "Latency drift over one hour: p95 of the last 20 minutes compared with the first 20 minutes (growing users table, leaks)"},
  {"id": "PERF-239", "key": "so_checks", "name": "PERF-239 checks > 99 % over the soak", "metric": "checks", "expr": "rate>0.99", "profiles": ["soak"], "module": "Mixed workload", "type": "Endurance", "priority": "High", "severity": "Major", "scenario": "Share of successful responses across the 60-minute soak"},
  {"id": "PERF-240", "key": "so_rps", "name": "PERF-240 late soak throughput >= 10 req/s", "metric": "http_reqs{phase:soak-late}", "expr": "count>=12000", "profiles": ["soak"], "module": "Mixed workload", "type": "Endurance", "priority": "Medium", "severity": "Major", "scenario": "At least 12 000 requests (10 req/s) served in the last 20 minutes of the soak"},
  {"id": "PERF-241", "key": "so_5xx", "name": "PERF-241 no HTTP 5xx during soak", "metric": "server_errors", "expr": "count<1", "profiles": ["soak"], "module": "Mixed workload", "type": "Endurance", "priority": "High", "severity": "Critical", "scenario": "No server errors over the 60-minute soak"},
  {"id": "PERF-242", "key": "bp_err_25", "name": "PERF-242 error rate < 5 % at 25 VUs (breakpoint)", "metric": "http_req_failed{level:25}", "expr": "rate<0.05", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "Medium", "severity": "Major", "scenario": "Capacity search: HTTP error rate while 25 concurrent virtual users are held"},
  {"id": "PERF-243", "key": "bp_err_50", "name": "PERF-243 error rate < 5 % at 50 VUs (breakpoint)", "metric": "http_req_failed{level:50}", "expr": "rate<0.05", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "High", "severity": "Major", "scenario": "Capacity search: HTTP error rate while 50 concurrent virtual users are held"},
  {"id": "PERF-244", "key": "bp_err_100", "name": "PERF-244 error rate < 5 % at 100 VUs (breakpoint)", "metric": "http_req_failed{level:100}", "expr": "rate<0.05", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "High", "severity": "Major", "scenario": "Capacity search: HTTP error rate while 100 concurrent virtual users are held"},
  {"id": "PERF-245", "key": "bp_err_150", "name": "PERF-245 error rate < 5 % at 150 VUs (breakpoint)", "metric": "http_req_failed{level:150}", "expr": "rate<0.05", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "Medium", "severity": "Major", "scenario": "Capacity search: HTTP error rate while 150 concurrent virtual users are held"},
  {"id": "PERF-246", "key": "bp_err_200", "name": "PERF-246 error rate < 5 % at 200 VUs (breakpoint)", "metric": "http_req_failed{level:200}", "expr": "rate<0.05", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "Medium", "severity": "Major", "scenario": "Capacity search: HTTP error rate while 200 concurrent virtual users are held"},
  {"id": "PERF-247", "key": "bp_p95_50", "name": "PERF-247 p95 < 3000 ms at 50 VUs (breakpoint)", "metric": "http_req_duration{level:50}", "expr": "p(95)<3000", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "Medium", "severity": "Major", "scenario": "Capacity search: traffic-mix p95 while 50 concurrent virtual users are held"},
  {"id": "PERF-248", "key": "bp_p95_100", "name": "PERF-248 p95 < 3000 ms at 100 VUs (breakpoint)", "metric": "http_req_duration{level:100}", "expr": "p(95)<3000", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "Medium", "severity": "Major", "scenario": "Capacity search: traffic-mix p95 while 100 concurrent virtual users are held"},
  {"id": "PERF-249", "key": "bp_p95_200", "name": "PERF-249 p95 < 3000 ms at 200 VUs (breakpoint)", "metric": "http_req_duration{level:200}", "expr": "p(95)<3000", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "Medium", "severity": "Major", "scenario": "Capacity search: traffic-mix p95 while 200 concurrent virtual users are held"},
  {"id": "PERF-250", "key": "bp_overall", "name": "PERF-250 breakpoint run stays under the 20 % abort error rate", "metric": "http_req_failed", "expr": "rate<0.2", "profiles": ["breakpoint"], "module": "Mixed workload", "type": "Capacity / breakpoint", "priority": "High", "severity": "Critical", "scenario": "The run reaches 300 VUs without crossing the 20 % error-rate abort threshold (if it aborts, vus_max in the summary is the breaking point)"},
  {"id": "PERF-251", "key": "sc_1", "name": "PERF-251 p95 < 300 ms at 1 VUs (scalability)", "metric": "http_req_duration{level:1}", "expr": "p(95)<300", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "Medium", "severity": "Major", "scenario": "Latency-vs-concurrency curve: traffic-mix p95 while 1 virtual users are held"},
  {"id": "PERF-252", "key": "sc_5", "name": "PERF-252 p95 < 500 ms at 5 VUs (scalability)", "metric": "http_req_duration{level:5}", "expr": "p(95)<500", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "Medium", "severity": "Major", "scenario": "Latency-vs-concurrency curve: traffic-mix p95 while 5 virtual users are held"},
  {"id": "PERF-253", "key": "sc_10", "name": "PERF-253 p95 < 800 ms at 10 VUs (scalability)", "metric": "http_req_duration{level:10}", "expr": "p(95)<800", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "Medium", "severity": "Major", "scenario": "Latency-vs-concurrency curve: traffic-mix p95 while 10 virtual users are held"},
  {"id": "PERF-254", "key": "sc_20", "name": "PERF-254 p95 < 1500 ms at 20 VUs (scalability)", "metric": "http_req_duration{level:20}", "expr": "p(95)<1500", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "Medium", "severity": "Major", "scenario": "Latency-vs-concurrency curve: traffic-mix p95 while 20 virtual users are held"},
  {"id": "PERF-255", "key": "sc_40", "name": "PERF-255 p95 < 3000 ms at 40 VUs (scalability)", "metric": "http_req_duration{level:40}", "expr": "p(95)<3000", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "Medium", "severity": "Major", "scenario": "Latency-vs-concurrency curve: traffic-mix p95 while 40 virtual users are held"},
  {"id": "PERF-256", "key": "sc_80", "name": "PERF-256 p95 < 6000 ms at 80 VUs (scalability)", "metric": "http_req_duration{level:80}", "expr": "p(95)<6000", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "Medium", "severity": "Major", "scenario": "Latency-vs-concurrency curve: traffic-mix p95 while 80 virtual users are held"},
  {"id": "PERF-257", "key": "sc_curve", "name": "PERF-257 p95 at 20 VUs <= 8x p95 at 1 VU", "kind": "compare", "a": "http_req_duration{level:20}", "b": "http_req_duration{level:1}", "stat": "p(95)", "factor": 8, "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "High", "severity": "Major", "scenario": "Scalability: going from 1 to 20 concurrent users must not multiply p95 latency by more than 8"},
  {"id": "PERF-258", "key": "sc_err40", "name": "PERF-258 error rate < 1 % at 40 VUs (scalability)", "metric": "http_req_failed{level:40}", "expr": "rate<0.01", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate while 40 virtual users are held"},
  {"id": "PERF-259", "key": "sc_err80", "name": "PERF-259 error rate < 5 % at 80 VUs (scalability)", "metric": "http_req_failed{level:80}", "expr": "rate<0.05", "profiles": ["scalability"], "module": "Mixed workload", "type": "Scalability", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate while 80 virtual users are held"},
  {"id": "PERF-260", "key": "rc_base", "name": "PERF-260 baseline p95 < 1000 ms before stress (recovery)", "metric": "http_req_duration{phase:baseline}", "expr": "p(95)<1000", "profiles": ["recovery"], "module": "Mixed workload", "type": "Recovery", "priority": "Medium", "severity": "Major", "scenario": "Traffic-mix p95 in the 5-VU baseline before the 100-VU stress burst"},
  {"id": "PERF-261", "key": "rc_stress_err", "name": "PERF-261 error rate < 10 % during the 100-VU burst", "metric": "http_req_failed{phase:stress}", "expr": "rate<0.1", "profiles": ["recovery"], "module": "Mixed workload", "type": "Recovery", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate during the 2.5-minute 100-VU stress burst"},
  {"id": "PERF-262", "key": "rc_p95", "name": "PERF-262 p95 < 1500 ms within 2 min after stress", "metric": "http_req_duration{phase:recovery}", "expr": "p(95)<1500", "profiles": ["recovery"], "module": "Mixed workload", "type": "Recovery", "priority": "High", "severity": "Critical", "scenario": "Traffic-mix p95 in the 2 minutes after load returns to 5 virtual users"},
  {"id": "PERF-263", "key": "rc_err", "name": "PERF-263 error rate < 1 % after stress", "metric": "http_req_failed{phase:recovery}", "expr": "rate<0.01", "profiles": ["recovery"], "module": "Mixed workload", "type": "Recovery", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate in the 2 minutes after the stress burst"},
  {"id": "PERF-264", "key": "rc_cmp", "name": "PERF-264 recovery p95 <= 1.5x baseline p95", "kind": "compare", "a": "http_req_duration{phase:recovery}", "b": "http_req_duration{phase:baseline}", "stat": "p(95)", "factor": 1.5, "profiles": ["recovery"], "module": "Mixed workload", "type": "Recovery", "priority": "High", "severity": "Major", "scenario": "Recovery: p95 after the stress burst returns to within 1.5x of the pre-stress baseline"},
  {"id": "PERF-265", "key": "recovery_health", "name": "PERF-265 requests succeed again in the recovery phase", "metric": "checks{perf:PERF-265}", "expr": "rate>0.99", "profiles": ["recovery"], "module": "Mixed workload", "type": "Recovery", "priority": "High", "severity": "Critical", "scenario": "Successful-response rate during the recovery phase (no lingering failures)"},
];
// @cases-end
const K = keyed(CASES);
const ACCOUNTS = 10;

export const options = buildOptions(CASES, { mixed: scenario('run') },
  ['mix_lesson', 'mix_quiz', 'mix_coding', 'mix_health', 'mix_login', 'mix_register', 'mix_reset', 'setup_register']);

export function setup() {
  const d = baseSetup('mix');
  d.emails = [];
  for (let i = 0; i < ACCOUNTS; i++) {
    const email = perfEmail(d.runId, i, 0, 'mix');
    const b = json(apiPost('/register.php', { name: 'Perf Mixed User', email, password: PASSWORD }, 'setup_register'));
    if (!b || b.status !== 'success') throw new Error(`setup: could not register ${email}`);
    d.emails.push(email);
  }
  return d;
}

export function run(d) {
  tagIteration();
  const x = Math.random();
  const lang = pickLanguage();
  let ok;
  if (x < 0.40) {
    const b = json(apiGet(`/getLessonDetail.php?lesson_id=${pickLesson(lang)}&language=${lang}`, 'mix_lesson'));
    ok = !!b && b.status === 'success';
  } else if (x < 0.60) {
    const b = json(apiGet(`/get_quiz.php?lesson_id=${pickLesson(lang)}&language=${lang}`, 'mix_quiz'));
    ok = Array.isArray(b) && b.length === 3;
  } else if (x < 0.72) {
    const l = CODING_LANGUAGES[Math.floor(Math.random() * CODING_LANGUAGES.length)];
    const b = json(apiGet(`/get_coding.php?lesson_id=${pickLesson(l)}&language=${l}`, 'mix_coding'));
    ok = Array.isArray(b) && b.length === 1;
  } else if (x < 0.80) {
    const b = json(apiGet('/', 'mix_health'));
    ok = !!b && b.status === 'ok';
  } else if (x < 0.90) {
    const email = d.emails[Math.floor(Math.random() * ACCOUNTS)];
    const b = json(apiPost('/login.php', { email, password: PASSWORD }, 'mix_login'));
    ok = !!b && b.status === 'success';
  } else if (x < 0.95) {
    const b = json(apiPost('/register.php', { name: 'Perf Mixed', email: perfEmail(d.runId), password: PASSWORD }, 'mix_register'));
    ok = !!b && b.status === 'success';
  } else {
    // A reset needs a one-time emailed code, so under load this checks that one without it is refused.
    const email = d.emails[Math.floor(Math.random() * ACCOUNTS)];
    const b = json(apiPost('/reset-password', { email, new_password: PASSWORD }, 'mix_reset'));
    ok = !!b && b.message === 'Please verify the code sent to your email first';
  }
  perfCheck(K.mix_ok, ok, { 'mixed: request answered with a successful body': (v) => v });
  if (currentStage().phase === 'recovery') {
    perfCheck(K.recovery_health, ok, { 'mixed: requests succeed again during the recovery phase': (v) => v });
  }
  think();
}

export const handleSummary = summaryHandler('api-mixed-workload', CASES);
