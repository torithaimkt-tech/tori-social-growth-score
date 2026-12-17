import React, { useEffect, useRef, useState } from 'react';

// One picture of the tools the team works with. Edit the names and lines here.
const N = '#0B1F3F', O = '#FF7A1A', B = '#1F5FBF', L = '#C5D3E8', G = '#1B7F50', R = '#C0392B';

const ART = {
  rival: (
    <>
      <rect x="22" y="8" width="38" height="44" rx="5" fill={L} />
      <rect x="14" y="15" width="38" height="46" rx="5" fill="#fff" stroke={N} strokeWidth="2.5" />
      <rect x="19" y="20" width="28" height="17" rx="3" fill={O} />
      <path d="M20 44h20M20 51h13" stroke={L} strokeWidth="4" strokeLinecap="round" />
      <g className="t-look">
        <circle cx="50" cy="50" r="10" fill="#EAF1FB" fillOpacity=".75" stroke={B} strokeWidth="4" />
        <path d="M57.5 57.5l8 8" stroke={B} strokeWidth="5" strokeLinecap="round" />
      </g>
    </>
  ),
  market: (
    <>
      <path d="M9 63h54" stroke={N} strokeWidth="3" strokeLinecap="round" />
      <rect className="t-bar d1" x="13" y="44" width="10" height="16" rx="2" fill={L} />
      <rect className="t-bar d2" x="27" y="36" width="10" height="24" rx="2" fill={L} />
      <rect className="t-bar d3" x="41" y="27" width="10" height="33" rx="2" fill={B} />
      <path className="t-draw" pathLength="1" d="M12 33l15-10 12 5 20-17" fill="none" stroke={O} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path className="t-pop d4" d="M49 10h11v11" fill="none" stroke={O} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  people: (
    <>
      <path d="M10 10h50a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H32l-9 8v-8H10a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5z" fill="#fff" stroke={N} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M14 20h30M14 29h20" stroke={L} strokeWidth="4.5" strokeLinecap="round" />
      <path className="t-draw" pathLength="1" d="M14 20h14" stroke={O} strokeWidth="4.5" strokeLinecap="round" />
      <g className="t-hop">
        <circle cx="51" cy="50" r="7" fill={B} />
        <path d="M38 68c1-8 6-11 13-11s12 3 13 11z" fill={B} />
      </g>
    </>
  ),
  creator: (
    <>
      <rect x="17" y="6" width="38" height="60" rx="7" fill="#fff" stroke={N} strokeWidth="2.5" />
      <circle cx="36" cy="27" r="8" fill={B} />
      <path d="M23 50c1-10 6-14 13-14s12 4 13 14z" fill={B} />
      <path d="M24 57h14" stroke={L} strokeWidth="4" strokeLinecap="round" />
      <g className="t-spin">
        <circle cx="55" cy="53" r="13" fill={O} />
        <path d="M55 45l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6-5.1-2.8-5.1 2.8 1.1-5.6-4.2-3.9 5.7-.7z" fill="#fff" />
      </g>
    </>
  ),
  clip: (
    <>
      <rect x="7" y="9" width="58" height="36" rx="6" fill={N} />
      <path d="M31 19l14 8-14 8z" fill={O} />
      {[[10, 4], [17, 12], [24, 6], [31, 16], [38, 8], [45, 14], [52, 6], [59, 10]].map(([x, h], i) => (
        <path key={x} className={'t-wave d' + (i % 4)} d={`M${x} ${60 - h / 2}v${h}`} stroke={B} strokeWidth="4" strokeLinecap="round" />
      ))}
    </>
  ),
  report: (
    <>
      <rect x="8" y="8" width="56" height="56" rx="6" fill="#fff" stroke={N} strokeWidth="2.5" />
      <path d="M8 22V14a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v8z" fill={N} />
      <path d="M16 32h22M16 43h16M16 54h19" stroke={L} strokeWidth="4.5" strokeLinecap="round" />
      <path className="t-pop d1" d="M47 32l3.5 3.5 6.5-7" fill="none" stroke={G} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path className="t-pop d2" d="M47 43l3.5 3.5 6.5-7" fill="none" stroke={G} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path className="t-pop d3" d="M49 51v7M55 51v7" stroke={R} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  rule: (
    <>
      <rect x="8" y="10" width="44" height="23" rx="11.5" fill={G} />
      <circle className="t-slide" cx="40.5" cy="21.5" r="8" fill="#fff" />
      <path className="t-up" d="M62 30V13M56.5 18.5L62 13l5.5 5.5" fill="none" stroke={G} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="8" y="40" width="44" height="23" rx="11.5" fill={L} />
      <circle className="t-slideoff" cx="19.5" cy="51.5" r="8" fill="#fff" />
      <path className="t-pop d4" d="M57.5 47l9 9M66.5 47l-9 9" stroke={R} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  signal: (
    <>
      <path d="M8 8h26a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H20l-7 6v-6H8a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" fill={B} />
      <path d="M11 15h19M11 22h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path className="t-flow" d="M44 18h10a6 6 0 0 1 6 6v7M28 54H17a6 6 0 0 1-6-6v-5" fill="none" stroke={N} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" />
      <g className="t-coin">
        <circle cx="50" cy="51" r="17" fill={G} />
        <text x="50" y="59" textAnchor="middle" fontFamily="'Prompt',sans-serif" fontWeight="700" fontSize="23" fill="#fff">฿</text>
      </g>
    </>
  ),
  bot: (
    <>
      <path d="M28 18v-7" stroke={N} strokeWidth="3" strokeLinecap="round" />
      <circle cx="28" cy="9" r="4" fill={O} />
      <rect x="7" y="18" width="42" height="33" rx="9" fill={N} />
      <circle className="t-blink" cx="20" cy="33" r="4.5" fill="#fff" />
      <circle className="t-blink" cx="36" cy="33" r="4.5" fill="#fff" />
      <path d="M21 43h14" stroke={O} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M44 44h18a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-3v6l-7-6h-8a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5z" fill={O} stroke="#EAF1FB" strokeWidth="2.5" />
      {[47, 53, 59].map((x, i) => (
        <circle key={x} className={'t-type d' + i} cx={x} cy="53.5" r="2.3" fill="#fff" />
      ))}
    </>
  )
};

// The four steps of the work. Each tool sits in the step where the team uses it.
const GROUPS = [
  ['วางแผน', 'รู้ตลาดก่อนยิง', [
    ['rival', 'รีพอร์ตโฆษณาคู่แข่ง', 'ใครยิงอะไร ใช้โปรไหน เพิ่งลงเพิ่มกี่ตัว'],
    ['market', 'AI เช็กตลาด', 'คู่แข่งเพิ่มไหม ค่าโฆษณาแพงขึ้นหรือเปล่า'],
    ['people', 'AI อ่านกลุ่มลูกค้า', 'อ่านจากแชตจริง ว่าเขาถามอะไร ซื้อเพราะอะไร']
  ]],
  ['สร้าง', 'หาคลิปที่ขายได้', [
    ['creator', 'AI คัดครีเอเตอร์', 'หาคนที่เหมาะกับสินค้าใน TikTok และ Shopee'],
    ['clip', 'AI วิเคราะห์คลิป', 'ดูภาพ ฟังเสียง หาว่าตัวที่ขายดีต่างตรงไหน']
  ]],
  ['ลงมือ', 'คุมงบและตามแชต', [
    ['rule', 'ระบบปิดเปิด|โฆษณาอัตโนมัติ', 'ปิดตัวที่เสียเงินเปล่า เพิ่มงบให้ตัวที่ขายดี'],
    ['bot', 'บอตตามแชต|อัตโนมัติ', 'ทักกลับลูกค้าที่เคยสนใจ แล้วเงียบไป']
  ]],
  ['วัดผล', 'ดูถึงยอดโอน', [
    ['signal', 'Sales Signal Tagging', 'รู้ว่ายอดโอนมาจากโฆษณาตัวไหน'],
    ['report', 'รีพอร์ตโฆษณาของคุณ', 'ตัวไหนทำต่อ ตัวไหนพัก ดูจากยอดขาย']
  ]]
];

// Thai lines break only at a space or at "|", never inside a phrase.
const phrases = (text) => text.split(/([ |])/).map((p, i) => (p === ' ' ? ' ' : p === '|' ? <wbr key={i} /> : <span key={i} style={{ display: 'inline-block' }}>{p}</span>));

const head = { fontFamily: "'Prompt',sans-serif", margin: 0 };

const STEP = 1900; // ms each box stays in front

export default function TeamTools() {
  const box = useRef(null);
  const [on, setOn] = useState('');

  // One box at a time steps forward and shows its job, going round the boxes that are on screen.
  useEffect(() => {
    if (!window.IntersectionObserver) return undefined;
    const seen = new Set();
    const order = GROUPS.flatMap(([, , tools]) => tools.map(([art]) => art));
    let timer, now = '';
    const next = () => {
      const from = order.indexOf(now);
      now = document.hidden ? '' : [...order.slice(from + 1), ...order.slice(0, from + 1)].find((k) => seen.has(k)) || '';
      setOn(now);
    };
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target.dataset.k) : seen.delete(e.target.dataset.k)));
      if (seen.size && !timer) { timer = setInterval(next, STEP); setTimeout(next, 500); }
      if (!seen.size) { clearInterval(timer); timer = null; now = ''; setOn(''); }
    }, { threshold: 0.75 });
    box.current.querySelectorAll('[data-k]').forEach((el) => io.observe(el));
    return () => { clearInterval(timer); io.disconnect(); };
  }, []);

  return (
    <section ref={box} id="tools" style={{ background: N, padding: '72px 0' }}>
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '0 20px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '32px', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'center' }}>
          <h2 style={{ ...head, fontSize: 'clamp(28px,4.2vw,42px)', fontWeight: 800, lineHeight: 1.35, color: '#fff', textWrap: 'balance' }}>
            <span style={{ display: 'inline-block' }}>ทีมเราไม่ได้ทำด้วยมือเปล่า</span>{' '}
            <span style={{ display: 'inline-block', color: '#FFD24A' }}>มี AI และ 9 เครื่องมือช่วย</span>
          </h2>
          <p style={{ margin: 0, fontSize: '20px', lineHeight: 1.65, color: '#DCE6F5', textWrap: 'balance' }}>
            เครื่องมือที่ทีมใช้ทำงานจริง คุณไม่ต้องเรียนรู้ระบบเอง
          </p>
        </div>
        <ol style={{ margin: 0, padding: 0, listStyle: 'none', width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {GROUPS.map(([title, sub, tools], g) => (
            <li key={title} className="t-row">
              <h3 style={{ ...head, display: 'flex', alignItems: 'center', gap: '12px', color: '#fff', lineHeight: 1.35 }}>
                <span style={{ flex: 'none', width: '40px', height: '40px', borderRadius: '50%', background: O, color: N, display: 'grid', placeItems: 'center', fontSize: '22px', fontWeight: 800 }}>{g + 1}</span>
                <span>
                  <span style={{ display: 'block', fontSize: '25px', fontWeight: 800 }}>{title}</span>
                  <span style={{ display: 'block', fontFamily: "'Sarabun',sans-serif", fontSize: '17px', fontWeight: 600, color: '#DCE6F5' }}>{sub}</span>
                </span>
              </h3>
              <ul className="t-list">
                {tools.map(([art, name, what]) => (
                  <li key={art} data-k={art} className={'t-box' + (on === art ? ' on' : '')} style={{ background: '#fff', borderRadius: '14px', padding: '12px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ flex: 'none', width: '84px', height: '84px', borderRadius: '12px', background: '#EAF1FB', display: 'grid', placeItems: 'center' }}>
                      <svg aria-hidden="true" viewBox="0 0 72 72" style={{ width: '66px', height: '66px', display: 'block' }}>{ART[art]}</svg>
                    </span>
                    <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <b style={{ ...head, fontSize: '18px', fontWeight: 700, lineHeight: 1.4, color: N, textWrap: 'balance' }}>{phrases(name)}</b>
                      <span style={{ fontSize: '16px', lineHeight: 1.5, color: '#4A5A73', textWrap: 'balance' }}>{phrases(what)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p style={{ ...head, fontSize: 'clamp(19px,2.6vw,24px)', fontWeight: 700, lineHeight: 1.5, color: '#fff', textAlign: 'center', textWrap: 'balance' }}>
          {phrases('วัดผลแล้ววนกลับไปวางแผนรอบใหม่ คนในทีมเช็กซ้ำทุกขั้น')}
        </p>
      </div>
    </section>
  );
}
