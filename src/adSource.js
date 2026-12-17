// Which ad brought this visit: 'facebook', 'google' or 'other'. Used by both the pages and the daily report.
// A bare fbclid is not enough: Facebook also adds it to links in ordinary posts, which cost nothing.
const FB = ['facebook', 'fb', 'instagram', 'ig', 'meta'];
const PAID = ['paid', 'cpc', 'ppc', 'paid_social'];

export function adSource(utm) {
  const v = (k) => String(utm?.[k] || '').trim().toLowerCase();
  if (v('gclid') || v('gbraid') || v('wbraid')) return 'google';
  if (!PAID.includes(v('utm_medium'))) return 'other';
  if (FB.includes(v('utm_source'))) return 'facebook';
  return v('utm_source') === 'google' ? 'google' : 'other';
}
