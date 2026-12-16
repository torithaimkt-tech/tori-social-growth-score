// Thai Word-Boundary Pretty Wrapper (Intl.Segmenter ZWSP + Parenthetical NBSP Lock)
// Prevents awkward mid-word Thai line breaks on narrow 390px mobile viewports.

const THAI_CHAR_RE = /[\u0E00-\u0E7F]/;
const THAI_SEGMENTER =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('th', { granularity: 'word' })
    : null;

const cache = new Map();

export function formatThaiPretty(input) {
  if (typeof input !== 'string' || !input) return input;
  if (!THAI_CHAR_RE.test(input)) return input;
  if (cache.has(input)) return cache.get(input);

  // Keep short parenthetical phrases like (Sales Signal Tracking) or (Audit) together on one line
  let text = input.replace(/ \(([^)]{1,38})\)/g, (_, inner) => `\u00A0(${inner.replace(/ /g, '\u00A0')})`);

  if (THAI_SEGMENTER) {
    let out = '';
    let prev = '';
    for (const { segment } of THAI_SEGMENTER.segment(text.replace(/\u200B/g, ''))) {
      if (prev && THAI_CHAR_RE.test(prev.slice(-1)) && THAI_CHAR_RE.test(segment[0])) {
        out += '\u200B';
      }
      out += segment;
      prev = segment;
    }
    text = out;
  }

  if (cache.size > 600) cache.clear();
  cache.set(input, text);
  return text;
}
