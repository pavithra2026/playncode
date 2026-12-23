// Test data: course sizes (from backend/seed/*.json) and generators for load-test accounts.
//
// VIRTUAL USERS vs REGISTERED ACCOUNTS: a k6 "virtual user" (VU) is a concurrent simulated client.
// Only the registration / journey / password-reset / payload scripts create real rows in the
// `users` table, always with e-mails  perf-<run>-<vu>-<iter>@playncode.test  so that
// testing/performance/tools/cleanup-perf-users.sql can delete exactly those rows afterwards.
import exec from 'k6/execution';

// Lessons per language (backend/seed/<language>.json). html and css have no coding exercise.
export const COURSES = {
  python: 10, java: 12, c: 7, cpp: 11, javascript: 10, kotlin: 9, php: 10, sql: 8, html: 9, css: 6,
};
export const LANGUAGES = Object.keys(COURSES);
export const CODING_LANGUAGES = LANGUAGES.filter((l) => l !== 'html' && l !== 'css');
export const TOTAL_LESSONS = Object.values(COURSES).reduce((a, b) => a + b, 0); // 92

export const PASSWORD = 'PerfTest#2026';
export const NEW_PASSWORD = 'PerfReset#2026';

/** Unique, recognisable load-test e-mail. Only these rows are removed by the cleanup script. */
export function perfEmail(runId, vu = exec.vu.idInTest, iter = exec.vu.iterationInScenario, tag = '') {
  return `perf-${runId}-${tag}${vu}-${iter}@playncode.test`.toLowerCase();
}

/** Deterministic round-robin pick so short smoke runs still cover every language. */
export function pickLanguage(list = LANGUAGES) {
  const n = exec.scenario.iterationInTest;
  return list[n % list.length];
}

export function pickLesson(language) {
  return 1 + Math.floor(Math.random() * COURSES[language]);
}

export function repeat(ch, n) {
  return new Array(n + 1).join(ch);
}
