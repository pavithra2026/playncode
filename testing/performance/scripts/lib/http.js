// Request helpers: every request is tagged with an endpoint name (ep) and a kind (read / auth /
// static / ...), records its body size and counts server-side failures (5xx / connection errors).
import http from 'k6/http';
import { check } from 'k6';
import { Counter, Trend } from 'k6/metrics';
import { API_BASE, WEB_BASE } from './config.js';

export const respBytes = new Trend('resp_bytes');        // response body size per request (bytes)
export const serverErrors = new Counter('server_errors'); // HTTP 5xx or no response at all

const FORM = { 'Content-Type': 'application/x-www-form-urlencoded' };

function record(res, ep) {
  respBytes.add(res.body ? res.body.length : 0, { ep });
  if (res.status === 0 || res.status >= 500) serverErrors.add(1, { ep });
  return res;
}

function params(ep, kind, expected, extra = {}) {
  const p = Object.assign({}, extra);
  p.tags = Object.assign({ ep, kind }, extra.tags || {});
  p.responseCallback = http.expectedStatuses(...expected);
  p.headers = Object.assign({}, extra.headers || {});
  return p;
}

/** GET <API_BASE><path>. `expected` = HTTP statuses that are not failures for this call. */
export function apiGet(path, ep, { kind = 'read', expected = [200], ...extra } = {}) {
  return record(http.get(`${API_BASE}${path}`, params(ep, kind, expected, extra)), ep);
}

/** POST form-urlencoded (what the Android app sends). `body` is an object or a raw string. */
export function apiPost(path, body, ep, { kind = 'auth', expected = [200], json = false, ...extra } = {}) {
  const p = params(ep, kind, expected, extra);
  let payload = body;
  if (json) {
    p.headers['Content-Type'] = 'application/json';
    payload = typeof body === 'string' ? body : JSON.stringify(body);
  } else {
    Object.assign(p.headers, FORM);
  }
  return record(http.post(`${API_BASE}${path}`, payload, p), ep);
}

export function webGet(path, ep, { kind = 'static', expected = [200], ...extra } = {}) {
  const url = path.startsWith('http') ? path : `${WEB_BASE}${path}`;
  return record(http.get(url, params(ep, kind, expected, extra)), ep);
}

/** check() whose results are tagged perf:<ID>, so a threshold on checks{perf:<ID>} evaluates it. */
export function perfCheck(id, value, assertions) {
  return id ? check(value, assertions, { perf: id }) : check(value, assertions);
}

export function json(res) {
  try { return res.json(); } catch (e) { return null; }
}

export function urlencode(obj) {
  return Object.keys(obj).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(obj[k])}`).join('&');
}
