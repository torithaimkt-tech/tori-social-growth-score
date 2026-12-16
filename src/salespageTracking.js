// Salespage Tracking & Cross-Subdomain UTM/Cookie Bridge (check.digisthub.com -> score.digisthub.com)
// Ironclad rule: NEVER fire Meta 'Lead' event from the sales page.

const STORAGE_INCOMING_PARAMS = 'tori-salespage-incoming-params-v1';
const STORAGE_COOKIE_NOTICE = 'tori-ads-cookie-notice';

let pixelInitialized = false;
let pendingCalls = [];

export const safeSession = {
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

export function isCookieNoticeDismissed() {
  return safeSession.get(STORAGE_COOKIE_NOTICE) === '1';
}

export function dismissCookieNotice() {
  safeSession.set(STORAGE_COOKIE_NOTICE, '1');
}

function readCookie(name) {
  if (typeof document === 'undefined' || !document.cookie) return '';
  for (const part of document.cookie.split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    if (k === name) {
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

function writeSharedCookie(name, value, cookieDomain) {
  if (typeof document === 'undefined' || !value) return;
  const host = window.location.hostname.toLowerCase();
  const cleanRoot = String(cookieDomain || '.digisthub.com').replace(/^\./, '').toLowerCase();
  const useRootDomain = host === cleanRoot || host.endsWith('.' + cleanRoot);
  const domainAttr = useRootDomain ? `; Domain=.${cleanRoot}` : '';
  const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=7776000; SameSite=Lax${domainAttr}${secureAttr}`;
}

export function syncSharedFbCookies(cookieDomain = '.digisthub.com') {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const fbclid = params.get('fbclid');

  if (fbclid) {
    const existingFbc = readCookie('_fbc');
    // Update _fbc if absent or if fbclid changed
    if (!existingFbc || !existingFbc.endsWith(`.${fbclid}`)) {
      const fbcVal = `fb.1.${Date.now()}.${fbclid}`;
      writeSharedCookie('_fbc', fbcVal, cookieDomain);
    } else {
      writeSharedCookie('_fbc', existingFbc, cookieDomain);
    }
  } else {
    const existingFbc = readCookie('_fbc');
    if (existingFbc) writeSharedCookie('_fbc', existingFbc, cookieDomain);
  }

  let fbp = readCookie('_fbp');
  if (!fbp) {
    const rand = Math.floor(1000000000 + Math.random() * 9000000000);
    fbp = `fb.1.${Date.now()}.${rand}`;
  }
  writeSharedCookie('_fbp', fbp, cookieDomain);
}

export function captureIncomingTrackingParams(allowedKeys = []) {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const incoming = {};
  for (const key of allowedKeys) {
    const val = params.get(key);
    if (val != null && String(val).trim() !== '') {
      incoming[key] = String(val).trim();
    }
  }

  if (Object.keys(incoming).length > 0) {
    safeSession.set(STORAGE_INCOMING_PARAMS, JSON.stringify(incoming));
    return incoming;
  }

  try {
    const cached = JSON.parse(safeSession.get(STORAGE_INCOMING_PARAMS) || 'null');
    if (cached && typeof cached === 'object') return cached;
  } catch {
    // ignore invalid JSON
  }
  return {};
}

export function buildQuizDestinationUrl({ quizBaseUrl, passthroughParams = [], refValue = 'salespage' }) {
  const captured = captureIncomingTrackingParams(passthroughParams);
  let targetBase = quizBaseUrl || 'https://score.digisthub.com/';

  // Local QA helper: allow ?local_quiz=1 on localhost only to test full passthrough into local Quiz & CRM
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1';
    if (isLocal && new URLSearchParams(window.location.search).get('local_quiz') === '1') {
      targetBase = `${window.location.origin}/`;
    }
  }

  const dest = new URL(targetBase, typeof window !== 'undefined' ? window.location.origin : 'https://check.digisthub.com');
  for (const key of passthroughParams) {
    if (captured[key]) {
      dest.searchParams.set(key, captured[key]);
    }
  }
  if (refValue) {
    dest.searchParams.set('ref', refValue);
  }
  return dest.toString();
}

function invokeFbq(...args) {
  if (typeof window === 'undefined') return;
  if (pixelInitialized && typeof window.fbq === 'function') {
    window.fbq(...args);
  } else {
    pendingCalls.push(args);
  }
}

export function initSalespagePixel(pixelId, cookieDomain = '.digisthub.com') {
  if (typeof window === 'undefined') return;
  const cleanId = String(pixelId || '').trim();
  syncSharedFbCookies(cookieDomain);

  if (pixelInitialized || !/^\d{10,20}$/.test(cleanId)) return;

  /* eslint-disable */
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
  /* eslint-enable */

  window.fbq.disablePushState = true;
  window.fbq('set', 'autoConfig', false, cleanId);
  window.fbq('init', cleanId);
  window.fbq('track', 'PageView');
  pixelInitialized = true;

  for (const callArgs of pendingCalls) {
    window.fbq(...callArgs);
  }
  pendingCalls = [];

  // Re-promote cookies to .digisthub.com after fbevents.js finishes initializing
  setTimeout(() => syncSharedFbCookies(cookieDomain), 1200);
}

// Allowed placements per brief: 'hero' | 'story2' | 'result_preview' | 'sticky' | 'footer'
export function trackClickToQuiz(placement) {
  invokeFbq('trackCustom', 'ClickToQuiz', { button: placement, placement });
}

export function trackClickToLine() {
  invokeFbq('trackCustom', 'ClickToLine');
}
