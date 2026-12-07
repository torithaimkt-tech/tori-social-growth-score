import React, { useEffect, useState } from 'react';
import {
  ARCHETYPES,
  BRAND_META,
  BRIDGE_COPY,
  BUNDLES,
  CONTACT_INFO,
  INDUSTRIES,
  MICRO_HIGHLIGHTS,
  PILLARS,
  PREFILL_PARAM_MAP,
  QUESTIONS,
  TEAM_SHOWCASE,
  UNLOCK_COPY,
  buildToldLines,
  computeAssessment,
  formatPickedText,
  getPickedOptions,
  isAllAnswered,
  realQuestions,
  visibleQuestions
} from './quizData';

const STORAGE_ANSWERS = 'tori-score-answers';
const STORAGE_UNLOCKED = 'tori-score-unlocked';
const STORAGE_CONTACT = 'tori-score-contact';
const STORAGE_UTM = 'tori-score-utm';
const STORAGE_CHAT_TOKEN = 'tori-chat-token';
const STORAGE_PREFILLED = 'tori-prefilled';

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
  email: '',
  lineId: '',
  shopName: '',
  industry: '',
  hasCoordinator: false,
  coordinatorName: '',
  coordinatorPhone: ''
};

function loadSavedContact() {
  try {
    return { ...DEFAULT_CONTACT, ...JSON.parse(safeStorage.get(STORAGE_CONTACT) ?? '{}') };
  } catch {
    return DEFAULT_CONTACT;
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
  c: ['#03CCDC', '#0E83DA', '#1B29D8', '#BCE3F2'][i % 4]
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
          <stop offset="0" stopColor="#E7FAFF" />
          <stop offset="0.28" stopColor="#03CCDC" />
          <stop offset="0.58" stopColor="#0E83DA" />
          <stop offset="0.82" stopColor="#7FE7F5" />
          <stop offset="1" stopColor="#1B29D8" />
        </linearGradient>
        <linearGradient id="toriRimInner" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#BCE3F2" />
          <stop offset="1" stopColor="#0E83DA" />
        </linearGradient>
        <radialGradient id="toriFace" cx="0.35" cy="0.28" r="0.95">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.52" stopColor="#EAF8FE" />
          <stop offset="1" stopColor="#BCE3F2" />
        </radialGradient>
        <linearGradient id="toriNumGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03CCDC" />
          <stop offset="0.52" stopColor="#0E83DA" />
          <stop offset="1" stopColor="#1B29D8" />
        </linearGradient>
        <linearGradient id="ribLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03CCDC" />
          <stop offset="1" stopColor="#102B52" />
        </linearGradient>
        <linearGradient id="ribRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E83DA" />
          <stop offset="1" stopColor="#1B29D8" />
        </linearGradient>
        <linearGradient id="glintSweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.82" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="toriHalo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.45" stopColor="#03CCDC" stopOpacity="0.38" />
          <stop offset="1" stopColor="#0E83DA" stopOpacity="0" />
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

      <text className="ring-text" fontSize="15.5" letterSpacing="4" fill="#102B52" dominantBaseline="central">
        <textPath href="#arcTop" startOffset="50%" textAnchor="middle">
          {ringTop}
        </textPath>
      </text>
      <text className="ring-text" fontSize="13" letterSpacing="2.8" fill="#102B52" dominantBaseline="central">
        <textPath href="#arcBottom" startOffset="50%" textAnchor="middle">
          {ringBottom}
        </textPath>
      </text>
      <text x="44" y="305" fontSize="15" fill="#102B52" textAnchor="middle">
        ✦
      </text>
      <text x="356" y="305" fontSize="15" fill="#102B52" textAnchor="middle">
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
        <rect x="176" y="368" width="48" height="3.5" rx="1.75" fill="#0E83DA" opacity="0.7" />
        <text x="200" y="395" fontSize="17.5" fontWeight="800" fill="#102B52">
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

function makeLineOaUrl(message) {
  return `https://line.me/R/oaMessage/${CONTACT_INFO.lineId}/?${encodeURIComponent(message)}`;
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
  const [coordConsent, setCoordConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const bind = (field) => ({
    value: form[field],
    onChange: (e) => setForm({ ...form, [field]: e.target.value })
  });

  const hasCoordDetails =
    form.hasCoordinator && (form.coordinatorName.trim() !== '' || form.coordinatorPhone.trim() !== '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      return setError('กรุณากรอกชื่อหรือชื่อเล่นของคุณก่อนนะคะ');
    }
    if (!form.phone.trim() && !form.lineId.trim() && !form.email.trim()) {
      return setError('กรุณากรอกเบอร์โทรศัพท์ หรือ LINE ID อย่างน้อย 1 ช่องทางเพื่อรับผลวิเคราะห์ค่ะ');
    }
    if (!consent) {
      return setError('กรุณาติ๊กยินยอมรับผลวิเคราะห์และคำปรึกษาก่อนเปิดดูผลนะคะ');
    }
    if (hasCoordDetails && !coordConsent) {
      return setError('กรุณายืนยันว่าได้รับความยินยอมจากผู้ประสานงาน/แอดมินร้านแล้วค่ะ');
    }

    setSubmitting(true);
    setError('');
    const cleanContact = hasCoordDetails
      ? form
      : { ...form, hasCoordinator: false, coordinatorName: '', coordinatorPhone: '' };

    try {
      const honeypot = new FormData(e.currentTarget).get('website') || '';
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...cleanContact,
          coordinatorConsent: hasCoordDetails ? coordConsent : false,
          answers,
          consent,
          consentText: hasCoordDetails
            ? `${UNLOCK_COPY.consent} ${UNLOCK_COPY.coordinatorConsent}`
            : UNLOCK_COPY.consent,
          utm: capturedUtm,
          chatToken: capturedChatToken || null,
          website: honeypot
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้งนะคะ');
      }
      safeStorage.set(STORAGE_CONTACT, JSON.stringify(cleanContact));
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้งนะคะ');
    } finally {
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
              <span>
                ชื่อเพจ / ชื่อร้านค้า <small>(ถ้ามี)</small>
              </span>
              <input maxLength={140} placeholder="เช่น เพจร้านเสื้อผ้า / คลินิก..." {...bind('shopName')} />
            </label>
            <label>
              <span>
                LINE ID <small>(ไม่บังคับ)</small>
              </span>
              <input autoCapitalize="none" maxLength={50} placeholder="ไอดีไลน์ของคุณ" {...bind('lineId')} />
            </label>
          </div>

          <div className="form-row">
            <label>
              <span>
                อีเมล <small>(ไม่บังคับ)</small>
              </span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={120}
                placeholder="name@example.com"
                {...bind('email')}
              />
            </label>
            <label>
              <span>
                หมวดหมู่ธุรกิจ <small>(ไม่บังคับ)</small>
              </span>
              <select {...bind('industry')}>
                <option value="">เลือกหมวดธุรกิจของคุณ</option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="consent">
            <input
              type="checkbox"
              checked={form.hasCoordinator}
              onChange={(e) => setForm({ ...form, hasCoordinator: e.target.checked })}
            />
            <span>มีผู้ประสานงาน / แอดมินร้าน ช่วยรับเรื่องและนัดหมายแทน</span>
          </label>

          {form.hasCoordinator && (
            <div className="coordinator rise">
              <label>
                <span>ชื่อผู้ประสานงาน / แอดมิน</span>
                <input maxLength={120} placeholder="ชื่อผู้ประสานงาน" {...bind('coordinatorName')} />
              </label>
              <label>
                <span>เบอร์โทรผู้ประสานงาน</span>
                <input type="tel" inputMode="tel" maxLength={20} placeholder="08x-xxx-xxxx" {...bind('coordinatorPhone')} />
              </label>
            </div>
          )}

          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{UNLOCK_COPY.consent}</span>
          </label>

          {hasCoordDetails && (
            <label className="consent">
              <input type="checkbox" checked={coordConsent} onChange={(e) => setCoordConsent(e.target.checked)} />
              <span>{UNLOCK_COPY.coordinatorConsent}</span>
            </label>
          )}

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'กำลังประมวลผลคะแนนของคุณ...' : UNLOCK_COPY.submit}
          </button>
          <p className="privacy">{UNLOCK_COPY.privacy}</p>
        </form>
      </section>
    </main>
  );
}

function ResultScreen({ answers, onBack, onRestart }) {
  const result = computeAssessment(answers);
  const arch = ARCHETYPES[result.type];
  const contact = loadSavedContact();
  const goalKey = getPickedOptions(answers, 'goal90')[0]?.goal;
  const quote = TEAM_SHOWCASE.quotes[result.type];
  const recBundle = result.recommendedBundle;
  const [copied, setCopied] = useState(false);

  const lineConsultMsg = `สวัสดีค่ะ สนใจรับสิทธิ์ตรวจสุขภาพเพจฟรี 15 นาทีกับทีม TORI Marketing ค่ะ (รหัสผลประเมิน ${result.code} | แพ็กเกจที่ระบบแนะนำ: ${recBundle.name})`;
  const lineUrl = makeLineOaUrl(lineConsultMsg);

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
          <span className="accent">{contact.shopName || contact.name || 'ร้านคุณ'}</span>
        </h1>
        <p className="tier-text rise" style={delayVar(1)}>
          {result.tier.text}
        </p>

        {/* Medal + 4 Dimension Bars */}
        <div className="result-grid">
          <div className="medal-wrap">
            <ToriGrowthMedal
              {...BRAND_META.medal}
              value={<CountUp to={result.total} />}
              tier={result.tier.name}
            />
          </div>

          <ul className="summary">
            {result.scores.map((s, idx) => (
              <li key={s.id} style={delayVar(idx)}>
                <div className="row">
                  <span>{s.name}</span>
                  <b>{s.value}/100</b>
                </div>
                <div className="bar">
                  <i style={{ '--w': `${s.value}%`, '--i': idx }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Personalized Diagnosis Card */}
        <article className="type-card rise">
          <small>
            {contact.industry
              ? `ผลวินิจฉัยเฉพาะธุรกิจหมวด ${contact.industry}`
              : 'รูปแบบสถานะโซเชียลของร้านคุณ'}
          </small>
          <h2>
            คุณคือ “{arch.en}”
            <span>{arch.name}</span>
          </h2>
          <p>{arch.text}</p>

          <h3>สรุปจากข้อมูลที่คุณบอกเรา…</h3>
          <ul className="told">
            {buildToldLines(answers, result.type).map((line, i) => (
              <li key={i}>
                <BoldMarkdown text={line} />
              </li>
            ))}
          </ul>

          <div className="gap">
            <div>
              <small>สถานการณ์ปัจจุบัน</small>
              <p>
                การโพสต์: <b>{formatPickedText(answers, 'postFreq') || '—'}</b>
              </p>
              <p>
                ระบบรับแชท: <b>{formatPickedText(answers, 'chatState') || '—'}</b>
              </p>
            </div>
            <span className="gap-arrow" aria-hidden="true">
              →
            </span>
            <div className="goal">
              <small>เป้าหมายใน 90 วันข้างหน้า</small>
              <p>
                <b>{formatPickedText(answers, 'goal90') || 'เติบโตครบทุกช่องทาง'}</b>
              </p>
              <p>
                งานที่ให้ TORI ช่วย: <b>{formatPickedText(answers, 'delegateTopics') || 'ดูแลครบวงจร'}</b>
              </p>
            </div>
          </div>

          <h3>ทีมผู้เชี่ยวชาญ TORI Marketing ช่วยปลดล็อกตรงไหน</h3>
          <p>{arch.help}</p>
        </article>

        <p className="closing rise">“{BRAND_META.closing}”</p>

        {/* 3 Strategic Pillars */}
        <div className="pillars">
          {PILLARS.map((p) => {
            const matched = goalKey && p.goals.includes(goalKey);
            return (
              <div key={p.id} className={'pillar' + (matched ? ' on' : '')}>
                <small>{p.en}</small>
                <h3>{p.th}</h3>
                <p>{p.text}</p>
                {matched && <em>ตรงกับเป้าหมายอันดับ 1 ของคุณ</em>}
              </div>
            );
          })}
        </div>

        {/* Dynamic Recommended Hero Bundle */}
        <h2 className="section-title">แพ็กเกจที่ระบบจับคู่ให้ตรงกับโจทย์ร้านของคุณที่สุด</h2>
        <p className="section-sub">
          คัดจาก 6 แพ็กเกจสุดคุ้มของ TORI Marketing เพื่อให้คุณเริ่มต้นได้คุ้มงบและเห็นผลไวที่สุดค่ะ
        </p>

        <div className="rec-bundle">
          <span className="rec-ribbon">★ แนะนำอันดับ 1 สำหรับผลคะแนนของคุณ ({recBundle.code})</span>
          <div className="rec-header">
            <div>
              <small style={{ color: 'var(--tori-azure)', fontWeight: 700 }}>{recBundle.tag}</small>
              <h3>{recBundle.name}</h3>
              <p>{recBundle.summary}</p>
            </div>
            <div className="rec-price-box">
              <s>ราคาแยกปกติ {recBundle.normalPrice}</s>
              <b>{recBundle.price}</b>
              <span>{recBundle.unit}</span>
            </div>
          </div>
          <ul className="stack">
            {recBundle.items.map((it, idx) => (
              <li key={idx}>
                <span>{it}</span>
              </li>
            ))}
          </ul>
          <div className="actions" style={{ marginTop: 20 }}>
            <a className="btn" href={lineUrl} target="_blank" rel="noopener noreferrer">
              รับแพ็กเกจนี้ / ปรึกษาทีมงานทาง LINE
            </a>
            <a className="btn-ghost" href={CONTACT_INFO.messengerUrl} target="_blank" rel="noopener noreferrer">
              ทัก Messenger เพจ TORI
            </a>
          </div>
        </div>

        {/* All 6 Bundles Comparison Grid */}
        <h3 style={{ color: 'var(--tori-navy)', marginTop: 36, marginBottom: 6, fontSize: 21 }}>
          เปรียบเทียบทั้ง 6 แพ็กเกจหลัก (เลือกปรับตามงบได้อิสระ)
        </h3>
        <div className="bundle-grid">
          {BUNDLES.map((b) => (
            <div key={b.id} className={'bundle-mini' + (b.id === recBundle.id ? ' active' : '')}>
              <div>
                <small>{b.code}</small>
                <h4>{b.name}</h4>
                <p>{b.summary}</p>
              </div>
              <div className="bundle-mini-price">
                <s>{b.normalPrice}</s>
                <b>{b.price}</b>
              </div>
            </div>
          ))}
        </div>

        {/* Micro-Services Teaser (66 Services starting at 99.-) */}
        <h3 style={{ color: 'var(--tori-navy)', marginTop: 36, marginBottom: 6, fontSize: 20 }}>
          หรืออยากลองชิมลางจาก “66 บริการย่อยรายครั้ง” (เริ่มต้นหลักสิบ–หลักร้อย ไม่ผูกมัด)
        </h3>
        <div className="micro-chips">
          {MICRO_HIGHLIGHTS.map((m) => (
            <div key={m.code} className="micro-chip">
              <span>
                <strong style={{ color: 'var(--tori-navy)' }}>{m.code}</strong> {m.name}
              </span>
              <b>{m.price}</b>
            </div>
          ))}
        </div>

        {/* 3 Alternating Behind-the-Scenes Cards */}
        <h2 className="section-title">{TEAM_SHOWCASE.dayTitle}</h2>
        <p className="section-sub">{TEAM_SHOWCASE.daySub}</p>
        <div className="day">
          {TEAM_SHOWCASE.day.map((d) => (
            <article key={d.tag} className="day-item">
              <div className="day-photos">
                {d.photos.map((ph) => (
                  <img key={ph.src} src={ph.src} alt={ph.alt} loading="lazy" />
                ))}
              </div>
              <div className="day-text">
                <small>
                  {d.time} · {d.tag}
                </small>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Horizontal Portfolio Gallery */}
        <h2 className="section-title">{TEAM_SHOWCASE.portfolioTitle}</h2>
        <p className="section-sub">{TEAM_SHOWCASE.portfolioSub}</p>
        <div className="speakers" tabIndex={0} aria-label="ตัวอย่างผลงานกราฟิก 4K ของ TORI Marketing">
          {TEAM_SHOWCASE.portfolio.map((img) => (
            <img key={img.src} src={img.src} alt={img.alt} loading="lazy" />
          ))}
        </div>

        {/* Social Proof Stats & Testimonial */}
        <h2 className="section-title">{BRAND_META.galleryTitle}</h2>
        <div className="stats">
          {CONTACT_INFO.stats.map((st) => (
            <div key={st.label}>
              <b>{st.value}</b>
              <span>{st.label}</span>
            </div>
          ))}
        </div>
        {quote && (
          <blockquote className="quote">
            “{quote.text}”
            <cite>— {quote.by}</cite>
          </blockquote>
        )}

        {/* 15-Min Free Audit Consult Card */}
        <div className="director">
          <img src="/img/portfolio/p4-8020.webp" alt="ทีมที่ปรึกษา TORI Marketing" loading="lazy" />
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
                กลับไปที่แชทเพจ TORI Marketing
              </a>
            )}
            <a
              className={capturedChatToken ? 'btn-ghost' : 'btn'}
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              ทัก LINE {CONTACT_INFO.lineId} รับสิทธิ์ตรวจเพจฟรี 15 นาที
            </a>
            <a className="btn-ghost" href={CONTACT_INFO.messengerUrl} target="_blank" rel="noopener noreferrer">
              ขอดูแคตตาล็อกครบ 66 บริการใน Messenger
            </a>
          </div>
          <p className="contact-line">
            LINE Official: {CONTACT_INFO.lineId} · โทรศัพท์:{' '}
            <a href={`tel:${CONTACT_INFO.phone.replace(/-/g, '')}`}>{CONTACT_INFO.phone}</a> ·{' '}
            {CONTACT_INFO.companyLegal}
          </p>
        </div>

        {/* Dashed Result Code Box */}
        <div className="result-code rise">
          <div className="result-code-left">
            <img src="/img/tori-logo.webp" alt="TORI Marketing" />
            <div>
              <small>รหัสผลประเมินสุขภาพเพจของคุณ</small>
              <b>{result.code}</b>
              <p>แจ้งรหัสนี้ทาง LINE {CONTACT_INFO.lineId} หรือแชทเพจ เพื่อรับแนวทางที่ตรงกับคะแนนของคุณทันทีค่ะ</p>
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
  const [err, setErr] = useState('');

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
    } catch (e) {
      setAuthed(false);
      setErr(e.message);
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
            ศูนย์จัดการรายชื่อลูกค้า (TORI Score Leads)
          </h1>
          <p className="hint">กรอกรหัส PIN สำหรับทีมงานบ้านโทริ เพื่อดูผลประเมินและดาวน์โหลดไฟล์ CSV ค่ะ</p>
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
              เข้าสู่หน้าจัดการ Lead
            </button>
            <button type="button" className="link-btn" onClick={onExit}>
              ← กลับหน้าแบบประเมินลูกค้า
            </button>
          </form>
        </section>
      </main>
    );
  }

  const shown =
    filterGrade === 'ALL'
      ? leads
      : leads.filter((l) => (l.assessment?.readinessGrade || 'C') === filterGrade);

  const hotCount = leads.filter((l) => ['A', 'B'].includes(l.assessment?.readinessGrade)).length;

  return (
    <main className="admin-wrap">
      <div className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img src="/img/tori-logo.webp" alt="TORI" style={{ height: 38 }} />
          <div>
            <h2 style={{ margin: 0, color: 'var(--tori-navy)' }}>กระดานรายชื่อลูกค้า TORI Social Growth Score</h2>
            <small style={{ color: 'var(--muted)' }}>ซิงก์ข้อมูลอัตโนมัติพร้อมเกรดความพร้อมและแพ็กเกจแนะนำ</small>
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

      <div className="admin-kpis">
        <div className="admin-kpi">
          <small>รายชื่อผู้ทำแบบประเมินทั้งหมด</small>
          <b>{leads.length} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>ลูกค้าพร้อมเริ่มงานเร็ว (เกรด A–B)</small>
          <b style={{ color: 'var(--tori-azure)' }}>{hotCount} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>คะแนนสุขภาพเพจเฉลี่ย</small>
          <b>
            {leads.length
              ? Math.round(leads.reduce((s, l) => s + (l.assessment?.total || 0), 0) / leads.length)
              : 0}{' '}
            / 100
          </b>
        </div>
        <div className="admin-kpi">
          <small>กรองตามความพร้อมเริ่มงาน</small>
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
            <option value="ALL">แสดงทุกเกรด ({leads.length})</option>
            <option value="A">เฉพาะเกรด A — พร้อมเริ่มสัปดาห์นี้</option>
            <option value="B">เฉพาะเกรด B — เริ่มเดือนนี้ / ลองงานย่อย</option>
            <option value="C">เฉพาะเกรด C — ขอใบเสนอราคาปรึกษาทีม</option>
            <option value="D">เฉพาะเกรด D — เก็บข้อมูลศึกษา</option>
          </select>
        </div>
      </div>

      <div className="admin-table-box">
        {shown.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px 0' }}>
            ยังไม่มีรายชื่อในหมวดที่เลือกค่ะ ลองทำแบบประเมินทดสอบ 1 รอบเพื่อดูข้อมูลเข้าตารางได้เลยค่ะ
          </p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>วัน-เวลา</th>
                <th>รหัส / เกรด</th>
                <th>ลูกค้า & ร้านค้า</th>
                <th>ช่องทางติดต่อ</th>
                <th>คะแนน & แพ็กเกจแนะนำ</th>
                <th>คำแนะนำทีมขาย</th>
                <th>สถานะติดตาม</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((lead) => {
                const rg = lead.assessment?.readinessGrade || 'C';
                return (
                  <tr key={lead.id}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)', fontSize: 13 }}>{lead.createdAt}</td>
                    <td>
                      <b style={{ display: 'block', color: 'var(--tori-navy)' }}>{lead.assessment?.code}</b>
                      <span className={`grade-pill grade-${rg}`}>เกรด {lead.assessment?.grade}</span>
                    </td>
                    <td>
                      <b>{lead.name}</b>
                      {lead.shopName && <div style={{ color: 'var(--tori-azure)' }}>ร้าน: {lead.shopName}</div>}
                      {lead.industry && <small style={{ color: 'var(--muted)' }}>{lead.industry}</small>}
                    </td>
                    <td>
                      {lead.phone && <div>โทร: {lead.phone}</div>}
                      {lead.lineId && <div>LINE: {lead.lineId}</div>}
                      {lead.email && <small style={{ color: 'var(--muted)' }}>{lead.email}</small>}
                    </td>
                    <td>
                      <b>{lead.assessment?.total}/100 คะแนน</b>
                      <div style={{ fontSize: 13, color: 'var(--tori-cobalt)', fontWeight: 600 }}>
                        {lead.assessment?.recommendedBundleCode}: {lead.assessment?.recommendedBundlePrice}
                      </div>
                    </td>
                    <td style={{ maxWidth: 230, fontSize: 13 }}>{lead.assessment?.followUp}</td>
                    <td>
                      <select
                        value={lead.status || 'รอติดต่อกลับ'}
                        onChange={(e) => updateStatus(lead.id, e.target.value)}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 8,
                          border: '1px solid var(--line-strong)',
                          fontFamily: 'inherit',
                          fontSize: 13
                        }}
                      >
                        <option value="รอติดต่อกลับ">รอติดต่อกลับ</option>
                        <option value="ทักแชท/โทรแล้ว">ทักแชท/โทรแล้ว</option>
                        <option value="ส่งใบเสนอราคาแล้ว">ส่งใบเสนอราคาแล้ว</option>
                        <option value="ปิดการขายสำเร็จ">ปิดการขายสำเร็จ ✓</option>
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
                    ? '✓ ถูกต้อง! ตรงกับแนวทางที่ผู้เชี่ยวชาญ TORI แนะนำค่ะ'
                    : '💡 เฉลยแนวทางจากทีมผู้เชี่ยวชาญ TORI Marketing'}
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
