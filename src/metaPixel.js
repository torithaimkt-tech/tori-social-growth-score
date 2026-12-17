// Meta Pixel (browser side). Server-side signals are sent by the "TORI Lead Hub" Google Sheet, not by this app.
// Never pass name / phone / answers to fbq from here.

const AD_SOURCES = ['facebook', 'instagram', 'fb', 'ig'];
const KEEP_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ref'];
const STORAGE_START_SENT = 'tori-ads-startquiz-sent';

function promoteFbCookiesToRootDomain() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const host = window.location.hostname.toLowerCase();
  const useRoot = host === 'digisthub.com' || host.endsWith('.digisthub.com');
  const domainAttr = useRoot ? '; Domain=.digisthub.com' : '';
  const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';

  const params = new URLSearchParams(window.location.search);
  const fbclid = params.get('fbclid');
  const cookieMap = {};
  for (const part of (document.cookie || '').split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0) cookieMap[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
  }

  if (fbclid) {
    const curFbc = cookieMap._fbc ? decodeURIComponent(cookieMap._fbc) : '';
    const nextFbc = curFbc && curFbc.endsWith(`.${fbclid}`) ? curFbc : `fb.1.${Date.now()}.${fbclid}`;
    document.cookie = `_fbc=${encodeURIComponent(nextFbc)}; Path=/; Max-Age=7776000; SameSite=Lax${domainAttr}${secureAttr}`;
  } else if (cookieMap._fbc) {
    document.cookie = `_fbc=${cookieMap._fbc}; Path=/; Max-Age=7776000; SameSite=Lax${domainAttr}${secureAttr}`;
  }

  if (cookieMap._fbp) {
    document.cookie = `_fbp=${cookieMap._fbp}; Path=/; Max-Age=7776000; SameSite=Lax${domainAttr}${secureAttr}`;
  }
}

let pixelReady = false;
let pending = [];

// Same rule the server uses for sheet column W: utm_source wins, otherwise fbclid means Facebook.
export function isFromMetaAd(utm) {
  const source = String(utm?.utm_source || '').trim().toLowerCase();
  if (source) return AD_SOURCES.includes(source);
  return Boolean(utm?.fbclid);
}

// The pixel reports the page URL, so drop quiz-answer prefill and chat token params before it loads.
export function scrubUrl() {
  const url = new URL(window.location.href);
  const extra = [...url.searchParams.keys()].filter((k) => !KEEP_PARAMS.includes(k));
  if (extra.length === 0) return;
  extra.forEach((k) => url.searchParams.delete(k));
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}

function send(...args) {
  if (window.location.hash.replace(/^#\/?/, '').startsWith('admin')) return;
  if (pixelReady) window.fbq(...args);
  else pending.push(args);
}

export function initMetaPixel(pixelId) {
  promoteFbCookiesToRootDomain();
  if (pixelReady || !/^\d{10,20}$/.test(String(pixelId || ''))) return;
  scrubUrl();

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

  window.fbq.disablePushState = true; // no automatic PageView on in-app route changes
  window.fbq('set', 'autoConfig', false, pixelId); // no automatic button-text / form metadata events
  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
  pixelReady = true;

  pending.forEach((args) => window.fbq(...args));
  pending = [];
  setTimeout(promoteFbCookiesToRootDomain, 1200);
}

export function trackStartQuiz() {
  try {
    if (sessionStorage.getItem(STORAGE_START_SENT)) return;
    sessionStorage.setItem(STORAGE_START_SENT, '1');
  } catch {
    // storage blocked: still send
  }
  send('trackCustom', 'StartQuiz');
}

export function resetQuizRound() {
  try {
    sessionStorage.removeItem(STORAGE_START_SENT);
  } catch {
    // ignore
  }
}

export function trackLead(eventId, utm) {
  if (!isFromMetaAd(utm)) return;
  send('track', 'Lead', {}, { eventID: eventId });
}
