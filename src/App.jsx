import React, { useEffect, useRef, useState } from 'react';
import {
  ADDON_CAPABILITIES,
  ARCHETYPES,
  AUDIT_STEPS,
  BRAND_META,
  BRIDGE_COPY,
  CONTACT_INFO,
  DIFFERENTIATORS,
  PERFORMANCE_SYSTEM_MODULES,
  PREFILL_PARAM_MAP,
  QUESTIONS,
  TEAM_SHOWCASE,
  UNLOCK_COPY,
  buildToldLines,
  computeAssessment,
  formatPickedText,
  isAllAnswered,
  realQuestions,
  visibleQuestions
} from './quizData';

const STORAGE_ANSWERS = 'tori-ads-answers-v2';
const STORAGE_UNLOCKED = 'tori-ads-unlocked-v2';
const STORAGE_CONTACT = 'tori-ads-contact-v2';
const STORAGE_UTM = 'tori-ads-utm-v2';
const STORAGE_CHAT_TOKEN = 'tori-ads-ct-v2';
const STORAGE_PREFILLED = 'tori-ads-prefilled-v2';

const safeStorage = {
  get(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, val) {
    try {
      if (val == null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, val);
    } catch {
      // ignore storage restrictions
    }
  }
};

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'ref'];

const capturedUtm = (() => {
  try {
    const cached = JSON.parse(safeStorage.get(STORAGE_UTM) ?? 'null');
    if (cached && Object.keys(cached).length > 0) return cached;
  } catch {
    // ignore
  }
  const params = new URLSearchParams(window.location.search);
  const utm = Object.fromEntries(UTM_KEYS.filter((k) => params.get(k)).map((k) => [k, params.get(k)]));
  safeStorage.set(STORAGE_UTM, JSON.stringify(utm));
  return utm;
})();

const capturedChatToken = (() => {
  const ct = new URLSearchParams(window.location.search).get('ct');
  if (ct && /^[\w-]{4,100}$/.test(ct)) {
    safeStorage.set(STORAGE_CHAT_TOKEN, ct);
  }
  return safeStorage.get(STORAGE_CHAT_TOKEN) ?? '';
})();

function parsePrefilledFromSearch(search) {
  const params = new URLSearchParams(search);
  const out = {};
  for (const [paramKey, qId] of Object.entries(PREFILL_PARAM_MAP)) {
    const raw = params.get(paramKey);
    const q = QUESTIONS.find((item) => item.id === qId);
    if (!raw || !q) continue;
    const mapped = raw
      .split(',')
      .map((s) => s.trim())
      .map((token) => {
        if (/^\d+$/.test(token)) return q.options[Number(token) - 1]?.id;
        return q.options.find((o) => o.id === token)?.id;
      })
      .filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx)
      .slice(0, q.type === 'multi' ? q.max ?? 5 : 1);
    if (mapped.length) out[qId] = mapped;
  }
  return out;
}

const initialUrlPrefill = parsePrefilledFromSearch(window.location.search);
if (Object.keys(initialUrlPrefill).length > 0) {
  safeStorage.set(STORAGE_ANSWERS, JSON.stringify(initialUrlPrefill));
  safeStorage.set(STORAGE_PREFILLED, JSON.stringify(Object.keys(initialUrlPrefill)));
  safeStorage.set(STORAGE_UNLOCKED, null);
}

const prefilledIds = (() => {
  try {
    return JSON.parse(safeStorage.get(STORAGE_PREFILLED) ?? '[]');
  } catch {
    return [];
  }
})();

function loadSavedAnswers() {
  try {
    return JSON.parse(safeStorage.get(STORAGE_ANSWERS) ?? '{}');
  } catch {
    return {};
  }
}

const DEFAULT_CONTACT = {
  name: '',
  phone: '',
  lineId: '',
  pageUrl: '',
  email: ''
};

function loadSavedContact() {
  try {
    return { ...DEFAULT_CONTACT, ...JSON.parse(safeStorage.get(STORAGE_CONTACT) ?? '{}') };
  } catch {
    return DEFAULT_CONTACT;
  }
}

// Optional Meta Pixel Browser Loader + Event Tracker (deduplicated with server CAPI via eventID)
function initBrowserPixel(pixelId) {
  if (!pixelId || typeof window === 'undefined' || window.fbq) return;
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
}

function trackBrowserLeadEvents({ eventId, grade, isPriorityAB, totalScore }) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  window.fbq('track', 'Lead', { content_name: 'TORI Ads Health Score', status: grade, value: totalScore }, { eventID: eventId });
  if (isPriorityAB) {
    window.fbq(
      'trackCustom',
      'QualifiedLeadAB',
      { grade, score: totalScore, content_name: 'TORI Performance Lead 100k+' },
      { eventID: `${eventId}_AB` }
    );
  }
}

function useHashRoute() {
  const getRoute = () => window.location.hash.replace(/^#\/?/, '');
  const [route, setRoute] = useState(getRoute);
  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const navigate = (next) => {
    window.location.hash = '/' + next;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return [route, navigate];
}

const delayVar = (i) => ({ '--i': i });

function BackgroundCanvas() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="orb a" />
      <div className="orb b" />
      <div className="hud-rings" />
      <div className="hud-grid" />
    </div>
  );
}

function CountUp({ to, ms = 1350 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(to);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / ms, 1);
      setVal(Math.round(to * (1 - Math.pow(1 - p, 4))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, ms]);
  return <>{val.toLocaleString('th-TH')}</>;
}

const CONFETTI_PIECES = Array.from({ length: 36 }, (_, i) => ({
  x: `${(i * 97) % 100}%`,
  dx: `${((i * 53) % 200) - 100}px`,
  r: `${360 + ((i * 71) % 540)}deg`,
  d: `${2.3 + ((i * 13) % 18) / 10}s`,
  delay: `${((i * 29) % 12) / 10 + 0.35}s`,
  c: ['#102B52', '#EA580C', '#1F6FD0', '#F97316'][i % 4]
}));

function ConfettiBurst() {
  return (
    <div className="confetti" aria-hidden="true">
      {CONFETTI_PIECES.map((p, idx) => (
        <i
          key={idx}
          style={{
            '--x': p.x,
            '--dx': p.dx,
            '--r': p.r,
            '--d': p.d,
            '--delay': p.delay,
            '--c': p.c
          }}
        />
      ))}
    </div>
  );
}

function BoldMarkdown({ text }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, idx) =>
        idx % 2 === 1 ? <b key={idx}>{part}</b> : part
      )}
    </>
  );
}

function ToriGrowthMedal({ ringTop, ringBottom, label, unit, value, tier }) {
  return (
    <svg className="medal-svg" viewBox="0 0 400 500" role="img" aria-label={`${label} ${tier}`}>
      <defs>
        <linearGradient id="toriRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1E3A5F" />
          <stop offset="0.35" stopColor="#102B52" />
          <stop offset="0.68" stopColor="#1F6FD0" />
          <stop offset="1" stopColor="#0F2342" />
        </linearGradient>
        <linearGradient id="toriRimInner" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#E2E8F0" />
          <stop offset="1" stopColor="#102B52" />
        </linearGradient>
        <radialGradient id="toriFace" cx="0.35" cy="0.28" r="0.95">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.65" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F8FAFC" />
        </radialGradient>
        <linearGradient id="toriNumGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F97316" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="ribLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#163B70" />
          <stop offset="1" stopColor="#102B52" />
        </linearGradient>
        <linearGradient id="ribRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#102B52" />
          <stop offset="1" stopColor="#0B1D39" />
        </linearGradient>
        <linearGradient id="glintSweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.82" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="toriHalo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.45" stopColor="#EA580C" stopOpacity="0.16" />
          <stop offset="1" stopColor="#102B52" stopOpacity="0" />
        </radialGradient>
        <clipPath id="faceClip">
          <circle cx="200" cy="300" r="132" />
        </clipPath>
        <path id="arcTop" d="M 44 300 A 156 156 0 0 1 356 300" />
        <path id="arcBottom" d="M 44 300 A 156 156 0 0 0 356 300" />
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>

      <circle className="halo" cx="200" cy="300" r="215" fill="url(#toriHalo)" />

      <g className="ribbon">
        <polygon points="128,0 206,0 236,172 186,226 112,186" fill="url(#ribLeft)" />
        <polygon points="194,0 272,0 288,186 214,226 164,172" fill="url(#ribRight)" />
        <polygon points="194,0 206,0 236,172 186,226 164,172" fill="#102B52" opacity="0.22" />
      </g>

      <rect x="170" y="112" width="60" height="30" rx="12" fill="url(#toriRim)" />
      <rect x="182" y="120" width="36" height="14" rx="7" fill="#102B52" opacity="0.78" />
      <ellipse cx="200" cy="476" rx="126" ry="9" fill="#102B52" opacity="0.18" filter="url(#softShadow)" />

      <circle cx="200" cy="300" r="176" fill="url(#toriRim)" />
      <circle cx="200" cy="300" r="168" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.8" />
      <circle cx="200" cy="300" r="140" fill="url(#toriRimInner)" />
      <circle cx="200" cy="300" r="136" fill="#0E83DA" opacity="0.35" />
      <circle cx="200" cy="300" r="132" fill="url(#toriFace)" />
      <circle
        cx="200"
        cy="300"
        r="123"
        fill="none"
        stroke="#0E83DA"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeDasharray="3 5"
      />

      <text className="ring-text" fontSize="15.5" letterSpacing="4" fill="#FFFFFF" dominantBaseline="central">
        <textPath href="#arcTop" startOffset="50%" textAnchor="middle">
          {ringTop}
        </textPath>
      </text>
      <text className="ring-text" fontSize="12.5" letterSpacing="2.4" fill="#E2E8F0" dominantBaseline="central">
        <textPath href="#arcBottom" startOffset="50%" textAnchor="middle">
          {ringBottom}
        </textPath>
      </text>
      <text x="44" y="305" fontSize="15" fill="#F97316" textAnchor="middle">
        ✦
      </text>
      <text x="356" y="305" fontSize="15" fill="#F97316" textAnchor="middle">
        ✦
      </text>

      <g className="medal-text" textAnchor="middle">
        <text x="200" y="242" fontSize="13" fontWeight="700" letterSpacing="1.5" fill="#4E748C">
          {label}
        </text>
        <text x="200" y="330" fontSize="96" fontWeight="800" className="num" fill="url(#toriNumGrad)">
          {value}
        </text>
        <text x="200" y="356" fontSize="13.5" fontWeight="700" letterSpacing="1.5" fill="#4E748C">
          {unit}
        </text>
        <rect x="176" y="368" width="48" height="3.5" rx="1.75" fill="#EA580C" opacity="0.9" />
        <text x="200" y="395" fontSize="17" fontWeight="800" fill="#102B52">
          {tier}
        </text>
      </g>

      <g clipPath="url(#faceClip)">
        <rect className="sweep" x="-120" y="140" width="90" height="320" fill="url(#glintSweep)" transform="skewX(-20)" />
      </g>
      <path
        d="M 84 258 A 124 124 0 0 1 220 180"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function makeLineOaUrl(lineId, message) {
  return `https://line.me/R/oaMessage/${lineId}/?${encodeURIComponent(message)}`;
}

function StickyNextStep() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const target = document.getElementById('next-step');
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setHidden(entry.isIntersecting || entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  if (hidden) return null;
  return (
    <a
      className="sticky-cta"
      href="#next-step"
      onClick={(e) => {
        e.preventDefault();
        document.getElementById('next-step')?.scrollIntoView({ behavior: 'smooth' });
      }}
    >
      {TEAM_SHOWCASE.sticky} ↓
    </a>
  );
}

function UnlockScreen({ answers, onBack, onDone }) {
  const [form, setForm] = useState(loadSavedContact);
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const submittingLockRef = useRef(false);
  const [error, setError] = useState('');

  const bind = (field) => ({
    value: form[field],
    onChange: (e) => setForm({ ...form, [field]: e.target.value })
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingLockRef.current) return;
    if (!form.name.trim()) {
      return setError('กรุณากรอกชื่อ – นามสกุล หรือชื่อเล่นของคุณค่ะ');
    }
    if (!form.phone.trim()) {
      return setError('กรุณากรอกเบอร์โทรศัพท์ติดต่อค่ะ');
    }
    if (!form.lineId.trim()) {
      return setError('กรุณากรอก LINE ID เพื่อใช้รับผลวิเคราะห์และการนัดหมายค่ะ');
    }
    if (!form.pageUrl.trim()) {
      return setError('กรุณากรอกลิงก์เพจ Facebook หรือชื่อร้าน/แบรนด์ของคุณค่ะ');
    }
    if (!consent) {
      return setError('กรุณาติ๊กยินยอมก่อนเปิดดูผลวิเคราะห์ฉบับเต็มนะคะ');
    }

    submittingLockRef.current = true;
    setSubmitting(true);
    setError('');
    const eventId = 'ev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

    try {
      const honeypot = new FormData(e.currentTarget).get('website') || '';
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          answers,
          consent,
          consentText: UNLOCK_COPY.consent,
          utm: capturedUtm,
          chatToken: capturedChatToken || null,
          eventId,
          sourceUrl: window.location.href,
          website: honeypot
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้งนะคะ');
      }

      const calc = computeAssessment(answers);
      trackBrowserLeadEvents({
        eventId,
        grade: calc.grade,
        isPriorityAB: calc.isPriorityAB,
        totalScore: calc.total
      });

      safeStorage.set(STORAGE_CONTACT, JSON.stringify(form));
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้งนะคะ');
    } finally {
      submittingLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <main className="screen">
      <header className="topbar">
        <button className="back" onClick={onBack} aria-label="ย้อนกลับ">
          ←
        </button>
        <div className="progress">
          <div style={{ width: '96%' }} />
        </div>
        <img className="topbar-logo" src="/img/tori-logo.webp" alt="TORI Marketing" />
      </header>

      <section className="card-col unlock">
        <p className="eyebrow">{UNLOCK_COPY.eyebrow}</p>
        <h1 className="q-title">{UNLOCK_COPY.title}</h1>
        <p className="hint">{UNLOCK_COPY.text}</p>

        <div className="offer-badge">
          <span>★</span>
          <div>
            <b>{UNLOCK_COPY.offerTitle}</b>
            <small>{UNLOCK_COPY.offerSub}</small>
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <label>
              <span>ชื่อ – นามสกุล หรือ ชื่อเล่น *</span>
              <input required autoComplete="name" maxLength={120} placeholder="เช่น คุณพลอย" {...bind('name')} />
            </label>
            <label>
              <span>เบอร์โทรศัพท์ติดต่อ *</span>
              <input
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                placeholder="08x-xxx-xxxx"
                {...bind('phone')}
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              <span>LINE ID *</span>
              <input required autoCapitalize="none" maxLength={60} placeholder="ไอดีไลน์ของคุณ" {...bind('lineId')} />
            </label>
            <label>
              <span>ลิงก์เพจ Facebook / ชื่อแบรนด์หรือร้าน *</span>
              <input
                required
                maxLength={200}
                placeholder="วางลิงก์เพจ หรือพิมพ์ชื่อเพจ/ชื่อร้าน"
                {...bind('pageUrl')}
              />
            </label>
          </div>

          <label>
            <span>
              อีเมล <small>(ไม่บังคับ)</small>
            </span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={120}
              placeholder="name@company.com"
              {...bind('email')}
            />
          </label>

          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{UNLOCK_COPY.consent}</span>
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'กำลังประมวลผลคะแนนสุขภาพแอด...' : UNLOCK_COPY.submit}
          </button>
          <p className="privacy">{UNLOCK_COPY.privacy}</p>
        </form>
      </section>
    </main>
  );
}

function ResultScreen({ answers, onBack, onRestart, lineOaId }) {
  const result = computeAssessment(answers);
  const arch = ARCHETYPES[result.type];
  const contact = loadSavedContact();
  const [copied, setCopied] = useState(false);

  const activeLineId = lineOaId || CONTACT_INFO.lineId;
  const auditMsg = `สวัสดีค่ะ ขอนัดทำ Ads Audit 30 นาทีกับทีม TORI Marketing ค่ะ (รหัสผลประเมิน ${result.code} | คะแนน ${result.total}/100 | ประเภท: ${arch.name})`;
  const lineUrl = makeLineOaUrl(activeLineId, auditMsg);

  const copyCode = () => {
    navigator.clipboard?.writeText(result.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <main className="screen">
      <header className="topbar">
        <button className="back" onClick={onBack} aria-label="ย้อนกลับ">
          ←
        </button>
        <div className="progress">
          <div style={{ width: '100%' }} />
        </div>
        <img className="topbar-logo" src="/img/tori-logo.webp" alt="TORI Marketing" />
      </header>

      <section className="result">
        <ConfettiBurst />

        <h1 className="hero-title rise">
          {BRAND_META.resultTitle}
          <span className="accent">{contact.name || 'แบรนด์คุณ'}</span>
        </h1>
        <p className="tier-text rise" style={delayVar(1)}>
          {result.tier.text}
        </p>

        {/* Medal + 4 Performance Facet Bars */}
        <div className="result-grid">
          <div className="medal-wrap">
            <ToriGrowthMedal
              {...BRAND_META.medal}
              value={<CountUp to={result.total} />}
              tier={result.tier.name}
            />
          </div>

          <ul className="summary">
            {result.scores.map((s, idx) => {
              const isWeakest = result.lowestFacet?.id === s.id;
              return (
                <li
                  key={s.id}
                  style={{
                    ...delayVar(idx),
                    borderColor: isWeakest ? '#EA580C' : undefined
                  }}
                >
                  <div className="row">
                    <span>
                      {s.name}
                      {isWeakest && (
                        <small
                          style={{
                            marginLeft: 8,
                            background: 'rgba(234,88,12,0.12)',
                            color: '#EA580C',
                            padding: '2px 8px',
                            borderRadius: 999,
                            fontWeight: 700,
                            fontSize: 11.5
                          }}
                        >
                          จุดที่ควรเช็กก่อน
                        </small>
                      )}
                    </span>
                    <b>{s.value}/100</b>
                  </div>
                  <div className="bar">
                    <i style={{ '--w': `${s.value}%`, '--i': idx }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Personalized Brand Type & Anonymized Case Study */}
        <article className="type-card rise">
          <small>ประเภทระบบแอดของแบรนด์คุณจากผลวิเคราะห์ 4 ด้าน</small>
          <h2>
            แบรนด์ของคุณอยู่ในกลุ่ม “{arch.name}”
            <span>{arch.en}</span>
          </h2>
          <p>{arch.text}</p>

          <h3>สรุปจากคำตอบของคุณ…</h3>
          <ul className="told">
            {buildToldLines(answers, result.type).map((line, i) => (
              <li key={i}>
                <BoldMarkdown text={line} />
              </li>
            ))}
          </ul>

          <div className="gap">
            <div>
              <small>จุดที่คะแนนต่ำสุดในระบบตอนนี้</small>
              <p>
                ด้าน <b>{result.lowestFacet?.name}</b> ได้ <b>{result.lowestFacet?.value}/100 คะแนน</b>
              </p>
              <p>
                อัตราปิดขายในแชท: <b>{formatPickedText(answers, 'chatCloseRate') || '—'}</b>
              </p>
            </div>
            <span className="gap-arrow" aria-hidden="true">
              →
            </span>
            <div className="goal">
              <small>ก้าวต่อไปที่แนะนำทันที</small>
              <p>
                <b>เปิดบัญชีทำ Ads Audit 30 นาที ชี้จุดรั่ว 3 จุด</b>
              </p>
              <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>{arch.help}</p>
            </div>
          </div>

          <div className="case-box">
            <span className="case-badge">★ {arch.caseBadge}</span>
            <h4>{arch.caseTitle}</h4>
            <p style={{ margin: 0 }}>{arch.caseText}</p>
          </div>
        </article>

        <p className="closing rise">“{BRAND_META.closing}”</p>

        {/* 5 Differentiators */}
        <h2 className="section-title">5 สิ่งที่ทำให้ระบบของ TORI ต่างจากเอเจนซี่ทั่วไป</h2>
        <p className="section-sub">
          ทุกข้อคือระบบที่ทีมเราใช้งานจริงอยู่ทุกวันกับแบรนด์ที่ขายผ่านแชทและธุรกิจที่ต้องการลีดคุณภาพค่ะ
        </p>
        <div className="diff-grid">
          {DIFFERENTIATORS.map((d) => (
            <div key={d.id} className="pillar on">
              <small>{d.en}</small>
              <h3>{d.th}</h3>
              <p>{d.text}</p>
            </div>
          ))}
        </div>

        {/* 30-Minute Ads Audit Breakdown */}
        <h2 className="section-title">สิ่งที่เราจะเปิดเช็กร่วมกับคุณใน “Ads Audit 30 นาที”</h2>
        <p className="section-sub">
          ยังไม่ต้องรีบตัดสินใจจ้างในสายแรก — ให้เห็นจุดที่งบแอดรั่วจริง 3 จุดและตัวเลขที่กู้คืนได้ก่อนค่ะ
        </p>
        <div className="pillars">
          {AUDIT_STEPS.map((st) => (
            <div key={st.step} className="pillar">
              <small style={{ color: 'var(--tori-azure)' }}>{st.step}</small>
              <h3>{st.title}</h3>
              <p>{st.desc}</p>
            </div>
          ))}
        </div>

        {/* Full Performance System Scope */}
        <h2 className="section-title">ระบบ Performance Marketing ครบวงจรที่ TORI วางและดูแลให้คุณ</h2>
        <p className="section-sub">
          ดูแลครบตั้งแต่โครงสร้างแอด เอเจนต์คุมงบ 24 ชม. ระบบวัดยอดโอนจริง ไปจนถึงการปิดการขายในแชทค่ะ
        </p>
        <div className="module-grid">
          {PERFORMANCE_SYSTEM_MODULES.map((m) => (
            <div key={m.category} className="module-card">
              <div>
                <h4>{m.category}</h4>
                <p>{m.whatWeDo}</p>
              </div>
              <div className="module-outcome">✓ ผลลัพธ์: {m.outcome}</div>
            </div>
          ))}
        </div>

        {/* Add-on Capabilities */}
        <h3 style={{ color: 'var(--tori-navy)', marginTop: 38, marginBottom: 8, fontSize: 21 }}>
          บริการเสริมเชื่อมต่อยอดขายครบทุกช่องทาง (เลือกเสริมตามโครงสร้างแบรนด์ได้)
        </h3>
        <div className="bundle-grid">
          {ADDON_CAPABILITIES.map((ad) => (
            <div key={ad.title} className="bundle-mini">
              <div>
                <small>ADD-ON MODULE</small>
                <h4>{ad.title}</h4>
                <p style={{ marginBottom: 0 }}>{ad.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Portfolio Visuals */}
        <h2 className="section-title">{TEAM_SHOWCASE.portfolioTitle}</h2>
        <p className="section-sub">{TEAM_SHOWCASE.portfolioSub}</p>
        <div className="speakers" tabIndex={0} aria-label="ตัวอย่างวิธีคิดระบบ Performance ของ TORI Marketing">
          {TEAM_SHOWCASE.portfolio.map((img) => (
            <img key={img.src} src={img.src} alt={img.alt} loading="lazy" />
          ))}
        </div>

        {/* Stats */}
        <h2 className="section-title">{BRAND_META.galleryTitle}</h2>
        <div className="stats">
          {CONTACT_INFO.stats.map((st) => (
            <div key={st.label}>
              <b>{st.value}</b>
              <span>{st.label}</span>
            </div>
          ))}
        </div>

        {/* 30-Min Ads Audit Consult Card */}
        <div className="director">
          <img src="/img/portfolio/p2027-06-ads-audit.webp" alt="นัดทำ Ads Audit 30 นาที กับ TORI Marketing" loading="lazy" />
          <div>
            <small>{TEAM_SHOWCASE.consult.eyebrow}</small>
            <h3>{TEAM_SHOWCASE.consult.title}</h3>
            <p className="who">{TEAM_SHOWCASE.consult.who}</p>
            <p>{TEAM_SHOWCASE.consult.text}</p>
            <div className="director-btns">
              <a className="btn" href={lineUrl} target="_blank" rel="noopener noreferrer">
                {TEAM_SHOWCASE.consult.ctaLine}
              </a>
              <a className="btn-ghost" href={CONTACT_INFO.messengerUrl} target="_blank" rel="noopener noreferrer">
                {TEAM_SHOWCASE.consult.ctaFb}
              </a>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <h2 className="section-title">{TEAM_SHOWCASE.faqTitle}</h2>
        <div className="faq">
          {TEAM_SHOWCASE.faq.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>

        {/* Final CTA */}
        <div className="cta" id="next-step">
          <h2>{TEAM_SHOWCASE.finalTitle}</h2>
          <p>{TEAM_SHOWCASE.finalSub}</p>
          <div className="row">
            {capturedChatToken && (
              <a className="btn" href={CONTACT_INFO.messengerUrl} target="_blank" rel="noopener noreferrer">
                กลับไปคุยต่อในแชทเพจ TORI Marketing
              </a>
            )}
            <a
              className={capturedChatToken ? 'btn-ghost' : 'btn'}
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              นัดคิว Ads Audit 30 นาที ทาง LINE {activeLineId}
            </a>
            <a className="btn-ghost" href={CONTACT_INFO.messengerUrl} target="_blank" rel="noopener noreferrer">
              ทัก Messenger เพจ TORI Marketing
            </a>
          </div>
          <p className="contact-line">
            LINE Official: {activeLineId} · โทรศัพท์:{' '}
            <a href={`tel:${CONTACT_INFO.phone.replace(/-/g, '')}`}>{CONTACT_INFO.phone}</a> ·{' '}
            {CONTACT_INFO.companyLegal}
          </p>
        </div>

        {/* Dashed Result Code Box */}
        <div className="result-code rise">
          <div className="result-code-left">
            <img src="/img/tori-logo.webp" alt="TORI Marketing" />
            <div>
              <small>รหัสผลประเมิน Ads Health Score ของคุณ</small>
              <b>{result.code}</b>
              <p>แจ้งรหัสนี้ทาง LINE {activeLineId} หรือแชทเพจ เพื่อใช้เปิดดูจุดรั่วในการทำ Ads Audit 30 นาทีค่ะ</p>
            </div>
          </div>
          <button type="button" className="copy-pill" onClick={copyCode}>
            {copied ? 'คัดลอกรหัสแล้ว ✓' : 'คัดลอกรหัส'}
          </button>
        </div>

        <p className="disclaimer">{BRAND_META.disclaimer}</p>
        <div className="actions">
          <button type="button" className="link-btn" onClick={onRestart}>
            ทำแบบประเมินใหม่อีกครั้ง
          </button>
        </div>

        <StickyNextStep />
      </section>
    </main>
  );
}

function AdminDashboard({ onExit }) {
  const [pin, setPin] = useState(() => sessionStorage.getItem('tori-admin-pin') || '');
  const [authed, setAuthed] = useState(false);
  const [leads, setLeads] = useState([]);
  const [filterGrade, setFilterGrade] = useState('ALL');
  const [openLeadId, setOpenLeadId] = useState(null);
  const [err, setErr] = useState('');
  const [lineStatus, setLineStatus] = useState(null);
  const [lineMsg, setLineMsg] = useState('');

  const fetchLineStatus = async (usePin) => {
    try {
      const res = await fetch('/api/admin/line-status', {
        headers: { 'x-admin-pin': usePin }
      });
      const data = await res.json();
      if (res.ok && data.ok) setLineStatus(data);
    } catch {
      // ignore
    }
  };

  const fetchLeads = async (usePin) => {
    setErr('');
    try {
      const res = await fetch('/api/admin/leads', {
        headers: { 'x-admin-pin': usePin }
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'รหัสผ่าน Admin ไม่ถูกต้องค่ะ');
      }
      sessionStorage.setItem('tori-admin-pin', usePin);
      setLeads(data.leads || []);
      setAuthed(true);
      fetchLineStatus(usePin);
    } catch (e) {
      setAuthed(false);
      setErr(e.message);
    }
  };

  const toggleNotifyMode = async (notifyAllGrades) => {
    try {
      await fetch('/api/admin/line-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
        body: JSON.stringify({ notifyAllGrades })
      });
      fetchLineStatus(pin);
    } catch {
      // ignore
    }
  };

  const sendLineTest = async () => {
    setLineMsg('กำลังส่งข้อความทดสอบ...');
    try {
      const res = await fetch('/api/admin/line-test', {
        method: 'POST',
        headers: { 'x-admin-pin': pin }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setLineMsg(data.error || 'ส่งทดสอบไม่สำเร็จค่ะ');
      } else {
        setLineMsg('ส่งข้อความทดสอบเข้ากลุ่ม LINE สำเร็จแล้วค่ะ ✓');
      }
    } catch {
      setLineMsg('เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จค่ะ');
    }
  };

  useEffect(() => {
    if (pin) fetchLeads(pin);
  }, []);

  const updateStatus = async (id, status) => {
    await fetch(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
      body: JSON.stringify({ status })
    });
    fetchLeads(pin);
  };

  if (!authed) {
    return (
      <main className="screen">
        <section className="card-col unlock" style={{ marginTop: '12vh' }}>
          <img src="/img/tori-logo.webp" alt="TORI" style={{ height: 42, marginBottom: 14 }} />
          <h1 className="q-title" style={{ fontSize: 28 }}>
            CRM คัดเกรดลีด — TORI Ads Health Score
          </h1>
          <p className="hint">กรอกรหัส PIN สำหรับทีม TORI เพื่อดูลีดเกรด A–B คำตอบครบ 15 ข้อ และบทเปิดสายโทรนัด Ads Audit ค่ะ</p>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              fetchLeads(pin);
            }}
          >
            <label>
              <span>รหัส Admin PIN</span>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="กรอกรหัส PIN (ค่าเริ่มต้น 2027)"
              />
            </label>
            {err && <p className="form-error">{err}</p>}
            <button className="btn" type="submit">
              เข้าสู่หน้าจัดการลีด
            </button>
            <button type="button" className="link-btn" onClick={onExit}>
              ← กลับหน้าแบบประเมินลูกค้า
            </button>
          </form>
        </section>
      </main>
    );
  }

  const shown = leads.filter((l) => {
    const g = l.assessment?.grade || 'D';
    if (filterGrade === 'ALL') return true;
    if (filterGrade === 'AB') return g === 'A' || g === 'B';
    return g === filterGrade;
  });

  const countA = leads.filter((l) => l.assessment?.grade === 'A').length;
  const countB = leads.filter((l) => l.assessment?.grade === 'B').length;
  const countC = leads.filter((l) => l.assessment?.grade === 'C').length;

  return (
    <main className="admin-wrap">
      <div className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img src="/img/tori-logo.webp" alt="TORI" style={{ height: 38 }} />
          <div>
            <h2 style={{ margin: 0, color: 'var(--tori-navy)' }}>CRM คัดลีด TORI Ads Health Score (งบ 100,000+/ด.)</h2>
            <small style={{ color: 'var(--muted)' }}>
              เกรด A โทรใน 24 ชม. · เกรด B โทรใน 48 ชม. · เกรด C–F ดูแลผ่าน LINE OA & Retarget
            </small>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a
            className="btn"
            style={{ padding: '10px 22px', fontSize: 14 }}
            href={`/api/admin/leads.csv?pin=${encodeURIComponent(pin)}`}
          >
            ดาวน์โหลด Excel (.CSV)
          </a>
          <button type="button" className="btn-ghost" style={{ padding: '10px 20px', fontSize: 14 }} onClick={onExit}>
            เปิดหน้าเว็บลูกค้า
          </button>
        </div>
      </div>

      <div
        className="admin-table-box"
        style={{
          marginBottom: 16,
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12
        }}
      >
        <div>
          <b style={{ color: 'var(--tori-navy)' }}>
            🎀 แจ้งเตือน LINE อัตโนมัติผ่านบอท มินมิน🎀 (@599fgktd):{' '}
          </b>
          {lineStatus?.connected ? (
            <span style={{ color: '#166534', fontWeight: 700 }}>
              เชื่อมต่อกลุ่ม LINE เรียบร้อยแล้ว ✓
            </span>
          ) : (
            <span style={{ color: '#ea580c', fontWeight: 600 }}>
              รอเชิญบอท @599fgktd (มินมิน🎀) เข้ากลุ่ม LINE ค่ะ
            </span>
          )}
          {lineMsg && (
            <div style={{ fontSize: 13, color: 'var(--tori-azure)', marginTop: 4 }}>{lineMsg}</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={lineStatus?.notifyAllGrades === false ? 'AB' : 'ALL'}
            onChange={(e) => toggleNotifyMode(e.target.value === 'ALL')}
            style={{
              padding: '7px 10px',
              borderRadius: 9,
              border: '1px solid var(--line-strong)',
              fontFamily: 'inherit',
              fontSize: 13.5
            }}
          >
            <option value="ALL">เด้งแจ้งเตือนทุกเกรด (A–F)</option>
            <option value="AB">เด้งเฉพาะเกรด A–B งบ 100k+ (ประหยัดโควตา)</option>
          </select>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '7px 14px', fontSize: 13.5 }}
            onClick={sendLineTest}
          >
            ทดสอบส่งเข้า LINE
          </button>
        </div>
      </div>

      <div className="admin-kpis">
        <div className="admin-kpi">
          <small>ลีดเกรด A (โทรใน 24 ชม.)</small>
          <b style={{ color: '#166534' }}>{countA} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>ลีดเกรด B (โทรใน 48 ชม.)</small>
          <b style={{ color: 'var(--tori-azure)' }}>{countB} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>ลีดเกรด C (งบ 50k–100k รอโต)</small>
          <b>{countC} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>ตัวกรองคิวโทรเซลล์</small>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            style={{
              marginTop: 6,
              width: '100%',
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--line-strong)',
              fontFamily: 'inherit'
            }}
          >
            <option value="AB">🔥 เฉพาะเกรด A–B งบ 100k+ ({countA + countB})</option>
            <option value="ALL">แสดงทุกรายชื่อ ({leads.length})</option>
            <option value="A">เกรด A — เจ้าของ + งบ 100k+ + พร้อมเริ่ม</option>
            <option value="B">เกรด B — งบ 100k+ (นัดพร้อมเจ้าของ)</option>
            <option value="C">เกรด C — งบ 50k–100k + เริ่มเร็ว</option>
            <option value="D">เกรด D — งบต่ำกว่า 50k (ส่งความรู้)</option>
            <option value="F">เกรด F — แค่อยากรู้คะแนน / เอเจนซี่</option>
          </select>
        </div>
      </div>

      <div className="admin-table-box">
        {shown.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px 0' }}>
            ยังไม่มีรายชื่อในตัวกรองนี้ค่ะ (สามารถเลือก “แสดงทุกรายชื่อ” เพื่อดูลีดทุกเกรดได้ค่ะ)
          </p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>วัน-เวลา / แคมเปญ</th>
                <th>เกรด & รหัส</th>
                <th>ลูกค้า & ลิงก์เพจ</th>
                <th>งบแอด / บทบาท / เวลาเริ่ม</th>
                <th>คะแนน 4 ด้าน & บทเปิดสายโทร</th>
                <th>สถานะติดตาม</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((lead) => {
                const a = lead.assessment || {};
                const g = a.grade || 'D';
                const sc = a.scores || {};
                const isExpanded = openLeadId === lead.id;
                const pageHref =
                  lead.pageUrl && /^https?:\/\//i.test(lead.pageUrl) ? lead.pageUrl : null;

                return (
                  <tr key={lead.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                      <div>{lead.createdAt}</div>
                      {lead.utm?.utm_campaign && (
                        <small style={{ color: 'var(--tori-azure)', display: 'block' }}>
                          แคมเปญ: {lead.utm.utm_campaign}
                        </small>
                      )}
                      {lead.utm?.utm_source && (
                        <small style={{ color: 'var(--muted)', display: 'block' }}>
                          ที่มา: {lead.utm.utm_source}
                        </small>
                      )}
                    </td>
                    <td>
                      <span className={`grade-pill grade-${g}`}>เกรด {g}</span>
                      <b style={{ display: 'block', color: 'var(--tori-navy)', marginTop: 4 }}>{a.code}</b>
                      <small style={{ color: 'var(--muted)' }}>{a.archetypeName}</small>
                    </td>
                    <td>
                      <b>{lead.name}</b>
                      <div>โทร: {lead.phone || '-'}</div>
                      <div>LINE: {lead.lineId || '-'}</div>
                      {lead.pageUrl && (
                        <div style={{ marginTop: 4 }}>
                          {pageHref ? (
                            <a
                              href={pageHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: 'var(--tori-azure)', fontWeight: 600 }}
                            >
                              เปิดดูเพจลูกค้า ↗
                            </a>
                          ) : (
                            <span style={{ color: 'var(--tori-cobalt)' }}>เพจ/ร้าน: {lead.pageUrl}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: 13.5 }}>
                      <div>
                        <b>งบแอด:</b> {a.adBudget || '-'}
                      </div>
                      <div>
                        <b>ยอดขาย:</b> {a.monthlyRevenue || '-'}
                      </div>
                      <div>
                        <b>บทบาท:</b> {a.role || '-'}
                      </div>
                      <div>
                        <b>เริ่ม:</b> {a.timeline || '-'}
                      </div>
                    </td>
                    <td style={{ minWidth: 280 }}>
                      <b>รวม {a.total}/100</b>{' '}
                      <small style={{ color: 'var(--muted)' }}>
                        (ครีเอทีฟ {sc.creative} · วัดผล {sc.tracking} · โครงสร้าง {sc.structure} · แชท {sc.closing})
                      </small>
                      <div className="call-opener">
                        <b>สิ่งที่ต้องทำ:</b> {a.followUp}
                        <br />
                        <b>ประโยคเปิดสาย 5 นาทีแรก:</b> “เห็นคะแนนด้าน{a.lowestFacetName || 'การวัดผล'}ของคุณได้{' '}
                        {a.lowestFacetScore ?? a.total}/100 และติดเรื่อง {a.painPoints || 'ประสิทธิภาพแอด'} อยากรู้ไหมคะว่าในบัญชีจริงรั่วตรงไหน?”
                      </div>
                      <button
                        type="button"
                        className="link-btn"
                        style={{ marginTop: 6, fontSize: 12.5, color: 'var(--tori-azure)' }}
                        onClick={() => setOpenLeadId(isExpanded ? null : lead.id)}
                      >
                        {isExpanded ? 'ซ่อนคำตอบ 15 ข้อ ▲' : 'ดูคำตอบครบทั้ง 15 ข้อ ▼'}
                      </button>
                      {isExpanded && Array.isArray(a.allAnswers) && (
                        <div className="answers-drawer">
                          {a.allAnswers.map((item) => (
                            <div key={item.id}>
                              <b>ข้อ {item.no}:</b> {item.answer}
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      <select
                        value={lead.status || 'รอโทรนัด Audit'}
                        onChange={(e) => updateStatus(lead.id, e.target.value)}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 8,
                          border: '1px solid var(--line-strong)',
                          fontFamily: 'inherit',
                          fontSize: 13
                        }}
                      >
                        <option value="รอโทรนัด Audit">รอโทรนัด Audit</option>
                        <option value="นัด Ads Audit 30 นาทีแล้ว">นัด Ads Audit 30 นาทีแล้ว</option>
                        <option value="Audit แล้ว / ส่งใบเสนอราคาใน 24 ชม.">Audit แล้ว / ส่งใบเสนอราคา</option>
                        <option value="ปิดดีลลูกค้าสำเร็จ ✓">ปิดดีลลูกค้าสำเร็จ ✓</option>
                        <option value="ดูแลต่อทาง LINE OA / Retarget">ดูแลต่อ LINE OA / Retarget</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}

export default function App() {
  const [route, navigate] = useHashRoute();
  const [answers, setAnswers] = useState(loadSavedAnswers);
  const [unlocked, setUnlockedState] = useState(() => safeStorage.get(STORAGE_UNLOCKED) === '1');
  const [publicCfg, setPublicCfg] = useState({ lineOaId: CONTACT_INFO.lineId, metaPixelId: '' });

  useEffect(() => {
    fetch('/api/public-config')
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg && cfg.ok) {
          setPublicCfg(cfg);
          if (cfg.metaPixelId) initBrowserPixel(cfg.metaPixelId);
        }
      })
      .catch(() => {});
  }, []);

  const setUnlocked = (flag) => {
    safeStorage.set(STORAGE_UNLOCKED, flag ? '1' : null);
    setUnlockedState(flag);
  };

  useEffect(() => {
    safeStorage.set(STORAGE_ANSWERS, JSON.stringify(answers));
  }, [answers]);

  if (route === 'admin') {
    return (
      <>
        <BackgroundCanvas />
        <AdminDashboard onExit={() => navigate('')} />
      </>
    );
  }

  const visList = visibleQuestions(answers);
  const realList = realQuestions(answers);
  const isPrefilledDone = (qId) => prefilledIds.includes(qId) && (answers[qId] ?? []).length > 0;

  const goNextFrom = (currentId, nextAnswers) => {
    const updatedVis = visibleQuestions(nextAnswers);
    const idx = updatedVis.findIndex((q) => q.id === currentId);
    const nextQ = updatedVis.slice(idx + 1).find((q) => !isPrefilledDone(q.id));
    navigate(nextQ ? `q/${nextQ.id}` : 'unlock');
  };

  const firstUnanswered = () => visList.find((q) => !isPrefilledDone(q.id));

  const handleRestart = () => {
    setAnswers({});
    safeStorage.set(STORAGE_PREFILLED, null);
    prefilledIds.length = 0;
    setUnlocked(false);
    navigate('');
  };

  if (route.startsWith('q/')) {
    const qId = route.slice(2);
    const q = QUESTIONS.find((item) => item.id === qId);
    const visIdx = visList.findIndex((item) => item.id === qId);
    if (!q || visIdx < 0) {
      navigate('');
      return null;
    }

    const prevQ = visList
      .slice(0, visIdx)
      .reverse()
      .find((item) => !isPrefilledDone(item.id));

    const answeredCount = realList.filter((item) => (answers[item.id] ?? []).length > 0 && item.id !== q.id).length;
    const currentNumber = realList.findIndex((item) => item.id === q.id) + 1;
    const remainingCount = realList
      .slice(realList.findIndex((item) => item.id === q.id))
      .filter((item) => !isPrefilledDone(item.id)).length;
    const totalCount = realList.length;
    const pct = Math.min(answeredCount / Math.max(totalCount, 1), 0.96) * 100;

    const topBar = (
      <header className="topbar">
        <button className="back" onClick={() => navigate(prevQ ? `q/${prevQ.id}` : '')} aria-label="ย้อนกลับ">
          ←
        </button>
        <div className="progress">
          <div style={{ width: `${pct}%` }} />
        </div>
        <img className="topbar-logo" src="/img/tori-logo.webp" alt="TORI Marketing" />
      </header>
    );

    if (q.type === 'bridge') {
      return (
        <>
          <BackgroundCanvas />
          <main className="screen">
            {topBar}
            <section className="card-col bridge" key={q.id}>
              <div className="bridge-check rise">✓</div>
              <h1 className="q-title rise">{BRIDGE_COPY.title}</h1>
              {BRIDGE_COPY.lines.map((line, idx) => (
                <p key={line} className="bridge-line rise" style={delayVar(idx + 1)}>
                  {line}
                </p>
              ))}
              <div className="actions">
                <button className="btn rise" style={delayVar(3)} onClick={() => goNextFrom(q.id, answers)}>
                  {BRIDGE_COPY.cta}
                </button>
              </div>
            </section>
          </main>
        </>
      );
    }

    const picked = answers[q.id] ?? [];
    const multiLocked = q.type === 'multi' && q.max != null && picked.length >= q.max;

    return (
      <>
        <BackgroundCanvas />
        <main className="screen">
          {topBar}
          <section className="card-col" key={q.id}>
            <p className="eyebrow">
              คำถามที่ {currentNumber} จาก {totalCount}
              {remainingCount <= 2 && <span className="almost">อีก {remainingCount} ข้อรู้ผลทันที</span>}
            </p>
            <h1 className={'q-title' + (q.title.length > 56 ? ' long' : '')}>{q.title}</h1>
            {q.hint && <p className="hint">{q.hint}</p>}

            <div className="options" role={q.type === 'single' ? 'radiogroup' : 'group'}>
              {q.options.map((opt, idx) => {
                const isSelected = picked.includes(opt.id);
                const isLocked = multiLocked && !isSelected;
                const showCorrect = Boolean(q.explain && picked.length > 0 && opt.id === q.correct);
                const showWrongPicked = Boolean(q.explain && isSelected && opt.id !== q.correct);

                return (
                  <button
                    key={opt.id}
                    type="button"
                    style={delayVar(idx)}
                    className={
                      'option' +
                      (isSelected ? ' on' : '') +
                      (isLocked ? ' locked' : '') +
                      (showCorrect ? ' correct' : '') +
                      (showWrongPicked ? ' picked' : '')
                    }
                    role={q.type === 'single' ? 'radio' : 'checkbox'}
                    aria-checked={isSelected}
                    aria-disabled={isLocked || undefined}
                    onClick={() => {
                      if (q.type === 'single') {
                        if (q.explain && picked.length > 0) return;
                        const nextAns = { ...answers, [q.id]: [opt.id] };
                        setAnswers(nextAns);
                        if (!q.explain) {
                          setTimeout(() => goNextFrom(q.id, nextAns), 180);
                        }
                      } else {
                        if (isLocked) return;
                        const nextList = isSelected ? picked.filter((x) => x !== opt.id) : [...picked, opt.id];
                        setAnswers({ ...answers, [q.id]: nextList });
                      }
                    }}
                  >
                    <span className={q.type === 'single' ? 'dot' : 'box'} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {q.explain && picked.length > 0 && (
              <div
                className="explain rise"
                role="status"
                ref={(el) => el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })}
              >
                <b>
                  {picked[0] === q.correct
                    ? '✓ ถูกต้อง! ตรงกับมาตรฐาน Performance Marketing ของ TORI ค่ะ'
                    : '💡 เฉลยแนวทางจากทีม Performance ของ TORI Marketing'}
                </b>
                <p>{q.explain}</p>
                <div className="actions" style={{ marginTop: 16 }}>
                  <button type="button" className="btn" onClick={() => goNextFrom(q.id, answers)}>
                    ข้อถัดไป →
                  </button>
                </div>
              </div>
            )}

            {q.type === 'multi' && (
              <div className="actions">
                <button
                  type="button"
                  className="btn"
                  disabled={picked.length === 0 && !q.optional}
                  onClick={() => goNextFrom(q.id, answers)}
                >
                  {picked.length > 0 || !q.optional ? 'ถัดไป →' : 'ข้ามข้อนี้'}
                </button>
              </div>
            )}
          </section>
        </main>
      </>
    );
  }

  const allComplete = isAllAnswered(answers);

  if (route === 'unlock') {
    if (!allComplete) {
      navigate('');
      return null;
    }
    const lastQ = [...visList].reverse().find((q) => !isPrefilledDone(q.id));
    return (
      <>
        <BackgroundCanvas />
        <UnlockScreen
          answers={answers}
          onBack={() => navigate(lastQ ? `q/${lastQ.id}` : '')}
          onDone={() => {
            setUnlocked(true);
            navigate('result');
          }}
        />
      </>
    );
  }

  if (route === 'result') {
    if (!allComplete) {
      navigate('');
      return null;
    }
    if (!unlocked) {
      navigate('unlock');
      return null;
    }
    const lastQ = [...visList].reverse().find((q) => !isPrefilledDone(q.id));
    return (
      <>
        <BackgroundCanvas />
        <ResultScreen
          answers={answers}
          lineOaId={publicCfg.lineOaId}
          onBack={() => navigate(lastQ ? `q/${lastQ.id}` : '')}
          onRestart={handleRestart}
        />
      </>
    );
  }

  const prefilledCount = prefilledIds.filter((id) => (answers[id] ?? []).length > 0).length;

  return (
    <>
      <BackgroundCanvas />
      <main className="screen landing">
        <div className="logo-badge rise" style={delayVar(0)}>
          <img className="logo" src="/img/tori-logo.webp" alt="TORI Marketing" />
        </div>
        <br />
        <span className="pill rise" style={delayVar(0)}>
          ✦ {BRAND_META.brand}
        </span>

        <h1 className="hero-title rise" style={delayVar(1)}>
          {BRAND_META.titlePre}
          <span className="accent">{BRAND_META.titleAccent}</span>
          {BRAND_META.titlePost}
        </h1>

        <p className="lead rise" style={delayVar(2)}>
          {BRAND_META.subtitle}
        </p>

        {prefilledCount > 0 && (
          <div>
            <p className="prefilled rise" style={delayVar(2)}>
              {BRAND_META.prefilled(prefilledCount)}
            </p>
          </div>
        )}

        <button
          type="button"
          className="btn rise"
          style={delayVar(3)}
          onClick={() => {
            const preserved = Object.fromEntries(
              Object.entries(answers).filter(([k]) => prefilledIds.includes(k))
            );
            setAnswers(preserved);
            setUnlocked(false);
            const nextQ =
              visibleQuestions(preserved).find(
                (q) => !(prefilledIds.includes(q.id) && (preserved[q.id] ?? []).length > 0)
              ) ??
              firstUnanswered() ??
              QUESTIONS[0];
            navigate(`q/${nextQ.id}`);
          }}
        >
          {BRAND_META.cta} →
        </button>

        <p className="under-cta rise" style={delayVar(3)}>
          {BRAND_META.underCta}
        </p>

        <div className="steps">
          {BRAND_META.steps.map((st, idx) => (
            <div key={st.title} className="step rise" style={delayVar(idx + 4)}>
              <span className="step-icon">{st.icon}</span>
              <small>ขั้นตอนที่ {idx + 1}</small>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </div>
          ))}
        </div>

        <footer className="footer">{BRAND_META.footer}</footer>
      </main>
    </>
  );
}
