// TORI's daily ad report, sent to LINE as a card.
// Spend comes from Meta (read-only token) and Google Ads (a script in the account posts it here).
// Visits, LINE presses and quiz starts are counted by this server; contact forms come from the saved leads.
// Nothing is sent until REPORT_LINE_TOKEN is set and a group has typed the binding code.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { adSource } from './src/adSource.js';

const env = (k) => String(process.env[k] || '').trim();
const DAY = 86_400_000;
const STEPS = { lp_visit: 'visit', lp_line: 'line', lp_quiz: 'quiz', click_contact: 'line' };
const BOT_UA = /bot|crawl|spider|slurp|headless|facebookexternalhit|lighthouse|preview/i;
const SOURCES = ['facebook', 'google', 'other'];

export const thaiDay = (ms = Date.now()) => new Date(ms + 7 * 3_600_000).toISOString().slice(0, 10);
const addDays = (day, n) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a, b) => { const out = []; for (let d = a; d <= b; d = addDays(d, 1)) out.push(d); return out; };
const safeEqual = (a, b) => {
  const [x, y] = [a, b].map((s) => crypto.createHash('sha256').update(String(s)).digest());
  return crypto.timingSafeEqual(x, y);
};

export function createAdReport({ dataDir, readLeads, fetchImpl = fetch, now = () => Date.now() }) {
  const file = path.join(dataDir, 'ad_report.json');
  const seen = new Set();
  let seenDay = '';
  let metaCache = null;
  let sending = false;

  function read() {
    try {
      const d = JSON.parse(fs.readFileSync(file, 'utf8'));
      return { web: {}, google: {}, terms: {}, line: {}, ...d };
    } catch {
      return { web: {}, google: {}, terms: {}, line: {} };
    }
  }
  function write(d) {
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(d), 'utf8');
    fs.renameSync(tmp, file);
  }

  // ---- counting ----
  function count({ sid, step, source, userAgent }) {
    const key = STEPS[step];
    if (!key || BOT_UA.test(userAgent || '')) return;
    const id = String(sid || '').replace(/[^\w-]/g, '').slice(0, 64);
    if (!id) return;
    const day = thaiDay(now());
    if (day !== seenDay) { seen.clear(); seenDay = day; }
    const once = `${id}:${key}`; // one person counts once a day per step
    if (seen.has(once) || seen.size > 50_000) return;
    seen.add(once);
    const d = read();
    const src = SOURCES.includes(source) ? source : 'other';
    d.web[day] ??= {};
    d.web[day][src] ??= {};
    d.web[day][src][key] = (d.web[day][src][key] || 0) + 1;
    for (const k of Object.keys(d.web)) if (k < addDays(day, -400)) delete d.web[k];
    write(d);
  }

  // ---- Google Ads: rows posted by google-ads-script.js ----
  function saveGoogle(key, body) {
    if (!env('REPORT_GOOGLE_KEY') || !safeEqual(key, env('REPORT_GOOGLE_KEY'))) return false;
    const days = {};
    for (const r of (Array.isArray(body?.rows) ? body.rows : []).slice(0, 5000)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r?.date)) continue;
      (days[r.date] ??= []).push({
        name: String(r.campaign || '').slice(0, 120),
        spend: Number(r.cost) || 0,
        clicks: Number(r.clicks) || 0,
        impressions: Number(r.impressions) || 0
      });
    }
    const d = read();
    // The script says which days it covers, so a day with no ads is stored as a real zero.
    if (/^\d{4}-\d{2}-\d{2}$/.test(body?.from) && /^\d{4}-\d{2}-\d{2}$/.test(body?.to) && body.from <= body.to && Date.parse(body.to) - Date.parse(body.from) <= 62 * DAY) {
      for (const day of daysBetween(body.from, body.to)) d.google[day] = days[day] || [];
    }
    // Search terms: the script says which days it covers, so a day with no clicks is stored as empty.
    if (/^\d{4}-\d{2}-\d{2}$/.test(body?.termsFrom) && body.termsFrom <= body.to && Date.parse(body.to) - Date.parse(body.termsFrom) <= 31 * DAY) {
      const byDay = {};
      for (const r of (Array.isArray(body.terms) ? body.terms : []).slice(0, 5000)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(r?.date) || !r.term) continue;
        (byDay[r.date] ??= []).push({ term: String(r.term).slice(0, 100), campaign: String(r.campaign || '').slice(0, 120), spend: Number(r.cost) || 0, clicks: Number(r.clicks) || 0, conversions: Number(r.conversions) || 0 });
      }
      d.terms ??= {};
      for (const day of daysBetween(body.termsFrom, body.to)) d.terms[day] = (byDay[day] || []).sort((a, b) => b.spend - a.spend).slice(0, 100);
    }
    for (const k of Object.keys(d.google)) if (k < addDays(thaiDay(now()), -400)) delete d.google[k];
    for (const k of Object.keys(d.terms || {})) if (k < addDays(thaiDay(now()), -60)) delete d.terms[k];
    d.googleAt = now();
    write(d);
    return true;
  }

  function googleRange(d, from, to) {
    const days = daysBetween(from, to).filter((x) => d.google[x]);
    if (!days.length) return null;
    const byName = {};
    for (const day of days) for (const r of d.google[day]) {
      const c = (byName[r.name] ??= { name: r.name, source: 'google', spend: 0, clicks: 0, impressions: 0 });
      c.spend += r.spend; c.clicks += r.clicks; c.impressions += r.impressions;
    }
    const campaigns = Object.values(byName);
    const sum = (k) => campaigns.reduce((a, c) => a + c[k], 0);
    return { spend: sum('spend'), clicks: sum('clicks'), impressions: sum('impressions'), campaigns, days: days.length };
  }

  // ---- Meta: read only ----
  async function metaRange(from, to) {
    const account = env('META_AD_ACCOUNT_ID').replace(/^act_/, '');
    const rows = [];
    const q = new URLSearchParams({
      level: 'campaign', limit: '200',
      fields: 'campaign_name,spend,impressions,inline_link_clicks',
      time_range: JSON.stringify({ since: from, until: to })
    });
    const only = env('META_CAMPAIGN_CONTAINS');
    if (only) q.set('filtering', JSON.stringify([{ field: 'campaign.name', operator: 'CONTAIN', value: only }]));
    let after = '';
    for (let page = 0; page < 10; page += 1) {
      if (after) q.set('after', after);
      const res = await fetchImpl(`https://graph.facebook.com/${env('META_API_VERSION') || 'v25.0'}/act_${account}/insights?${q}`, {
        headers: { Authorization: `Bearer ${env('META_ADS_TOKEN')}` }, signal: AbortSignal.timeout(20_000)
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error('meta ' + (data.error?.code || res.status));
      rows.push(...(data.data || []));
      after = data.paging?.next ? data.paging?.cursors?.after : '';
      if (!after) break;
    }
    const campaigns = rows.map((r) => ({
      name: r.campaign_name, source: 'facebook', spend: Number(r.spend) || 0,
      clicks: Number(r.inline_link_clicks) || 0, impressions: Number(r.impressions) || 0
    }));
    const sum = (k) => campaigns.reduce((a, c) => a + c[k], 0);
    return { spend: sum('spend'), clicks: sum('clicks'), impressions: sum('impressions'), campaigns, days: daysBetween(from, to).length };
  }

  async function meta(ranges) {
    if (!env('META_ADS_TOKEN') || !env('META_AD_ACCOUNT_ID')) return { state: 'off' };
    const key = JSON.stringify(ranges);
    if (metaCache?.key === key && now() - metaCache.at < 10 * 60_000) return metaCache.value;
    try {
      const [day, week, month] = await Promise.all(ranges.map(([a, b]) => metaRange(a, b)));
      metaCache = { key, at: now(), value: { state: 'ok', day, week, month } };
      return metaCache.value;
    } catch (err) {
      console.error('[report] Meta read failed:', err.message);
      return { state: 'error' };
    }
  }

  // ---- numbers for the card ----
  function webRange(d, leads, from, to) {
    const out = Object.fromEntries(SOURCES.map((s) => [s, { visit: 0, line: 0, quiz: 0, form: 0, quizLead: 0 }]));
    const counted = daysBetween(from, to).filter((x) => d.web[x]);
    for (const day of counted) for (const s of SOURCES) for (const [k, n] of Object.entries(d.web[day][s] || {})) out[s][k] += n;
    for (const l of leads) {
      const day = thaiDay(l.createdAtMs || 0);
      if (day < from || day > to || /ทดสอบ|test/i.test(l.name || '')) continue;
      out[adSource(l.utm)][l.kind === 'contact' ? 'form' : 'quizLead'] += 1;
    }
    const total = {};
    for (const k of Object.keys(out.other)) total[k] = SOURCES.reduce((a, s) => a + out[s][k], 0);
    return { ...out, total, days: counted.length };
  }

  // Terms for one day, merged across campaigns (same words in two campaigns count once).
  function termsFor(d, day) {
    const list = d.terms?.[day];
    if (!list) return null;
    const by = {};
    for (const x of list) {
      const t = (by[x.term] ??= { term: x.term, spend: 0, clicks: 0, conversions: 0 });
      t.spend += x.spend; t.clicks += x.clicks; t.conversions += x.conversions;
    }
    return Object.values(by).sort((a, b) => b.spend - a.spend || b.clicks - a.clicks);
  }

  async function collect(day = addDays(thaiDay(now()), -1)) {
    const week = [addDays(day, -7), addDays(day, -1)];
    const month = [day.slice(0, 8) + '01', day];
    const d = read();
    const leads = readLeads();
    const fb = await meta([[day, day], week, month]);
    const g = { day: googleRange(d, day, day), week: googleRange(d, ...week), month: googleRange(d, ...month) };
    const google = !env('REPORT_GOOGLE_KEY') ? { state: 'off' } : g.day ? { state: 'ok', ...g } : { state: 'error' };
    return {
      day, month: { from: month[0], to: day }, fb, google, terms: termsFor(d, day),
      web: { day: webRange(d, leads, day, day), week: webRange(d, leads, ...week), month: webRange(d, leads, ...month) }
    };
  }

  // ---- LINE ----
  async function line(pathname, body, extra = {}) {
    const res = await fetchImpl('https://api.line.me/v2/bot/message/' + pathname, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env('REPORT_LINE_TOKEN')}`, ...extra },
      body: JSON.stringify(body), signal: AbortSignal.timeout(15_000)
    });
    if (!res.ok) console.error('[report] LINE', pathname, res.status, (await res.text()).slice(0, 300));
    return res;
  }

  async function webhook(raw, signature) {
    const secret = env('REPORT_LINE_SECRET');
    if (!secret || !safeEqual(signature, crypto.createHmac('sha256', secret).update(raw).digest('base64'))) return false;
    let events = [];
    try { events = JSON.parse(raw.toString('utf8')).events || []; } catch { /* LINE's test call has no body to read */ }
    for (const ev of events) {
      const text = ev.type === 'message' && ev.message?.type === 'text' ? ev.message.text.trim() : '';
      const group = ev.source?.groupId;
      if (!group || !ev.replyToken) continue;
      const d = read();
      const code = env('REPORT_BIND_CODE');
      // Only someone who knows the code can point TORI's numbers at a group; being added to a group is not enough.
      if (code && text.startsWith('ผูกรีพอร์ต') && safeEqual(text.replace('ผูกรีพอร์ต', '').trim(), code)) {
        d.line.group = group;
        write(d);
        await line('reply', { replyToken: ev.replyToken, messages: [{ type: 'text', text: 'เชื่อมกลุ่มนี้แล้วค่ะ รีพอร์ตแอดของ TORI จะมาทุกเช้า หรือพิมพ์ "Report Ads" เพื่อดูได้ทันที' }] });
      } else if ((text === 'รีพอร์ต' || /^report\s+ads$/i.test(text)) && d.line.group === group) {
        await line('reply', { replyToken: ev.replyToken, messages: [buildReportMessage(await collect())] });
      }
    }
    return true;
  }

  async function tick() {
    const to = read().line.group;
    if (sending || !to || !env('REPORT_LINE_TOKEN')) return;
    const clock = new Date(now() + 7 * 3_600_000).toISOString().slice(11, 16);
    const at = /^\d{2}:\d{2}$/.test(env('REPORT_TIME')) ? env('REPORT_TIME') : '08:30';
    const until = String(Math.min(23, Number(at.slice(0, 2)) + 2)).padStart(2, '0') + at.slice(2);
    const today = thaiDay(now());
    if (clock < at || clock > until || read().line.sentFor === today) return;
    sending = true;
    try {
      // The same key all day: if a reply from LINE is lost and we try again, the group still gets one card.
      const h = crypto.createHash('sha256').update(today + to).digest('hex');
      const retryKey = `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
      const res = await line('push', { to, messages: [buildReportMessage(await collect())] }, { 'X-Line-Retry-Key': retryKey });
      if (res.ok || res.status === 409) {
        const d = read();
        d.line.sentFor = today;
        write(d);
      }
    } catch (err) {
      console.error('[report] send failed:', err.message);
    } finally {
      sending = false;
    }
  }

  return { count, saveGoogle, collect, webhook, tick, start: () => setInterval(() => tick().catch(() => {}), 5 * 60_000).unref() };
}

// ---------------------------------------------------------------- the card
const C = { navy: '#0B1F3F', ink: '#14233B', sub: '#5A6B85', line: '#DDE3EC', soft: '#F3F6FA', orange: '#FF7A1A', fb: '#1F6FD0', g: '#1B8A4B', good: '#157A41', bad: '#C0392B' };
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const thaiDate = (day) => `${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1]} ${Number(day.slice(0, 4)) + 543}`;
const num = (n) => Math.round(n).toLocaleString('en-US');
const baht = (n) => '฿' + (n > 0 && n < 100 ? n.toFixed(1) : num(n));
const per = (spend, n) => (n > 0 ? baht(spend / n) : '–');
const t = (text, o = {}) => ({ type: 'text', text: String(text), size: 'sm', color: C.ink, ...o });
const box = (layout, contents, o = {}) => ({ type: 'box', layout, contents, ...o });

// Against the average of the 7 days before. Small counts jump around, so they get the plain average, not a percentage.
function compare(value, average, lowerIsBetter) {
  if (average == null) return t('ยังไม่มีค่าเฉลี่ย', { size: 'xxs', color: C.sub });
  if (average < 10) return t(`เฉลี่ย 7 วัน ${average.toFixed(1)}`, { size: 'xxs', color: C.sub });
  const p = Math.round((value / average - 1) * 100);
  const color = lowerIsBetter == null || p === 0 ? C.sub : p < 0 === lowerIsBetter ? C.good : C.bad;
  return t(`${p > 0 ? '▲' : p < 0 ? '▼' : ''}${Math.abs(p)}% จากเฉลี่ย 7 วัน`, { size: 'xxs', color });
}
const tile = (label, value, note, strong) => box('vertical', [
  t(label, { size: 'xs', color: C.sub }),
  t(value, { size: 'xl', weight: 'bold', color: strong ? '#B84E00' : C.ink, adjustMode: 'shrink-to-fit' }),
  ...(note ? [note] : [])
], { backgroundColor: C.soft, cornerRadius: 'md', paddingAll: '10px', flex: 1 });
const row = (cells, o = {}) => box('horizontal', cells.map((c, i) => t(c, { size: 'xs', flex: i ? 3 : 5, align: i ? 'end' : 'start', ...o, ...(i === 0 && o.first ? o.first : {}) })).map(({ first, ...x }) => x), { margin: 'md' });
const heading = (text) => t(text, { weight: 'bold', size: 'sm', margin: 'lg', color: C.navy });
const bubble = (kicker, title, contents) => ({
  type: 'bubble', size: 'mega',
  header: box('vertical', [t(kicker, { size: 'xs', color: '#FFB27A', weight: 'bold' }), t(title, { size: 'lg', color: '#FFFFFF', weight: 'bold' })], { backgroundColor: C.navy, paddingAll: '16px' }),
  body: box('vertical', contents, { paddingAll: '16px', spacing: 'sm' })
});

const PLACES = [['Facebook', 'fb', 'facebook', C.fb], ['Google', 'google', 'google', C.g]];
const STATE = { off: 'ยังไม่ได้เชื่อม', error: 'ดึงข้อมูลไม่ได้' };
const total = (r, range, k) => {
  const ok = PLACES.map(([, id]) => r[id]).filter((x) => x.state === 'ok' && x[range]);
  return ok.length ? ok.reduce((a, x) => a + x[range][k], 0) : null;
};
// Only ads whose spend we could read are divided by, otherwise the cost per person would look too cheap.
const adCount = (r, range, k) => PLACES.reduce((a, [, id, src]) => a + (r[id].state === 'ok' && r[id][range] ? r.web[range][src][k] : 0), 0);
const placeRows = (r, range) => PLACES.map(([label, id, src, color]) => {
  const x = r[id];
  if (x.state !== 'ok' || !x[range]) return row([label, STATE[x.state] || STATE.error], { first: { color, weight: 'bold' } });
  return row([label, baht(x[range].spend), num(x[range].clicks), num(r.web[range][src].form)], { first: { color, weight: 'bold' } });
});

// Words that usually mean the click is not a buyer (students, job seekers, freebies). Only a flag for a person to look at.
const RISKY_TERM = /ตัวอย่าง|4p|swot|ข้อสอบ|รายงาน|วิทยานิพนธ์|pdf|ppt|สไลด์|ความหมาย|คืออะไร|เขียนแผน|template|เทมเพลต|สมัครงาน|หางาน|รับงาน|เงินเดือน|ฝึกงาน|เรียน|คอร์ส|สอน|อบรม|ติวเตอร์|วิธี|ทำเอง|ฟรี|ฟรีแลนซ์|หาลูกค้า|ร้านอาหาร|ขายของ|ป้ายโฆษณา|โฆษณาป้าย/i;
export const isRiskyTerm = (s) => RISKY_TERM.test(String(s || ''));

export function buildReportMessage(r) {
  const web = r.web.day;
  const avg = (k) => (r.web.week.days >= 3 ? r.web.week.total[k] / r.web.week.days : null);
  const spend = total(r, 'day', 'spend');
  const clicks = total(r, 'day', 'clicks');
  const weekSpend = total(r, 'week', 'spend');
  const weekClicks = total(r, 'week', 'clicks');
  const forms = adCount(r, 'day', 'form');
  const money = (v) => (v == null ? '–' : baht(v));

  const summary = bubble('TORI รายงานแอด', `ข้อมูลวันที่ ${thaiDate(r.day)}`, [
    box('horizontal', [
      tile('ค่าแอดรวม', money(spend), spend == null ? null : compare(spend, weekSpend == null ? null : weekSpend / 7)),
      tile('คนส่งฟอร์ม', num(web.total.form), compare(web.total.form, avg('form')), true)
    ], { spacing: 'sm' }),
    box('horizontal', [
      tile('ค่าแอดต่อ 1 ฟอร์ม', spend == null ? '–' : per(spend, forms), t('เฉพาะฟอร์มที่มาจากแอด', { size: 'xxs', color: C.sub }), true),
      tile('ค่าต่อคลิกลิงก์', spend == null ? '–' : per(spend, clicks), spend == null ? null : compare(clicks ? spend / clicks : 0, weekClicks ? weekSpend / weekClicks : null, true))
    ], { spacing: 'sm', margin: 'sm' }),
    heading('แยกตามช่องทาง'),
    row(['ช่องทาง', 'ค่าแอด', 'คลิก', 'ฟอร์ม'], { color: C.sub }),
    ...placeRows(r, 'day'),
    ...(spend != null && PLACES.some(([, id]) => r[id].state === 'error') ? [t('ยอดรวมนับเฉพาะช่องทางที่ดึงข้อมูลได้', { size: 'xxs', color: C.bad, wrap: true, margin: 'md' })] : [])
  ]);

  const where = (k) => [num(web.facebook[k]), num(web.google[k]), num(web.other[k])];
  const journey = bubble('เข้าเว็บแล้วไปทางไหน', thaiDate(r.day), [
    box('horizontal', [tile('คนเข้าเว็บ', num(web.total.visit), compare(web.total.visit, avg('visit'))), tile('กดปุ่ม LINE', num(web.total.line), compare(web.total.line, avg('line')))], { spacing: 'sm' }),
    heading('มาจากช่องทางไหน'),
    row(['จำนวนคน', 'Facebook', 'Google', 'อื่น ๆ'], { color: C.sub }),
    row(['เข้าเว็บ', ...where('visit')]),
    row(['กดปุ่ม LINE', ...where('line')]),
    row(['กดไปแบบประเมิน', ...where('quiz')]),
    row(['ส่งแบบประเมิน', ...where('quizLead')]),
    row(['ส่งฟอร์มนัดคุย', ...where('form')], { weight: 'bold' }),
    t('กดปุ่ม LINE คือคนที่กด อาจยังไม่ได้ทักจริง', { size: 'xxs', color: C.sub, wrap: true, margin: 'lg' })
  ]);

  const top = PLACES.flatMap(([, id]) => (r[id].state === 'ok' && r[id].day ? r[id].day.campaigns : [])).filter((c) => c.spend > 0).sort((a, b) => b.spend - a.spend).slice(0, 5);
  const campaigns = bubble('แคมเปญที่ใช้เงินมากสุด', thaiDate(r.day), top.length
    ? top.map((c, i) => box('horizontal', [
        box('vertical', [t(c.name || '–', { size: 'sm', weight: 'bold', wrap: true, maxLines: 2 }), t(c.source === 'google' ? 'Google' : 'Facebook', { size: 'xs', color: c.source === 'google' ? C.g : C.fb })], { flex: 6 }),
        box('vertical', [t(baht(c.spend), { size: 'sm', weight: 'bold', align: 'end' }), t(`${num(c.clicks)} คลิก · ${per(c.spend, c.clicks)}`, { size: 'xxs', color: C.sub, align: 'end' })], { flex: 5 })
      ], { backgroundColor: C.soft, cornerRadius: 'md', paddingAll: '10px', margin: i ? 'sm' : 'none' }))
    : [t('ยังไม่มีแคมเปญที่ใช้เงินในวันนี้', { color: C.sub, wrap: true })]);

  const terms = (r.terms || []).slice(0, 8);
  const flagged = terms.filter((x) => isRiskyTerm(x.term)).length;
  const termsBubble = terms.length ? bubble('คำค้นที่คนพิมพ์แล้วคลิก', thaiDate(r.day), [
    t(flagged ? `มี ${flagged} คำที่น่าสงสัย (⚠) ถ้าเห็นด้วย สั่งว่า "exclude คำนั้น"` : 'ยังไม่เจอคำที่น่าสงสัย', { size: 'xs', color: flagged ? C.bad : C.sub, wrap: true }),
    ...terms.map((x, i) => {
      const bad = isRiskyTerm(x.term);
      return box('horizontal', [
        t((bad ? '⚠ ' : '') + x.term, { size: 'sm', weight: bad ? 'bold' : 'regular', color: bad ? C.bad : C.navy, wrap: true, maxLines: 2, flex: 6 }),
        t(`${baht(x.spend)} · ${num(x.clicks)} คลิก`, { size: 'xxs', color: C.sub, align: 'end', flex: 4, gravity: 'center' })
      ], { backgroundColor: C.soft, cornerRadius: 'md', paddingAll: '10px', margin: i ? 'sm' : 'md' });
    })
  ]) : null;

  const mSpend = total(r, 'month', 'spend');
  const m = r.web.month.total;
  const month = bubble('สะสมเดือนนี้', `${Number(r.month.from.slice(8))}–${thaiDate(r.month.to)}`, [
    box('horizontal', [tile('ค่าแอดรวม', money(mSpend)), tile('คนส่งฟอร์ม', num(m.form), null, true)], { spacing: 'sm' }),
    box('horizontal', [tile('ค่าแอดต่อ 1 ฟอร์ม', mSpend == null ? '–' : per(mSpend, adCount(r, 'month', 'form')), null, true), tile('ส่งแบบประเมิน', num(m.quizLead))], { spacing: 'sm', margin: 'sm' }),
    heading('แยกตามช่องทาง'),
    row(['ช่องทาง', 'ค่าแอด', 'คลิก', 'ฟอร์ม'], { color: C.sub }),
    ...placeRows(r, 'month')
  ]);

  return {
    type: 'flex',
    altText: `รายงานแอด TORI ${thaiDate(r.day)}: ค่าแอด ${money(spend)} · ส่งฟอร์ม ${num(web.total.form)} คน`,
    contents: { type: 'carousel', contents: [summary, journey, campaigns, ...(termsBubble ? [termsBubble] : []), month] }
  };
}
