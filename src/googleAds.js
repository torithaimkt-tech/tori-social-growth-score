// Google Ads tag (gtag.js), shared by tori-ads.digisthub.com and score.digisthub.com.
// Counts two things only: the contact form accepted by the server, and presses on any LINE link.
// Never pass name / phone / answers to gtag from here.

import { scrubUrl } from './metaPixel';

const ADS_ID = 'AW-18640163336';
const CONTACT_SENT = ADS_ID + '/YqHhCOiEv84dEIikqbhF';
const LINE_PRESSED = ADS_ID + '/CUSGCOuEv84dEIikqbhF';

let ready = false;

// Only the real sites send anything: not localhost, not a preview address.
const isLiveSite = () => window.location.hostname.endsWith('.digisthub.com');

function convert(sendTo) {
  if (ready) window.gtag('event', 'conversion', { send_to: sendTo, value: 1.0, currency: 'THB' });
}

// One listener for the whole page, so a LINE button added later is counted too.
function onClick(e) {
  const link = e.target instanceof Element && e.target.closest('a[href]');
  if (!link || !/(^|\.)line\.me$/.test(link.hostname)) return;
  if (window.location.hash.replace(/^#\/?/, '').startsWith('admin')) return;
  convert(LINE_PRESSED);
}

export function initGoogleAds() {
  if (ready || !isLiveSite()) return;
  ready = true;
  scrubUrl(); // gtag reports the page address; quiz answers and chat tokens must not be in it
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ADS_ID, { allow_enhanced_conversions: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
  document.head.appendChild(s);
  document.addEventListener('click', onClick, true);
}

// Call only after /api/contact has answered that the form was saved.
export function trackContactSent() {
  convert(CONTACT_SENT);
}
