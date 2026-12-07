import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeAssessment, formatPickedText } from './src/quizData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3080);
const ADMIN_PIN = String(process.env.ADMIN_PIN || '2027').trim();
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const DIST_DIR = path.join(__dirname, 'dist');
const PUBLIC_DIR = path.join(__dirname, 'public');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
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
  // Mirror into local BaanTori data folder when co-located on the same machine
  try {
    const baanToriDir = path.resolve(__dirname, '..', 'baantori-web', 'data');
    if (fs.existsSync(baanToriDir)) {
      fs.writeFileSync(path.join(baanToriDir, 'tori_score_leads.json'), JSON.stringify(leads, null, 2), 'utf8');
    }
  } catch {
    // optional local sync
  }
}

function parseJsonBody(req, maxBytes = 250_000) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk.toString('utf8');
      if (raw.length > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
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
          timeout: 6000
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

async function notifyChannels(lead) {
  const a = lead.assessment;
  const summaryMsg = [
    `🔔 ลูกค้าใหม่ทำแบบประเมิน TORI Social Growth Score!`,
    `━━━━━━━━━━━━━━━━━━`,
    `🆔 รหัส: ${a.code} (เกรด ${a.grade} | คะแนน ${a.total}/100)`,
    `👤 ชื่อ: ${lead.name}${lead.shopName ? ` (${lead.shopName})` : ''}`,
    `📞 โทร: ${lead.phone || '-'}${lead.lineId ? ` | LINE: ${lead.lineId}` : ''}`,
    `🏢 หมวดธุรกิจ: ${lead.industry || a.bizType || '-'}`,
    `📦 แพ็กเกจที่แนะนำ: ${a.recommendedBundleCode} — ${a.recommendedBundleName} (${a.recommendedBundlePrice})`,
    `🎯 เป้าหมาย 90 วัน: ${a.goal90 || '-'}`,
    `💡 คำแนะนำทีมขาย: ${a.followUp}`
  ].join('\n');

  const tasks = [];

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    tasks.push(
      postJsonWebhook(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN.trim()}/sendMessage`, {
        chat_id: process.env.TELEGRAM_CHAT_ID.trim(),
        text: summaryMsg
      })
    );
  }

  if (process.env.LINE_CHANNEL_ACCESS_TOKEN && process.env.LINE_NOTIFY_TO) {
    tasks.push(
      postJsonWebhook(
        'https://api.line.me/v2/bot/message/push',
        {
          to: process.env.LINE_NOTIFY_TO.trim(),
          messages: [{ type: 'text', text: summaryMsg }]
        },
        { Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN.trim()}` }
      )
    );
  }

  if (process.env.BAANTORI_WEBHOOK_URL) {
    tasks.push(postJsonWebhook(process.env.BAANTORI_WEBHOOK_URL.trim(), { source: 'tori-growth-score', lead }));
  }

  if (process.env.N8N_WEBHOOK_URL) {
    tasks.push(postJsonWebhook(process.env.N8N_WEBHOOK_URL.trim(), { source: 'tori-growth-score', lead }));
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
  '.ico': 'image/x-icon'
};

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
  };
  if (ext !== '.html') {
    headers['Cache-Control'] = 'public, max-age=604800';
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

  // Healthcheck for Railway & Render
  if (pathname === '/api/health' && req.method === 'GET') {
    const leads = readLeads();
    return sendJson(res, 200, {
      ok: true,
      service: 'tori-social-growth-score',
      leadsCount: leads.length
    });
  }

  // Lead Submission Endpoint
  if (pathname === '/api/leads' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);

      // Honeypot bot trap
      if (body.website && String(body.website).trim() !== '') {
        return sendJson(res, 200, { ok: true });
      }

      const name = String(body.name || '').trim().slice(0, 120);
      const phone = String(body.phone || '').trim().slice(0, 30);
      const email = String(body.email || '').trim().slice(0, 120);
      const lineId = String(body.lineId || '').trim().slice(0, 60);
      const shopName = String(body.shopName || '').trim().slice(0, 140);
      const industry = String(body.industry || '').trim().slice(0, 100);

      if (!name) {
        return sendJson(res, 400, { ok: false, error: 'กรุณากรอกชื่อหรือชื่อเล่นของคุณก่อนนะคะ' });
      }
      if (!phone && !lineId && !email) {
        return sendJson(res, 400, { ok: false, error: 'กรุณากรอกเบอร์โทรศัพท์ หรือ LINE ID อย่างน้อย 1 ช่องทางค่ะ' });
      }
      if (!body.consent) {
        return sendJson(res, 400, { ok: false, error: 'กรุณาติ๊กยินยอมรับผลวิเคราะห์ก่อนเปิดดูผลค่ะ' });
      }

      const answers = typeof body.answers === 'object' && body.answers ? body.answers : {};
      const calc = computeAssessment(answers);

      const leadRecord = {
        id: 'LEAD-' + Date.now().toString(36).toUpperCase(),
        createdAt: formatThaiTimestamp(),
        status: 'รอติดต่อกลับ',
        name,
        phone,
        email,
        lineId,
        shopName,
        industry,
        coordinatorName: String(body.coordinatorName || '').trim().slice(0, 120),
        coordinatorPhone: String(body.coordinatorPhone || '').trim().slice(0, 30),
        coordinatorConsent: Boolean(body.coordinatorConsent),
        consent: true,
        consentText: String(body.consentText || '').slice(0, 500),
        utm: typeof body.utm === 'object' && body.utm ? body.utm : {},
        chatToken: body.chatToken ? String(body.chatToken).slice(0, 100) : null,
        answers,
        assessment: {
          code: calc.code,
          total: calc.total,
          tierName: calc.tier.name,
          grade: calc.grade,
          scaleGrade: calc.scaleGrade,
          readinessGrade: calc.readinessGrade,
          type: calc.type,
          archetypeName: calc.archetypeName,
          recommendedBundleId: calc.recommendedBundle.id,
          recommendedBundleCode: calc.recommendedBundle.code,
          recommendedBundleName: calc.recommendedBundle.name,
          recommendedBundlePrice: calc.recommendedBundle.price,
          followUp: calc.followUp,
          scores: Object.fromEntries(calc.scores.map((s) => [s.id, s.value])),
          bizType: formatPickedText(answers, 'bizType'),
          postFreq: formatPickedText(answers, 'postFreq'),
          chatState: formatPickedText(answers, 'chatState'),
          delegateTopics: formatPickedText(answers, 'delegateTopics'),
          goal90: formatPickedText(answers, 'goal90')
        }
      };

      const leads = readLeads();
      leads.unshift(leadRecord);
      writeLeads(leads);

      notifyChannels(leadRecord).catch(() => {});

      return sendJson(res, 200, {
        ok: true,
        code: calc.code,
        leadId: leadRecord.id
      });
    } catch {
      return sendJson(res, 500, { ok: false, error: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้งค่ะ' });
    }
  }

  // Admin Protected Endpoints
  if (pathname.startsWith('/api/admin/')) {
    const providedPin = String(req.headers['x-admin-pin'] || parsed.searchParams.get('pin') || '').trim();
    if (providedPin !== ADMIN_PIN) {
      return sendJson(res, 401, { ok: false, error: 'รหัส Admin PIN ไม่ถูกต้องค่ะ' });
    }

    if (pathname === '/api/admin/leads' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, leads: readLeads() });
    }

    if (pathname.startsWith('/api/admin/leads/') && req.method === 'PATCH') {
      const leadId = pathname.replace('/api/admin/leads/', '');
      const body = await parseJsonBody(req);
      const leads = readLeads();
      const idx = leads.findIndex((l) => l.id === leadId);
      if (idx < 0) return sendJson(res, 404, { ok: false, error: 'ไม่พบรายชื่อนี้ค่ะ' });
      if (body.status) leads[idx].status = String(body.status).slice(0, 60);
      writeLeads(leads);
      return sendJson(res, 200, { ok: true, lead: leads[idx] });
    }

    if (pathname === '/api/admin/leads.csv' && req.method === 'GET') {
      const leads = readLeads();
      const headers = [
        'วันเวลา',
        'รหัสผลประเมิน',
        'เกรดลูกค้า',
        'คะแนนรวม',
        'คะแนนหน้าร้าน',
        'คะแนนคอนเทนต์',
        'คะแนนดึงคน/แอด',
        'คะแนนรับแชท',
        'ชื่อลูกค้า',
        'ชื่อเพจ/ร้านค้า',
        'เบอร์โทรศัพท์',
        'LINE_ID',
        'อีเมล',
        'หมวดธุรกิจ',
        'งานที่อยากให้ช่วย',
        'เป้าหมาย_90_วัน',
        'แพ็กเกจแนะนำ',
        'ราคาแพ็กเกจ',
        'คำแนะนำทีมขาย',
        'สถานะติดตาม',
        'UTM_Source'
      ];
      const rows = leads.map((l) => {
        const a = l.assessment || {};
        const sc = a.scores || {};
        return [
          l.createdAt,
          a.code,
          a.grade,
          a.total,
          sc.storefront,
          sc.content,
          sc.traffic,
          sc.closing,
          l.name,
          l.shopName,
          l.phone,
          l.lineId,
          l.email,
          l.industry || a.bizType,
          a.delegateTopics,
          a.goal90,
          `${a.recommendedBundleCode || ''} ${a.recommendedBundleName || ''}`.trim(),
          a.recommendedBundlePrice,
          a.followUp,
          l.status,
          l.utm?.utm_source || ''
        ]
          .map(csvEscape)
          .join(',');
      });
      const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="TORI_Social_Growth_Score_Leads.csv"'
      });
      return res.end(csvContent);
    }
  }

  // Static Frontend Serving (dist/ first, fallback to public/)
  const cleanRel = decodeURIComponent(pathname).replace(/^\/+/, '');
  const candidateDist = path.join(DIST_DIR, cleanRel || 'index.html');
  if (cleanRel && candidateDist.startsWith(DIST_DIR) && fs.existsSync(candidateDist) && fs.statSync(candidateDist).isFile()) {
    return serveStaticFile(res, candidateDist);
  }

  const candidatePub = path.join(PUBLIC_DIR, cleanRel);
  if (cleanRel && candidatePub.startsWith(PUBLIC_DIR) && fs.existsSync(candidatePub) && fs.statSync(candidatePub).isFile()) {
    return serveStaticFile(res, candidatePub);
  }

  const distIndex = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(distIndex)) {
    return serveStaticFile(res, distIndex);
  }

  res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('กำลังเตรียมไฟล์หน้าเว็บ กรุณารัน npm run build ก่อนนะคะ');
});

server.listen(PORT, () => {
  console.log(`🚀 TORI Social Growth Score พร้อมใช้งานที่ http://localhost:${PORT}`);
  console.log(`📊 หน้ากระดานจัดการ Lead สำหรับทีมขาย: http://localhost:${PORT}/#/admin (PIN: ${ADMIN_PIN})`);
});
