// Turns a script's CASES list (catalog IDs PERF-xxx) into k6 thresholds, and turns the end-of-test
// summary into JUnit XML + JSON + Markdown reports in which every PERF case passes or fails on the
// real threshold result.
//
// Case kinds
//   threshold (default)  { id, name, metric, expr, profiles }   -> k6 threshold  metric: [expr]
//                        checks are expressed the same way: metric "checks{perf:PERF-xxx}", expr "rate>0.99"
//   compare              { id, name, kind:"compare", a, b, stat, factor, profiles }
//                        passes when  stat(a) <= factor * stat(b)   (computed in handleSummary)
// `profiles` lists the load profiles a case is evaluated in ("*" = all). In any other profile the
// case is reported as <skipped> in JUnit - it is never reported as passed without being measured.
import { PROFILE, PROFILE_NAME, REPORT_DIR, API_BASE, WEB_BASE } from './config.js';

const TREND_STATS = ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)', 'count'];

/**
 * Map of case key -> case id, so script logic can tag checks without hard-coding IDs.
 * A key without a catalog case yields undefined; perfCheck then records an untagged check
 * (still counted in the global `checks` rate).
 */
export function keyed(cases) {
  const map = {};
  for (const c of cases) if (c.key) map[c.key] = c.id;
  return map;
}

export function applies(c) {
  return c.profiles.includes('*') || c.profiles.includes(PROFILE_NAME);
}

function add(th, metric, expr) {
  th[metric] = th[metric] || [];
  if (!th[metric].some((e) => (typeof e === 'string' ? e : e.threshold) === expr)) th[metric].push(expr);
}

/**
 * k6 options for a script.
 * @param cases      the script's CASES
 * @param scenarios  k6 scenarios object
 * @param endpoints  endpoint tags (ep) to report per-endpoint latency / errors / throughput for
 */
export function buildOptions(cases, scenarios, endpoints = [], extra = {}) {
  const th = {};
  for (const c of cases) {
    if (!applies(c)) continue;
    if (c.kind === 'compare') {
      add(th, c.a, 'max>=0');
      add(th, c.b, 'max>=0');
    } else {
      add(th, c.metric, c.expr);
    }
  }
  // Per-endpoint reporting sub-metrics (always-true expressions: they only make k6 keep the numbers).
  for (const ep of endpoints) {
    add(th, `http_req_duration{ep:${ep}}`, 'max>=0');
    add(th, `http_req_failed{ep:${ep}}`, 'rate>=0');
    add(th, `http_reqs{ep:${ep}}`, 'count>=0');
    add(th, `resp_bytes{ep:${ep}}`, 'max>=0');
  }
  // Safety brake for a shared laptop: stop the run if the server is clearly collapsing.
  th.http_req_failed = th.http_req_failed || [];
  th.http_req_failed.push({ threshold: `rate<${PROFILE.abortOnErrorRate || 0.5}`, abortOnFail: true, delayAbortEval: '20s' });
  return Object.assign({
    scenarios,
    thresholds: th,
    summaryTrendStats: TREND_STATS,
    setupTimeout: '180s',
    teardownTimeout: '120s',
    userAgent: 'PlayNCode-perf-tests/k6',
    tags: { suite: 'playncode-perf' },
  }, extra);
}

// ---------------------------------------------------------------------------------------------
function statOf(expr) {
  const m = /^\s*([a-z]+(?:\(\d+(?:\.\d+)?\))?)\s*(<=|>=|<|>|==|!=)\s*(-?[\d.]+)/.exec(expr);
  return m ? m[1] : null;
}

function samples(m) {
  if (!m) return 0;
  if (m.type === 'trend') return m.values.count || 0;
  if (m.type === 'rate') return (m.values.passes || 0) + (m.values.fails || 0);
  return Infinity; // counters/gauges: a zero count is a valid measurement (e.g. server_errors count<1)
}

function fmt(v, metricName) {
  if (v === undefined || v === null || Number.isNaN(v)) return 'n/a';
  if (/^(http_req_(?!failed)|iteration_duration|journey_ms|returning_ms|page_load_ms|batch_ms|sweep_ms)/.test(metricName)) return `${v.toFixed(1)} ms`;
  if (/^(http_req_failed|checks)/.test(metricName)) return `${(v * 100).toFixed(2)} %`;
  if (Math.abs(v) >= 100) return v.toFixed(0);
  return Number(v.toFixed(3)).toString();
}

export function evaluate(c, data) {
  const base = { id: c.id, name: c.name, profiles: c.profiles };
  if (!applies(c)) {
    return Object.assign(base, { status: 'skipped', message: `not evaluated in profile '${PROFILE_NAME}' (runs in: ${c.profiles.join(', ')})` });
  }
  if (c.kind === 'compare') {
    const a = data.metrics[c.a];
    const b = data.metrics[c.b];
    if (!samples(a) || !samples(b)) return Object.assign(base, { status: 'skipped', message: 'no samples collected for one side of the comparison' });
    const va = a.values[c.stat];
    const vb = b.values[c.stat];
    const ratio = vb > 0 ? va / vb : Infinity;
    const ok = ratio <= c.factor;
    return Object.assign(base, {
      status: ok ? 'passed' : 'failed',
      criterion: `${c.stat}(${c.a}) <= ${c.factor} x ${c.stat}(${c.b})`,
      actual: `${fmt(va, c.a)} vs ${fmt(vb, c.b)} (ratio ${ratio.toFixed(2)})`,
      message: ok ? '' : `ratio ${ratio.toFixed(2)} exceeds ${c.factor}`,
    });
  }
  const m = data.metrics[c.metric];
  if (!m) return Object.assign(base, { status: 'skipped', message: `metric ${c.metric} was not collected` });
  if (!samples(m)) return Object.assign(base, { status: 'skipped', message: `no samples for ${c.metric} in this run` });
  const stat = statOf(c.expr);
  const value = stat ? m.values[stat] : undefined;
  const t = m.thresholds && m.thresholds[c.expr];
  const ok = t ? t.ok : false;
  // For http_req_failed a "pass" sample is a FAILED request, so word it explicitly.
  const extraInfo = m.type === 'rate'
    ? (/^http_req_failed/.test(c.metric)
      ? ` (${m.values.passes} failed of ${m.values.passes + m.values.fails} requests)`
      : ` (${m.values.passes} pass / ${m.values.fails} fail)`)
    : m.type === 'trend' ? ` (n=${m.values.count})` : '';
  return Object.assign(base, {
    status: ok ? 'passed' : 'failed',
    criterion: `${c.metric} ${c.expr}`,
    actual: `${stat}=${fmt(value, c.metric)}${extraInfo}`,
    message: ok ? '' : `threshold ${c.expr} not met: ${stat}=${fmt(value, c.metric)}`,
  });
}

function esc(s) {
  return String(s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function junit(script, results, seconds) {
  const f = results.filter((r) => r.status === 'failed').length;
  const s = results.filter((r) => r.status === 'skipped').length;
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<testsuites name="playncode-performance" tests="${results.length}" failures="${f}" skipped="${s}" time="${seconds.toFixed(1)}">`,
    `  <testsuite name="perf.${esc(script)}.${PROFILE_NAME}" tests="${results.length}" failures="${f}" skipped="${s}" errors="0" time="${seconds.toFixed(1)}" timestamp="${new Date().toISOString()}">`,
    `    <properties><property name="profile" value="${PROFILE_NAME}"/><property name="api_base" value="${esc(API_BASE)}"/><property name="web_base" value="${esc(WEB_BASE)}"/></properties>`,
  ];
  for (const r of results) {
    lines.push(`    <testcase classname="perf.${esc(script)}" name="${esc(r.name)}" time="0">`);
    if (r.status === 'failed') lines.push(`      <failure message="${esc(r.message)}">${esc(`${r.criterion}\nactual: ${r.actual}`)}</failure>`);
    if (r.status === 'skipped') lines.push(`      <skipped message="${esc(r.message)}"/>`);
    if (r.status === 'passed') lines.push(`      <system-out>${esc(`${r.criterion} | actual: ${r.actual}`)}</system-out>`);
    lines.push('    </testcase>');
  }
  lines.push('  </testsuite>', '</testsuites>', '');
  return lines.join('\n');
}

function endpointRows(data) {
  const rows = [];
  for (const key of Object.keys(data.metrics).sort()) {
    const m = /^http_req_duration\{ep:([^}]+)\}$/.exec(key);
    if (!m) continue;
    const ep = m[1];
    const d = data.metrics[key].values;
    if (!d.count) continue;
    const failed = data.metrics[`http_req_failed{ep:${ep}}`];
    const reqs = data.metrics[`http_reqs{ep:${ep}}`];
    const bytes = data.metrics[`resp_bytes{ep:${ep}}`];
    rows.push({
      ep, count: d.count, avg: d.avg, p50: d.med, p90: d['p(90)'], p95: d['p(95)'], p99: d['p(99)'], max: d.max,
      rps: reqs ? reqs.values.rate : null,
      errorRate: failed ? failed.values.rate : null,
      avgBytes: bytes ? bytes.values.avg : null,
    });
  }
  return rows;
}

function overall(data) {
  const v = (k, s) => (data.metrics[k] ? data.metrics[k].values[s] : null);
  return {
    durationSec: data.state.testRunDurationMs / 1000,
    requests: v('http_reqs', 'count'),
    rps: v('http_reqs', 'rate'),
    errorRate: v('http_req_failed', 'rate'),
    checksRate: v('checks', 'rate'),
    p50: v('http_req_duration', 'med'),
    p95: v('http_req_duration', 'p(95)'),
    p99: v('http_req_duration', 'p(99)'),
    iterations: v('iterations', 'count'),
    vusMax: v('vus_max', 'value') || v('vus_max', 'max'),
    dataReceivedBytes: v('data_received', 'count'),
    serverErrors: v('server_errors', 'count') || 0,
  };
}

function n(v, d = 1) {
  return v === null || v === undefined ? 'n/a' : Number(v).toFixed(d);
}

function markdown(script, results, ov, eps) {
  const c = (st) => results.filter((r) => r.status === st).length;
  const out = [
    `# ${script} - profile \`${PROFILE_NAME}\``,
    '',
    `Generated ${new Date().toISOString()} by k6 handleSummary. API ${API_BASE}, website ${WEB_BASE}.`,
    `Profile: ${PROFILE.description}`,
    '',
    `| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |`,
    `|---|---|---|---|---|---|---|---|---|---|`,
    `| ${n(ov.durationSec)} s | ${ov.requests} | ${n(ov.rps, 2)} | ${n(ov.errorRate * 100, 2)} % | ${ov.checksRate === null ? 'n/a' : n(ov.checksRate * 100, 2) + ' %'} | ${n(ov.p50)} ms | ${n(ov.p95)} ms | ${n(ov.p99)} ms | ${ov.vusMax} | ${ov.serverErrors} |`,
    '',
    '## Per endpoint',
    '',
    '| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |',
    '|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const r of eps) {
    out.push(`| ${r.ep} | ${r.count} | ${n(r.rps, 2)} | ${n(r.p50)} | ${n(r.p90)} | ${n(r.p95)} | ${n(r.p99)} | ${n(r.max)} | ${r.errorRate === null ? 'n/a' : n(r.errorRate * 100, 2) + ' %'} | ${n(r.avgBytes, 0)} |`);
  }
  out.push('', `## Catalog cases: ${c('passed')} passed, ${c('failed')} failed, ${c('skipped')} skipped`, '',
    '| Case | Result | Criterion | Actual |', '|---|---|---|---|');
  for (const r of results) {
    out.push(`| ${r.name.replace(/\|/g, '/')} | ${r.status.toUpperCase()} | ${(r.criterion || r.message || '').replace(/\|/g, '/')} | ${(r.actual || (r.status === 'skipped' ? r.message : '')).replace(/\|/g, '/')} |`);
  }
  out.push('');
  return out.join('\n');
}

/** Returns a handleSummary(data) implementation for a script. */
export function summaryHandler(script, cases) {
  return function handleSummary(data) {
    const results = cases.map((c) => evaluate(c, data));
    const ov = overall(data);
    const eps = endpointRows(data);
    const base = `${REPORT_DIR}/${script}-${PROFILE_NAME}`;
    const f = results.filter((r) => r.status === 'failed');
    const p = results.filter((r) => r.status === 'passed').length;
    const s = results.filter((r) => r.status === 'skipped').length;
    const text = [
      '',
      `== ${script} [profile ${PROFILE_NAME}] ${n(ov.durationSec)} s, ${ov.requests} requests, ${n(ov.rps, 2)} req/s, error rate ${n(ov.errorRate * 100, 2)} %, p95 ${n(ov.p95)} ms`,
      ...eps.map((r) => `   ${r.ep.padEnd(26)} n=${String(r.count).padStart(6)}  p50=${n(r.p50).padStart(8)}  p95=${n(r.p95).padStart(8)}  p99=${n(r.p99).padStart(8)} ms  err=${n((r.errorRate || 0) * 100, 2)}%`),
      `   catalog cases: ${p} passed, ${f.length} failed, ${s} skipped`,
      ...f.map((r) => `   FAILED ${r.name}: ${r.message}`),
      '',
    ].join('\n');
    return {
      stdout: text,
      [`${REPORT_DIR}/junit-${script}-${PROFILE_NAME}.xml`]: junit(script, results, ov.durationSec),
      [`${base}-summary.json`]: JSON.stringify({ script, profile: PROFILE_NAME, apiBase: API_BASE, webBase: WEB_BASE, generatedAt: new Date().toISOString(), overall: ov, endpoints: eps, cases: results, metrics: data.metrics }, null, 1),
      [`${base}.md`]: markdown(script, results, ov, eps),
    };
  };
}
