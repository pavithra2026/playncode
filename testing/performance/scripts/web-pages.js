// Workload: website page response. Loads the built site the way a browser does: index.html, then
// (in parallel) the CSS and JS bundles, the latin web fonts, the images referenced by the bundle,
// and the icons. Asset names are hashed by Vite, so setup() discovers them from the live HTML/CSS/JS.
// Target: the static production build served by `npm --prefix website run preview -- --port 4174`.
// Run:  k6 run -e PROFILE=smoke -e WEB_BASE=http://localhost:4174 testing/performance/scripts/web-pages.js
import http from 'k6/http';
import { Trend } from 'k6/metrics';
import { scenario, tagIteration, think, baseSetup, WEB_BASE } from './lib/config.js';
import { buildOptions, summaryHandler, keyed } from './lib/cases.js';
import { webGet, perfCheck, respBytes, serverErrors } from './lib/http.js';

// @cases-begin
export const CASES = [
  {"id": "PERF-155", "key": "w_p50", "name": "PERF-155 index.html p50 < 50 ms (smoke)", "metric": "http_req_duration{ep:web_html}", "expr": "med<50", "profiles": ["smoke"], "module": "Website pages", "type": "Page response time", "priority": "High", "severity": "Major", "scenario": "Median response time of the website's index.html from the static preview server"},
  {"id": "PERF-156", "key": "w_p95", "name": "PERF-156 index.html p95 < 200 ms (smoke)", "metric": "http_req_duration{ep:web_html}", "expr": "p(95)<200", "profiles": ["smoke"], "module": "Website pages", "type": "Page response time", "priority": "High", "severity": "Major", "scenario": "95th percentile response time of index.html at smoke load"},
  {"id": "PERF-157", "key": "w_p99", "name": "PERF-157 index.html p99 < 500 ms (smoke)", "metric": "http_req_duration{ep:web_html}", "expr": "p(99)<500", "profiles": ["smoke"], "module": "Website pages", "type": "Page response time", "priority": "Medium", "severity": "Major", "scenario": "99th percentile response time of index.html at smoke load"},
  {"id": "PERF-158", "key": "web_html_ok", "name": "PERF-158 index.html served with title and #root under load", "metric": "checks{perf:PERF-158}", "expr": "rate>0.99", "profiles": ["*"], "module": "Website pages", "type": "Functional under load", "priority": "High", "severity": "Critical", "scenario": "index.html keeps returning 200 with the PlayNCode title and React root under load"},
  {"id": "PERF-159", "key": "w_js", "name": "PERF-159 JS bundle p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:web_js}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Website pages", "type": "Asset response time", "priority": "Medium", "severity": "Major", "scenario": "Main JavaScript bundle response time p95 at smoke load"},
  {"id": "PERF-160", "key": "w_css", "name": "PERF-160 CSS bundle p95 < 200 ms (smoke)", "metric": "http_req_duration{ep:web_css}", "expr": "p(95)<200", "profiles": ["smoke"], "module": "Website pages", "type": "Asset response time", "priority": "Medium", "severity": "Major", "scenario": "CSS bundle response time p95 at smoke load"},
  {"id": "PERF-161", "key": "w_img", "name": "PERF-161 WebP images p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:web_image}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Website pages", "type": "Asset response time", "priority": "Medium", "severity": "Major", "scenario": "Screenshot / mascot WebP images response time p95 at smoke load"},
  {"id": "PERF-162", "key": "w_font", "name": "PERF-162 latin web fonts p95 < 300 ms (smoke)", "metric": "http_req_duration{ep:web_font}", "expr": "p(95)<300", "profiles": ["smoke"], "module": "Website pages", "type": "Asset response time", "priority": "Low", "severity": "Minor", "scenario": "woff2 web font (latin subsets) response time p95 at smoke load"},
  {"id": "PERF-163", "key": "w_icon", "name": "PERF-163 favicon / touch icons p95 < 200 ms (smoke)", "metric": "http_req_duration{ep:web_icon}", "expr": "p(95)<200", "profiles": ["smoke"], "module": "Website pages", "type": "Asset response time", "priority": "Low", "severity": "Minor", "scenario": "favicon.ico and apple-touch-icon response time p95 at smoke load"},
  {"id": "PERF-164", "key": "w_page", "name": "PERF-164 full page load (HTML + all assets) p95 < 1500 ms (smoke)", "metric": "page_load_ms", "expr": "p(95)<1500", "profiles": ["smoke"], "module": "Website pages", "type": "Page response time", "priority": "High", "severity": "Critical", "scenario": "Browser-like full page load: index.html then all CSS/JS/fonts/images/icons in parallel (6 per host)"},
  {"id": "PERF-165", "key": "web_assets_ok", "name": "PERF-165 all page assets load with 200 under load", "metric": "checks{perf:PERF-165}", "expr": "rate>0.99", "profiles": ["*"], "module": "Website pages", "type": "Functional under load", "priority": "High", "severity": "Critical", "scenario": "Every asset referenced by the page keeps loading with 200 under load"},
  {"id": "PERF-166", "key": "w_weight", "name": "PERF-166 total page weight < 2.5 MB", "metric": "page_bytes", "expr": "max<2621440", "profiles": ["*"], "module": "Website pages", "type": "Payload size", "priority": "Medium", "severity": "Major", "scenario": "Total uncompressed bytes of one full page load stays under 2.5 MB"},
  {"id": "PERF-167", "key": "w_js_size", "name": "PERF-167 main JS bundle < 600 KB", "metric": "js_bytes", "expr": "max<614400", "profiles": ["*"], "module": "Website pages", "type": "Payload size", "priority": "Low", "severity": "Minor", "scenario": "Size of the main JavaScript bundle stays under 600 KB uncompressed"},
  {"id": "PERF-168", "key": "w_spa", "name": "PERF-168 deep-link /learn p95 < 200 ms (smoke)", "metric": "http_req_duration{ep:web_spa_route}", "expr": "p(95)<200", "profiles": ["smoke"], "module": "Website pages", "type": "Page response time", "priority": "Low", "severity": "Minor", "scenario": "Deep link /learn served via SPA fallback to index.html p95 at smoke load"},
  {"id": "PERF-169", "key": "web_spa_route", "name": "PERF-169 deep link falls back to index.html under load", "metric": "checks{perf:PERF-169}", "expr": "rate>0.99", "profiles": ["*"], "module": "Website pages", "type": "Functional under load", "priority": "Low", "severity": "Minor", "scenario": "Deep link /learn keeps returning the app shell (200) under load"},
  {"id": "PERF-170", "key": "web_content_types", "name": "PERF-170 assets served with correct Content-Type", "metric": "checks{perf:PERF-170}", "expr": "rate>0.99", "profiles": ["*"], "module": "Website pages", "type": "Functional under load", "priority": "Medium", "severity": "Major", "scenario": "JS, CSS and fonts keep their correct Content-Type under load (required for browsers to use them)"},
  {"id": "PERF-171", "key": "w_err", "name": "PERF-171 website error rate < 1 % (smoke)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["smoke"], "module": "Website pages", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of all page and asset requests at smoke load"},
  {"id": "PERF-172", "key": "w_rps", "name": "PERF-172 website throughput >= 10 req/s (smoke)", "metric": "http_reqs", "expr": "rate>=10", "profiles": ["smoke"], "module": "Website pages", "type": "Throughput", "priority": "Low", "severity": "Minor", "scenario": "Page + asset requests per second served at smoke load"},
  {"id": "PERF-173", "key": "w_load_page", "name": "PERF-173 full page load p95 < 3000 ms (load)", "metric": "page_load_ms", "expr": "p(95)<3000", "profiles": ["load"], "module": "Website pages", "type": "Load", "priority": "High", "severity": "Major", "scenario": "Full page load p95 under the light load profile (10 -> 20 VUs)"},
  {"id": "PERF-174", "key": "w_load_html", "name": "PERF-174 index.html p95 < 500 ms (load)", "metric": "http_req_duration{ep:web_html}", "expr": "p(95)<500", "profiles": ["load"], "module": "Website pages", "type": "Load", "priority": "Medium", "severity": "Major", "scenario": "index.html p95 under the light load profile"},
  {"id": "PERF-175", "key": "w_load_err", "name": "PERF-175 website error rate < 1 % (load)", "metric": "http_req_failed", "expr": "rate<0.01", "profiles": ["load"], "module": "Website pages", "type": "Error rate", "priority": "High", "severity": "Critical", "scenario": "HTTP error rate of page and asset requests under the light load profile"},
  {"id": "PERF-176", "key": "w_load_rps", "name": "PERF-176 website throughput >= 50 req/s (load)", "metric": "http_reqs", "expr": "rate>=50", "profiles": ["load"], "module": "Website pages", "type": "Throughput", "priority": "Medium", "severity": "Major", "scenario": "Page + asset requests per second under the light load profile"},
  {"id": "PERF-177", "key": "w_ttfb", "name": "PERF-177 index.html TTFB p95 < 100 ms (smoke)", "metric": "http_req_waiting{ep:web_html}", "expr": "p(95)<100", "profiles": ["smoke"], "module": "Website pages", "type": "Page response time", "priority": "Medium", "severity": "Major", "scenario": "Time to first byte of index.html at smoke load"},
  {"id": "PERF-178", "key": "w_blocked", "name": "PERF-178 asset requests wait < 50 ms for a connection (p95, smoke)", "metric": "http_req_blocked{kind:static}", "expr": "p(95)<50", "profiles": ["smoke"], "module": "Website pages", "type": "Connection handling", "priority": "Low", "severity": "Minor", "scenario": "Time requests spend waiting for a free connection slot with 6 parallel connections per host"},
  {"id": "PERF-179", "key": "web_cache_headers", "name": "PERF-179 assets carry cache validators", "metric": "checks{perf:PERF-179}", "expr": "rate>0.99", "profiles": ["*"], "module": "Website pages", "type": "Caching", "priority": "Low", "severity": "Minor", "scenario": "Every asset response carries ETag, Last-Modified or Cache-Control so browsers can revalidate instead of re-downloading"},
];
// @cases-end
const K = keyed(CASES);

const pageLoadMs = new Trend('page_load_ms', true); // html + all assets (parallel, browser-like)
const pageBytes = new Trend('page_bytes');           // total bytes of one full page load
const jsBytes = new Trend('js_bytes');               // size of the main JS bundle

export const options = buildOptions(CASES, { web: scenario('run') },
  ['web_html', 'web_js', 'web_css', 'web_font', 'web_image', 'web_icon', 'web_spa_route'],
  { batchPerHost: 6 }); // browsers open ~6 connections per host

function uniq(a) { return [...new Set(a)]; }

export function setup() {
  const d = baseSetup('web');
  const html = http.get(`${WEB_BASE}/`, { tags: { ep: 'setup' } });
  if (html.status !== 200) throw new Error(`setup: website not reachable at ${WEB_BASE} (HTTP ${html.status}). Start: npm --prefix website run preview -- --port 4174`);
  const body = html.body;
  const js = uniq([...body.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]));
  const css = uniq([...body.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((m) => m[1]));
  const icons = uniq([...body.matchAll(/<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]+href="([^"]+)"/g)].map((m) => m[1]));
  let fonts = [];
  for (const c of css) {
    const r = http.get(`${WEB_BASE}${c}`, { tags: { ep: 'setup' } });
    fonts = fonts.concat([...r.body.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => m[1].replace(/["']/g, '')));
  }
  // A browser only downloads the unicode-range subsets it needs: latin for this English site.
  fonts = uniq(fonts).filter((f) => /-latin-wght/.test(f)).map((f) => (f.startsWith('/') ? f : `/assets/${f.replace(/^\.\//, '')}`));
  let images = [];
  for (const j of js) {
    const r = http.get(`${WEB_BASE}${j}`, { tags: { ep: 'setup' } });
    images = images.concat([...r.body.matchAll(/["'`](\/assets\/[^"'`]+\.(?:webp|png|jpg|svg))["'`]/g)].map((m) => m[1]));
  }
  d.assets = { js, css, icons, fonts: uniq(fonts), images: uniq(images) };
  console.log(`web-pages: discovered ${js.length} js, ${css.length} css, ${d.assets.fonts.length} fonts, ${d.assets.images.length} images, ${icons.length} icons`);
  return d;
}

function req(path, ep) {
  return { method: 'GET', url: `${WEB_BASE}${path}`, params: { tags: { ep, kind: 'static' }, responseCallback: http.expectedStatuses(200) } };
}

export function run(d) {
  tagIteration();
  const a = d.assets;
  const start = Date.now();
  const html = webGet('/', 'web_html');
  perfCheck(K.web_html_ok, html, {
    'web: index.html is 200 with title and #root': (r) => r.status === 200 && r.body.includes('<title>PlayNCode') && r.body.includes('<div id="root">'),
  });
  const batch = [].concat(
    a.css.map((p) => req(p, 'web_css')), a.js.map((p) => req(p, 'web_js')), a.fonts.map((p) => req(p, 'web_font')),
    a.images.map((p) => req(p, 'web_image')), a.icons.map((p) => req(p, 'web_icon')));
  const rs = http.batch(batch);
  pageLoadMs.add(Date.now() - start);
  let bytes = html.body.length;
  let allOk = true;
  let typesOk = true;
  let cacheOk = true;
  rs.forEach((r, i) => {
    const ep = batch[i].params.tags.ep;
    const len = r.body ? r.body.length : 0;
    bytes += len;
    respBytes.add(len, { ep });
    if (r.status === 0 || r.status >= 500) serverErrors.add(1, { ep });
    if (r.status !== 200) allOk = false;
    const ct = String(r.headers['Content-Type'] || '');
    if (ep === 'web_js' && !/javascript/.test(ct)) typesOk = false;
    if (ep === 'web_css' && !/text\/css/.test(ct)) typesOk = false;
    if (ep === 'web_font' && !/font|woff2|octet-stream/.test(ct)) typesOk = false;
    if (!(r.headers.Etag || r.headers.ETag || r.headers['Last-Modified'] || r.headers['Cache-Control'])) cacheOk = false;
    if (ep === 'web_js') jsBytes.add(len);
  });
  pageBytes.add(bytes);
  perfCheck(K.web_assets_ok, allOk, { 'web: every CSS/JS/font/image/icon asset loads with 200': (v) => v });
  perfCheck(K.web_content_types, typesOk, { 'web: assets served with correct Content-Type': (v) => v });
  perfCheck(K.web_cache_headers, cacheOk, { 'web: assets carry a cache validator (ETag/Last-Modified/Cache-Control)': (v) => v });
  think(0.5);

  const spa = webGet('/learn', 'web_spa_route');
  perfCheck(K.web_spa_route, spa, { 'web: deep link /learn falls back to index.html (200)': (r) => r.status === 200 && r.body.includes('<div id="root">') });
  think();
}

export const handleSummary = summaryHandler('web-pages', CASES);
