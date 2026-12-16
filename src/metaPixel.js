// Meta Pixel (browser side). Server-side signals are sent by the "TORI Lead Hub" Google Sheet, not by this app.
// Never pass name / phone / answers to fbq from here.

const AD_SOURCES = ['facebook', 'instagram', 'fb', 'ig'];
const KEEP_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];
const STORAGE_START_SENT = 'tori-ads-startquiz-sent';

let pixelReady = false;
let pending = [];

// Same rule the server uses for sheet column W: utm_source wins, otherwise fbclid means Facebook.
export function isFromMetaAd(utm) {
  const source = String(utm?.utm_source || '').trim().toLowerCase();
  if (source) return AD_SOURCES.includes(source);
  return Boolean(utm?.fbclid);
}

// The pixel reports the page URL, so drop quiz-answer prefill and chat token params before it loads.
function scrubUrl() {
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
