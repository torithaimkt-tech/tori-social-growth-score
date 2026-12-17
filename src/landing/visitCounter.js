// Anonymous counts for TORI's own daily report: page visits, LINE presses and quiz-link presses.
// Sends a random id, the step and the ad source. No name, phone or answers.
import { adSource } from '../adSource';
import { safeSession } from '../salespageTracking';

const SID_KEY = 'tori-landing-sid-v1';
let source = 'other';

function send(step) {
  let sid = safeSession.get(SID_KEY);
  if (!sid) {
    sid = 'lp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    safeSession.set(SID_KEY, sid);
  }
  fetch('/api/funnel-event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sid, step, source }),
    keepalive: true // the press may be leaving this page
  }).catch(() => {});
}

export function startVisitCounter(utm) {
  source = adSource(utm);
  send('lp_visit');
  const onClick = (e) => {
    const link = e.target instanceof Element && e.target.closest('a[href]');
    if (!link) return;
    if (/(^|\.)line\.me$/.test(link.hostname)) send('lp_line');
    else if (link.hostname === 'score.digisthub.com') send('lp_quiz');
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
