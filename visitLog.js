// One anonymous record per landing-page visitor per day: device kind, how long they stayed,
// how far they scrolled and which buttons they pressed. No name, phone, IP or raw user-agent.
import fs from 'node:fs';
import path from 'node:path';

const BOT_UA = /bot|crawl|spider|slurp|headless|facebookexternalhit|lighthouse|preview/i;
const SECTIONS = new Set(['top', 'offer', 'brands', 'faq', 'contact']);
const CLICKS = new Set([
  'line_header', 'line_price', 'line_sticky', 'line_float', 'line_contact', 'line_footer', 'line_other',
  'cta_contact', 'cta_contact_price', 'quiz', 'quiz_price', 'quiz_contact'
]);
const SOURCES = new Set(['facebook', 'google', 'other']);
const thaiDay = (ms) => new Date(ms + 7 * 3_600_000).toISOString().slice(0, 10);

export function describeDevice(ua = '') {
  const s = String(ua);
  const os = /iPhone|iPad|iPod/.test(s) ? 'iOS' : /Android/.test(s) ? 'Android' : /Windows/.test(s) ? 'Windows' : /Mac OS X|Macintosh/.test(s) ? 'Mac' : 'other';
  const device = /iPad|Tablet/.test(s) ? 'tablet' : /Mobile|iPhone|Android/.test(s) ? 'mobile' : 'desktop';
  const app = /FBAN|FBAV|FB_IAB/.test(s) ? 'facebook-app' : /Instagram/.test(s) ? 'instagram-app' : /\bLine\//i.test(s) ? 'line-app' : /GSA\//.test(s) ? 'google-app' : /TikTok|musical_ly|BytedanceWebview/i.test(s) ? 'tiktok-app' : 'browser';
  return { device, os, app };
}

export function createVisitLog({ dataDir, now = () => Date.now() }) {
  const file = path.join(dataDir, 'visits.json');
  let data = null;
  let timer = null;
  const read = () => {
    if (data) return data;
    try { data = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch { data = {}; }
    return data;
  };
  const flush = () => {
    timer = null;
    try { fs.writeFileSync(file, JSON.stringify(data)); } catch (err) { console.error('visit log write failed:', err.message); }
  };

  function record(body, userAgent) {
    if (BOT_UA.test(userAgent || '')) return false;
    const sid = String(body?.sid || '').replace(/[^\w-]/g, '').slice(0, 64);
    if (!sid) return false;
    const t = now();
    const day = thaiDay(t);
    const d = read();
    d[day] ??= {};
    for (const k of Object.keys(d)) if (k < thaiDay(t - 60 * 86_400_000)) delete d[k];
    if (!d[day][sid] && Object.keys(d[day]).length > 5000) return false;
    const rec = d[day][sid] ??= { sid, source: SOURCES.has(body.source) ? body.source : 'other', ...describeDevice(userAgent), first: t, last: t, dwell: 0, scroll: 0, sections: [], clicks: [] };
    rec.last = t;
    rec.dwell = Math.min(7200, Math.max(rec.dwell, Math.round(Number(body.dwell) || 0)));
    rec.scroll = Math.min(100, Math.max(rec.scroll, Math.round(Number(body.scroll) || 0)));
    for (const s of Array.isArray(body.sections) ? body.sections.slice(0, 10) : []) if (SECTIONS.has(s) && !rec.sections.includes(s)) rec.sections.push(s);
    for (const c of Array.isArray(body.clicks) ? body.clicks.slice(0, 20) : []) {
      if (CLICKS.has(c?.k) && rec.clicks.length < 30 && !rec.clicks.some((x) => x.k === c.k && x.dwell === Math.round(Number(c.dwell) || 0))) {
        rec.clicks.push({ k: c.k, dwell: Math.round(Number(c.dwell) || 0) });
      }
    }
    if (!timer) timer = setTimeout(flush, 2000);
    return true;
  }

  const list = (day = thaiDay(now())) => Object.values(read()[day] || {}).sort((a, b) => a.first - b.first)
    .map((r) => ({ ...r, first: new Date(r.first + 7 * 3_600_000).toISOString().slice(11, 16), last: undefined }));

  return { record, list, flush };
}
