import React, { useEffect, useRef, useState } from 'react';
import {
  AUDIT_DELIVERABLES,
  BRAND_META,
  CASE_STUDIES,
  CONTACT_INFO,
  FACETS,
  FAQ_ITEMS,
  PREFILL_PARAM_MAP,
  QUESTIONS,
  QUESTION_BY_ID,
  REPORTS,
  SIX_REPORT_LIST,
  TIKTOK_REPORT_COPY,
  UNLOCK_COPY,
  computeAssessment,
  computeSingleFacetLeak,
  getActiveFacets,
  getPickedOptions,
  getQuestionGuideNote,
  getScoreSemanticColor,
  isAllAnswered,
  realQuestions,
  visibleSteps
} from './quizData';
import { initMetaPixel, resetQuizRound, trackLead, trackStartQuiz } from './metaPixel';
import { initGoogleAds } from './googleAds';
import { adSource } from './adSource';
import { formatThaiPretty } from './thaiTypography';

const STORAGE_ANSWERS = 'tori-ads-answers-v3';
const STORAGE_UNLOCKED = 'tori-ads-unlocked-v3';
const STORAGE_CONTACT = 'tori-ads-contact-v3';
const STORAGE_DIRECT_PHONE = 'tori-ads-dphone-v3';
const STORAGE_LEAD_CODE = 'tori-ads-lead-code-v3';
const STORAGE_LANDING_URL = 'tori-ads-landing-url-v3';
const STORAGE_UTM = 'tori-ads-utm-v3';
const STORAGE_CHAT_TOKEN = 'tori-ads-ct-v3';
const STORAGE_PREFILLED = 'tori-ads-prefilled-v3';
const STORAGE_COOKIE_NOTICE = 'tori-ads-cookie-notice';
const STORAGE_FUNNEL_SID = 'tori-ads-funnel-sid-v1';
const STORAGE_FUNNEL_SENT = 'tori-ads-funnel-sent-v1';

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

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ref'];

// Capture full initial landing URL (including ?fbclid=... and UTMs) on very first SPA entry
const capturedLandingUrl = (() => {
  const currentFull = window.location.origin + window.location.pathname + window.location.search;
  const saved = safeStorage.get(STORAGE_LANDING_URL);
  if (window.location.search) {
    safeStorage.set(STORAGE_LANDING_URL, currentFull);
    return currentFull;
  }
  if (saved) return saved;
  safeStorage.set(STORAGE_LANDING_URL, currentFull);
  return currentFull;
})();

const capturedUtm = (() => {
  const params = new URLSearchParams(window.location.search);
  const incoming = Object.fromEntries(UTM_KEYS.filter((k) => params.get(k)).map((k) => [k, params.get(k)]));
  if (Object.keys(incoming).length > 0) {
    safeStorage.set(STORAGE_UTM, JSON.stringify(incoming));
    return incoming;
  }
  try {
    const cached = JSON.parse(safeStorage.get(STORAGE_UTM) ?? 'null');
    if (cached && Object.keys(cached).length > 0) return cached;
  } catch {
    // ignore
  }
  safeStorage.set(STORAGE_UTM, JSON.stringify(incoming));
  return incoming;
})();

const capturedChatToken = (() => {
  const ct = new URLSearchParams(window.location.search).get('ct');
  if (ct && /^[\w-]{4,100}$/.test(ct)) {
    safeStorage.set(STORAGE_CHAT_TOKEN, ct);
  }
  return safeStorage.get(STORAGE_CHAT_TOKEN) ?? '';
})();

// Anonymous non-PII micro-funnel tracker (visit -> start -> midway -> unlock_view -> lead -> click_contact)
function getOrCreateFunnelSid() {
  let sid = safeStorage.get(STORAGE_FUNNEL_SID);
  if (!sid) {
    sid = 'fs_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    safeStorage.set(STORAGE_FUNNEL_SID, sid);
  }
  return sid;
}

function trackFunnelStep(step) {
  try {
    if (window.location.hash.replace(/^#\/?/, '').startsWith('admin')) return;
    const sentMap = JSON.parse(safeStorage.get(STORAGE_FUNNEL_SENT) || '{}');
    if (sentMap[step]) return;
    sentMap[step] = 1;
    safeStorage.set(STORAGE_FUNNEL_SENT, JSON.stringify(sentMap));

    const payload = JSON.stringify({
      sid: getOrCreateFunnelSid(),
      step,
      fromSalespage: capturedUtm?.ref === 'salespage',
      source: adSource(capturedUtm)
    });
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon('/api/funnel-event', blob)) return;
    }
    fetch('/api/funnel-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true
    }).catch(() => {});
  } catch {
    // ignore analytics errors
  }
}

function parsePrefilledFromSearch(search) {
  const params = new URLSearchParams(search);
  const out = {};
  for (const [paramKey, qId] of Object.entries(PREFILL_PARAM_MAP)) {
    const raw = params.get(paramKey);
    const q = QUESTION_BY_ID[qId];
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
  safeStorage.set(STORAGE_DIRECT_PHONE, null);
  safeStorage.set(STORAGE_LEAD_CODE, null);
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

function readBrowserCookie(name) {
  if (typeof document === 'undefined' || !document.cookie) return '';
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const key = part.slice(0, eq).trim();
    if (key === name) {
      const raw = part.slice(eq + 1).trim();
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return '';
}

// Synchronous state + hash router (eliminates async hashchange race & double-click bounce)
function useHashRoute() {
  const getRoute = () => window.location.hash.replace(/^#\/?/, '');
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (next) => {
    const clean = String(next || '').replace(/^\/+/, '');
    const nextHash = clean ? '#/' + clean : '#/';
    setRoute(clean);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return [route, navigate];
}

const delayVar = (i) => ({ '--i': i });

// ================= Consistent SVG Line Icon System (Zero Emojis / Zero Platform Logos) =================

function LineIcon({ name, size = 20 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true'
  };

  switch (name) {
    case 'eye':
      return (
        <svg {...props}>
          <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-3.8-3.8" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...props}>
          <path d="M21 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-5 3v-5.5A7.5 7.5 0 0 1 10.5 4h3A7.5 7.5 0 0 1 21 11.5Z" />
        </svg>
      );
    case 'bag':
      return (
        <svg {...props}>
          <path d="M6 8h12l-1 12H7L6 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case 'music':
      return (
        <svg {...props}>
          <path d="M9 18V6l10-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg {...props}>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
          <path d="M3 12h18" />
        </svg>
      );
    case 'box':
      return (
        <svg {...props}>
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="m12 12 8-4.5" />
          <path d="M12 12v9" />
          <path d="M12 12 4 7.5" />
        </svg>
      );
    case 'video':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <polygon points="10,9 15.5,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'target':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'auction':
      return (
        <svg {...props}>
          <path d="m14.5 5.5 4 4" />
          <path d="m12 8 4 4" />
          <path d="m5 19 6.5-6.5" />
          <path d="M13 4 19.5 10.5 16 14 9.5 7.5 13 4Z" />
          <path d="M4 21h8" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...props}>
          <path d="M4 19h16" />
          <path d="M7 16v-4" />
          <path d="M12 16V8" />
          <path d="M17 16V5" />
        </svg>
      );
    case 'trend':
      return (
        <svg {...props}>
          <path d="m3 16 6-6 4 4 8-8" />
          <path d="M15 6h6v6" />
        </svg>
      );
    case 'coin':
    case 'coins':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v9" />
          <path d="M14.5 9.5c0-1-1.1-1.5-2.5-1.5s-2.5.6-2.5 1.7c0 2.2 5 1.6 5 4.1 0 1.2-1.1 1.8-2.5 1.8s-2.5-.6-2.5-1.6" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...props}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
        </svg>
      );
    case 'crown':
      return (
        <svg {...props}>
          <path d="m3 18 2-11 7 5 7-5 2 11H3Z" />
        </svg>
      );
    case 'rocket':
      return (
        <svg {...props}>
          <path d="M4.5 16.5c-1.5 1.3-2 4.5-2 4.5s3.2-.5 4.5-2c.8-.8.8-2 0-2.7a2 2 0 0 0-2.5.2Z" />
          <path d="m12 15-3-3a22 22 0 0 1 3.8-8.6A12.8 12.8 0 0 1 21 3a12.8 12.8 0 0 1-.4 8.2A22 22 0 0 1 12 15Z" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="M16 5.5a3 3 0 0 1 0 5.5" />
          <path d="M18 14.2a4.8 4.8 0 0 1 2.5 4.3" />
        </svg>
      );
    case 'user':
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 19a7 7 0 0 1 14 0" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...props}>
          <polygon points="12 3 21 8 12 13 3 8 12 3" />
          <path d="m3 13 9 5 9-5" />
          <path d="m3 17.5 9 4.5 9-4.5" />
        </svg>
      );
    case 'bell':
      return (
        <svg {...props}>
          <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z" />
          <path d="M10 19a2 2 0 0 0 4 0" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
          <path d="M8 3v4" />
          <path d="M16 3v4" />
          <path d="M3.5 10h17" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...props}>
          <path d="M20 11A8 8 0 0 0 6.3 6.3L4 8.5" />
          <path d="M4 4.5v4h4" />
          <path d="M4 13a8 8 0 0 0 13.7 4.7L20 15.5" />
          <path d="M20 19.5v-4h-4" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 3 5 6v6c0 5 3.4 8 7 9 3.6-1 7-4 7-9V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8.5 12.2 2.4 2.4 4.8-4.8" />
        </svg>
      );
    case 'flag':
      return (
        <svg {...props}>
          <path d="M5 21V4" />
          <path d="M5 4h12l-2.5 4L17 12H5" />
        </svg>
      );
    case 'link':
      return (
        <svg {...props}>
          <path d="M10 13a5 5 0 0 0 7.1 0l2.1-2.1a5 5 0 0 0-7.1-7.1L10.8 5" />
          <path d="M14 11a5 5 0 0 0-7.1 0l-2.1 2.1a5 5 0 0 0 7.1 7.1L13.2 19" />
        </svg>
      );
    case 'leak':
      return (
        <svg {...props}>
          <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />
        </svg>
      );
    case 'report':
      return (
        <svg {...props}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8" />
          <path d="M8 12h8" />
          <path d="M8 16h5" />
        </svg>
      );
    case 'question':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9.6 9.5a2.4 2.4 0 1 1 3.6 2.1c-.8.5-1.2 1-1.2 1.9" />
          <circle cx="12" cy="16.8" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'spark':
      return (
        <svg {...props}>
          <path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...props}>
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7A2 2 0 0 1 22 16.9Z" />
        </svg>
      );
    case 'dash':
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.5 12h7" />
        </svg>
      );
  }
}

// 4-step level bars shown on the right of each scored option card (without revealing raw numbers)
function StaircaseBars({ level = 1 }) {
  const heights = [7, 12, 17, 22];
  return (
    <span className="stair-bars" aria-hidden="true">
      {heights.map((h, i) => (
        <i key={i} className={i < level ? 'filled' : ''} style={{ height: h }} />
      ))}
    </span>
  );
}

function ReportBadgeRow({ reportIds = [], label }) {
  const uniqueIcons = reportIds.slice(0, 4).map((id) => REPORTS[id]).filter(Boolean);
  return (
    <div className="report-chip-row">
      <span className="report-chip-icons">
        {uniqueIcons.map((r) => (
          <span key={r.id} className="mini-rep-icon" title={`${r.badge}: ${r.name}`}>
            <LineIcon name={r.icon} size={14} />
          </span>
        ))}
      </span>
      <span className="report-chip-label">{label}</span>
    </div>
  );
}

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

function CountUp({ to, ms = 1100 }) {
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

const CONFETTI_PIECES = Array.from({ length: 34 }, (_, i) => ({
  x: `${(i * 97) % 100}%`,
  dx: `${((i * 53) % 200) - 100}px`,
  r: `${360 + ((i * 71) % 540)}deg`,
  d: `${2.2 + ((i * 13) % 16) / 10}s`,
  delay: `${((i * 29) % 10) / 10 + 0.25}s`,
  c: ['#12A150', '#1F6FD0', '#102B52', '#34D399'][i % 4]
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

// Semi-circle Score Gauge with Current Score + Green Dashed Potential Score Arc
function SemiCircleGauge({ score, potentialScore, showPotential }) {
  const radius = 104;
  const cx = 140;
  const cy = 128;
  const circumference = Math.PI * radius; // 180 deg arc length

  const clampedScore = Math.max(0, Math.min(100, score));
  const clampedPot = Math.max(clampedScore, Math.min(100, potentialScore));
  const scoreColor = score >= 78 ? '#12A150' : score >= 50 ? '#E9A100' : '#D92D20';

  const pointAt = (pct) => {
    const angle = Math.PI * (1 - pct / 100);
    return {
      x: cx + radius * Math.cos(angle),
      y: cy - radius * Math.sin(angle)
    };
  };

  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;
  const scoreLen = (clampedScore / 100) * circumference;
  const potStartOffset = -scoreLen;
  const potDeltaLen = Math.max(0, ((clampedPot - clampedScore) / 100) * circumference);

  // Position potential label slightly outside the arc at potentialScore angle
  const potAngle = Math.PI * (1 - clampedPot / 100);
  const labelRadius = radius + 24;
  const potLabelX = cx + labelRadius * Math.cos(potAngle);
  const potLabelY = cy - labelRadius * Math.sin(potAngle);
  const startPt = pointAt(clampedScore);
  const endPt = pointAt(clampedPot);

  const tierLabel = score >= 78 ? 'Scale Ready' : score >= 52 ? 'Hidden Leak Alert' : 'Critical Ad Leak';
  const tierBg = score >= 78 ? '#ECFDF3' : score >= 52 ? '#FFF6DB' : '#FEF3F2';
  const tierColor = score >= 78 ? '#12A150' : score >= 52 ? '#9A6700' : '#D92D20';

  return (
    <div className="gauge-box">
      <svg className="gauge-svg" viewBox="0 0 280 154" role="img" aria-label={`คะแนน ${score} เต็ม 100`}>
        {/* Base Track */}
        <path
          d={arcPath}
          fill="none"
          stroke="#E5ECF3"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Green Dashed Potential Gain Segment */}
        {showPotential && clampedPot > clampedScore && (
          <>
            <path
              d={`M ${startPt.x.toFixed(2)} ${startPt.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${endPt.x.toFixed(2)} ${endPt.y.toFixed(2)}`}
              fill="none"
              stroke="#12A150"
              strokeWidth="18"
              strokeDasharray="4.5 5.5"
              opacity="0.92"
              data-offset={potStartOffset}
              data-len={potDeltaLen}
            />
            <text
              x={potLabelX}
              y={potLabelY + 5}
              textAnchor="middle"
              fill="#12A150"
              fontSize="17"
              fontWeight="800"
              fontFamily="Kanit, sans-serif"
            >
              {clampedPot}
            </text>
          </>
        )}

        {/* Current Score Solid Arc */}
        <path
          d={arcPath}
          fill="none"
          stroke={scoreColor}
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={`${scoreLen} ${circumference + 20}`}
          className="gauge-arc-fill"
        />
      </svg>

      <div className="gauge-center">
        <div className="gauge-score-num">
          <CountUp to={clampedScore} />
        </div>
        <div className="gauge-unit">เต็ม 100</div>
      </div>

      <div className="gauge-tier-pill" style={{ background: tierBg, color: tierColor }}>
        {tierLabel}
      </div>

      {showPotential && clampedPot > clampedScore && (
        <p className="gauge-potential-caption">
          แก้ 3 จุดนี้ คะแนนขึ้นเป็น <b>{clampedPot}</b> ได้
        </p>
      )}
    </div>
  );
}

function SegmentedBar({ current, total }) {
  const count = Math.max(1, total);
  return (
    <div className="seg-bar" aria-hidden="true">
      {Array.from({ length: count }, (_, idx) => (
        <span key={idx} className={idx < current ? 'seg on' : 'seg'} />
      ))}
    </div>
  );
}

function makeLineOaUrl(lineId, message) {
  return `https://line.me/R/oaMessage/${lineId}/?${encodeURIComponent(message)}`;
}

// ================= Category Interstitial Screen (หน้าคั่นจบแต่ละหมวด) =================

function CategoryInterstitialScreen({ step, answers, onBack, onContinue }) {
  const facet = FACETS[step.facetId];
  const calc = computeAssessment(answers);
  const facetScoreObj = calc.scores.find((s) => s.id === step.facetId);
  const score = facetScoreObj?.value ?? 50;
  const leak = computeSingleFacetLeak(step.facetId, score, answers);
  const semanticColor = getScoreSemanticColor(score);
  const isHealthy = score >= 70;

  return (
    <main className="screen">
      <header className="topbar">
        <button type="button" className="back" onClick={onBack} aria-label="ย้อนกลับ">
          ←
        </button>
        <div className="topbar-step-text">
          สรุปหมวด {step.facetIndex} จาก {step.totalFacets}
        </div>
        <img className="topbar-logo" src="/img/tori-logo.webp" alt="TORI Marketing" />
      </header>

      <section className="card-col interstitial-card" key={step.id}>
        <SegmentedBar current={step.facetIndex} total={step.totalFacets} />
        <p className="cat-eyebrow">
          หมวด {step.facetIndex} จาก {step.totalFacets} · {facet.name}
        </p>

        <div className="interstitial-score-box">
          <div className="interstitial-score-num" style={{ color: semanticColor }}>
            {score}
            <span>/100</span>
          </div>

          {isHealthy ? (
            <div className="interstitial-badge healthy">✓ หมวดนี้ทำได้ดี</div>
          ) : leak?.showBaht ? (
            <div className="interstitial-leak-alert">
              <span>หมวดนี้อาจรั่ว</span>
              <strong>{leak.rangeText} /เดือน</strong>
              <small>(ประมาณการ)</small>
            </div>
          ) : (
            <div
              className="interstitial-badge"
              style={{ background: leak?.risk?.bg || '#FFF8E6', color: leak?.risk?.color || '#B57600' }}
            >
              หมวดนี้มี{leak?.risk?.label || 'ความเสี่ยงที่ควรเช็ก'}
            </div>
          )}
        </div>

        <div className="pro-watch-box">
          <div className="pro-watch-head">
            <b>สิ่งที่มืออาชีพดูในหมวดนี้</b>
            <ReportBadgeRow reportIds={facet.reportIds} label={facet.reportText} />
          </div>
          <p>{facet.proWatch}</p>
        </div>

        <div className="actions">
          <button type="button" className="btn btn-blue btn-full" onClick={onContinue}>
            {step.nextFacetName
              ? `ถัดไป: หมวด${step.nextFacetName} (อีก ${step.remainingFacets} หมวดได้ผลเต็ม) →`
              : 'ถัดไป: อีก 2 ข้อสั้นๆ ก่อนดูผลเต็ม →'}
          </button>
        </div>
      </section>
    </main>
  );
}

// ================= Lead Capture Unlock Form (Single-Click Smooth Submit) =================

function UnlockScreen({ answers, onBack, onDone }) {
  const [form, setForm] = useState(loadSavedContact);
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const submittingLockRef = useRef(false);
  const [error, setError] = useState('');

  useEffect(() => {
    trackFunnelStep('unlock_view');
  }, []);

  const bind = (field) => ({
    value: form[field],
    onChange: (e) => {
      if (error) setError('');
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingLockRef.current) return;

    const cleanForm = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      lineId: form.lineId.trim(),
      pageUrl: form.pageUrl.trim(),
      email: form.email.trim()
    };

    if (!cleanForm.name) {
      return setError('กรุณากรอกชื่อ – นามสกุล หรือชื่อเล่นของคุณค่ะ');
    }
    if (!cleanForm.phone) {
      return setError('กรุณากรอกเบอร์โทรศัพท์ติดต่อค่ะ');
    }
    if (!cleanForm.lineId) {
      return setError('กรุณากรอก LINE ID ค่ะ');
    }
    if (!cleanForm.pageUrl) {
      return setError('กรุณากรอกลิงก์เพจ หรือชื่อแบรนด์/ร้านของคุณค่ะ');
    }
    if (!consent) {
      return setError('กรุณาติ๊กยินยอมก่อนเปิดดูผลวิเคราะห์ฉบับเต็มนะคะ');
    }

    // Dismiss mobile virtual keyboard cleanly so viewport stays stable
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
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
          ...cleanForm,
          answers,
          consent,
          consentText: UNLOCK_COPY.consent,
          utm: capturedUtm,
          chatToken: capturedChatToken || null,
          eventId,
          landingPageUrl: capturedLandingUrl,
          sourceUrl: capturedLandingUrl,
          fbp: readBrowserCookie('_fbp'),
          fbc: readBrowserCookie('_fbc'),
          website: honeypot
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้งนะคะ');
      }

      // eventID = sheet lead_id, the same id the TORI Lead Hub script sends as event_id, so Meta counts one Lead.
      // leadId is absent for honeypot replies; a deduped reply repeats the first id, so resending it is safe.
      if (data.leadId) trackLead(data.leadId, capturedUtm);
      trackFunnelStep('lead');
      resetQuizRound();

      safeStorage.set(STORAGE_CONTACT, JSON.stringify(cleanForm));
      // Keep submitting=true while unmounting & transitioning atomically to ResultScreen
      onDone(data);
    } catch (err) {
      submittingLockRef.current = false;
      setSubmitting(false);
      setError(err instanceof Error ? err.message : 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้งนะคะ');
    }
  };

  return (
    <main className="screen">
      <header className="topbar">
        <button type="button" className="back" onClick={onBack} aria-label="ย้อนกลับ">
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
          <span className="offer-icon">
            <LineIcon name="chart" size={20} />
          </span>
          <div>
            <b>{UNLOCK_COPY.offerTitle}</b>
            <small>{UNLOCK_COPY.offerSub}</small>
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <label>
              <span>ชื่อ – นามสกุล หรือ ชื่อเล่น *</span>
              <input required autoComplete="name" maxLength={120} placeholder="เช่น คุณแอม" {...bind('name')} />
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
              <span>ลิงก์เพจ / ชื่อแบรนด์หรือร้าน *</span>
              <input
                required
                maxLength={200}
                placeholder="วางลิงก์เพจ หรือพิมพ์ชื่อแบรนด์"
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

          {/* Orange Action Button — fixed 1-click transition with zero bounce */}
          <button className="btn btn-orange btn-full" type="submit" disabled={submitting}>
            {submitting ? 'กำลังสร้างกราฟผลวิเคราะห์...' : `${UNLOCK_COPY.submit} →`}
          </button>
          <p className="privacy">{UNLOCK_COPY.privacy}</p>
          <div className="unlock-back-wrap">
            <button type="button" className="link-btn" onClick={onBack}>
              ← กลับไปแก้คำตอบข้อล่าสุด
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

// ================= Brief Personalized Analyzing Transition (1.35s) =================

function AnalyzingScreen({ answers, onFinish }) {
  const activeFacets = getActiveFacets(answers);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      onFinish();
    }, reduced ? 40 : 1350);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <main className="screen">
      <section className="analyzing-shell" role="status" aria-live="polite">
        <div className="analyzing-pulse-box" aria-hidden="true">
          <span className="analyzing-ring r1" />
          <span className="analyzing-ring r2" />
          <span className="analyzing-core">
            <LineIcon name="chart" size={28} />
          </span>
        </div>
        <h1 className="q-title" style={{ fontSize: 22, marginBottom: 6 }}>
          กำลังประมวลผลคะแนนการตลาดของคุณ...
        </h1>
        <p className="hint" style={{ margin: 0 }}>
          เทียบคำตอบรายด้านกับเกณฑ์รายงานที่ทีมมืออาชีพใช้ตัดสินใจค่ะ
        </p>
        <div className="analyzing-facets">
          {activeFacets.map((f) => (
            <span key={f.id} className="analyzing-chip">
              ✓ {f.shortName || f.name}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}

// ================= Leak Detail Card (5-Line Specification + 1 Highlighted Phrase) =================

function LeakDetailCard({ item, rank, isPrimary, expanded, onToggle, explainSalesSignal }) {
  const card = item.leakCard;
  const accentColor = item.value < 50 ? '#D92D20' : '#E9A100';
  const severityLabel = item.value < 50 ? 'รั่วหนักสุด' : 'ควรระวัง';

  const reportDisplay =
    explainSalesSignal && card.reportIds.includes('sales_signal')
      ? `Sales Signal Tracking (${REPORTS.sales_signal.firstExplain})`
      : card.reportText;

  if (!isPrimary && !expanded) {
    return (
      <button
        type="button"
        className="leak-collapsed-bar"
        style={{ borderLeftColor: accentColor }}
        onClick={onToggle}
        aria-expanded="false"
      >
        <span className="leak-collapsed-title">
          {rank}. {card.shortTitle} <small>({item.name} · {item.value}/100)</small>
        </span>
        <span className="leak-collapsed-toggle">ดูเพิ่ม ▾</span>
      </button>
    );
  }

  return (
    <article className="leak-card" style={{ borderLeftColor: accentColor }}>
      <div className="leak-card-top">
        <span className="leak-eyebrow" style={{ color: accentColor }}>
          {isPrimary ? `${severityLabel} · ${item.name}` : `จุดที่ ${rank} · ${item.name} (${item.value}/100)`}
        </span>
        {!isPrimary && (
          <button type="button" className="leak-collapse-btn" onClick={onToggle}>
            ย่อเก็บ ▴
          </button>
        )}
      </div>

      <h3 className="leak-title">{formatThaiPretty(card.title)}</h3>

      <p className="leak-what">
        {formatThaiPretty(card.whatPre)}
        <mark className="tori-mark">{formatThaiPretty(card.whatHighlight)}</mark>
        {formatThaiPretty(card.whatPost)}
      </p>

      {Array.isArray(item.lowAnswers) && item.lowAnswers.length > 0 && (
        <div className="leak-picked-answers">
          <span className="leak-picked-head">จากคำตอบของคุณในหมวดนี้:</span>
          {item.lowAnswers.slice(0, 2).map((la) => (
            <p key={la.qId} className="leak-picked-item">
              • {formatThaiPretty(la.questionTitle)} — <b>“{formatThaiPretty(la.pickedLabel)}”</b>
            </p>
          ))}
        </div>
      )}

      <div className="leak-pro-box">
        <b>มืออาชีพทำยังไง:</b> {formatThaiPretty(card.proDoes)}
      </div>

      <div className="leak-meta-list">
        <div className="leak-meta-row">
          <span className="leak-meta-key">ลองเช็กเองวันนี้:</span>
          <span>{formatThaiPretty(card.checkToday)}</span>
        </div>
        <div className="leak-meta-row">
          <span className="leak-meta-key">เราดูจากรายงาน:</span>
          <ReportBadgeRow reportIds={card.reportIds} label={reportDisplay} />
        </div>
        <div className="leak-meta-row">
          <span className="leak-meta-key tori-key">TORI ช่วยตรงนี้:</span>
          <span className="tori-help-val">{formatThaiPretty(card.toriHelps)}</span>
        </div>
      </div>

      {Array.isArray(item.strongAnswers) && item.strongAnswers.length > 0 && (
        <div className="leak-good-note">
          ✓ จุดที่คุณทำได้ดีแล้วในหมวดนี้:{' '}
          {formatThaiPretty(item.strongAnswers.map((sa) => sa.pickedLabel).join(' · '))}
        </div>
      )}
    </article>
  );
}

function TiktokReportCard({ tiktokReport, lineUrl }) {
  if (!tiktokReport?.enabled) return null;

  const ctaBlock = (isProminentTop) => (
    <div
      className={isProminentTop ? 'tiktok-cta-box prominent-top' : 'tiktok-cta-box standard-bottom'}
      data-tiktok-cta-position={isProminentTop ? 'top' : 'bottom'}
    >
      <p className="tiktok-cta-text">{TIKTOK_REPORT_COPY.ctaText}</p>
      <a
        className={isProminentTop ? 'btn btn-blue btn-full tiktok-cta-btn' : 'line-outline-cta tiktok-cta-outline'}
        href={lineUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <b>{TIKTOK_REPORT_COPY.ctaBtnLabel}</b>
      </a>
    </div>
  );

  return (
    <section className="result-card tiktok-report-card" data-tiktok-section="report-4">
      <div className="tiktok-report-head">
        <ReportBadgeRow reportIds={['r4']} label={TIKTOK_REPORT_COPY.badge} />
        <h3 className="tiktok-report-title">{TIKTOK_REPORT_COPY.title}</h3>
      </div>

      {tiktokReport.ctaOnTop && ctaBlock(true)}

      {tiktokReport.lowItems.length > 0 ? (
        <ul className="tiktok-low-list">
          {tiktokReport.lowItems.map((item) => (
            <li key={item.id} className="tiktok-low-item" data-tiktok-low-id={item.id}>
              <span className="tiktok-low-code">{item.id}</span>
              <p className="tiktok-low-msg">{item.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tiktok-healthy-note">{TIKTOK_REPORT_COPY.healthyNote}</p>
      )}

      {!tiktokReport.ctaOnTop && ctaBlock(false)}
    </section>
  );
}

// ================= Result Screen (3-Beat Graph-First Layout & Semantic Color System) =================

function ResultScreen({ answers, onBack, onRestart, lineOaId, directPhone, leadCode }) {
  const result = computeAssessment(answers);
  const displayCode = leadCode || result.code;
  const contact = loadSavedContact();
  const [openSecondaryIds, setOpenSecondaryIds] = useState({});
  const [showHowCalc, setShowHowCalc] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState('');

  const activeLineId = lineOaId || CONTACT_INFO.lineId;
  const isShortRoute = result.routeTier === 'short';
  const isStaffRole = result.roleType === 'staff';
  // Strictly show direct phone ONLY when Grade A-ตรงทาง AND server provided directPhone
  const canShowDirectPhone = Boolean(
    result.gradeLabel === 'A-ตรงทาง' && result.isDirectPhoneEligible && directPhone
  );

  const lineMessage = isShortRoute
    ? `สวัสดีค่ะ ทำแบบประเมิน Ads Health Score เสร็จแล้วค่ะ (รหัส ${displayCode} | คะแนน ${result.total}/100) ขอรับความรู้และแนวทางวางระบบการตลาดค่ะ`
    : `สวัสดีค่ะ ขอคุยกับทีมการตลาด / ขอประเมินละเอียดจากข้อมูลจริงค่ะ (รหัส ${displayCode} | คะแนน ${result.total}/100)`;
  const lineUrl = makeLineOaUrl(activeLineId, lineMessage);

  const toggleSecondary = (id) => {
    setOpenSecondaryIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(displayCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const shareToBoss = async () => {
    const leakLine =
      result.leakPolicy.showMoneySection && result.leakPolicy.totalRangeText
        ? `\n• เงินแอดที่อาจรั่ว: ${result.leakPolicy.totalRangeText} ต่อเดือน (ประมาณการ)`
        : '';
    const lowestLine = result.lowestFacet
      ? `\n• ด้านที่ควรเช็กก่อน: ${result.lowestFacet.name} (${result.lowestFacet.value}/100)`
      : '';
    const summaryText = `สรุปผลประเมิน TORI Ads Health Score ของแบรนด์เราค่ะ\n• คะแนนรวม: ${result.total}/100 (แก้ 3 จุดขึ้นเป็น ${result.potentialScore} ได้)${lowestLine}${leakLine}\n• รหัสผลประเมิน: ${displayCode}\nดูรายละเอียดหรือแอด LINE ${activeLineId} เพื่อขอประเมินจากข้อมูลจริงได้เลยค่ะ (${window.location.origin})`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ผลวิเคราะห์การตลาด TORI Ads Health Score',
          text: summaryText
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    navigator.clipboard?.writeText(summaryText);
    setSharedMsg('คัดลอกข้อความสรุปสำหรับส่งต่อให้หัวหน้าหรือเจ้าของเรียบร้อยแล้วค่ะ ✓');
    setTimeout(() => setSharedMsg(''), 3500);
  };

  // Track whether Sales Signal Tracking has been explained yet on this page
  let salesSignalExplained = false;
  const caseKey = result.lowestFacet?.id && CASE_STUDIES[result.lowestFacet.id] ? result.lowestFacet.id : 'tracking';
  const activeCase = CASE_STUDIES[caseKey];
  const lp = result.leakPolicy;
  const sumBarHigh = lp.items.reduce((acc, it) => acc + Math.max(it.highBaht, 1), 0);

  return (
    <main className="screen">
      <header className="topbar">
        <button type="button" className="back" onClick={onBack} aria-label="ย้อนกลับ">
          ←
        </button>
        <div className="progress">
          <div style={{ width: '100%', background: '#1F6FD0', boxShadow: 'none' }} />
        </div>
        <img className="topbar-logo" src="/img/tori-logo.webp" alt="TORI Marketing" />
      </header>

      <section className="result-v2">
        {/* Confetti ONLY for 78+ per brief */}
        {result.total >= 78 && <ConfettiBurst />}

        {/* ================= จังหวะ 1: เกจคะแนน + แท่ง 5 ด้าน ================= */}
        <div className="result-card hero-gauge-card">
          <p className="result-owner-label">
            {BRAND_META.resultTitle}
            <b>{contact.name || 'ธุรกิจของคุณ'}</b>
          </p>

          <SemiCircleGauge
            score={result.total}
            potentialScore={result.potentialScore}
            showPotential={!isShortRoute}
          />

          <div className="facet-bars-box">
            <h2 className="facet-bars-heading">
              {result.sortedScoresAsc.length} ด้านของคุณ
            </h2>
            <ul className="facet-bars-list">
              {result.sortedScoresAsc.map((s) => (
                <li key={s.id} className="facet-bar-row">
                  <span className="facet-bar-name">{s.name}</span>
                  <div className="facet-bar-track">
                    <i
                      className="facet-bar-fill"
                      style={{
                        width: `${Math.max(8, s.value)}%`,
                        background: s.color
                      }}
                    />
                  </div>
                  <b className="facet-bar-val" style={{ color: s.value < 50 ? '#D92D20' : '#102B52' }}>
                    {s.value}
                  </b>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ================= จังหวะ 2: จุดรั่วหนักสุด 1 ใบ + ที่เหลือย่อเป็นแถบ ================= */}
        <div className="beat-section">
          {result.leakCardsToShow.length === 0 ? (
            <div className="result-card all-green-card">
              <span className="healthy-pill">✓ ทุกด้านได้ 70 คะแนนขึ้นไป</span>
              <h3>ไม่พบจุดรั่วที่ชัดเจนจากคำตอบเบื้องต้น</h3>
              <p>
                โครงสร้างการวางแผนและการวัดผลของคุณอยู่ในเกณฑ์ดีแล้วค่ะ
                หากต้องการขยายงบให้ยอดโตต่อโดยต้นทุนต่อออเดอร์ไม่พุ่ง สามารถส่งรหัสประเมินให้ทีมช่วยดูข้อมูลจริงเพิ่มเติมได้ค่ะ
              </p>
            </div>
          ) : (
            <div className="leak-cards-stack">
              <p className="empathy-consultant-note">
                {formatThaiPretty(
                  'ผลคะแนนด้านที่ต่ำไม่ได้เกิดจากทีมไม่ตั้งใจค่ะ แต่เกิดจากสัญญาณยอดขายจริงและรายงานตัวเลขยังส่งกลับเข้าระบบไม่ครบ'
                )}
              </p>
              {result.leakCardsToShow.map((item, idx) => {
                const needsExplain =
                  !salesSignalExplained && item.leakCard.reportIds.includes('sales_signal');
                if (needsExplain && (idx === 0 || openSecondaryIds[item.id])) {
                  salesSignalExplained = true;
                }
                return (
                  <LeakDetailCard
                    key={item.id}
                    item={item}
                    rank={idx + 1}
                    isPrimary={idx === 0}
                    expanded={Boolean(openSecondaryIds[item.id])}
                    onToggle={() => toggleSecondary(item.id)}
                    explainSalesSignal={needsExplain}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* ================= Report 4: ส่วนเจาะลึกแอด TikTok Shop (เฉพาะผู้ที่เลือก TikTok Shop) ================= */}
        {result.tiktokReport?.enabled && (
          <TiktokReportCard tiktokReport={result.tiktokReport} lineUrl={lineUrl} />
        )}

        {/* ================= จังหวะ 3: เงินที่อาจรั่ว + 6 รายงาน + ปุ่มติดต่อ ================= */}
        {lp.showMoneySection && (
          <div className="result-card money-leak-card">
            <div className="money-head">
              <span>เงินแอดที่อาจรั่วต่อเดือน</span>
              <em className="est-pill">ประมาณการ</em>
            </div>

            {lp.allHealthy ? (
              <p className="no-clear-leak">ไม่พบจุดรั่วที่ชัดเจนจากคำตอบ</p>
            ) : lp.hasMonetizedLeak ? (
              <>
                <div className="money-big-number">{lp.totalRangeText}</div>
                <p className="money-sub-unit">ต่อเดือน (ประมาณการจากช่วงงบและช่องทางขายของคุณ)</p>

                <div className="money-stacked-bar" aria-hidden="true">
                  {lp.items.map((it) => (
                    <span
                      key={it.id}
                      style={{
                        width: `${Math.max(15, Math.round((it.highBaht / Math.max(sumBarHigh, 1)) * 100))}%`,
                        background: it.color
                      }}
                    />
                  ))}
                </div>

                <div className="money-breakdown-lines">
                  {lp.items.map((it) => (
                    <span key={it.id} className="money-item-chip">
                      <i style={{ background: it.color }} />
                      {it.shortName} <b>{it.rangeText}</b>
                    </span>
                  ))}
                </div>

                {lp.hitCap && (
                  <p className="money-cap-notice">
                    จำกัดยอดรวมไม่เกินเพดาน 45% ของงบแอด เพื่อไม่ให้นับจุดรั่วซ้ำกัน (ตัวเลขของคุณถึงเพดานแล้ว)
                  </p>
                )}
              </>
            ) : (
              <p className="no-clear-leak" style={{ color: '#102B52' }}>
                ด้านวัดผล ครีเอทีฟ และระบบรายงานอยู่ในเกณฑ์ดี (70+) · โปรดเช็กระดับความเสี่ยงด้านแผนและปิดการขายด้านล่างค่ะ
              </p>
            )}

            {lp.riskBadges.length > 0 && (
              <div className="risk-lines">
                {lp.riskBadges.map((rb) => (
                  <div key={rb.id} className="risk-line" style={{ color: rb.color }}>
                    {rb.name}: <b>{rb.score >= 70 ? 'ความเสี่ยงต่ำ (ทำได้ดี)' : rb.label}</b>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              className="how-calc-toggle"
              onClick={() => setShowHowCalc((v) => !v)}
              aria-expanded={showHowCalc}
            >
              คิดยังไง? {showHowCalc ? '▴' : '▾'}
            </button>

            {showHowCalc && (
              <div className="how-calc-drawer">
                <p>
                  คิดจากงบแอดที่คุณตอบ × อัตรารั่วของหมวดที่คะแนนต่ำ ปรับตามช่องทางขาย
                  อัตรามาจากข้อมูลจริงของแบรนด์ที่เราดูแล
                </p>
                {lp.items.length > 0 && (
                  <ul>
                    {lp.items.map((it) => (
                      <li key={it.id}>
                        <b>{it.name}:</b> {it.reason}
                      </li>
                    ))}
                  </ul>
                )}
                <p>
                  <b>เพดาน:</b> เงินบาทเดียวรั่วได้หลายทาง จึงจำกัดยอดรวมไม่เกิน 45% ของงบ
                  {lp.hitCap ? ' — ตัวเลขของคุณถึงเพดานแล้ว' : ''}
                </p>
              </div>
            )}

            <div className="six-reports-divider" />

            <div className="base-signal-banner">
              <span className="mini-rep-icon">
                <LineIcon name="eye" size={16} />
              </span>
              <div>
                <b>ฐานของทุกรายงาน: Sales Signal Tracking</b>
                <small>
                  {!salesSignalExplained
                    ? REPORTS.sales_signal.desc
                    : 'ส่งยอดขายจริงกลับเข้าระบบ ใช้ได้ทั้งสินค้าและบริการ'}
                </small>
              </div>
            </div>

            <div className="six-reports-grid">
              {SIX_REPORT_LIST.map((rep) => (
                <div key={rep.id} className="rep-grid-item">
                  <span className="rep-grid-icon">
                    <LineIcon name={rep.icon} size={20} />
                  </span>
                  <span className="rep-grid-name">{rep.short}</span>
                </div>
              ))}
            </div>
            <p className="six-reports-caption">
              เราไม่เดา เราแก้จาก 6 รายงานนี้ — <b>วางแผนการตลาดให้ขายได้ คือเรื่องตัวเลข ไม่ใช่ฟลุ๊ค</b>
            </p>
          </div>
        )}

        {/* ================= ปุ่มติดต่อ (สีฟ้า TORI #1F6FD0 ก้อนเดียวที่ดึงสายตา) ================= */}
        <div className="contact-cta-zone" id="next-step">
          {canShowDirectPhone && (
            <div className="direct-phone-card">
              <p className="direct-phone-eyebrow">ธุรกิจของคุณอยู่ในกลุ่มที่เราดูแลโดยตรง</p>
              <div className="direct-phone-num">{directPhone}</div>
              <a
                className="direct-phone-btn"
                href={`tel:${String(directPhone).replace(/\D+/g, '')}`}
                onClick={() => trackFunnelStep('click_contact')}
              >
                <LineIcon name="phone" size={18} />
                โทรคุยเลย
              </a>
            </div>
          )}

          {isStaffRole && !isShortRoute && (
            <div className="staff-share-wrap">
              <button type="button" className="btn btn-blue btn-full" onClick={shareToBoss}>
                ส่งผลนี้ให้หัวหน้าหรือเจ้าของ
              </button>
              {sharedMsg && <p className="share-ok-msg">{sharedMsg}</p>}
            </div>
          )}

          {isShortRoute ? (
            <a
              className="btn btn-blue btn-full"
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackFunnelStep('click_contact')}
            >
              เพิ่มเพื่อน LINE {activeLineId} รับแนวทางวางระบบการตลาด
            </a>
          ) : (
            <a
              className={canShowDirectPhone || isStaffRole ? 'line-outline-cta' : 'line-primary-cta'}
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackFunnelStep('click_contact')}
            >
              <b>แอด LINE คุยกับทีมการตลาดโดยตรง</b>
              <small>หรือขอประเมินละเอียดจากข้อมูลจริงของธุรกิจคุณ (ส่งรหัส {displayCode} อัตโนมัติ)</small>
            </a>
          )}

          <div className="code-inline-bar">
            <span>
              รหัสผลประเมินของคุณ: <b>{displayCode}</b>
            </span>
            <button type="button" className="copy-mini-btn" onClick={copyCode}>
              {copied ? 'คัดลอกแล้ว ✓' : 'คัดลอกรหัส'}
            </button>
          </div>

          <p className="mandatory-disclaimer">{BRAND_META.disclaimer}</p>
        </div>

        {/* ================= หลังปุ่มติดต่อ: เคสจริง 1 อัน -> สิ่งที่ได้ใน Audit -> FAQ พับไว้ ================= */}
        {!isShortRoute && (
          <>
            <article className="result-card single-case-card">
              <span className="case-tag">เคสจริง · หลักที่ทีมเราใช้กับแบรนด์ที่ดูแล</span>
              <small className="case-sub-badge">{activeCase.badge}</small>
              <h3>{activeCase.title}</h3>
              <p>{activeCase.text}</p>
            </article>

            <section className="audit-after-section">
              <h2 className="after-heading">สิ่งที่คุณจะได้เมื่อขอประเมินละเอียดจากข้อมูลจริง (Audit)</h2>
              <div className="audit-steps-grid">
                {AUDIT_DELIVERABLES.map((item) => (
                  <div key={item.step} className="audit-step-card">
                    <small>{item.step}</small>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        <section className="faq-after-section">
          <h2 className="after-heading">คำถามที่พบบ่อย</h2>
          <div className="faq">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="mandatory-disclaimer bottom">{BRAND_META.disclaimer}</p>

        <div className="actions">
          <button type="button" className="link-btn" onClick={onRestart}>
            ทำแบบประเมินใหม่อีกครั้ง
          </button>
        </div>
      </section>
    </main>
  );
}

// ================= Internal Admin CRM Dashboard (/#/admin) =================

function AdminDashboard({ onExit }) {
  const [pin, setPin] = useState(() => sessionStorage.getItem('tori-admin-pin') || '');
  const [authed, setAuthed] = useState(false);
  const [leads, setLeads] = useState([]);
  const [filterGrade, setFilterGrade] = useState('ALL');
  const [openLeadId, setOpenLeadId] = useState(null);
  const [err, setErr] = useState('');
  const [lineStatus, setLineStatus] = useState(null);
  const [lineMsg, setLineMsg] = useState('');
  const [funnelStats, setFunnelStats] = useState(null);
  const [funnelScope, setFunnelScope] = useState('all');

  const fetchFunnelStats = async (usePin) => {
    try {
      const res = await fetch('/api/admin/funnel-stats', {
        headers: { 'x-admin-pin': usePin }
      });
      const data = await res.json();
      if (res.ok && data.ok) setFunnelStats(data.stats || null);
    } catch {
      // ignore
    }
  };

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
      fetchFunnelStats(usePin);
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
          <h1 className="q-title" style={{ fontSize: 26 }}>
            CRM คัดเกรดลีด & ลำดับโทรกลับ — TORI Ads Health Score v2
          </h1>
          <p className="hint">
            กรอกรหัส PIN สำหรับทีม TORI เพื่อดูลำดับคิวโทร (A-ตรงทาง → A → B-ตรงทาง → B), 2 ด้านที่ต่ำสุด และโน้ตเปิดสายโทรค่ะ
          </p>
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
                placeholder="กรอกรหัส PIN"
              />
            </label>
            {err && <p className="form-error">{err}</p>}
            <button className="btn btn-blue btn-full" type="submit">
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

  const shown = [...leads]
    .filter((l) => {
      const a = l.assessment || {};
      const g = a.grade || 'D';
      const gl = a.gradeLabel || g;
      if (filterGrade === 'ALL') return true;
      if (filterGrade === 'A_CHAT') return gl === 'A-ตรงทาง';
      if (filterGrade === 'AB') return g === 'A' || g === 'B';
      return g === filterGrade;
    });

  const countAChat = leads.filter((l) => l.assessment?.gradeLabel === 'A-ตรงทาง').length;
  const countA = leads.filter((l) => l.assessment?.grade === 'A').length;
  const countB = leads.filter((l) => l.assessment?.grade === 'B').length;
  const countC = leads.filter((l) => l.assessment?.grade === 'C').length;

  return (
    <main className="admin-wrap">
      <div className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img src="/img/tori-logo.webp" alt="TORI" style={{ height: 38 }} />
          <div>
            <h2 style={{ margin: 0, color: 'var(--tori-navy)' }}>
              CRM คัดเกรดลีด & คิวโทรกลับ — TORI Ads Health Score v2
            </h2>
            <small style={{ color: 'var(--muted)' }}>
              คิว 1: A-ตรงทาง (โทรในวันเดียวกัน) · คิว 2: A · คิว 3: B-ตรงทาง (1–2 วัน) · คิว 4: B · คิว 5: C-ตรงทาง (LINE)
            </small>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a
            className="btn btn-blue"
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
            <span style={{ color: '#12A150', fontWeight: 700 }}>เชื่อมต่อกลุ่ม LINE เรียบร้อยแล้ว ✓</span>
          ) : (
            <span style={{ color: '#D92D20', fontWeight: 600 }}>
              รอเชิญบอท @599fgktd (มินมิน🎀) เข้ากลุ่ม LINE ค่ะ
            </span>
          )}
          {lineMsg && <div style={{ fontSize: 13, color: 'var(--tori-azure)', marginTop: 4 }}>{lineMsg}</div>}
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

      {funnelStats && (
        <div className="admin-table-box admin-funnel-box">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10
            }}
          >
            <div>
              <b style={{ color: 'var(--tori-navy)' }}>
                📊 สถิติคนทำแบบประเมินและจุดหลุดรายขั้น (Micro-Funnel ไม่เก็บข้อมูลส่วนตัวก่อนยินยอม)
              </b>
            </div>
            <select
              value={funnelScope}
              onChange={(e) => setFunnelScope(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 9,
                border: '1px solid var(--line-strong)',
                fontFamily: 'inherit',
                fontSize: 13
              }}
            >
              <option value="all">ผู้เข้าชมทั้งหมด</option>
              <option value="salespage">เฉพาะมาจากเซลเพจ (ref=salespage)</option>
            </select>
          </div>

          {(() => {
            const bucket = funnelStats[funnelScope] || {};
            const base = Math.max(bucket.visit || 0, 1);
            const stepsMeta = [
              { key: 'visit', label: '1. เปิดหน้าแรก' },
              { key: 'start', label: '2. กดเริ่มทำ' },
              { key: 'midway', label: '3. ถึงครึ่งทาง' },
              { key: 'unlock_view', label: '4. ตอบครบถึงฟอร์ม' },
              { key: 'lead', label: '5. กรอกลีดดูผล' },
              { key: 'click_contact', label: '6. กด LINE / โทร' }
            ];
            return (
              <div className="admin-funnel-steps">
                {stepsMeta.map((st) => {
                  const val = bucket[st.key] || 0;
                  const pct = (bucket.visit || 0) > 0 ? Math.round((val / base) * 100) : 0;
                  return (
                    <div key={st.key} className="admin-funnel-step">
                      <small>{st.label}</small>
                      <b>{val} คน</b>
                      <span>{pct}% ของคนเปิดหน้า</span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      <div className="admin-kpis">
        <div className="admin-kpi">
          <small>คิว 1 · เกรด A-ตรงทาง (โทรวันนี้)</small>
          <b style={{ color: '#12A150' }}>{countAChat} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>เกรด A ทั้งหมด (งบ 100k+)</small>
          <b style={{ color: '#166534' }}>{countA} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>เกรด B (โทร 1–2 วัน)</small>
          <b style={{ color: '#1F6FD0' }}>{countB} ราย</b>
        </div>
        <div className="admin-kpi">
          <small>ตัวกรองคิวโทร</small>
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
            <option value="ALL">แสดงทุกรายชื่อ ({leads.length})</option>
            <option value="A_CHAT">คิว 1 · A-ตรงทาง ({countAChat})</option>
            <option value="AB">เฉพาะเกรด A–B ({countA + countB})</option>
            <option value="A">เกรด A ({countA})</option>
            <option value="B">เกรด B ({countB})</option>
            <option value="C">เกรด C ({countC})</option>
            <option value="D">เกรด D — ชุดสั้น</option>
            <option value="F">เกรด F — แค่อยากรู้คะแนน / เอเจนซี่</option>
          </select>
        </div>
      </div>

      <div className="admin-table-box">
        {shown.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px 0' }}>
            ยังไม่มีรายชื่อในตัวกรองนี้ค่ะ
          </p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>วัน-เวลา / ที่มา</th>
                <th>เกรด & คิวโทร</th>
                <th>ลูกค้า & เพจ</th>
                <th>ยอดขาย / งบแอด / ช่องทาง</th>
                <th>คะแนน 5 ด้าน · เงินรั่ว & โน้ตเปิดสายโทร</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((lead) => {
                const a = lead.assessment || {};
                const g = a.grade || 'D';
                const gl = a.gradeLabel || `เกรด ${g}`;
                const sc = a.scores || {};
                const isExpanded = openLeadId === lead.id;
                const pageHref = lead.pageUrl && /^https?:\/\//i.test(lead.pageUrl) ? lead.pageUrl : null;

                const facetText = [
                  sc.planning != null ? `แผน ${sc.planning}` : null,
                  sc.tracking != null ? `วัดผล ${sc.tracking}` : null,
                  sc.creative != null ? `ครีเอทีฟ ${sc.creative}` : null,
                  sc.closing != null ? `ปิดขาย ${sc.closing}` : null,
                  sc.reporting != null ? `รายงาน ${sc.reporting}` : null,
                  sc.structure != null ? `โครงสร้าง ${sc.structure}` : null
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <tr key={lead.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                      <div>{lead.createdAt}</div>
                      {lead.utm?.ref && (
                        <small
                          style={{
                            display: 'inline-block',
                            marginTop: 3,
                            padding: '1px 7px',
                            borderRadius: 999,
                            background: '#EEF6FB',
                            border: '1px solid rgba(31,111,208,0.28)',
                            color: '#1F6FD0',
                            fontWeight: 700
                          }}
                        >
                          ref: {lead.utm.ref}
                        </small>
                      )}
                      {lead.utm?.utm_source && (
                        <small style={{ color: 'var(--tori-navy)', display: 'block', marginTop: 2 }}>
                          ที่มา: {lead.utm.utm_source}
                          {lead.utm.utm_medium ? ` / ${lead.utm.utm_medium}` : ''}
                        </small>
                      )}
                      {lead.utm?.utm_campaign && (
                        <small style={{ color: 'var(--tori-azure)', display: 'block' }}>
                          แคมเปญ: {lead.utm.utm_campaign}
                        </small>
                      )}
                      {lead.utm?.utm_content && (
                        <small style={{ color: 'var(--muted)', display: 'block' }}>
                          ชิ้นแอด: {lead.utm.utm_content}
                        </small>
                      )}
                      {(lead.utm?.utm_term || lead.utm?.utm_id) && (
                        <small style={{ color: 'var(--muted)', display: 'block' }}>
                          {[
                            lead.utm.utm_term ? `term:${lead.utm.utm_term}` : null,
                            lead.utm.utm_id ? `id:${lead.utm.utm_id}` : null
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </small>
                      )}
                      {lead.utm?.fbclid && (
                        <small style={{ color: 'var(--muted)', display: 'block' }} title={lead.utm.fbclid}>
                          fbclid: {String(lead.utm.fbclid).slice(0, 14)}
                          {String(lead.utm.fbclid).length > 14 ? '…' : ''}
                        </small>
                      )}
                    </td>
                    <td>
                      <span className={`grade-pill grade-${g}`}>
                        {lead.kind === 'contact' || gl.startsWith('เกรด') ? gl : `เกรด ${gl}`}
                      </span>
                      <b style={{ display: 'block', color: 'var(--tori-navy)', marginTop: 4 }}>{a.code}</b>
                      {a.leakEstimate && (
                        <small style={{ color: '#D92D20', fontWeight: 700, display: 'block' }}>
                          อาจรั่ว {a.leakEstimate}/ด.
                        </small>
                      )}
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
                            <span style={{ color: 'var(--tori-cobalt)' }}>แบรนด์: {lead.pageUrl}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: 13.5 }}>
                      <div>
                        <b>ยอดขาย:</b> {a.monthlyRevenue || '-'}
                      </div>
                      <div>
                        <b>งบแอด:</b> {a.adBudget || '-'}
                      </div>
                      <div>
                        <b>ช่องทาง:</b> {a.channel || '-'}
                      </div>
                      <div>
                        <b>บทบาท:</b> {a.role || '-'}
                      </div>
                      <div>
                        <b>เริ่ม:</b> {a.timeline || '-'}
                      </div>
                    </td>
                    <td style={{ minWidth: 300 }}>
                      {lead.kind === 'contact' ? (
                        <>
                          <b>{a.followUp}</b>
                          <div>บริการที่สนใจ: {a.services || 'อยากให้ทีมแนะนำ'}</div>
                        </>
                      ) : (
                        <>
                          <b>
                            รวม {a.total}/100
                            {a.potentialScore ? ` (ขึ้นเป็น ${a.potentialScore} ได้)` : ''}
                          </b>
                          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{facetText}</div>
                          {a.twoLowestFacets && (
                            <div style={{ fontSize: 12.5, color: '#D92D20', fontWeight: 600, marginTop: 3 }}>
                              2 ด้านต่ำสุด: {a.twoLowestFacets}
                            </div>
                          )}
                          <div className="call-opener">
                            <b>คิวโทร:</b> {a.followUp}
                            <br />
                            <b>โน้ตเปิดสายโทร:</b>{' '}
                            {a.callNoteReason
                              ? `“เห็น${a.callNoteReason}${a.painPoints ? ` และตอนนี้หนักใจเรื่อง${a.painPoints}` : ''}ค่ะ”`
                              : `“ด้าน${a.lowestFacetName || 'การวัดผล'}ได้ ${a.lowestFacetScore ?? a.total}/100”`}
                          </div>
                          <button
                            type="button"
                            className="link-btn"
                            style={{ marginTop: 6, fontSize: 12.5, color: 'var(--tori-azure)' }}
                            onClick={() => setOpenLeadId(isExpanded ? null : lead.id)}
                          >
                            {isExpanded ? 'ซ่อนคำตอบทั้งหมด ▲' : `ดูคำตอบครบทุกข้อ (${a.allAnswers?.length || 0} ข้อ) ▼`}
                          </button>
                          {isExpanded && Array.isArray(a.allAnswers) && (
                            <div className="answers-drawer">
                              {a.allAnswers.map((item) => (
                                <div key={item.id}>
                                  <b>{item.code || `ข้อ ${item.no}`}:</b> {item.answer}
                                </div>
                              ))}
                            </div>
                          )}
                        </>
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
                        <option value="นัดประเมินข้อมูลจริงแล้ว">นัดประเมินข้อมูลจริงแล้ว</option>
                        <option value="Audit แล้ว / ส่งใบเสนอราคา">Audit แล้ว / ส่งใบเสนอราคา</option>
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

// ================= Main Application Root =================

function CookieNotice() {
  const [hidden, setHidden] = useState(() => safeStorage.get(STORAGE_COOKIE_NOTICE) === '1');
  if (hidden) return null;
  return (
    <div className="cookie-notice" role="region" aria-label="การใช้คุกกี้">
      <p>{BRAND_META.cookieNotice}</p>
      <button
        type="button"
        onClick={() => {
          safeStorage.set(STORAGE_COOKIE_NOTICE, '1');
          setHidden(true);
        }}
      >
        รับทราบ
      </button>
    </div>
  );
}

export default function App() {
  const [route, navigate] = useHashRoute();
  const [answers, setAnswers] = useState(loadSavedAnswers);
  const [unlocked, setUnlockedState] = useState(() => safeStorage.get(STORAGE_UNLOCKED) === '1');
  const [directPhone, setDirectPhone] = useState(() => safeStorage.get(STORAGE_DIRECT_PHONE) || '');
  const [leadCode, setLeadCode] = useState(() => safeStorage.get(STORAGE_LEAD_CODE) || '');
  const [publicCfg, setPublicCfg] = useState({ lineOaId: CONTACT_INFO.lineId, metaPixelId: '' });

  useEffect(() => {
    fetch('/api/public-config')
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg && cfg.ok) {
          setPublicCfg(cfg);
        }
      })
      .catch(() => {});
  }, []);

  const isAdminRoute = route.startsWith('admin');
  useEffect(() => {
    if (!isAdminRoute) {
      initMetaPixel(publicCfg.metaPixelId);
      initGoogleAds();
      trackFunnelStep('visit');
    }
  }, [publicCfg.metaPixelId, isAdminRoute]);

  useEffect(() => {
    safeStorage.set(STORAGE_ANSWERS, JSON.stringify(answers));
  }, [answers]);

  const setUnlocked = (flag) => {
    safeStorage.set(STORAGE_UNLOCKED, flag ? '1' : null);
    setUnlockedState(flag);
  };

  const stepsList = visibleSteps(answers);
  const realList = realQuestions(answers);
  const allComplete = isAllAnswered(answers);
  const effectiveUnlocked = unlocked || safeStorage.get(STORAGE_UNLOCKED) === '1';

  // Route guards placed strictly inside useEffect (NEVER during render!)
  useEffect(() => {
    if (route === 'admin' || route === '') return;

    if (route.startsWith('q/')) {
      const stepId = route.slice(2);
      const exists = stepsList.some((s) => s.id === stepId);
      if (!exists) navigate('');
      return;
    }

    if (route === 'unlock' && !allComplete) {
      navigate('');
      return;
    }

    if (route === 'result' || route === 'analyzing') {
      if (!allComplete) {
        navigate('');
      } else if (!effectiveUnlocked) {
        navigate('unlock');
      }
    }
  }, [route, allComplete, effectiveUnlocked, stepsList.length]);

  if (route === 'admin') {
    return (
      <>
        <BackgroundCanvas />
        <AdminDashboard onExit={() => navigate('')} />
      </>
    );
  }

  const isPrefilledDone = (qId) => prefilledIds.includes(qId) && (answers[qId] ?? []).length > 0;

  const goNextFrom = (currentId, nextAnswers) => {
    const updatedSteps = visibleSteps(nextAnswers);
    const idx = updatedSteps.findIndex((s) => s.id === currentId);
    const nextStep = updatedSteps.slice(idx + 1).find((s) => !isPrefilledDone(s.id));
    navigate(nextStep ? `q/${nextStep.id}` : 'unlock');
  };

  const handleRestart = () => {
    resetQuizRound();
    setAnswers({});
    safeStorage.set(STORAGE_PREFILLED, null);
    safeStorage.set(STORAGE_DIRECT_PHONE, null);
    safeStorage.set(STORAGE_LEAD_CODE, null);
    prefilledIds.length = 0;
    setDirectPhone('');
    setLeadCode('');
    setUnlocked(false);
    navigate('');
  };

  if (route.startsWith('q/')) {
    const stepId = route.slice(2);
    const stepIdx = stepsList.findIndex((item) => item.id === stepId);
    const currentStep = stepIdx >= 0 ? stepsList[stepIdx] : null;
    if (!currentStep) return null;

    const prevStep = stepsList
      .slice(0, stepIdx)
      .reverse()
      .find((item) => !isPrefilledDone(item.id));

    if (currentStep.type === 'interstitial') {
      trackFunnelStep('midway');
      return (
        <>
          <BackgroundCanvas />
          <CategoryInterstitialScreen
            step={currentStep}
            answers={answers}
            onBack={() => navigate(prevStep ? `q/${prevStep.id}` : '')}
            onContinue={() => goNextFrom(currentStep.id, answers)}
          />
        </>
      );
    }

    const q = currentStep;
    const picked = answers[q.id] ?? [];
    const multiLocked = q.type === 'multi' && q.max != null && picked.length >= q.max;
    const isScoredQuestion = Boolean(q.facet) && q.scored !== false;

    // Compute segmented progress bar & category eyebrow
    const activeFacets = getActiveFacets(answers);
    let segCurrent = 1;
    let segTotal = 5;
    let eyebrowText = '';

    if (q.section === 'screening') {
      const sNum = ['S1', 'S2', 'S3', 'S4', 'S5'].indexOf(q.id) + 1;
      segCurrent = sNum;
      segTotal = 5;
      eyebrowText = `ข้อมูลธุรกิจเบื้องต้น · ข้อ ${sNum} จาก 5`;
    } else if (q.tiktokDeepDive) {
      const closingIdx = activeFacets.findIndex((f) => f.id === 'closing');
      segCurrent = Math.max(1, (closingIdx >= 0 ? closingIdx : 0) + 1);
      segTotal = Math.max(1, activeFacets.length);
      eyebrowText = `ชุดคำถาม TikTok Shop · ${FACETS[q.facet].name}`;
    } else if (q.facet) {
      const fIdx = activeFacets.findIndex((f) => f.id === q.facet);
      segCurrent = Math.max(1, fIdx + 1);
      segTotal = Math.max(1, activeFacets.length);
      eyebrowText = `หมวด ${segCurrent} จาก ${segTotal} · ${FACETS[q.facet].name}`;
    } else {
      const eNum = q.id === 'E1' ? 1 : 2;
      segCurrent = eNum;
      segTotal = 2;
      eyebrowText = `ข้อปิดท้าย · ข้อ ${eNum} จาก 2`;
    }

    const answeredCount = realList.filter((item) => (answers[item.id] ?? []).length > 0).length;
    if (answeredCount >= Math.ceil(realList.length / 2)) {
      trackFunnelStep('midway');
    }
    const pct = Math.min(answeredCount / Math.max(realList.length, 1), 0.95) * 100;
    const guideNote = getQuestionGuideNote(q, answers);

    return (
      <>
        <BackgroundCanvas />
        <main className="screen">
          <header className="topbar">
            <button
              type="button"
              className="back"
              onClick={() => navigate(prevStep ? `q/${prevStep.id}` : '')}
              aria-label="ย้อนกลับ"
            >
              ←
            </button>
            <div className="progress">
              <div style={{ width: `${pct}%`, background: '#1F6FD0', boxShadow: 'none' }} />
            </div>
            <img className="topbar-logo" src="/img/tori-logo.webp" alt="TORI Marketing" />
          </header>

          <section className="card-col quiz-card-shell" key={q.id}>
            <SegmentedBar current={segCurrent} total={segTotal} />
            <p className="cat-eyebrow">{eyebrowText}</p>
            {guideNote && (
              <div className="quiz-guide-banner">
                <span className="quiz-guide-dot" aria-hidden="true" />
                <span>{formatThaiPretty(guideNote)}</span>
              </div>
            )}
            <h1 className="quiz-q-title">{formatThaiPretty(q.title)}</h1>
            {q.hint && <p className="hint">{formatThaiPretty(q.hint)}</p>}

            <div className="icon-options" role={q.type === 'single' ? 'radiogroup' : 'group'}>
              {q.options.map((opt, idx) => {
                const isSelected = picked.includes(opt.id);
                const isLocked = multiLocked && !isSelected;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    style={delayVar(idx)}
                    className={
                      'icon-option' +
                      (isSelected ? ' on' : '') +
                      (isLocked ? ' locked' : '')
                    }
                    role={q.type === 'single' ? 'radio' : 'checkbox'}
                    aria-checked={isSelected}
                    aria-disabled={isLocked || undefined}
                    onClick={() => {
                      if (q.type === 'single') {
                        const nextAns = { ...answers, [q.id]: [opt.id] };
                        setAnswers(nextAns);
                        if (!q.knowledge) {
                          setTimeout(() => goNextFrom(q.id, nextAns), 160);
                        }
                      } else {
                        if (isLocked) return;
                        const nextList = isSelected ? picked.filter((x) => x !== opt.id) : [...picked, opt.id];
                        setAnswers({ ...answers, [q.id]: nextList });
                      }
                    }}
                  >
                    <span className="opt-icon-tile">
                      <LineIcon name={opt.icon || 'dot'} size={20} />
                    </span>
                    <span className="opt-label-text">{formatThaiPretty(opt.label)}</span>
                    <span className={q.type === 'single' ? 'dot' : 'box'} />
                  </button>
                );
              })}
            </div>

            {q.knowledge && picked.length > 0 && (
              <div
                className="knowledge-card"
                role="status"
                ref={(el) => el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })}
              >
                <div className="knowledge-head">
                  <b>สิ่งที่คนส่วนใหญ่ยังไม่รู้</b>
                  <ReportBadgeRow reportIds={q.reportIds || []} label={q.reportLabel || ''} />
                </div>
                <p className="knowledge-body">
                  {q.knowledge.pre}
                  <mark className="tori-mark">{q.knowledge.highlight}</mark>
                  {q.knowledge.post}
                </p>
                <button
                  type="button"
                  className="btn btn-blue btn-full"
                  style={{ marginTop: 14 }}
                  onClick={() => goNextFrom(q.id, answers)}
                >
                  ข้อถัดไป →
                </button>
              </div>
            )}

            {q.type === 'multi' && (
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-blue btn-full"
                  disabled={picked.length === 0 && !q.optional}
                  onClick={() => goNextFrom(q.id, answers)}
                >
                  ถัดไป →
                </button>
              </div>
            )}
          </section>
        </main>
      </>
    );
  }

  if (route === 'unlock') {
    if (!allComplete) return null;
    const lastStep = [...stepsList].reverse().find((s) => !isPrefilledDone(s.id));
    return (
      <>
        <BackgroundCanvas />
        <UnlockScreen
          answers={answers}
          onBack={() => navigate(lastStep ? `q/${lastStep.id}` : '')}
          onDone={(serverData) => {
            const dPhone =
              serverData?.gradeLabel === 'A-ตรงทาง' && serverData?.directPhone
                ? String(serverData.directPhone)
                : '';
            const assignedCode = String(serverData?.leadId || serverData?.code || '').trim();
            safeStorage.set(STORAGE_DIRECT_PHONE, dPhone || null);
            safeStorage.set(STORAGE_LEAD_CODE, assignedCode || null);
            setDirectPhone(dPhone);
            setLeadCode(assignedCode);
            setUnlocked(true);
            navigate('analyzing');
          }}
        />
      </>
    );
  }

  if (route === 'analyzing') {
    if (!allComplete || !effectiveUnlocked) return null;
    return (
      <>
        <BackgroundCanvas />
        <AnalyzingScreen answers={answers} onFinish={() => navigate('result')} />
      </>
    );
  }

  if (route === 'result') {
    if (!allComplete || !effectiveUnlocked) return null;
    const lastStep = [...stepsList].reverse().find((s) => !isPrefilledDone(s.id));
    return (
      <>
        <BackgroundCanvas />
        <ResultScreen
          answers={answers}
          lineOaId={publicCfg.lineOaId}
          directPhone={directPhone}
          leadCode={leadCode}
          onBack={() => navigate(lastStep ? `q/${lastStep.id}` : '')}
          onRestart={handleRestart}
        />
      </>
    );
  }

  // ================= Landing Screen (Part 4 Updated Copy + TORI Blue Start Button) =================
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
          <LineIcon name="spark" size={15} />
          {BRAND_META.brand}
        </span>

        <h1 className="hero-title rise" style={delayVar(1)}>
          {BRAND_META.titlePre}
          <span className="accent-blue">{BRAND_META.titleAccent}</span>
          {BRAND_META.titlePost}
        </h1>

        <p className="lead rise" style={delayVar(2)}>
          เช็กว่าแผน งบ คอนเทนต์ และการวัดผลของคุณ รั่วตรงไหน —{' '}
          <b style={{ color: '#102B52' }}>
            {BRAND_META.coreMottoPre}
            <span style={{ color: '#1F6FD0' }}>{BRAND_META.coreMottoAccent}</span>
          </b>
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
          className="btn btn-blue rise"
          style={delayVar(3)}
          onClick={() => {
            trackStartQuiz();
            trackFunnelStep('start');
            const preserved = Object.fromEntries(
              Object.entries(answers).filter(([k]) => prefilledIds.includes(k))
            );
            setAnswers(preserved);
            safeStorage.set(STORAGE_DIRECT_PHONE, null);
            safeStorage.set(STORAGE_LEAD_CODE, null);
            setDirectPhone('');
            setLeadCode('');
            setUnlocked(false);
            const nextStep =
              visibleSteps(preserved).find(
                (s) => !(prefilledIds.includes(s.id) && (preserved[s.id] ?? []).length > 0)
              ) ?? QUESTIONS[0];
            navigate(`q/${nextStep.id}`);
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
              <span className="step-icon">
                <LineIcon name={st.icon} size={20} />
              </span>
              <small>ส่วนที่ {idx + 1}</small>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </div>
          ))}
        </div>

        <footer className="footer">{BRAND_META.footer}</footer>
        <CookieNotice />
      </main>
    </>
  );
}
