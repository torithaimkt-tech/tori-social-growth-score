import http from 'node:http';
import https from 'node:https';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildAllAnswersSummary,
  buildAnswersLabelMap,
  computeAssessment,
  formatPickedFullLabel
} from './src/quizData.js';
import { buildReportMessage, createAdReport } from './adReport.js';
import { createVisitLog } from './visitLog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3080);
const ADMIN_PIN = String(process.env.ADMIN_PIN || '2027').trim();
const PUBLIC_LINE_OA = String(process.env.PUBLIC_LINE_OA || '@torimkt').trim();
const META_PIXEL_ID = /^\d{10,20}$/.test(String(process.env.META_PIXEL_ID || '').trim())
  ? String(process.env.META_PIXEL_ID).trim()
  : '';
const DIRECT_SALES_PHONE = String(process.env.DIRECT_SALES_PHONE || '065-359-9189').trim();
const DEFAULT_GOOGLE_SHEET_ID = '11tE9y-GzTYLNo7SZdKNv8suWYdARH1lGW3IFMhklA-Y';
const GOOGLE_SHEET_ID = String(process.env.GOOGLE_SHEET_ID || DEFAULT_GOOGLE_SHEET_ID).trim();
const LINE_CHANNEL_SECRET = String(process.env.LINE_CHANNEL_SECRET || '').trim();
const DEFAULT_LINE_NOTIFY_TO = 'C19eac64280908a08847d12cd269ed4c5';
const NOTIFY_ALL_GRADES = String(process.env.NOTIFY_ALL_GRADES || 'true').toLowerCase() !== 'false';

const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const FUNNEL_STATS_FILE = path.join(DATA_DIR, 'funnel_stats.json');
const LINE_NOTIFY_CONFIG_FILE = path.join(DATA_DIR, 'line_notify_config.json');
const LOCAL_SERVICE_ACCOUNT_FILE = path.join(DATA_DIR, 'service-account.json');
const DIST_DIR = path.join(__dirname, 'dist');
const PUBLIC_DIR = path.join(__dirname, 'public');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const VALID_FUNNEL_STEPS = ['visit', 'start', 'midway', 'unlock_view', 'lead', 'click_contact'];
const recentFunnelKeys = new Set();

function emptyFunnelBucket() {
  return { visit: 0, start: 0, midway: 0, unlock_view: 0, lead: 0, click_contact: 0 };
}

function readFunnelStats() {
  try {
    if (!fs.existsSync(FUNNEL_STATS_FILE)) {
      return { all: emptyFunnelBucket(), salespage: emptyFunnelBucket() };
    }
    const parsed = JSON.parse(fs.readFileSync(FUNNEL_STATS_FILE, 'utf8'));
    return {
      all: { ...emptyFunnelBucket(), ...(parsed?.all || {}) },
      salespage: { ...emptyFunnelBucket(), ...(parsed?.salespage || {}) }
    };
  } catch {
    return { all: emptyFunnelBucket(), salespage: emptyFunnelBucket() };
  }
}

function recordFunnelStep({ sid, step, fromSalespage }) {
  if (!VALID_FUNNEL_STEPS.includes(step)) return;
  const cleanSid = String(sid || '').replace(/[^\w-]/g, '').slice(0, 64);
  if (!cleanSid) return;
  const dedupeKey = `${cleanSid}:${step}`;
  if (recentFunnelKeys.has(dedupeKey)) return;
  if (recentFunnelKeys.size > 8000) {
    recentFunnelKeys.clear();
  }
  recentFunnelKeys.add(dedupeKey);

  const stats = readFunnelStats();
  stats.all[step] = Number(stats.all[step] || 0) + 1;
  if (fromSalespage) {
    stats.salespage[step] = Number(stats.salespage[step] || 0) + 1;
  }
  fs.writeFileSync(FUNNEL_STATS_FILE, JSON.stringify(stats, null, 2), 'utf8');
}

function readLineNotifyConfig() {
  try {
    if (!fs.existsSync(LINE_NOTIFY_CONFIG_FILE)) {
      return {
        notifyTo: String(process.env.LINE_NOTIFY_TO || DEFAULT_LINE_NOTIFY_TO).trim(),
        notifyAllGrades: NOTIFY_ALL_GRADES,
        boundAt: '2026-12-08 15:39',
        groups: [{ id: DEFAULT_LINE_NOTIFY_TO, type: 'group', updatedAt: '2026-12-08 15:39' }]
      };
    }
    const parsed = JSON.parse(fs.readFileSync(LINE_NOTIFY_CONFIG_FILE, 'utf8'));
    return {
      notifyTo: String(parsed.notifyTo || process.env.LINE_NOTIFY_TO || DEFAULT_LINE_NOTIFY_TO).trim(),
      notifyAllGrades:
        typeof parsed.notifyAllGrades === 'boolean' ? parsed.notifyAllGrades : NOTIFY_ALL_GRADES,
      boundAt: parsed.boundAt || null,
      groups: Array.isArray(parsed.groups) ? parsed.groups : []
    };
  } catch {
    return {
      notifyTo: String(process.env.LINE_NOTIFY_TO || '').trim(),
      notifyAllGrades: NOTIFY_ALL_GRADES,
      boundAt: null,
      groups: []
    };
  }
}

function writeLineNotifyConfig(nextCfg) {
  const merged = { ...readLineNotifyConfig(), ...nextCfg };
  fs.writeFileSync(LINE_NOTIFY_CONFIG_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function readLeads() {
  try {
    if (!fs.existsSync(LEADS_FILE)) {
      fs.writeFileSync(LEADS_FILE, '[]', 'utf8');
      return [];
    }
    const parsed = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLeads(leads) {
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
  try {
    const baanToriDir = path.resolve(__dirname, '..', 'baantori-web', 'data');
    if (fs.existsSync(baanToriDir)) {
      fs.writeFileSync(path.join(baanToriDir, 'tori_score_leads.json'), JSON.stringify(leads, null, 2), 'utf8');
    }
  } catch {
    // optional local sync
  }
}

const adReport = createAdReport({ dataDir: DATA_DIR, readLeads });
const visitLog = createVisitLog({ dataDir: DATA_DIR });

function parseRawBody(req, maxBytes = 300_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function parseJsonBody(req, maxBytes = 300_000) {
  const buf = await parseRawBody(req, maxBytes);
  try {
    const raw = buf.toString('utf8');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-admin-pin'
  });
  res.end(JSON.stringify(payload));
}

function postJsonWebhook(targetUrl, payload, extraHeaders = {}) {
  return new Promise((resolve) => {
    try {
      const u = new URL(targetUrl);
      const client = u.protocol === 'https:' ? https : http;
      const data = JSON.stringify(payload);
      const req = client.request(
        {
          hostname: u.hostname,
          port: u.port || (u.protocol === 'https:' ? 443 : 80),
          path: u.pathname + u.search,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Length': Buffer.byteLength(data),
            ...extraHeaders
          },
          timeout: 7000
        },
        (res) => {
          res.resume();
          res.on('end', () => resolve(res.statusCode >= 200 && res.statusCode < 300));
        }
      );
      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });
      req.write(data);
      req.end();
    } catch {
      resolve(false);
    }
  });
}

function normalizePhoneForHash(phone) {
  const digits = String(phone || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '66' + digits.slice(1);
  return digits;
}

function normalizeDigitsOnlyThaiPhone(phone) {
  const digits = String(phone || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.startsWith('66') && digits.length === 11) {
    return '0' + digits.slice(2);
  }
  return digits;
}

function parseCookieHeader(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

const issuedLeadIds = new Set();
const LEAD_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateUniqueToriLeadId(existingLeads = []) {
  const existingSet = new Set(existingLeads.map((item) => item?.id).filter(Boolean));
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const bytes = crypto.randomBytes(6);
    let token = '';
    for (let i = 0; i < 6; i += 1) {
      token += LEAD_ID_ALPHABET[bytes[i] % LEAD_ID_ALPHABET.length];
    }
    const candidate = `TORI-${token}`;
    if (!existingSet.has(candidate) && !issuedLeadIds.has(candidate)) {
      issuedLeadIds.add(candidate);
      return candidate;
    }
  }
  const fallback = `TORI-${Date.now().toString(36).toUpperCase()}`;
  issuedLeadIds.add(fallback);
  return fallback;
}

// ================= Google Sheets API + Service Account (Zero Frontend Key Exposure) =================

let cachedServiceAccount = undefined;
let cachedSheetsAccessToken = '';
let cachedSheetsTokenExpiryMs = 0;

function loadGoogleServiceAccount() {
  if (cachedServiceAccount !== undefined) return cachedServiceAccount;
  try {
    let rawJson = '';
    if (process.env.GOOGLE_SERVICE_ACCOUNT_BASE64) {
      rawJson = Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_BASE64.trim(), 'base64').toString('utf8');
    } else if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
      rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON.trim();
    } else if (fs.existsSync(LOCAL_SERVICE_ACCOUNT_FILE)) {
      rawJson = fs.readFileSync(LOCAL_SERVICE_ACCOUNT_FILE, 'utf8');
    } else {
      const fallbackPath = path.join(__dirname, 'data', 'service-account.json');
      if (fs.existsSync(fallbackPath)) {
        rawJson = fs.readFileSync(fallbackPath, 'utf8');
      }
    }
    if (!rawJson) {
      cachedServiceAccount = null;
      return null;
    }
    const parsed = JSON.parse(rawJson);
    if (!parsed.client_email || !parsed.private_key) {
      cachedServiceAccount = null;
      return null;
    }
    parsed.private_key = String(parsed.private_key).replace(/\\n/g, '\n');
    cachedServiceAccount = parsed;
    return parsed;
  } catch (err) {
    console.error('[GoogleSheets] Failed to load service account credentials:', err?.message || err);
    cachedServiceAccount = null;
    return null;
  }
}

function httpsRequestRaw(targetUrl, { method = 'GET', headers = {}, body = '' } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(targetUrl);
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method,
        headers: {
          ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
          ...headers
        },
        timeout: 10_000
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode || 0,
            body: Buffer.concat(chunks).toString('utf8')
          });
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Google API request timeout'));
    });
    if (body) req.write(body);
    req.end();
  });
}

async function getGoogleSheetsAccessToken(forceRefresh = false) {
  if (!forceRefresh && cachedSheetsAccessToken && Date.now() < cachedSheetsTokenExpiryMs - 60_000) {
    return cachedSheetsAccessToken;
  }
  const sa = loadGoogleServiceAccount();
  if (!sa) {
    throw new Error('Google Service Account credentials not configured');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claimB64 = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600
    })
  ).toString('base64url');
  const unsignedJwt = `${headerB64}.${claimB64}`;
  const signatureB64 = crypto
    .createSign('RSA-SHA256')
    .update(unsignedJwt)
    .sign(sa.private_key, 'base64url');
  const assertion = `${unsignedJwt}.${signatureB64}`;
  const formBody = `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(assertion)}`;

  const res = await httpsRequestRaw('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formBody
  });
  if (res.status < 200 || res.status >= 300) {
    throw new Error(`OAuth token HTTP ${res.status}: ${res.body.slice(0, 200)}`);
  }
  const parsed = JSON.parse(res.body);
  if (!parsed.access_token) {
    throw new Error('No access_token in Google OAuth response');
  }
  cachedSheetsAccessToken = parsed.access_token;
  cachedSheetsTokenExpiryMs = Date.now() + Number(parsed.expires_in || 3600) * 1000;
  return cachedSheetsAccessToken;
}

async function appendRowToLeadsSheetOnce(rowValues, forceTokenRefresh = false) {
  if (!GOOGLE_SHEET_ID) {
    throw new Error('GOOGLE_SHEET_ID is empty');
  }
  const token = await getGoogleSheetsAccessToken(forceTokenRefresh);
  const rangeParam = encodeURIComponent("'Leads'!A:W");
  const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(GOOGLE_SHEET_ID)}/values/${rangeParam}:append?valueInputOption=RAW`;
  const payload = JSON.stringify({
    majorDimension: 'ROWS',
    values: [rowValues]
  });
  const res = await httpsRequestRaw(appendUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=utf-8'
    },
    body: payload
  });
  if (res.status < 200 || res.status >= 300) {
    throw new Error(`Sheets append HTTP ${res.status}: ${res.body.slice(0, 240)}`);
  }
  return true;
}

// Non-blocking append to 'Leads'!A:W with exactly 1 automatic retry on failure
async function appendLeadToGoogleSheetWithRetry(rowValues) {
  if (String(process.env.DISABLE_SHEETS_SYNC || '').toLowerCase() === 'true') {
    return false;
  }
  try {
    await appendRowToLeadsSheetOnce(rowValues, false);
    return true;
  } catch (err1) {
    console.error('[GoogleSheets] First append attempt failed, retrying once:', err1?.message || err1);
    await new Promise((r) => setTimeout(r, 800));
    try {
      await appendRowToLeadsSheetOnce(rowValues, true);
      return true;
    } catch (err2) {
      console.error('[GoogleSheets] Retry append attempt failed:', err2?.message || err2);
      return false;
    }
  }
}

// Sheet "Field Guide" column W. utm_source wins; fbclid means Facebook; anything else is 'other',
// so visitors without an ad marker are never signalled to Meta.
function leadSource(utm, landingPageUrl) {
  let params = new URLSearchParams();
  try {
    params = new URL(landingPageUrl).searchParams;
  } catch {
    // no landing URL
  }
  const source = String(utm?.utm_source || params.get('utm_source') || '').trim().toLowerCase();
  if (source) return source === 'fb' ? 'facebook' : source === 'ig' ? 'instagram' : source.slice(0, 40);
  return utm?.fbclid || params.get('fbclid') ? 'facebook' : 'other';
}

function buildGoogleSheetRow({ leadId, submittedAt, name, phone, email, answers, calc, fbp, fbc, clientIp, userAgent, landingPageUrl, utm }) {
  const isShort = calc.routeTier === 'short';
  const quizPath = calc.routeTier === 'medium' ? 'mid' : isShort ? 'short' : 'full';
  const answersMap = buildAnswersLabelMap(answers);

  let utmCampaign = String(utm?.utm_campaign || '').trim();
  let utmContent = String(utm?.utm_content || '').trim();
  if ((!utmCampaign || !utmContent) && landingPageUrl) {
    try {
      const parsedLanding = new URL(landingPageUrl);
      if (!utmCampaign) utmCampaign = String(parsedLanding.searchParams.get('utm_campaign') || '').trim();
      if (!utmContent) utmContent = String(parsedLanding.searchParams.get('utm_content') || '').trim();
    } catch {
      // ignore invalid URL
    }
  }

  // Exact Columns A–W (23 columns, never write Column X onward: sheet formulas and sales fields)
  return [
    leadId,                                                    // A: lead_id (TORI-XXXXXX)
    submittedAt,                                               // B: submitted_at (YYYY-MM-DD HH:mm Thai time)
    name,                                                      // C: name
    normalizeDigitsOnlyThaiPhone(phone),                       // D: phone (digits only, e.g. 0812345678)
    email || '',                                               // E: email
    formatPickedFullLabel(answers, 'S1'),                      // F: s1_sales
    formatPickedFullLabel(answers, 'S2'),                      // G: s2_ad_budget
    formatPickedFullLabel(answers, 'S3', ', '),                // H: s3_channel (comma + space)
    formatPickedFullLabel(answers, 'S4'),                      // I: s4_role
    formatPickedFullLabel(answers, 'S5'),                      // J: s5_planner
    isShort ? '' : formatPickedFullLabel(answers, 'E1', ', '), // K: e1_pain
    isShort ? '' : formatPickedFullLabel(answers, 'E2'),       // L: e2_start (empty on short path)
    quizPath,                                                  // M: quiz_path (full / mid / short)
    Number(calc.total),                                        // N: score
    JSON.stringify(answersMap),                                // O: answers_json
    fbp || '',                                                 // P: fbp
    fbc || '',                                                 // Q: fbc
    clientIp || '',                                            // R: client_ip
    userAgent || '',                                           // S: user_agent
    landingPageUrl || '',                                      // T: page_url (full first landing URL incl. ?fbclid=...)
    utmCampaign,                                               // U: utm_campaign
    utmContent,                                                // V: utm_content
    leadSource(utm, landingPageUrl)                            // W: lead_source (sheet signals Meta only for facebook/instagram)
  ];
}

// ================= Call-back requests from the landing page (tori-ads.digisthub.com) =================

const recentContactsByIp = new Map();

// At most 5 requests per visitor address every 10 minutes
function contactAllowed(ip) {
  const now = Date.now();
  if (recentContactsByIp.size > 2000) recentContactsByIp.clear();
  const times = (recentContactsByIp.get(ip) || []).filter((t) => now - t < 600_000);
  if (times.length >= 5) return false;
  recentContactsByIp.set(ip, [...times, now]);
  return true;
}

function cleanText(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function cleanList(value) {
  return (Array.isArray(value) ? value : []).slice(0, 20).map((x) => cleanText(x, 60)).filter(Boolean).join(', ');
}

// Same columns A–W as buildGoogleSheetRow; quiz-only columns stay empty
function buildContactSheetRow(lead) {
  const a = lead.assessment;
  return [
    lead.id, lead.createdAt, lead.name, lead.phone, '', '', a.adBudget, a.channel, '', '', '', '',
    'contact', '',
    JSON.stringify({ line_id: lead.lineId, services: a.services }),
    lead.fbp, lead.fbc, lead.clientIp, lead.userAgent, lead.sourceUrl || '',
    String(lead.utm.utm_campaign || ''), String(lead.utm.utm_content || ''),
    leadSource(lead.utm, lead.sourceUrl)
  ];
}

async function notifyContact(lead) {
  const a = lead.assessment;
  const from = Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(' | ') || 'ไม่มีข้อมูลที่มา';
  const text = [
    '📩 มีลูกค้าขอให้ติดต่อกลับ (หน้าขาย tori-ads.digisthub.com)',
    `🆔 ${lead.id}`,
    `👤 ชื่อ: ${lead.name}`,
    lead.phone ? `📞 เบอร์: ${lead.phone}` : `💬 LINE ID: ${lead.lineId}`,
    `💰 งบแอดต่อเดือน: ${a.adBudget}`,
    `🛍 ช่องทางที่ขาย: ${a.channel || '-'}`,
    `✅ บริการที่สนใจ: ${a.services || 'อยากให้ทีมแนะนำ'}`,
    `📣 ที่มา: ${from}`
  ].join('\n').slice(0, 4900);

  const tasks = [];
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    tasks.push(
      postJsonWebhook(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN.trim()}/sendMessage`, {
        chat_id: process.env.TELEGRAM_CHAT_ID.trim(),
        text
      })
    );
  }
  const lineTarget = readLineNotifyConfig().notifyTo;
  if (process.env.LINE_CHANNEL_ACCESS_TOKEN && lineTarget) {
    tasks.push(
      postJsonWebhook(
        'https://api.line.me/v2/bot/message/push',
        { to: lineTarget, messages: [{ type: 'text', text }] },
        { Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN.trim()}` }
      ).then((sent) => {
        if (!sent) console.error('[Contact] LINE alert failed for', lead.id);
      })
    );
  }
  await Promise.allSettled(tasks);
}

// Priority Alert to LINE (มินมิน🎀) / Telegram — includes Sales, Budget, Role, Channels, 2 Lowest Facets, Pain Points & Call Opener
async function notifyChannels(lead) {
  const a = lead.assessment;
  const sc = a.scores || {};
  const lineCfg = readLineNotifyConfig();
  const shouldAlertChat = a.isPriorityAB || lineCfg.notifyAllGrades;

  const answersText = (a.allAnswers || [])
    .map((item) => `${item.code || item.no}) ${item.answer}`)
    .join('\n');

  const utmSummary =
    Object.keys(lead.utm || {}).length > 0
      ? Object.entries(lead.utm)
          .map(([k, v]) => `${k}=${v}`)
          .join(' | ')
      : 'Organic / Direct';

  const gl = a.gradeLabel || a.grade;
  const headerIcon =
    gl === 'A-ตรงทาง'
      ? '🚨 [คิว 1 · เกรด A-ตรงทาง · โทรวันนี้]'
      : a.grade === 'A'
        ? '🚨 [คิว 2 · เกรด A · โทรวันนี้]'
        : gl === 'B-ตรงทาง'
          ? '🔥 [คิว 3 · เกรด B-ตรงทาง · โทร 1-2 วัน]'
          : a.grade === 'B'
            ? '🔥 [คิว 4 · เกรด B]'
            : `🎀 [คิว ${a.queueRank || 6} · เกรด ${gl}]`;

  const facetSummary = [
    sc.planning != null ? `แผน ${sc.planning}` : null,
    sc.tracking != null ? `วัดผล ${sc.tracking}` : null,
    sc.creative != null ? `ครีเอทีฟ ${sc.creative}` : null,
    sc.closing != null ? `ปิดขาย ${sc.closing}` : null,
    sc.reporting != null ? `รายงาน ${sc.reporting}` : null
  ]
    .filter(Boolean)
    .join(' · ');

  const summaryMsg = [
    `${headerIcon} มินมิน🎀 แจ้งลีดใหม่ TORI Ads Health Score v2`,
    `━━━━━━━━━━━━━━━━━━`,
    `🆔 รหัส: ${a.code} | คะแนนรวม: ${a.total}/100${a.potentialScore ? ` (ขึ้นเป็น ${a.potentialScore} ได้)` : ''}`,
    a.leakEstimate ? `💸 เงินแอดที่อาจรั่ว: ${a.leakEstimate}/เดือน (ประมาณการ)` : null,
    `👤 ชื่อ: ${lead.name}`,
    `📞 โทร: ${lead.phone || '-'} | LINE: ${lead.lineId || '-'}`,
    `🔗 เพจ/แบรนด์: ${lead.pageUrl || '-'}`,
    `💰 ยอดขาย: ${a.monthlyRevenue || '-'} | งบแอด: ${a.adBudget || '-'}`,
    `👔 บทบาท: ${a.role || '-'} | เริ่มได้: ${a.timeline || '-'}`,
    `🛍 ช่องทางขาย: ${a.channel || '-'}`,
    a.tiktokHelp ? `🎵 สัญญาณดูแลแอด TikTok (tiktok_help): ${a.tiktokHelp}${a.tiktokOwner ? ` (${a.tiktokOwner})` : ''}` : null,
    `🧭 คนวางแผนตอนนี้: ${a.whoPlans || '-'}`,
    `📉 2 ด้านต่ำสุด: ${a.twoLowestFacets || '-'}`,
    `📊 คะแนนรายด้าน: ${facetSummary}`,
    `⚠️ ปัญหาที่เลือก: ${a.painPoints || '-'}`,
    `🗣️ โน้ตเปิดสายโทร: ${a.callNoteReason || '-'}`,
    `💡 คิวโทร: ${a.followUp}`,
    `📣 แคมเปญที่มา: ${utmSummary}`,
    `━━━━━━━━━━━━━━━━━━`,
    `📝 คำตอบทั้งหมด (${(a.allAnswers || []).length} ข้อ):`,
    answersText
  ]
    .filter(Boolean)
    .join('\n');

  const tasks = [];

  if (shouldAlertChat && process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    tasks.push(
      postJsonWebhook(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN.trim()}/sendMessage`, {
        chat_id: process.env.TELEGRAM_CHAT_ID.trim(),
        text: summaryMsg
      })
    );
  }

  const lineTarget = lineCfg.notifyTo;
  if (shouldAlertChat && process.env.LINE_CHANNEL_ACCESS_TOKEN && lineTarget) {
    tasks.push(
      postJsonWebhook(
        'https://api.line.me/v2/bot/message/push',
        {
          to: lineTarget,
          messages: [{ type: 'text', text: summaryMsg.slice(0, 4900) }]
        },
        { Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN.trim()}` }
      )
    );
  }

  if (process.env.BAANTORI_WEBHOOK_URL) {
    tasks.push(postJsonWebhook(process.env.BAANTORI_WEBHOOK_URL.trim(), { source: 'tori-ads-health-score-v2', lead }));
  }

  if (process.env.N8N_WEBHOOK_URL) {
    tasks.push(postJsonWebhook(process.env.N8N_WEBHOOK_URL.trim(), { source: 'tori-ads-health-score-v2', lead }));
  }

  await Promise.allSettled(tasks);
}

function formatThaiTimestamp() {
  const now = new Date();
  const bangkok = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return bangkok.toISOString().slice(0, 16).replace('T', ' ');
}

function csvEscape(val) {
  const s = String(val ?? '').replace(/\r?\n/g, ' ');
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4'
};

// Text files go out gzipped (about a third of the size), kept in memory until the file changes.
const gzipCache = new Map();
function gzipped(filePath) {
  const { mtimeMs, size } = fs.statSync(filePath);
  const hit = gzipCache.get(filePath);
  if (hit && hit.mtimeMs === mtimeMs && hit.size === size) return hit.body;
  const body = zlib.gzipSync(fs.readFileSync(filePath));
  gzipCache.set(filePath, { mtimeMs, size, body });
  return body;
}

function serveStaticFile(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
  };
  if (ext !== '.html') {
    headers['Cache-Control'] = 'public, max-age=604800';
  }
  if (['.html', '.js', '.css', '.svg', '.json'].includes(ext)) {
    headers.Vary = 'Accept-Encoding';
    if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      const body = gzipped(filePath);
      headers['Content-Encoding'] = 'gzip';
      headers['Content-Length'] = body.length;
      res.writeHead(200, headers);
      res.end(body);
      return;
    }
  }
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }

  const parsed = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = parsed.pathname;

  if (pathname === '/api/health' && req.method === 'GET') {
    const leads = readLeads();
    return sendJson(res, 200, {
      ok: true,
      service: 'tori-ads-health-score-v2',
      leadsCount: leads.length,
      sheetsConfigured: Boolean(GOOGLE_SHEET_ID && loadGoogleServiceAccount())
    });
  }

  if (pathname === '/api/public-config' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      lineOaId: PUBLIC_LINE_OA,
      metaPixelId: META_PIXEL_ID
    });
  }

  // Anonymous non-PII micro-funnel event endpoint (before PDPA consent)
  if (pathname === '/api/funnel-event' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req, 16_000);
      recordFunnelStep({
        sid: body.sid,
        step: String(body.step || '').trim(),
        fromSalespage: Boolean(body.fromSalespage)
      });
      adReport.count({ sid: body.sid, step: body.step, source: body.source, userAgent: req.headers['user-agent'] });
    } catch {
      // ignore malformed pings
    }
    return sendJson(res, 200, { ok: true });
  }

  // Anonymous per-visitor detail for the landing page: device, time on page, scroll depth, buttons pressed
  if (pathname === '/api/visit-detail' && req.method === 'POST') {
    try { visitLog.record(await parseJsonBody(req, 8_000), req.headers['user-agent']); } catch { /* ignore malformed pings */ }
    return sendJson(res, 200, { ok: true });
  }

  // Google Ads script posts yesterday's spend here (google-ads-script.js)
  if (pathname === '/api/report/google' && req.method === 'POST') {
    const ok = adReport.saveGoogle(String(req.headers['x-report-key'] || ''), await parseJsonBody(req, 2_000_000).catch(() => ({})));
    return sendJson(res, ok ? 200 : 401, { ok });
  }

  // LINE webhook for the ad-report account, separate from มินมิน so leads' names never reach a report group
  if (pathname === '/api/report/line-webhook' && req.method === 'POST') {
    const ok = await parseRawBody(req)
      .then((raw) => adReport.webhook(raw, String(req.headers['x-line-signature'] || '')))
      .catch((err) => (console.error('[report] webhook:', err.message), true));
    return sendJson(res, ok ? 200 : 401, { ok });
  }

  // LINE Webhook for มินมิน🎀 (@599fgktd)
  if (pathname === '/api/line-webhook' && req.method === 'POST') {
    try {
      const rawBuf = await parseRawBody(req);
      if (LINE_CHANNEL_SECRET) {
        const sig = String(req.headers['x-line-signature'] || '');
        const expected = crypto.createHmac('sha256', LINE_CHANNEL_SECRET).update(rawBuf).digest('base64');
        if (!sig || sig !== expected) {
          return sendJson(res, 401, { ok: false, error: 'Invalid signature' });
        }
      }
      const payload = rawBuf.length ? JSON.parse(rawBuf.toString('utf8')) : {};
      const events = Array.isArray(payload.events) ? payload.events : [];

      for (const ev of events) {
        const src = ev.source || {};
        const groupId = src.type === 'group' ? src.groupId : src.type === 'room' ? src.roomId : null;
        if (groupId && ev.type !== 'leave') {
          const cur = readLineNotifyConfig();
          const groups = cur.groups.filter((g) => g.id !== groupId);
          const nowStr = formatThaiTimestamp();
          groups.unshift({ id: groupId, type: src.type, updatedAt: nowStr });
          writeLineNotifyConfig({
            notifyTo: groupId,
            boundAt: cur.notifyTo === groupId && cur.boundAt ? cur.boundAt : nowStr,
            groups: groups.slice(0, 10)
          });

          const textMsg = ev.type === 'message' && ev.message?.type === 'text' ? ev.message.text.trim() : '';
          const shouldReplyConfirm =
            ev.type === 'join' || /^(เชื่อมกลุ่ม|ผูกกลุ่ม|ทดสอบ|เช็กสถานะ|มินมิน)/i.test(textMsg);

          if (shouldReplyConfirm && ev.replyToken && process.env.LINE_CHANNEL_ACCESS_TOKEN) {
            await postJsonWebhook(
              'https://api.line.me/v2/bot/message/reply',
              {
                replyToken: ev.replyToken,
                messages: [
                  {
                    type: 'text',
                    text: 'สวัสดีค่ะ มินมิน🎀 เชื่อมต่อกลุ่มแจ้งเตือนลีด TORI Ads Health Score v2 เรียบร้อยแล้วค่ะ!\nเมื่อมีลูกค้าทำแบบประเมินเสร็จ มินมินจะส่งคิวโทร เกรดลับ 2 ด้านที่ต่ำสุด และโน้ตเปิดสายโทรเข้ามาในกลุ่มนี้ทันทีนะคะ'
                  }
                ]
              },
              { Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN.trim()}` }
            );
          }
        }
      }

      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 200, { ok: true });
    }
  }

  if (pathname === '/api/leads' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);

      if (body.website && String(body.website).trim() !== '') {
        return sendJson(res, 200, { ok: true });
      }

      const name = String(body.name || '').trim().slice(0, 120);
      const phone = String(body.phone || '').trim().slice(0, 30);
      const lineId = String(body.lineId || '').trim().slice(0, 60);
      const pageUrl = String(body.pageUrl || body.shopName || '').trim().slice(0, 200);
      const email = String(body.email || '').trim().slice(0, 120);

      if (!name) {
        return sendJson(res, 400, { ok: false, error: 'กรุณากรอกชื่อ – นามสกุล หรือชื่อเล่นของคุณค่ะ' });
      }
      if (!phone) {
        return sendJson(res, 400, { ok: false, error: 'กรุณากรอกเบอร์โทรศัพท์ติดต่อค่ะ' });
      }
      if (!lineId) {
        return sendJson(res, 400, { ok: false, error: 'กรุณากรอก LINE ID ค่ะ' });
      }
      if (!pageUrl) {
        return sendJson(res, 400, { ok: false, error: 'กรุณากรอกลิงก์เพจ หรือชื่อร้าน/แบรนด์ของคุณค่ะ' });
      }
      if (!body.consent) {
        return sendJson(res, 400, { ok: false, error: 'กรุณาติ๊กยินยอมก่อนเปิดดูผลวิเคราะห์ค่ะ' });
      }

      const answers = typeof body.answers === 'object' && body.answers ? body.answers : {};
      const calc = computeAssessment(answers);
      const allAnswers = buildAllAnswersSummary(answers);

      const clientIp =
        String(req.headers['x-forwarded-for'] || '')
          .split(',')[0]
          .trim() || req.socket?.remoteAddress || '';
      const userAgent = String(req.headers['user-agent'] || '');
      const headerCookies = parseCookieHeader(req.headers.cookie);
      const fbp = String(body.fbp || headerCookies._fbp || '').trim().slice(0, 250);
      const fbc = String(body.fbc || headerCookies._fbc || '').trim().slice(0, 500);
      const landingPageUrl = String(body.landingPageUrl || body.sourceUrl || '').trim().slice(0, 4000);
      const utmObj = typeof body.utm === 'object' && body.utm ? body.utm : {};

      const twoLowest = [calc.lowestFacet, calc.secondLowestFacet]
        .filter(Boolean)
        .map((f) => `${f.name} (${f.value})`)
        .join(' · ');

      const leakEstimate =
        calc.leakPolicy?.showMoneySection && calc.leakPolicy?.totalRangeText
          ? calc.leakPolicy.totalRangeText
          : null;

      const leads = readLeads();
      const normIncomingPhone = normalizePhoneForHash(phone);
      const answersSignature = JSON.stringify(answers);
      const nowMs = Date.now();
      const recentDup = leads.find((item) => {
        if (!item.createdAtMs) return false;
        return (
          nowMs - item.createdAtMs < 45_000 &&
          normalizePhoneForHash(item.phone) === normIncomingPhone &&
          JSON.stringify(item.answers || {}) === answersSignature
        );
      });

      if (recentDup) {
        const dupPayload = {
          ok: true,
          deduped: true,
          code: recentDup.id,
          leadId: recentDup.id,
          grade: calc.grade,
          gradeLabel: calc.gradeLabel
        };
        if (calc.gradeLabel === 'A-ตรงทาง' && calc.isDirectPhoneEligible) {
          dupPayload.directPhone = DIRECT_SALES_PHONE;
        }
        return sendJson(res, 200, dupPayload);
      }

      const uniqueLeadId = generateUniqueToriLeadId(leads);
      const submittedAt = formatThaiTimestamp();

      const leadRecord = {
        id: uniqueLeadId,
        eventId: body.eventId ? String(body.eventId).slice(0, 80) : undefined,
        sourceUrl: landingPageUrl || undefined,
        createdAt: submittedAt,
        createdAtMs: nowMs,
        status: calc.isPriorityAB ? 'รอโทรนัด Audit' : 'ดูแลต่อทาง LINE OA / Retarget',
        name,
        phone: normalizeDigitsOnlyThaiPhone(phone),
        lineId,
        pageUrl,
        email,
        fbp,
        fbc,
        clientIp,
        userAgent,
        consent: true,
        consentText: String(body.consentText || '').slice(0, 500),
        utm: utmObj,
        chatToken: body.chatToken ? String(body.chatToken).slice(0, 100) : null,
        answers,
        assessment: {
          version: 2,
          code: uniqueLeadId,
          total: calc.total,
          potentialScore: calc.potentialScore,
          tierName: calc.tier.name,
          grade: calc.grade,
          gradeLabel: calc.gradeLabel,
          isTrongThang: calc.isTrongThang,
          isDirectPhoneEligible: calc.isDirectPhoneEligible,
          isPriorityAB: calc.isPriorityAB,
          queueRank: calc.queueRank,
          routeTier: calc.routeTier,
          roleType: calc.roleType,
          archetypeName: calc.archetypeName,
          lowestFacetId: calc.lowestFacet?.id,
          lowestFacetName: calc.lowestFacet?.name,
          lowestFacetScore: calc.lowestFacet?.value,
          twoLowestFacets: twoLowest,
          leakEstimate,
          followUp: calc.followUp,
          callNoteReason: calc.callNoteReason,
          scores: Object.fromEntries(calc.scores.map((s) => [s.id, s.value])),
          tiktokHelp: calc.tiktokHelp || null,
          tiktokOwner: calc.tiktokReport?.t7Label || null,
          channel: calc.channel,
          role: calc.role,
          whoPlans: calc.whoPlans,
          monthlyRevenue: calc.monthlyRevenue,
          adBudget: calc.adBudget,
          painPoints: calc.painPoints,
          timeline: calc.timeline,
          allAnswers
        }
      };

      leads.unshift(leadRecord);
      writeLeads(leads);

      const sheetRow = buildGoogleSheetRow({
        leadId: uniqueLeadId,
        submittedAt,
        name,
        phone,
        email,
        answers,
        calc,
        fbp,
        fbc,
        clientIp,
        userAgent,
        landingPageUrl,
        utm: utmObj
      });

      // Fire Google Sheets append + internal LINE/Telegram alerts asynchronously without blocking response
      appendLeadToGoogleSheetWithRetry(sheetRow).catch(() => {});
      notifyChannels(leadRecord).catch(() => {});

      // Strictly send directPhone ONLY when Grade A-ตรงทาง (never in DOM or response of other grades)
      const responsePayload = {
        ok: true,
        code: uniqueLeadId,
        leadId: uniqueLeadId,
        grade: calc.grade,
        gradeLabel: calc.gradeLabel
      };
      if (calc.gradeLabel === 'A-ตรงทาง' && calc.isDirectPhoneEligible) {
        responsePayload.directPhone = DIRECT_SALES_PHONE;
      }

      return sendJson(res, 200, responsePayload);
    } catch {
      return sendJson(res, 500, { ok: false, error: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้งค่ะ' });
    }
  }

  if (pathname === '/api/contact' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req, 20_000);
      if (cleanText(body.website, 10)) return sendJson(res, 200, { ok: true }); // hidden field: only bots fill it

      const name = cleanText(body.name, 120);
      const contact = cleanText(body.contact, 60);
      const adBudget = cleanText(body.budget, 60);
      if (!name || contact.length < 4 || !adBudget || !body.consent) {
        return sendJson(res, 400, { ok: false, error: 'กรุณากรอกชื่อ ช่องทางติดต่อกลับ และงบแอดให้ครบค่ะ' });
      }
      const clientIp =
        String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || '';

      const leads = readLeads();
      const nowMs = Date.now();
      const dup = leads.find((l) => l.kind === 'contact' && nowMs - l.createdAtMs < 300_000 && l.contact === contact);
      if (dup) return sendJson(res, 200, { ok: true });
      if (!contactAllowed(clientIp)) {
        return sendJson(res, 429, { ok: false, error: 'ส่งหลายครั้งเกินไป กรุณารอสักครู่ค่ะ' });
      }

      const isPhone = /^[+\d][\d\s().-]+$/.test(contact) && contact.replace(/\D/g, '').length >= 9;
      const cookies = parseCookieHeader(req.headers.cookie);
      const utm = {};
      for (const [k, v] of Object.entries(body.utm && typeof body.utm === 'object' ? body.utm : {}).slice(0, 12)) {
        utm[cleanText(k, 30)] = cleanText(v, 300);
      }
      const channel = cleanList(body.channels);
      const services = cleanList(body.services);
      const id = generateUniqueToriLeadId(leads);
      const lead = {
        id,
        kind: 'contact',
        contact,
        sourceUrl: cleanText(body.landingPageUrl, 4000) || undefined,
        createdAt: formatThaiTimestamp(),
        createdAtMs: nowMs,
        status: 'รอโทรนัด Audit',
        name,
        phone: isPhone ? normalizeDigitsOnlyThaiPhone(contact) : '',
        lineId: isPhone ? '' : contact,
        pageUrl: '',
        email: '',
        fbp: cleanText(cookies._fbp, 250),
        fbc: cleanText(cookies._fbc, 500),
        clientIp,
        userAgent: cleanText(req.headers['user-agent'], 500),
        consent: true,
        utm,
        answers: {},
        assessment: {
          code: id,
          grade: 'A',
          gradeLabel: 'ขอนัดคุย',
          isPriorityAB: true,
          queueRank: 1,
          channel,
          adBudget,
          services,
          followUp: 'ลูกค้าขอให้ทีมติดต่อกลับ',
          allAnswers: []
        }
      };
      leads.unshift(lead);
      writeLeads(leads);
      appendLeadToGoogleSheetWithRetry(buildContactSheetRow(lead)).catch(() => {});
      notifyContact(lead).catch(() => {});
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 500, { ok: false, error: 'บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้งค่ะ' });
    }
  }

  if (pathname.startsWith('/api/admin/')) {
    const providedPin = String(req.headers['x-admin-pin'] || parsed.searchParams.get('pin') || '').trim();
    if (providedPin !== ADMIN_PIN) {
      return sendJson(res, 401, { ok: false, error: 'รหัส Admin PIN ไม่ถูกต้องค่ะ' });
    }

    if (pathname === '/api/admin/leads' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, leads: readLeads() });
    }

    if (pathname === '/api/admin/visits' && req.method === 'GET') {
      const askedDay = parsed.searchParams.get('day');
      return sendJson(res, 200, { ok: true, visits: visitLog.list(/^\d{4}-\d{2}-\d{2}$/.test(askedDay || '') ? askedDay : undefined) });
    }

    if (pathname === '/api/admin/funnel-stats' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, stats: readFunnelStats() });
    }

    // Shows the card that would be sent, without sending it
    if (pathname === '/api/admin/report-preview' && req.method === 'GET') {
      const askedDay = parsed.searchParams.get('day');
      const report = await adReport.collect(/^\d{4}-\d{2}-\d{2}$/.test(askedDay || '') ? askedDay : undefined);
      return sendJson(res, 200, { ok: true, report, message: buildReportMessage(report) });
    }

    if (pathname === '/api/admin/import-leads' && req.method === 'POST') {
      const body = await parseJsonBody(req, 2_000_000);
      const incoming = Array.isArray(body.leads) ? body.leads : [];
      const current = readLeads();
      const existingIds = new Set(current.map((l) => l.id));
      let added = 0;
      for (const item of incoming) {
        if (item && item.id && !existingIds.has(item.id)) {
          current.push(item);
          existingIds.add(item.id);
          added += 1;
        }
      }
      writeLeads(current);
      return sendJson(res, 200, { ok: true, added, total: current.length });
    }

    if (pathname === '/api/admin/line-status' && req.method === 'GET') {
      const cfg = readLineNotifyConfig();
      return sendJson(res, 200, {
        ok: true,
        botName: 'มินมิน🎀',
        botBasicId: '@599fgktd',
        hasToken: Boolean(process.env.LINE_CHANNEL_ACCESS_TOKEN),
        connected: Boolean(process.env.LINE_CHANNEL_ACCESS_TOKEN && cfg.notifyTo),
        notifyTo: cfg.notifyTo,
        notifyAllGrades: cfg.notifyAllGrades,
        boundAt: cfg.boundAt,
        groups: cfg.groups
      });
    }

    if (pathname === '/api/admin/line-config' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const patch = {};
      if (typeof body.notifyAllGrades === 'boolean') patch.notifyAllGrades = body.notifyAllGrades;
      if (typeof body.notifyTo === 'string') patch.notifyTo = body.notifyTo.trim();
      const saved = writeLineNotifyConfig(patch);
      return sendJson(res, 200, { ok: true, config: saved });
    }

    if (pathname === '/api/admin/line-test' && req.method === 'POST') {
      const cfg = readLineNotifyConfig();
      if (!process.env.LINE_CHANNEL_ACCESS_TOKEN) {
        return sendJson(res, 400, { ok: false, error: 'ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN บนเซิร์ฟเวอร์ค่ะ' });
      }
      if (!cfg.notifyTo) {
        return sendJson(res, 400, {
          ok: false,
          error: 'ยังไม่ได้เชื่อมกลุ่ม LINE ค่ะ กรุณาแอดเพื่อน @599fgktd (มินมิน🎀) แล้วเชิญเข้ากลุ่มก่อนนะคะ'
        });
      }
      const sent = await postJsonWebhook(
        'https://api.line.me/v2/bot/message/push',
        {
          to: cfg.notifyTo,
          messages: [
            {
              type: 'text',
              text: '🎀 ทดสอบแจ้งเตือนจาก มินมิน🎀 (Ads Health Score v2)\nระบบคัดเกรดลีด 5 ด้าน + ลำดับคิวโทร A-ตรงทาง เชื่อมต่อกลุ่มนี้สำเร็จ พร้อมแจ้งเตือนลีดใหม่ทันทีค่ะ!'
            }
          ]
        },
        { Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN.trim()}` }
      );
      if (!sent) {
        return sendJson(res, 502, { ok: false, error: 'ส่งข้อความเข้า LINE ไม่สำเร็จ กรุณาเช็กว่าบอท มินมิน🎀 ยังอยู่ในกลุ่มนะคะ' });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith('/api/admin/leads/') && (req.method === 'PATCH' || req.method === 'DELETE')) {
      const leadId = pathname.replace('/api/admin/leads/', '');
      const leads = readLeads();
      const idx = leads.findIndex((l) => l.id === leadId);
      if (idx < 0) return sendJson(res, 404, { ok: false, error: 'ไม่พบรายชื่อนี้ค่ะ' });
      if (req.method === 'DELETE') {
        const [removed] = leads.splice(idx, 1);
        writeLeads(leads);
        return sendJson(res, 200, { ok: true, removedId: removed.id });
      }
      const body = await parseJsonBody(req);
      if (body.status) leads[idx].status = String(body.status).slice(0, 80);
      writeLeads(leads);
      return sendJson(res, 200, { ok: true, lead: leads[idx] });
    }

    if (pathname === '/api/admin/leads.csv' && req.method === 'GET') {
      const leads = readLeads();
      const headers = [
        'วันเวลา',
        'เกรดและป้ายตรงทาง',
        'ลำดับคิวโทร',
        'รหัสผลประเมิน',
        'คะแนนรวม',
        'คะแนนที่เป็นไปได้',
        'เงินแอดที่อาจรั่วต่อเดือน',
        'แผนการตลาด',
        'การวัดผล',
        'ครีเอทีฟ',
        'ปิดการขาย',
        'ระบบรายงาน',
        '2_ด้านที่ต่ำสุด',
        'ชื่อลูกค้า',
        'เบอร์โทรศัพท์',
        'LINE_ID',
        'ลิงก์เพจ_ชื่อแบรนด์',
        'อีเมล',
        'ยอดขายต่อเดือน',
        'งบแอดต่อเดือน',
        'ช่องทางขายหลัก',
        'บทบาท',
        'ใครวางแผนตอนนี้',
        'ปัญหาที่เลือก',
        'เวลาพร้อมเริ่ม',
        'โน้ตเปิดสายโทร',
        'สิ่งที่ต้องทำต่อ',
        'สถานะติดตาม',
        'Ref',
        'UTM_Source',
        'UTM_Medium',
        'UTM_Campaign',
        'UTM_Content',
        'UTM_Term',
        'UTM_ID',
        'fbclid'
      ];
      const rows = leads.map((l) => {
        const a = l.assessment || {};
        const sc = a.scores || {};
        return [
          l.createdAt,
          a.gradeLabel || a.grade,
          a.queueRank || '',
          a.code,
          a.total,
          a.potentialScore || '',
          a.leakEstimate || '',
          sc.planning ?? '',
          sc.tracking ?? '',
          sc.creative ?? '',
          sc.closing ?? '',
          sc.reporting ?? '',
          a.twoLowestFacets || a.lowestFacetName || '',
          l.name,
          l.phone,
          l.lineId,
          l.pageUrl,
          l.email,
          a.monthlyRevenue,
          a.adBudget,
          a.channel,
          a.role,
          a.whoPlans || a.whoRunsAds || '',
          a.painPoints,
          a.timeline,
          a.callNoteReason || '',
          a.followUp,
          l.status,
          l.utm?.ref || '',
          l.utm?.utm_source || '',
          l.utm?.utm_medium || '',
          l.utm?.utm_campaign || '',
          l.utm?.utm_content || '',
          l.utm?.utm_term || '',
          l.utm?.utm_id || '',
          l.utm?.fbclid || ''
        ]
          .map(csvEscape)
          .join(',');
      });
      const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="TORI_Ads_Health_Score_v2_Leads.csv"'
      });
      return res.end(csvContent);
    }
  }

  if (pathname === '/privacy' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex" />
  <title>นโยบายความเป็นส่วนตัว | บริษัท ดิจิสท์ ฮับ จำกัด</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600&family=Prompt:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    body{margin:0;background:#EEF6FB;color:#102B52;font-family:'Noto Sans Thai',sans-serif;font-size:16px;line-height:1.65;padding:24px 16px}
    main{max-width:680px;margin:0 auto;background:#FFFFFF;border-radius:18px;padding:24px 20px;border:1px solid rgba(16,43,82,.12)}
    h1,h2{font-family:'Prompt','Noto Sans Thai',sans-serif;color:#102B52}
    h1{font-size:24px;margin:0 0 8px}
    h2{font-size:18px;margin:20px 0 6px}
    a{color:#1F6FD0}
  </style>
</head>
<body>
  <main>
    <h1>นโยบายความเป็นส่วนตัว</h1>
    <p>ใช้กับเว็บไซต์ tori-ads.digisthub.com, score.digisthub.com และบริการของ บริษัท ดิจิสท์ ฮับ จำกัด (แบรนด์ TORI)</p>
    <h2>1. ข้อมูลที่เราเก็บ</h2>
    <p>หน้าข้อมูลความรู้ (tori-ads.digisthub.com) และแบบประเมิน (score.digisthub.com) ใช้คุกกี้ Meta Pixel และแท็ก Google Ads เพื่อวัดผลการเข้าชมและปรับปรุงโฆษณา โดยบันทึกว่ามีการส่งแบบฟอร์มหรือกดปุ่ม LINE ไม่ส่งชื่อ เบอร์โทรศัพท์ หรือคำตอบของคุณให้ Google ส่วนช่องคำนวณตัวเลขบนหน้าเว็บทำงานในอุปกรณ์ของคุณโดยไม่ส่งและไม่บันทึกข้อมูลเข้าเซิร์ฟเวอร์ เมื่อคุณกดส่งแบบฟอร์มให้ทีมติดต่อกลับ ระบบจะเก็บชื่อ LINE ID หรือเบอร์โทรศัพท์ งบโฆษณา ช่องทางขาย และบริการที่คุณสนใจ เมื่อคุณทำแบบประเมินต่อที่ score.digisthub.com และกดยินยอมส่งข้อมูล ระบบจะเก็บชื่อ เบอร์โทรศัพท์ LINE ID ลิงก์เพจ/ชื่อแบรนด์ และคำตอบของคุณ</p>
    <h2>2. วัตถุประสงค์การใช้ข้อมูล</h2>
    <p>เพื่อแสดงผลวิเคราะห์คะแนนระบบแอด ประเมินจุดที่ควรแก้ไข และให้ทีมที่ปรึกษาของบริษัทติดต่อให้คำแนะนำตามความยินยอมของคุณ เราไม่ขาย ไม่ให้เช่า และไม่เปิดเผยข้อมูลส่วนบุคคลของคุณให้บุคคลภายนอกเพื่อการโฆษณาของธุรกิจอื่น</p>
    <h2>3. การเก็บรักษาและสิทธิ์ตามกฎหมาย PDPA</h2>
    <p>ข้อมูลถูกเก็บรักษาบนระบบที่มีการจำกัดสิทธิ์เข้าถึงไม่เกิน 24 เดือน คุณสามารถขอเข้าถึง แก้ไข ลบข้อมูล หรือถอนความยินยอมได้ทุกเมื่อตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562</p>
    <h2>4. ช่องทางติดต่อผู้ควบคุมข้อมูล</h2>
    <p>บริษัท ดิจิสท์ ฮับ จำกัด (เลขทะเบียนนิติบุคคล 0125559023620)<br/>999/71 หมู่ที่ 2 ตำบลศีรษะจรเข้น้อย อำเภอบางเสาธง จังหวัดสมุทรปราการ 10570<br/>อีเมล: <a href="mailto:contact@digisthub.com">contact@digisthub.com</a> · LINE: @torimkt</p>
    <p style="margin-top:24px"><a href="/">← กลับหน้าหลัก</a> · <a href="/terms">ข้อกำหนดการใช้งาน</a></p>
  </main>
</body>
</html>`);
  }

  if (pathname === '/terms' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex" />
  <title>ข้อกำหนดการใช้งาน | บริษัท ดิจิสท์ ฮับ จำกัด</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600&family=Prompt:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    body{margin:0;background:#EEF6FB;color:#102B52;font-family:'Noto Sans Thai',sans-serif;font-size:16px;line-height:1.65;padding:24px 16px}
    main{max-width:680px;margin:0 auto;background:#FFFFFF;border-radius:18px;padding:24px 20px;border:1px solid rgba(16,43,82,.12)}
    h1,h2{font-family:'Prompt','Noto Sans Thai',sans-serif;color:#102B52}
    h1{font-size:24px;margin:0 0 8px}
    h2{font-size:18px;margin:20px 0 6px}
    a{color:#1F6FD0}
  </style>
</head>
<body>
  <main>
    <h1>ข้อกำหนดการใช้งาน</h1>
    <p>ใช้กับเว็บไซต์ tori-ads.digisthub.com และ score.digisthub.com ของ บริษัท ดิจิสท์ ฮับ จำกัด</p>
    <h2>1. ขอบเขตข้อมูลและผลประเมิน</h2>
    <p>เนื้อหา กราฟตัวอย่าง ช่องคำนวณเบื้องต้น และผลคะแนนแบบประเมินจัดทำขึ้นเพื่อให้ความรู้และใช้ประเมินระบบโฆษณาเบื้องต้นจากข้อมูลที่ผู้ใช้นำเข้าเท่านั้น ไม่ใช่การรับประกันยอดขายหรือผลลัพธ์ทางการเงิน การวิเคราะห์ที่แม่นยำต้องตรวจสอบจากข้อมูลจริงของธุรกิจ</p>
    <h2>2. การใช้งานอย่างเหมาะสม</h2>
    <p>ผู้ใช้ตกลงใช้เว็บไซต์ตามกฎหมายที่เกี่ยวข้องและข้อกำหนดของแพลตฟอร์มโฆษณา ห้ามคัดลอก ดัดแปลง หรือใช้ระบบอัตโนมัติรบกวนการทำงานของเว็บไซต์</p>
    <h2>3. การปรับปรุงข้อกำหนดและช่องทางติดต่อ</h2>
    <p>บริษัท ดิจิสท์ ฮับ จำกัด อาจปรับปรุงเนื้อหาหรือข้อกำหนดการใช้งานตามความเหมาะสม ติดต่อสอบถามได้ที่ <a href="mailto:contact@digisthub.com">contact@digisthub.com</a> หรือ LINE @torimkt</p>
    <p style="margin-top:24px"><a href="/">← กลับหน้าหลัก</a> · <a href="/privacy">นโยบายความเป็นส่วนตัว</a></p>
  </main>
</body>
</html>`);
  }

  const hostHeader = String(req.headers.host || '').toLowerCase();
  const isLandingHost = hostHeader.startsWith('tori-ads.') || hostHeader.startsWith('check.');
  const isSalespagePreviewPath = pathname === '/salespage' || pathname === '/salespage/';

  // tori-ads.digisthub.com (and the older check. address) shows the landing page; /landing previews it on any host.
  // The December 2026 salespage it replaced stays reachable at /salespage.
  const isLandingPath =
    pathname === '/landing' || pathname === '/landing/' || (isLandingHost && (pathname === '/' || pathname === ''));
  if (isSalespagePreviewPath || isLandingPath) {
    const distPage = path.join(DIST_DIR, isLandingPath ? 'landing.html' : 'salespage.html');
    if (fs.existsSync(distPage)) {
      return serveStaticFile(req, res, distPage);
    }
  }

  const cleanRel = decodeURIComponent(pathname).replace(/^\/+/, '');
  const candidateDist = path.join(DIST_DIR, cleanRel || 'index.html');
  if (cleanRel && candidateDist.startsWith(DIST_DIR) && fs.existsSync(candidateDist) && fs.statSync(candidateDist).isFile()) {
    return serveStaticFile(req, res, candidateDist);
  }

  const candidatePub = path.join(PUBLIC_DIR, cleanRel);
  if (cleanRel && candidatePub.startsWith(PUBLIC_DIR) && fs.existsSync(candidatePub) && fs.statSync(candidatePub).isFile()) {
    return serveStaticFile(req, res, candidatePub);
  }

  if (isLandingHost) {
    const distLanding = path.join(DIST_DIR, 'landing.html');
    if (fs.existsSync(distLanding)) {
      return serveStaticFile(req, res, distLanding);
    }
  }

  const distIndex = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(distIndex)) {
    return serveStaticFile(req, res, distIndex);
  }

  res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('กำลังเตรียมไฟล์หน้าเว็บ กรุณารัน npm run build ก่อนนะคะ');
});

server.listen(PORT, () => {
  adReport.start();
  console.log(`🚀 TORI Ads Health Score v2 พร้อมใช้งานที่ http://localhost:${PORT}`);
  console.log(`📊 หน้า CRM คัดเกรดลีด A-F: http://localhost:${PORT}/#/admin (PIN: ${ADMIN_PIN})`);
});
