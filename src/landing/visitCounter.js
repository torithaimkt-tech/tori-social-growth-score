// Anonymous counts for TORI's own daily report: page visits, LINE presses and quiz-link presses,
// plus how long a visitor stayed, how far they scrolled and which buttons they pressed.
// Sends a random id, the step and the ad source. No name, phone or answers.
// Open the page once with ?internal=1 on a team device to leave that device out of every count.
import { adSource } from '../adSource';
import { safeSession } from '../salespageTracking';

const SID_KEY = 'tori-landing-sid-v1';
const INTERNAL_KEY = 'tori-internal-v1';
let source = 'other';

const internal = (() => {
  try {
    if (new URLSearchParams(window.location.search).get('internal') === '1') localStorage.setItem(INTERNAL_KEY, '1');
    return localStorage.getItem(INTERNAL_KEY) === '1';
  } catch { return false; }
})();

function sid() {
  let id = safeSession.get(SID_KEY);
  if (!id) {
    id = 'lp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    safeSession.set(SID_KEY, id);
  }
  return id;
}

function post(url, payload) {
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true // the press may be leaving this page
  }).catch(() => {});
}

const send = (step) => post('/api/funnel-event', { sid: sid(), step, source });

// Which button was it? Names match the list the server accepts.
function whichButton(link) {
  const isLine = /(^|\.)line\.me$/.test(link.hostname);
  const inPrice = Boolean(link.closest('#offer'));
  if (isLine) {
    if (link.classList.contains('lp-sticky-line')) return 'line_sticky';
    if (link.classList.contains('lp-float-line')) return 'line_float';
    if (link.closest('header')) return 'line_header';
    if (link.closest('#contact')) return /oaMessage/.test(link.pathname) ? 'line_contact' : 'line_footer';
    return inPrice ? 'line_price' : 'line_other';
  }
  if (link.hostname === 'score.digisthub.com') return link.closest('#contact') ? 'quiz_contact' : inPrice ? 'quiz_price' : 'quiz';
  if (link.getAttribute('href') === '#contact') return inPrice ? 'cta_contact_price' : 'cta_contact';
  return null;
}

export function startVisitCounter(utm) {
  if (internal) return () => {};
  source = adSource(utm);
  send('lp_visit');

  // time on page counts only while the tab is on screen
  let dwellMs = 0, since = document.visibilityState === 'visible' ? performance.now() : 0;
  const dwell = () => Math.round((dwellMs + (since ? performance.now() - since : 0)) / 1000);
  let maxScroll = 0, dirty = true;
  const sections = new Set(['top']);
  const pending = [];
  const onScroll = () => {
    const room = document.documentElement.scrollHeight - window.innerHeight;
    const pct = room > 0 ? Math.min(100, Math.round((window.scrollY / room) * 100)) : 100;
    if (pct > maxScroll) { maxScroll = pct; dirty = true; }
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !sections.has(e.target.id)) { sections.add(e.target.id); dirty = true; }
  }), { threshold: 0.25 });
  ['offer', 'brands', 'faq', 'contact'].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  const flush = () => {
    if (!dirty && !pending.length) return;
    post('/api/visit-detail', { sid: sid(), source, dwell: dwell(), scroll: maxScroll, sections: [...sections], clicks: pending.splice(0) });
    dirty = false;
  };
  const onVis = () => {
    if (document.visibilityState === 'hidden') { if (since) { dwellMs += performance.now() - since; since = 0; } dirty = true; flush(); }
    else since = performance.now();
  };
  const onClick = (e) => {
    const link = e.target instanceof Element && e.target.closest('a[href]');
    if (!link) return;
    const key = whichButton(link);
    if (key) { pending.push({ k: key, dwell: dwell() }); flush(); }
    if (/(^|\.)line\.me$/.test(link.hostname)) send('lp_line');
    else if (link.hostname === 'score.digisthub.com') send('lp_quiz');
  };
  document.addEventListener('click', onClick, true);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', flush);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  flush();
  const timer = setInterval(() => { if (since && dwell() < 1800) dirty = true; flush(); }, 10000);
  return () => {
    clearInterval(timer); io.disconnect();
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', flush);
    window.removeEventListener('scroll', onScroll);
  };
}
