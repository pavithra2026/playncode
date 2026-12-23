// Shared configuration for every PlayNCode k6 script.
//
// Environment variables (pass with  k6 run -e NAME=value ...):
//   API_BASE    PlayNCode API root        (default http://localhost:8080/playncode_api)
//   WEB_BASE    website preview root      (default http://localhost:4174)
//   PROFILE     load profile name          (default smoke; see ../../scenarios/profiles.json)
//   RUN_ID      tag used in generated perf-<run>-... e-mail addresses (default: time-based)
//   REPORT_DIR  where handleSummary writes (default testing/performance/reports, relative to cwd)
//   THINK_TIME  seconds of think time between iterations (default 0.5)
//   ALLOW_REMOTE=1  allow a non-local API_BASE / WEB_BASE (refused by default: this suite must
//                   only ever load the owner's own systems)
import exec from 'k6/execution';
import { sleep } from 'k6';

export const API_BASE = (__ENV.API_BASE || 'http://localhost:8080/playncode_api').replace(/\/+$/, '');
export const WEB_BASE = (__ENV.WEB_BASE || 'http://localhost:4174').replace(/\/+$/, '');
export const PROFILE_NAME = (__ENV.PROFILE || 'smoke').toLowerCase();
export const REPORT_DIR = (__ENV.REPORT_DIR || 'testing/performance/reports').replace(/[\\/]+$/, '');
export const THINK_TIME = Number(__ENV.THINK_TIME || 0.5);

const PROFILES = JSON.parse(open('../../scenarios/profiles.json'));
if (!PROFILES[PROFILE_NAME] || PROFILE_NAME.startsWith('_')) {
  throw new Error(`Unknown PROFILE '${PROFILE_NAME}'. Known: ${Object.keys(PROFILES).filter((k) => !k.startsWith('_')).join(', ')}`);
}
export const PROFILE = PROFILES[PROFILE_NAME];

// Safety: refuse to load anything that is not this machine / the CI runner unless explicitly allowed.
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|[a-z0-9-]+\.localhost|[a-z0-9.-]+\.test)(:\d+)?(\/|$)/i;
for (const base of [API_BASE, WEB_BASE]) {
  if (!LOCAL.test(base) && __ENV.ALLOW_REMOTE !== '1') {
    throw new Error(`Refusing to load non-local target ${base}. Set ALLOW_REMOTE=1 only for a system you own.`);
  }
}

/** Parse k6 duration strings like "45s", "1m", "1m30s", "1h". Returns milliseconds. */
export function durationMs(s) {
  let ms = 0;
  const re = /(\d+(?:\.\d+)?)(ms|h|m|s)/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const v = Number(m[1]);
    ms += m[2] === 'h' ? v * 3600000 : m[2] === 'm' ? v * 60000 : m[2] === 's' ? v * 1000 : v;
  }
  return ms;
}

const STAGES = PROFILE.stages.map((st, i) => {
  const prev = i === 0 ? 0 : PROFILE.stages[i - 1].target;
  return { ...st, ms: durationMs(st.duration), level: st.target === prev && st.target > 0 ? String(st.target) : 'ramp' };
});
export const PROFILE_DURATION_MS = STAGES.reduce((a, s) => a + s.ms, 0);

/** k6 scenario definition for the selected profile. */
export function scenario(execName, extra = {}) {
  return Object.assign({
    executor: 'ramping-vus',
    startVUs: 0,
    stages: STAGES.map((s) => ({ duration: s.duration, target: s.target })),
    gracefulRampDown: '10s',
    exec: execName,
  }, extra);
}

/** Current stage of the profile (based on time since the scenario started). */
export function currentStage() {
  const elapsed = Date.now() - exec.scenario.startTime;
  let acc = 0;
  for (const s of STAGES) {
    acc += s.ms;
    if (elapsed < acc) return s;
  }
  return STAGES[STAGES.length - 1];
}

/**
 * Tag every sample of this iteration with the profile phase and the VU level of the current
 * hold stage ("ramp" while ramping). Call at the start of each iteration.
 */
export function tagIteration() {
  const s = currentStage();
  exec.vu.metrics.tags.phase = s.phase;
  exec.vu.metrics.tags.level = s.level;
  exec.vu.metrics.tags.profile = PROFILE_NAME;
}

export function think(seconds = THINK_TIME) {
  if (seconds > 0) sleep(seconds * (0.8 + Math.random() * 0.4));
}

export function runId(data) {
  return (data && data.runId) || __ENV.RUN_ID || 'local';
}

/**
 * Standard setup(): fixes one run id for all VUs and records the start time. `scope` (a short
 * script code) keeps generated e-mails unique when several scripts share one RUN_ID.
 */
export function baseSetup(scope = 'k6') {
  const base = __ENV.RUN_ID || String(Date.now()).slice(-9);
  return { runId: `${base}-${scope}`, startedAt: new Date().toISOString() };
}
