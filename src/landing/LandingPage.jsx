import React from 'react';
import LeakClip from './LeakClip.jsx';
import TeamTools from './TeamTools.jsx';

export default class LandingPage extends React.Component {
  constructor(props) { super(props); this.state = { spend: 100000, leak: 20, roas: 2.5, fname: '', phone: '', budget: '', ch: [], svc: [], ferr: '', trap: '', sending: false, done: false }; }
  componentDidMount() {
    if (!window.IntersectionObserver) return; // digits change in place, nothing moves, so this also runs with reduced motion
    this.io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { this.io.unobserve(e.target); this.count(e.target); } }), { threshold: 0.6 });
    const find = () => document.querySelectorAll('[data-n]').forEach((el) => { if (!el.seen) { el.seen = true; this.io.observe(el); } });
    find(); this.late = setTimeout(find, 800);
    this.enter();
  }
  // Blocks fade in as they are reached. With reduced motion they only fade, nothing travels.
  enter() {
    if (!Element.prototype.animate) return;
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const kids = [], wait = new Map(); this.anims = [];
    const add = (el, frames, ms, delay, key = el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.9) return; // already on screen: leave it alone
      const a = el.animate(frames, { duration: ms, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
      a.pause(); a.onfinish = () => a.cancel(); this.anims.push(a);
      if (!wait.has(key)) { wait.set(key, []); kids.push(key); } wait.get(key).push(a);
    };
    const rise = (y) => still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(' + y + 'px)' }, { opacity: 1, transform: 'none' }];
    document.querySelectorAll('section > div').forEach((box) => Array.from(box.children).forEach((el) => {
      const many = /^(UL|DL)$/.test(el.tagName) || getComputedStyle(el).display === 'grid';
      const words = el.tagName === 'H2' ? Array.from(el.children).filter((x) => x.tagName === 'SPAN') : [];
      const list = words.length > 1 ? words : many ? Array.from(el.children) : [el];
      list.forEach((x, i) => add(x, rise(list.length > 1 ? 26 : 18), 700, (i % 4) * 110));
    }));
    if (!still) {
      document.querySelectorAll('[data-grow]').forEach((el) => add(el, [{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }], 1100, 350, el.parentElement));
      document.querySelectorAll('[data-pop]').forEach((el) => add(el, [{ transform: 'scale(.7)' }, { transform: 'scale(1.08)', offset: .65 }, { transform: 'scale(1)' }], 800, 250));
      document.querySelectorAll('[data-nudge]').forEach((el) => el.animate([{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-1deg)' }, { transform: 'translateY(2px) rotate(.6deg)' }, { transform: 'none' }], { duration: 900, delay: 700, easing: 'ease-in-out', iterations: 2 }));
    }
    this.io2 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { this.io2.unobserve(e.target); (wait.get(e.target) || []).forEach((a) => a.play()); } }), { rootMargin: '0px 0px -8% 0px' });
    kids.forEach((k) => this.io2.observe(k));
    this.showAll = () => this.anims.forEach((a) => a.cancel());
    window.addEventListener('beforeprint', this.showAll);
  }
  componentWillUnmount() { clearTimeout(this.late); if (this.io) this.io.disconnect(); if (this.io2) this.io2.disconnect(); if (this.showAll) { this.showAll(); window.removeEventListener('beforeprint', this.showAll); } }
  // run a number up from 0 to the figure already written in the page
  count(el) {
    const text = el.getAttribute('data-n'), end = Number(text.replace(/,/g, '')), dec = (text.split('.')[1] || '').length, node = el.firstChild;
    if (!node || !end) return;
    el.style.minWidth = el.offsetWidth + 'px';
    const t0 = performance.now(), ms = 2200;
    const tick = (now) => {
      const q = Math.min(1, Math.max(0, (now - t0) / ms)), v = end * (1 - Math.pow(1 - q, 4));
      node.nodeValue = q === 1 ? text : v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (q < 1) requestAnimationFrame(tick);
    };
    tick(t0); requestAnimationFrame(tick);
    setTimeout(() => { node.nodeValue = text; }, ms + 400); // a paused tab still ends on the real figure
  }
  renderVals() {
    const { spend, leak, roas, fname, phone, budget, ch, svc, ferr } = this.state;
    const n = (x) => Math.round(x).toLocaleString('en-US');
    const set = (k) => (e) => this.setState({ [k]: Number(e.target.value) });
    const put = (k) => (e) => this.setState({ [k]: e.target.value, ferr: '' });
    const lost = spend * leak / 100;
    const CH = ['Facebook', 'TikTok', 'Shopee / Lazada', 'LINE', 'หน้าร้านหรืออื่น ๆ'], chips = {};
    CH.forEach((c, i) => {
      const on = ch.includes(c);
      chips['cp' + i] = on ? 'true' : 'false';
      chips['ct' + i] = () => this.setState({ ch: on ? ch.filter((x) => x !== c) : ch.concat(c) });
      chips['cs' + i] = { minHeight: '48px', padding: '8px 16px', borderRadius: '24px', fontFamily: 'inherit', fontSize: '17px', cursor: 'pointer', border: '2px solid ' + (on ? '#0B1F3F' : '#B9C4D2'), background: on ? '#0B1F3F' : '#FFFFFF', color: on ? '#FFFFFF' : '#14233B' };
    });
    const SV = ['ผลิตคลิปและภาพโฆษณา', 'ดูแลแอด Facebook', 'ดูแลแอด TikTok', 'ดูแลแอด Shopee', 'Sales Signal Tagging', 'กฎปิดเปิดโฆษณา', 'แผนการตลาดและแผนงบ', 'เช็กคู่แข่งและตลาด', 'วิเคราะห์แชตและแอดมิน', 'บอตตามลูกค้าที่เงียบ', 'รีพอร์ต Facebook และ TikTok', 'สรุปยอดเข้า LINE'], sv = {};
    SV.forEach((c, i) => {
      const on = svc.includes(c);
      sv['sp' + i] = on ? 'true' : 'false';
      sv['st' + i] = () => this.setState({ svc: on ? svc.filter((x) => x !== c) : svc.concat(c) });
      sv['ss' + i] = { display: 'flex', gap: '12px', alignItems: 'flex-start', textAlign: 'left', width: '100%', minHeight: '84px', boxSizing: 'border-box', padding: '16px', borderRadius: '14px', fontFamily: 'inherit', cursor: 'pointer', color: '#14233B', border: '2px solid ' + (on ? '#FF7A1A' : '#DAD8CF'), background: on ? '#FFF3E8' : '#FFFFFF' };
      sv['sm' + i] = { flex: 'none', width: '26px', height: '26px', boxSizing: 'border-box', borderRadius: '7px', border: '2px solid ' + (on ? '#FF7A1A' : '#8B98AB'), background: on ? '#FF7A1A' : '#FFFFFF', color: on ? '#0B1F3F' : 'transparent', fontSize: '16px', fontWeight: 700, lineHeight: '22px', textAlign: 'center' };
    });
    const picked = SV.filter((x) => svc.includes(x)).join(', ');
    const msg = ['สนใจนัดคุยกับทีม TORI', 'ชื่อ: ' + fname.trim(), 'ติดต่อกลับที่: ' + phone.trim(), 'งบแอดต่อเดือน: ' + (budget || '-'), 'ช่องทางที่ขาย: ' + (ch.join(', ') || '-'), 'บริการที่สนใจ: ' + (picked || 'อยากให้ทีมแนะนำ')].join('\n');
    const bad = !fname.trim() ? 'กรุณาใส่ชื่อ' : phone.trim().length < 4 ? 'กรุณาใส่ LINE ID หรือเบอร์ที่ให้ทีมติดต่อกลับ' : !budget ? 'กรุณาเลือกงบแอดต่อเดือน' : '';
    return { spend, leak, roas, spendT: n(spend) + ' บาท', leakT: leak + '%', roasT: roas + ' บาท',
      lost: n(lost), gain: n(lost * roas), set_spend: set('spend'), set_leak: set('leak'), set_roas: set('roas'),
      fname, phone, budget, ferr, ...chips, ...sv, svcT: svc.length ? 'เลือกไว้ ' + svc.length + ' บริการ: ' + picked : 'แตะบริการที่สนใจ แล้วกดนัดคุยกับทีม', svcF: picked || 'ให้ทีมช่วยแนะนำ', set_fname: put('fname'), set_phone: put('phone'), set_budget: put('budget'),
      lineUrl: bad ? '#contact' : 'https://line.me/R/oaMessage/%40torimkt/?' + encodeURIComponent(msg),
      send: (e) => { if (bad) { e.preventDefault(); this.setState({ ferr: bad }); } },
      quiz: this.props.quiz, trap: this.state.trap, set_trap: (e) => this.setState({ trap: e.target.value }),
      done: this.state.done, notDone: !this.state.done, sendT: this.state.sending ? 'กำลังส่ง…' : 'ส่งให้ทีมติดต่อกลับ', lineTap: this.props.onLine,
      submit: () => {
        if (this.state.sending) return;
        if (bad) { this.setState({ ferr: bad }); return; }
        this.setState({ sending: true, ferr: '' });
        this.props.onSubmit({ name: fname.trim(), contact: phone.trim(), budget, channels: ch, services: SV.filter((x) => svc.includes(x)), website: this.state.trap })
          .then(() => this.setState({ sending: false, done: true }))
          .catch(() => this.setState({ sending: false, ferr: 'ส่งไม่สำเร็จ กรุณากดอีกครั้ง หรือทัก LINE @torimkt ได้เลย' }));
      } };
  }
  render() {
    const v = this.renderVals();
    return (
      <>
      <div style={{ fontFamily: "'Sarabun',sans-serif", background: "#FBFAF6", color: "#14233B" }}>
        <header style={{ background: "#0B1F3F" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", minHeight: "68px" }}>
            <img src="/img/landing/logo-white.webp" alt="TORI" style={{ display: "block", height: "42px", width: "auto" }} />
            <a href="https://line.me/R/ti/p/@torimkt" target="_blank" rel="noopener" style={{ fontFamily: "'Prompt',sans-serif", color: "#FFFFFF", fontSize: "17px", fontWeight: "600", textDecoration: "none", minHeight: "44px", padding: "0 16px", border: "2px solid #8FA6C8", borderRadius: "10px", display: "inline-flex", alignItems: "center" }}>
              {"ทัก LINE"}
            </a>
          </div>
        </header>
        <section style={{ background: "#0B1F3F", padding: "20px 0 64px" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "22px", alignItems: "center" }}>
            <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.5", fontWeight: "600", color: "#DCE6F5", textAlign: "center", textWrap: "balance" }}>
              {"ทีมรับดูแลแอดและวางแผนการตลาด สำหรับแบรนด์ที่ปิดการขายในแชต"}
            </p>
            <h1 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(33px,5.2vw,58px)", lineHeight: "1.3", fontWeight: "800", color: "#FFFFFF", textAlign: "center", textWrap: "balance" }}>
              <span style={{ display: "inline-block" }}>
                {"เราดูแลแอดให้คุณ"}
              </span>
              {" "}
              <span style={{ display: "inline-block", color: "#FFD24A" }} data-nudge="">
                {"จนถึงยอดโอนจริง"}
              </span>
            </h1>
            <p style={{ margin: "0", fontSize: "20px", lineHeight: "1.65", color: "#DCE6F5", textAlign: "center", textWrap: "pretty" }}>
              {"คุณอาจเคยปิดแอดที่ทำเงินทิ้งไปแล้ว เราออดิตบัญชีคุณก่อน แล้วตั้งกฎปิดเปิดแอดจากตัวเลขของคุณเอง"}
            </p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", width: "100%" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", width: "100%" }}>
                <a href="#contact" style={{ fontFamily: "'Prompt',sans-serif", background: "#FF7A1A", color: "#0B1F3F", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "56px", padding: "12px 28px", borderRadius: "12px", fontSize: "19px", fontWeight: "700", textDecoration: "none", textAlign: "center", flex: "1 1 260px", maxWidth: "360px" }}>
                  {"นัดคุยกับทีม"}
                </a>
                <a href={v.quiz} style={{ fontFamily: "'Prompt',sans-serif", background: "transparent", color: "#FFFFFF", border: "2px solid #8FA6C8", boxSizing: "border-box", display: "inline-flex", flexDirection: "column", lineHeight: "1.45", alignItems: "center", justifyContent: "center", minHeight: "56px", padding: "8px 14px", borderRadius: "12px", fontSize: "19px", fontWeight: "700", textDecoration: "none", textAlign: "center", flex: "1 1 260px", maxWidth: "360px" }}>
                  {"เช็กว่าโฆษณาคุณรั่วตรงไหน"}
                  <span style={{ fontSize: "15px", fontWeight: "500" }}>
                    {"แบบประเมิน ไม่ถึง 5 นาที ไม่มีค่าใช้จ่าย"}
                  </span>
                </a>
              </div>
              <p style={{ margin: "0", fontSize: "16px", color: "#C9D6EA", textAlign: "center" }}>
                {"คุยก่อนได้ ไม่ผูกมัด · ไม่ต้องให้รหัสผ่านบัญชีแอด"}
              </p>
            </div>
            <div style={{ width: "100%", maxWidth: "700px", borderRadius: "16px", overflow: "hidden", border: "2px solid #35507C" }}>
              <div style={{ fontFamily: "'Prompt',sans-serif", background: "#16305A", color: "#FFFFFF", fontSize: "16px", fontWeight: "600", textAlign: "center", padding: "10px" }}>
                {"1 นาที: 3 เครื่องมือหลักที่ต้องดูในการยิงโฆษณา"}
              </div>
              <LeakClip />
            </div>
          </div>
        </section>
        <section style={{ background: "#FFFFFF", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              <span style={{ display: "inline-block" }}>
                {"วันที่ดีที่สุดของธุรกิจตัวอย่าง"}
              </span>
              {" "}
              <span style={{ display: "inline-block" }}>
                {"จ่ายค่าแอด 1 บาท"}
              </span>
              {" "}
              <span style={{ display: "inline-block" }}>
                {"ขายได้เกือบ 6 บาท"}
              </span>
            </h2>
            <div style={{ width: "100%", boxSizing: "border-box", background: "#0B1F3F", borderRadius: "22px", padding: "clamp(26px,4vw,48px)", display: "flex", flexDirection: "column", gap: "22px", alignItems: "center", textAlign: "center" }}>
              <dl style={{ margin: "0", display: "flex", flexWrap: "wrap", gap: "12px 56px", justifyContent: "center", alignItems: "flex-end" }}>
                <div>
                  <dt style={{ fontSize: "18px", color: "#DCE6F5" }}>
                    {"ค่าแอดวันเดียว"}
                  </dt>
                  <dd style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(44px,8vw,84px)", lineHeight: "1.2", fontWeight: "800", color: "#FFFFFF", fontVariantNumeric: "tabular-nums" }}>
                    <span data-n="8,965" style={{ display: "inline-block", fontVariantNumeric: "tabular-nums" }}>
                      {"8,965"}
                    </span>
                    <span style={{ fontSize: ".36em", fontWeight: "600" }}>
                      {" บาท"}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt style={{ fontSize: "18px", color: "#DCE6F5" }}>
                    {"ยอดขายที่ปิดได้"}
                  </dt>
                  <dd style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(44px,8vw,84px)", lineHeight: "1.2", fontWeight: "800", color: "#FFD24A", fontVariantNumeric: "tabular-nums" }}>
                    <span data-n="53,729" style={{ display: "inline-block", fontVariantNumeric: "tabular-nums" }}>
                      {"53,729"}
                    </span>
                    <span style={{ fontSize: ".36em", fontWeight: "600" }}>
                      {" บาท"}
                    </span>
                  </dd>
                </div>
              </dl>
              <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(21px,3vw,30px)", lineHeight: "1.45", fontWeight: "700", color: "#FFFFFF", textWrap: "balance" }}>
                <span style={{ display: "inline-block" }}>
                  {"72 ออเดอร์ รู้ครบทุกตัว"}
                </span>
                {" "}
                <span style={{ display: "inline-block" }}>
                  {"ว่ามาจากแอดไหน"}
                </span>
              </p>
              <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#C9D6EA" }}>
                <span style={{ display: "inline-block" }}>
                  {"ยอดจริงวันที่ 4 พฤศจิกายน 2569"}
                </span>
                {" "}
                <span style={{ display: "inline-block" }}>
                  {"ผลของแต่ละธุรกิจต่างกัน"}
                </span>
              </p>
            </div>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(24px,3.2vw,32px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"ยอดทั้งเดือนของธุรกิจที่ปิดการขายในแชต"}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,150px),1fr))", gap: "20px", width: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                  {"704,371"}
                </span>
                <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                  {"บาท ยอดขายที่ปิดในแชต"}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                  {"1,178"}
                </span>
                <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                  {"ออเดอร์ในเดือนเดียว"}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                  {"98%"}
                </span>
                <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                  {"ของออเดอร์ รู้ว่ามาจากแอดตัวไหน"}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                  {"92%"}
                </span>
                <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                  {"ของงบ ลงกับแอดที่มียอดขายจริง"}
                </span>
              </div>
            </div>
            <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
              {"ยอดจริงของธุรกิจตัวอย่าง"}
            </p>
          </div>
        </section>
        <section style={{ background: "#FBFAF6", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"แบบนี้เกิดกับคุณอยู่ไหม"}
            </h2>
            <ul style={{ listStyle: "none", margin: "0", padding: "0", width: "100%", maxWidth: "680px", display: "flex", flexDirection: "column" }}>
              <li style={{ fontSize: "21px", lineHeight: "1.5", color: "#14233B", padding: "16px 4px", borderBottom: "1px solid #DAD8CF" }}>
                {"คนทักเยอะ แต่โอนจริงไม่กี่คน"}
              </li>
              <li style={{ fontSize: "21px", lineHeight: "1.5", color: "#14233B", padding: "16px 4px", borderBottom: "1px solid #DAD8CF" }}>
                {"ยอดบนจอแอดไม่ตรงกับเงินที่เข้าบัญชี"}
              </li>
              <li style={{ fontSize: "21px", lineHeight: "1.5", color: "#14233B", padding: "16px 4px", borderBottom: "1px solid #DAD8CF" }}>
                {"คลิปเคยขายดี อยู่ ๆ ก็เงียบ"}
              </li>
              <li style={{ fontSize: "21px", lineHeight: "1.5", color: "#14233B", padding: "16px 4px", borderBottom: "1px solid #DAD8CF" }}>
                {"เพิ่มงบแล้ว แต่กำไรไม่เพิ่มตาม"}
              </li>
              <li style={{ fontSize: "21px", lineHeight: "1.5", color: "#14233B", padding: "16px 4px", borderBottom: "1px solid #DAD8CF" }}>
                {"ไม่รู้ว่าควรปิดแอดตัวไหน เก็บตัวไหน"}
              </li>
            </ul>
            <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(24px,3.4vw,34px)", lineHeight: "1.45", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"แอดของคุณอาจไม่ได้แย่"}
              <br />
              {"คุณอาจกำลังดูตัวเลขไม่ครบ"}
            </p>
          </div>
        </section>
        <section style={{ background: "#FBFAF6", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"เงินแอดมักรั่วอยู่ 4 จุดนี้"}
            </h2>
            <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
              {"ลองดูว่าธุรกิจคุณตรงกับข้อไหน"}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "20px", width: "100%" }}>
              <article style={{ background: "#FFFFFF", border: "1px solid #E1E0D8", borderRadius: "16px", padding: "26px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "23px", lineHeight: "1.4", color: "#14233B" }}>
                  {"1. รั่วที่การวัดผล"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"ยอดที่ปิดในแชตหรือโอนข้ามวันไม่ถูกนับ คุณเลยอาจปิดแอดที่ขายได้ทิ้ง"}
                </p>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#14233B" }}>
                  <strong style={{ color: "#B34700" }}>
                    {"เราอุดให้:"}
                  </strong>
                  {" ต่อยอดขายจริงกลับไปที่แอดด้วย Sales Signal Tagging"}
                </p>
              </article>
              <article style={{ background: "#FFFFFF", border: "1px solid #E1E0D8", borderRadius: "16px", padding: "26px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "23px", lineHeight: "1.4", color: "#14233B" }}>
                  {"2. รั่วที่คลิป"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"งบไปอยู่กับคลิปที่คนดูเยอะ แต่ไม่มีคนซื้อ"}
                </p>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#14233B" }}>
                  <strong style={{ color: "#B34700" }}>
                    {"เราอุดให้:"}
                  </strong>
                  {" เทส คัดตัวที่ขายได้ พักตัวที่ล้า แล้วหมุนกลับมาใช้"}
                </p>
              </article>
              <article style={{ background: "#FFFFFF", border: "1px solid #E1E0D8", borderRadius: "16px", padding: "26px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "23px", lineHeight: "1.4", color: "#14233B" }}>
                  {"3. รั่วที่แชต"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"แอดไม่ได้แย่ แต่ลูกค้าหลุดที่คำตอบแรก ตอนบอกราคา หรือเพราะไม่มีใครตามต่อ"}
                </p>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#14233B" }}>
                  <strong style={{ color: "#B34700" }}>
                    {"เราอุดให้:"}
                  </strong>
                  {" อ่านแชตจริงและดู % ปิดการขายรายแอดมิน ให้เห็นว่าหลุดตรงไหน"}
                </p>
              </article>
              <article style={{ background: "#FFFFFF", border: "1px solid #E1E0D8", borderRadius: "16px", padding: "26px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "23px", lineHeight: "1.4", color: "#14233B" }}>
                  {"4. รั่วที่แผนงบ"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"แต่ละช่องทางต่างคนต่างยิง แบ่งงบตามความเคยชิน ไม่มีใครดูภาพรวม"}
                </p>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#14233B" }}>
                  <strong style={{ color: "#B34700" }}>
                    {"เราอุดให้:"}
                  </strong>
                  {" วางแผนรวมทุกช่องทาง แล้วย้ายงบไปจุดที่คุ้มกว่า"}
                </p>
              </article>
            </div>
          </div>
        </section>
        <section style={{ background: "#0B1F3F", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#FFFFFF", textAlign: "center", textWrap: "balance" }}>
              <span style={{ display: "inline-block" }}>
                {"อุดรอยรั่วแล้ว"}
              </span>
              {" "}
              <span style={{ display: "inline-block" }}>
                {"ได้เงินกลับมาเท่าไร"}
              </span>
            </h2>
            <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#DCE6F5", textAlign: "center", textWrap: "pretty" }}>
              {"เลื่อนตัวเลขให้ตรงกับธุรกิจคุณ"}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "40px", width: "100%", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "18px", color: "#FFFFFF" }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                    <span>
                      {"งบแอดต่อเดือน"}
                    </span>
                    <strong style={{ fontFamily: "'Prompt',sans-serif", color: "#FFD24A" }}>
                      {v.spendT}
                    </strong>
                  </span>
                  <input type="range" min="50000" max="1000000" step="10000" value={v.spend} onChange={v.set_spend} style={{ width: "100%", height: "44px", accentColor: "#FF7A1A" }} />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "18px", color: "#FFFFFF" }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                    <span>
                      {"ส่วนที่คิดว่ารั่ว"}
                    </span>
                    <strong style={{ fontFamily: "'Prompt',sans-serif", color: "#FFD24A" }}>
                      {v.leakT}
                    </strong>
                  </span>
                  <input type="range" min="5" max="40" step="5" value={v.leak} onChange={v.set_leak} style={{ width: "100%", height: "44px", accentColor: "#FF7A1A" }} />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "18px", color: "#FFFFFF" }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                    <span>
                      {"ยอดขายต่อค่าแอด 1 บาท"}
                    </span>
                    <strong style={{ fontFamily: "'Prompt',sans-serif", color: "#FFD24A" }}>
                      {v.roasT}
                    </strong>
                  </span>
                  <input type="range" min="1" max="8" step="0.5" value={v.roas} onChange={v.set_roas} style={{ width: "100%", height: "44px", accentColor: "#FF7A1A" }} />
                </label>
              </div>
              <div aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: "20px", background: "#16305A", borderRadius: "16px", padding: "28px" }}>
                <div>
                  <p style={{ margin: "0", fontSize: "18px", color: "#DCE6F5" }}>
                    {"เงินที่รั่วต่อเดือน"}
                  </p>
                  <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(34px,5vw,48px)", fontWeight: "800", color: "#FFFFFF", lineHeight: "1.3" }}>
                    {v.lost}
                    {" บาท"}
                  </p>
                </div>
                <div>
                  <p style={{ margin: "0", fontSize: "18px", color: "#DCE6F5" }}>
                    {"ถ้าย้ายไปลงแอดที่ขายได้ ยอดอาจเพิ่ม"}
                  </p>
                  <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(34px,5vw,48px)", fontWeight: "800", color: "#FFD24A", lineHeight: "1.3" }}>
                    {"+"}
                    {v.gain}
                    {" บาท"}
                  </p>
                </div>
                <p style={{ margin: "0", fontSize: "16px", color: "#C9D6EA" }}>
                  {"ประมาณการจากตัวเลขที่คุณเลือก ผลจริงขึ้นกับแต่ละธุรกิจ"}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", width: "100%" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", width: "100%" }}>
                <a href="#contact" style={{ fontFamily: "'Prompt',sans-serif", background: "#FF7A1A", color: "#0B1F3F", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "56px", padding: "12px 28px", borderRadius: "12px", fontSize: "19px", fontWeight: "700", textDecoration: "none", textAlign: "center", flex: "1 1 260px", maxWidth: "360px" }}>
                  {"นัดคุยกับทีม"}
                </a>
                <a href={v.quiz} style={{ fontFamily: "'Prompt',sans-serif", background: "transparent", color: "#FFFFFF", border: "2px solid #8FA6C8", boxSizing: "border-box", display: "inline-flex", flexDirection: "column", lineHeight: "1.45", alignItems: "center", justifyContent: "center", minHeight: "56px", padding: "8px 14px", borderRadius: "12px", fontSize: "19px", fontWeight: "700", textDecoration: "none", textAlign: "center", flex: "1 1 260px", maxWidth: "360px" }}>
                  {"เช็กว่าโฆษณาคุณรั่วตรงไหน"}
                  <span style={{ fontSize: "15px", fontWeight: "500" }}>
                    {"แบบประเมิน ไม่ถึง 5 นาที ไม่มีค่าใช้จ่าย"}
                  </span>
                </a>
              </div>
              <p style={{ margin: "0", fontSize: "16px", color: "#C9D6EA", textAlign: "center" }}>
                {"คุยก่อนได้ ไม่ผูกมัด · ไม่ต้องให้รหัสผ่านบัญชีแอด"}
              </p>
            </div>
          </div>
        </section>
        <section style={{ background: "#FFFFFF", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              <span style={{ display: "inline-block" }}>
                {"แอดหยุดยิงไปแล้ว"}
              </span>
              {" "}
              <span style={{ display: "inline-block" }}>
                {"ยอดยังเข้ามาอีกเท่านี้"}
              </span>
            </h2>
            <div style={{ width: "100%", boxSizing: "border-box", background: "#0B1F3F", borderRadius: "22px", padding: "clamp(26px,4vw,44px)", display: "flex", flexDirection: "column", gap: "20px", alignItems: "center", textAlign: "center" }}>
              <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(48px,9vw,96px)", lineHeight: "1.15", fontWeight: "800", color: "#FFD24A" }}>
                <span data-n="77,109" style={{ display: "inline-block", fontVariantNumeric: "tabular-nums" }}>
                  {"77,109"}
                </span>
                <span style={{ fontSize: ".36em", fontWeight: "600" }}>
                  {" บาท"}
                </span>
              </p>
              <dl style={{ margin: "0", display: "flex", gap: "12px 48px", flexWrap: "wrap", justifyContent: "center" }}>
                <div>
                  <dt style={{ fontSize: "17px", color: "#C9D6EA" }}>
                    {"ค่าแอดหลังหยุดยิง"}
                  </dt>
                  <dd style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "30px", fontWeight: "700", color: "#FFFFFF" }}>
                    {"0 บาท"}
                  </dd>
                </div>
                <div>
                  <dt style={{ fontSize: "17px", color: "#C9D6EA" }}>
                    {"ยอดใน Meta"}
                  </dt>
                  <dd style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "30px", fontWeight: "700", color: "#FFFFFF" }}>
                    {"ไม่แสดง"}
                  </dd>
                </div>
                <div>
                  <dt style={{ fontSize: "17px", color: "#C9D6EA" }}>
                    {"ระบบเรานับได้"}
                  </dt>
                  <dd style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "30px", fontWeight: "700", color: "#FFD24A" }}>
                    {"75 ออเดอร์"}
                  </dd>
                </div>
              </dl>
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#C9D6EA" }}>
                {"แอดชุดเก่าของธุรกิจตัวอย่าง ยอดจริงวันที่ 30 ต.ค. – 16 ธ.ค. 2569 จากลูกค้าที่ทักมาจากแอดชุดนี้"}
              </p>
            </div>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(24px,3.2vw,32px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              <span style={{ display: "inline-block" }}>
                {"วันเดียวขายได้ 25,578 บาท"}
              </span>
              {" "}
              <span style={{ display: "inline-block" }}>
                {"หนึ่งในสี่มาจากแอดที่ค่าแอดเป็น 0"}
              </span>
            </h2>
            <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
              {"ถ้าไม่รู้ตรงนี้ คุณอาจคิดว่ายอด 6,518 บาทมาจากแอดตัวใหม่ แล้วเพิ่มงบผิดตัว"}
            </p>
            <article style={{ width: "100%", maxWidth: "680px", background: "#FFFFFF", border: "1px solid #CBD4E1", borderRadius: "16px", overflow: "hidden", boxShadow: "0 10px 30px rgba(11,31,63,.10)", display: "flex", flexDirection: "column" }}>
              <header style={{ background: "#0B1F3F", color: "#FFFFFF", padding: "13px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "18px", lineHeight: "1.4", fontWeight: "700" }}>
                  {"Sales Signal Tagging"}
                </h3>
                <span style={{ fontSize: "15px", whiteSpace: "nowrap" }}>
                  {"3 พ.ย. 2569"}
                </span>
              </header>
              <div style={{ padding: "18px 18px 8px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px", minHeight: "96px", boxSizing: "border-box" }}>
                <div>
                  <p style={{ margin: "0", fontSize: "16px", color: "#4A5A73" }}>
                    {"ยอดขายที่ปิดในแชต วันเดียว"}
                  </p>
                  <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(34px,5vw,44px)", lineHeight: "1.25", fontWeight: "800", color: "#0B7A75", whiteSpace: "nowrap" }}>
                    {"25,578"}
                  </p>
                </div>
                <svg viewBox="0 0 160 62" role="img" aria-label="ยอดขาย 7 วัน จบที่ 3 พฤศจิกายน ซึ่งสูงที่สุด" style={{ width: "42%", maxWidth: "170px", flex: "none" }}>
                  <polygon points="4,60 4.0,51.2 28.6,50.6 53.2,45.5 77.8,50.1 102.4,48.4 127.0,27.3 151.6,8.0 151.6,60" fill="#D5EFED" />
                  <polyline points="4.0,51.2 28.6,50.6 53.2,45.5 77.8,50.1 102.4,48.4 127.0,27.3 151.6,8.0" fill="none" stroke="#0B7A75" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                  <circle cx="151.6" cy="8.0" r="4" fill="#0B7A75" />
                </svg>
              </div>
              <dl style={{ margin: "0", padding: "4px 18px 14px", display: "flex", gap: "28px", borderBottom: "1px solid #E3E8F0" }}>
                <div>
                  <dt style={{ fontSize: "15px", color: "#4A5A73" }}>
                    {"ค่าแอด"}
                  </dt>
                  <dd style={{ margin: "0", fontSize: "19px", fontWeight: "700", color: "#14233B", fontVariantNumeric: "tabular-nums" }}>
                    {"4,703"}
                  </dd>
                </div>
                <div>
                  <dt style={{ fontSize: "15px", color: "#4A5A73" }}>
                    {"ออเดอร์"}
                  </dt>
                  <dd style={{ margin: "0", fontSize: "19px", fontWeight: "700", color: "#14233B", fontVariantNumeric: "tabular-nums" }}>
                    {"33"}
                  </dd>
                </div>
                <div>
                  <dt style={{ fontSize: "15px", color: "#4A5A73" }}>
                    {"ROAS"}
                  </dt>
                  <dd style={{ margin: "0", fontSize: "19px", fontWeight: "700", color: "#14233B", fontVariantNumeric: "tabular-nums" }}>
                    {"5.44"}
                  </dd>
                </div>
              </dl>
              <div style={{ padding: "6px 12px 10px" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th scope="col" style={{ textAlign: "left", fontWeight: "600", fontSize: "15px", color: "#4A5A73", padding: "8px 5px", whiteSpace: "nowrap", borderBottom: "1px solid #DDE3EC" }}>
                        {"แอด"}
                      </th>
                      <th scope="col" style={{ textAlign: "right", fontWeight: "600", fontSize: "15px", color: "#4A5A73", padding: "8px 5px", whiteSpace: "nowrap", borderBottom: "1px solid #DDE3EC" }}>
                        {"ค่าแอด"}
                      </th>
                      <th scope="col" style={{ textAlign: "right", fontWeight: "600", fontSize: "15px", color: "#4A5A73", padding: "8px 5px", whiteSpace: "nowrap", borderBottom: "1px solid #DDE3EC" }}>
                        {"ออเดอร์"}
                      </th>
                      <th scope="col" style={{ textAlign: "right", fontWeight: "600", fontSize: "15px", color: "#4A5A73", padding: "8px 5px", whiteSpace: "nowrap", borderBottom: "1px solid #DDE3EC" }}>
                        {"ยอดขาย"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ background: "transparent" }}>
                      <th scope="row" style={{ textAlign: "left", fontWeight: "400", fontSize: "16px", lineHeight: "1.4", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"แอดที่ยังยิงอยู่"}
                        <span style={{ display: "block", fontSize: "14px", color: "#4A5A73" }}>
                          {"5 ตัว"}
                        </span>
                      </th>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"4,703"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"25"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "700", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"19,060"}
                      </td>
                    </tr>
                    <tr style={{ background: "#E6F5F3" }}>
                      <th scope="row" style={{ textAlign: "left", fontWeight: "400", fontSize: "16px", lineHeight: "1.4", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"260504_message_"}
                        <wbr />
                        {"new_cpm"}
                        <span style={{ display: "block", fontSize: "14px", color: "#4A5A73" }}>
                          {"หยุดยิงแล้ว"}
                        </span>
                      </th>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"0"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"1"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "700", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"1,377"}
                      </td>
                    </tr>
                    <tr style={{ background: "#E6F5F3" }}>
                      <th scope="row" style={{ textAlign: "left", fontWeight: "400", fontSize: "16px", lineHeight: "1.4", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"260330_message_"}
                        <wbr />
                        {"แคม2_cpm"}
                        <span style={{ display: "block", fontSize: "14px", color: "#4A5A73" }}>
                          {"หยุดยิงแล้ว"}
                        </span>
                      </th>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"0"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"1"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "700", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"1,338"}
                      </td>
                    </tr>
                    <tr style={{ background: "#E6F5F3" }}>
                      <th scope="row" style={{ textAlign: "left", fontWeight: "400", fontSize: "16px", lineHeight: "1.4", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"260417_message_"}
                        <wbr />
                        {"รีวิว_cpm"}
                        <span style={{ display: "block", fontSize: "14px", color: "#4A5A73" }}>
                          {"หยุดยิงแล้ว"}
                        </span>
                      </th>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"0"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"1"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "700", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"980"}
                      </td>
                    </tr>
                    <tr style={{ background: "#E6F5F3" }}>
                      <th scope="row" style={{ textAlign: "left", fontWeight: "400", fontSize: "16px", lineHeight: "1.4", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"260513_message_"}
                        <wbr />
                        {"new_cpm"}
                        <span style={{ display: "block", fontSize: "14px", color: "#4A5A73" }}>
                          {"หยุดยิงแล้ว"}
                        </span>
                      </th>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"0"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"1"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "700", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"950"}
                      </td>
                    </tr>
                    <tr style={{ background: "#E6F5F3" }}>
                      <th scope="row" style={{ textAlign: "left", fontWeight: "400", fontSize: "16px", lineHeight: "1.4", color: "#14233B", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"แอดอื่นที่ค่าแอดเป็น 0"}
                        <span style={{ display: "block", fontSize: "14px", color: "#4A5A73" }}>
                          {"4 ตัว"}
                        </span>
                      </th>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"0"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "400", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"4"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontVariantNumeric: "tabular-nums", fontWeight: "700", color: "#0B7A75", padding: "9px 6px", borderBottom: "1px solid #E8ECF2" }}>
                        {"1,873"}
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" style={{ textAlign: "left", fontSize: "16px", color: "#14233B", padding: "10px 6px" }}>
                        {"รวม"}
                      </th>
                      <td style={{ textAlign: "right", fontSize: "16px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: "#0B7A75", padding: "10px 6px" }}>
                        {"4,703"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: "#0B7A75", padding: "10px 6px" }}>
                        {"33"}
                      </td>
                      <td style={{ textAlign: "right", fontSize: "16px", fontWeight: "700", fontVariantNumeric: "tabular-nums", color: "#0B7A75", padding: "10px 6px" }}>
                        {"25,578"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </article>
            <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
              {"ยอดจริงของธุรกิจตัวอย่าง จัดหน้าจอใหม่ให้อ่านง่าย ROAS คิดจากค่าแอดทั้งวัน รวมแอดที่ยังไม่มียอด"}
            </p>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(24px,3.2vw,32px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"ทำไมเรารู้ชัดกว่าว่ามาจากแอดไหน"}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: "20px", width: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "34px", fontWeight: "800", color: "#B34700", lineHeight: "1.2" }}>
                  {"1"}
                </span>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "22px", lineHeight: "1.4", color: "#14233B" }}>
                  {"จำแอดตั้งแต่แชตแรก"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"ลูกค้าทักเข้ามา ระบบผูกแชตนั้นกับแอดที่พามาทันที"}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "34px", fontWeight: "800", color: "#B34700", lineHeight: "1.2" }}>
                  {"2"}
                </span>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "22px", lineHeight: "1.4", color: "#14233B" }}>
                  {"โอนช้าก็ยังรู้ว่ามาจากแอดไหน"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"Meta นับยอดแค่ช่วงสั้น ๆ หลังคนคลิกแอด แต่ลูกค้าบางคนใช้เวลาคิดนานกว่านั้น"}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "34px", fontWeight: "800", color: "#B34700", lineHeight: "1.2" }}>
                  {"3"}
                </span>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "22px", lineHeight: "1.4", color: "#14233B" }}>
                  {"นับตอนแอดมินยืนยันยอด"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"ไม่ได้เดาจากคนกดหรือคนทัก แล้วส่งยอดกลับให้ Meta ไปหาคนที่ซื้อจริง"}
                </p>
              </div>
            </div>
          </div>
        </section>
        <section style={{ background: "#FBFAF6", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              <span style={{ display: "inline-block" }}>
                {"ดูตลาดก่อนตัดสินใจ"}
              </span>
              {" "}
              <span style={{ display: "inline-block" }}>
                {"ว่าจะดันงบหรือเปลี่ยนโปร"}
              </span>
            </h2>
            <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
              {"โฆษณา Facebook คือการประมูล ยิ่งมีคนแย่งลูกค้ากลุ่มเดียวกันมาก ค่าแสดงโฆษณายิ่งมีโอกาสแพงขึ้น เราจึงเช็กตลาดให้ด้วย ไม่ได้ดูแค่คลิป"}
            </p>
            <div style={{ width: "100%", background: "#FFFFFF", border: "1px solid #E1E0D8", borderRadius: "18px", padding: "30px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,190px),1fr))", gap: "20px", width: "100%" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                  <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                    {"6"}
                  </span>
                  <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                    {"แบรนด์ คู่แข่งตรงที่ยิงอยู่"}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                  <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                    {"41"}
                  </span>
                  <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                    {"แอดที่คู่แข่งเปิดพร้อมกัน"}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                  <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                    {"21"}
                  </span>
                  <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                    {"แอดใหม่ จากเจ้าใหม่เจ้าเดียวใน 4 วัน"}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                  <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(34px,4.4vw,46px)", fontWeight: "800", color: "#0B1F3F", lineHeight: "1.25" }}>
                    {"13%"}
                  </span>
                  <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#4A5A73", textAlign: "center" }}>
                    {"ค่าแสดงโฆษณาที่แพงขึ้น ในคลิปเดียวกัน"}
                  </span>
                </div>
              </div>
              <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
                {"ตัวอย่างจริงจากตลาดข้าวบุก จำนวนแอดจาก Meta Ad Library เช็ก 7 ธ.ค. 2569 ค่าแสดงโฆษณาเทียบ 2–8 พ.ย. กับ 7–13 ธ.ค. 2569 Meta ไม่เปิดเผยงบและจำนวนผู้ประมูลของคู่แข่ง"}
              </p>
            </div>
            <ul style={{ listStyle: "none", margin: "0", padding: "0", width: "100%", maxWidth: "860px", borderBottom: "1px solid #DAD8CF" }}>
              <li style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", alignItems: "baseline", justifyContent: "space-between", padding: "18px 4px", borderTop: "1px solid #DAD8CF" }}>
                <span style={{ fontSize: "19px", lineHeight: "1.55", color: "#14233B", flex: "1 1 320px" }}>
                  {"ค่าโฆษณานิ่ง แอดยังคุ้ม"}
                </span>
                <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "22px", lineHeight: "1.45", color: "#1B7A45", flex: "0 1 300px" }}>
                  {"ดันงบเพิ่มทีละขั้น"}
                </strong>
              </li>
              <li style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", alignItems: "baseline", justifyContent: "space-between", padding: "18px 4px", borderTop: "1px solid #DAD8CF" }}>
                <span style={{ fontSize: "19px", lineHeight: "1.55", color: "#14233B", flex: "1 1 320px" }}>
                  {"คู่แข่งเพิ่ม ค่าโฆษณาแพงขึ้น แต่แอดยังคุ้ม"}
                </span>
                <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "22px", lineHeight: "1.45", color: "#0B1F3F", flex: "0 1 300px" }}>
                  {"คงงบไว้ แล้วเทสคลิปใหม่"}
                </strong>
              </li>
              <li style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", alignItems: "baseline", justifyContent: "space-between", padding: "18px 4px", borderTop: "1px solid #DAD8CF" }}>
                <span style={{ fontSize: "19px", lineHeight: "1.55", color: "#14233B", flex: "1 1 320px" }}>
                  {"ค่าโฆษณาแพงขึ้น และแอดเริ่มไม่คุ้ม"}
                </span>
                <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "22px", lineHeight: "1.45", color: "#B3261E", flex: "0 1 300px" }}>
                  {"หยุดดันงบ ปรับโปรก่อน"}
                </strong>
              </li>
            </ul>
          </div>
        </section>
        <section style={{ background: "#FFFFFF", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"แบรนด์ที่เราดูแล"}
            </h2>
            <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
              {"เจออะไร แก้อะไร แล้วเห็นอะไร"}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "20px", width: "100%" }}>
              <article style={{ background: "#FBFAF6", border: "1px solid #E1E0D8", borderRadius: "18px", padding: "clamp(18px,3vw,30px)", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", gap: "18px", alignItems: "stretch" }}>
                  <img src="/img/landing/kaew.webp" alt="พล.ต.ท. รัษฎากร ยิ่งยง ถือไมโครโฟน" loading="lazy" style={{ display: "block", width: "37%", maxWidth: "190px", aspectRatio: "4/5", objectFit: "cover", borderRadius: "14px", flex: "none", alignSelf: "center" }} />
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", justifyContent: "center", minWidth: "0" }}>
                    <img src="/img/landing/pada.webp" alt="โลโก้ PADA" loading="lazy" style={{ display: "block", height: "92px", width: "auto", maxWidth: "100%", objectFit: "contain", objectPosition: "left", alignSelf: "flex-start" }} />
                    <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(15px,1.7vw,20px)", lineHeight: "1.4", color: "#14233B", overflowWrap: "anywhere" }}>
                      {"Pol. Lt. Gen. Ratsadakon Yingyong"}
                    </strong>
                    <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                      {"พล.ต.ท. รัษฎากร ยิ่งยง"}
                    </span>
                    <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                      {"ผู้อำนวยการหลักสูตร PADA"}
                    </span>
                    <span style={{ alignSelf: "flex-start", background: "#0B1F3F", color: "#FFFFFF", borderRadius: "8px", padding: "5px 12px", fontSize: "16px", fontWeight: "600", lineHeight: "1.5" }}>
                      {"ดูแลกันมาเกือบ 10 ปี"}
                    </span>
                  </div>
                </div>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "23px", lineHeight: "1.45", color: "#14233B", textWrap: "balance" }}>
                  {"ไม่ได้ต้องการคนทักเยอะ ต้องการคนที่พร้อมสมัคร"}
                </h3>
                <div style={{ background: "#FFFFFF", border: "1px solid #E1E0D8", borderRadius: "14px", padding: "18px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"คัดให้เหลือคนที่ใช่"}
                  </p>
                  <div data-grow="" style={{ width: "100%", boxSizing: "border-box", minHeight: "36px", display: "flex", alignItems: "center", padding: "4px 14px", borderRadius: "8px", background: "#DCE4F0", color: "#14233B", fontSize: "17px", fontWeight: "600", lineHeight: "1.4" }}>
                    {"ทักเข้ามา"}
                  </div>
                  <div data-grow="" style={{ width: "84%", boxSizing: "border-box", minHeight: "36px", display: "flex", alignItems: "center", padding: "4px 14px", borderRadius: "8px", background: "#3F5F90", color: "#FFFFFF", fontSize: "17px", fontWeight: "600", lineHeight: "1.4" }}>
                    {"คัดกรองแล้ว"}
                  </div>
                  <div data-grow="" style={{ width: "70%", boxSizing: "border-box", minHeight: "36px", display: "flex", alignItems: "center", padding: "4px 14px", borderRadius: "8px", background: "#0B1F3F", color: "#FFFFFF", fontSize: "17px", fontWeight: "600", lineHeight: "1.4" }}>
                    {"ตรงกลุ่มเป้าหมาย"}
                  </div>
                </div>
                <dl style={{ margin: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <dt style={{ fontSize: "17px", fontWeight: "700", color: "#B34700", lineHeight: "1.6" }}>
                      {"เจออะไร"}
                    </dt>
                    <dd style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#14233B" }}>
                      {"คนที่ทักเข้ามามีทั้งคนที่สนใจจริงและคนที่ไม่ตรงกลุ่ม"}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: "17px", fontWeight: "700", color: "#B34700", lineHeight: "1.6" }}>
                      {"แก้อะไร"}
                    </dt>
                    <dd style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#14233B" }}>
                      {"คัดกรองคนที่ไม่ตรงกลุ่มเป้าหมายออก เพราะหลักสูตรราคาประมาณ 150,000 บาท"}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: "17px", fontWeight: "700", color: "#B34700", lineHeight: "1.6" }}>
                      {"เห็นอะไร"}
                    </dt>
                    <dd style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#14233B" }}>
                      {"เจอคนที่ตรงกลุ่มเป้าหมายมากขึ้น"}
                    </dd>
                  </div>
                </dl>
                <p style={{ margin: "auto 0 0", fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                  {"PADA เป็นหลักสูตรสำหรับผู้บริหาร ตัวเลขผู้สมัครเป็นความลับ เราจึงไม่นำมาแสดง"}
                </p>
              </article>
              <article style={{ background: "#FBFAF6", border: "1px solid #E1E0D8", borderRadius: "18px", padding: "clamp(18px,3vw,30px)", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", gap: "18px", alignItems: "stretch" }}>
                  <img src="/img/landing/boom.webp" alt="Kantanat Tangchitmaneesakda ถือไมโครโฟน" loading="lazy" style={{ display: "block", width: "37%", maxWidth: "190px", aspectRatio: "4/5", objectFit: "cover", borderRadius: "14px", flex: "none", alignSelf: "center" }} />
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", justifyContent: "center", minWidth: "0" }}>
                    <img src="/img/landing/mrbuk.webp" alt="โลโก้ Mr.Buk มิสเตอร์บุก" loading="lazy" style={{ display: "block", height: "70px", width: "auto", maxWidth: "100%", objectFit: "contain", objectPosition: "left", alignSelf: "flex-start" }} />
                    <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(15px,1.7vw,20px)", lineHeight: "1.4", color: "#14233B", overflowWrap: "anywhere" }}>
                      {"Kantanat Tangchitmaneesakda"}
                    </strong>
                    <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                      {"เจ้าของแบรนด์ "}
                      <span style={{ whiteSpace: "nowrap" }}>
                        {"มิสเตอร์บุก"}
                      </span>
                      {" ขายข้าวบุกผ่านแชต"}
                    </span>
                    <span style={{ alignSelf: "flex-start", background: "#0B1F3F", color: "#FFFFFF", borderRadius: "8px", padding: "5px 12px", fontSize: "16px", fontWeight: "600", lineHeight: "1.5" }}>
                      {"ดูแลตั้งแต่วันแรก"}
                    </span>
                  </div>
                </div>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "23px", lineHeight: "1.45", color: "#14233B", textWrap: "balance" }}>
                  <span style={{ display: "inline-block" }}>
                    {"แบรนด์ใหม่ปีนี้"}
                  </span>
                  {" "}
                  <span style={{ display: "inline-block" }}>
                    {"ในตลาดที่คู่แข่งเยอะมาก"}
                  </span>
                </h3>
                <div style={{ background: "#0B1F3F", borderRadius: "14px", padding: "22px 20px", display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(24px,2.6vw,30px)", lineHeight: "1.4", color: "#FFFFFF" }}>
                      {"ยอดขายต่อสัปดาห์โต"}
                    </span>
                    <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(60px,7vw,88px)", lineHeight: "1.15", color: "#FFD24A", whiteSpace: "nowrap" }}>
                      {"7 เท่า"}
                    </strong>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(20px,2.2vw,26px)", lineHeight: "1.4", color: "#FFFFFF" }}>
                      {"ใน 6 สัปดาห์แรกที่เปิดขาย"}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px", borderTop: "1px solid #3F5F90", paddingTop: "16px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px", flex: "1 1 130px" }}>
                      <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(26px,3vw,34px)", lineHeight: "1.2", color: "#FFFFFF" }}>
                        {"65 วัน"}
                      </strong>
                      <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#DCE4F0" }}>
                        {"ขายแตะล้านแรก"}
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px", flex: "1 1 130px" }}>
                      <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "clamp(26px,3vw,34px)", lineHeight: "1.2", color: "#FFFFFF" }}>
                        {"5,754"}
                      </strong>
                      <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#DCE4F0" }}>
                        {"ออเดอร์ ตั้งแต่เปิดขาย"}
                      </span>
                    </div>
                  </div>
                </div>
                <dl style={{ margin: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <dt style={{ fontSize: "17px", fontWeight: "700", color: "#B34700", lineHeight: "1.6" }}>
                      {"เจออะไร"}
                    </dt>
                    <dd style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#14233B" }}>
                      {"คู่แข่งตรง 6 แบรนด์เปิดแอดพร้อมกัน 41 ตัว เจ้าใหม่เจ้าเดียวลงแอด 21 ตัวใน 4 วัน"}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: "17px", fontWeight: "700", color: "#B34700", lineHeight: "1.6" }}>
                      {"แก้อะไร"}
                    </dt>
                    <dd style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#14233B" }}>
                      {"ตั้งแต่ปลายเดือนตุลาคม เราผูกออเดอร์ในแชตกลับไปที่แอด ตอนนี้รู้แล้วว่า 98% ของออเดอร์มาจากแอดตัวไหน"}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ fontSize: "17px", fontWeight: "700", color: "#B34700", lineHeight: "1.6" }}>
                      {"เห็นอะไร"}
                    </dt>
                    <dd style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#14233B" }}>
                      {"ลองแอดไป 230 ตัวใน 8 สัปดาห์ ปิดไปแล้วกว่า 200 ตัว แค่ 4 ตัวทำยอดไปครึ่งหนึ่งของเดือนพฤศจิกายน"}
                    </dd>
                  </div>
                </dl>
                <p style={{ margin: "auto 0 0", fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                  {"นับยอดขายจากแอด 7 เท่าเทียบสัปดาห์แรก 23–29 มีนาคม กับ 27 เมษายน – 3 พฤษภาคม 2569 ล้านแรกนับถึง 26 พฤษภาคม ออเดอร์นับถึง 16 ธันวาคม 2569 จาก Meta และระบบของเรา คู่แข่งเช็กวันที่ 7 ธันวาคม 2569"}
                </p>
              </article>
            </div>
          </div>
        </section>
        <section style={{ background: "#FBFAF6", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"ทีมคิดภาพรวมให้"}
              <br />
              {"และเช็กซ้ำก่อนขยับงบ"}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: "20px", width: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "34px", fontWeight: "800", color: "#B34700", lineHeight: "1.2" }}>
                  {"1"}
                </span>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "22px", lineHeight: "1.4", color: "#14233B" }}>
                  {"ออดิตบัญชีคุณก่อน"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"ดูยอดต่อบิล จุดคุ้มทุน และลูกค้าใช้เวลากี่วันถึงโอน"}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "34px", fontWeight: "800", color: "#B34700", lineHeight: "1.2" }}>
                  {"2"}
                </span>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "22px", lineHeight: "1.4", color: "#14233B" }}>
                  {"ตั้งกฎปิดเปิดแอดของคุณ"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"ใช้ตัวเลขของร้านคุณเอง ไม่ใช่สูตรเดียวใช้ทุกร้าน"}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "34px", fontWeight: "800", color: "#B34700", lineHeight: "1.2" }}>
                  {"3"}
                </span>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "22px", lineHeight: "1.4", color: "#14233B" }}>
                  {"เริ่มยิงและเฝ้าแอด"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"ระบบปิดเปิดแอดตามกฎของคุณทุกวัน ทีมเช็กผลซ้ำและปรับกฎให้"}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "34px", fontWeight: "800", color: "#B34700", lineHeight: "1.2" }}>
                  {"4"}
                </span>
                <h3 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "22px", lineHeight: "1.4", color: "#14233B" }}>
                  {"สรุปให้ทุกเช้า"}
                </h3>
                <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                  {"ยอดขาย ค่าแอด และสิ่งที่ปรับ ส่งเข้า LINE"}
                </p>
              </div>
            </div>
          </div>
        </section>
        <TeamTools />
        <section id="offer" style={{ background: "#FBFAF6", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              <span style={{ display: "inline-block" }}>
                {"เลือกเฉพาะบริการ"}
              </span>
              {" "}
              <span style={{ display: "inline-block" }}>
                {"ที่คุณอยากได้"}
              </span>
            </h2>
            <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#4A5A73", textAlign: "center", textWrap: "pretty" }}>
              {"เลือกอย่างเดียวหรือหลายอย่างก็ได้ อยากให้ทำแค่คลิปก็ได้"}
            </p>
            <div role="group" aria-label="บริการที่สนใจ" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "14px", width: "100%" }}>
              <button type="button" aria-pressed={v.sp0} onClick={v.st0} style={v.ss0}>
                <span aria-hidden="true" style={v.sm0}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"ผลิตคลิปและภาพโฆษณา"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"คิดมุม เขียนบท ตัดต่อ"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp1} onClick={v.st1} style={v.ss1}>
                <span aria-hidden="true" style={v.sm1}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"ดูแลแอด Facebook"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"วางแคมเปญ ยิง และเฝ้าผล"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp2} onClick={v.st2} style={v.ss2}>
                <span aria-hidden="true" style={v.sm2}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"ดูแลแอด TikTok"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"คลิป ครีเอเตอร์ และงบ"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp3} onClick={v.st3} style={v.ss3}>
                <span aria-hidden="true" style={v.sm3}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"ดูแลแอด Shopee"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"ดันสินค้าที่ทำกำไร"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp4} onClick={v.st4} style={v.ss4}>
                <span aria-hidden="true" style={v.sm4}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"Sales Signal Tagging"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"รู้ว่ายอดโอนมาจากแอดไหน"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp5} onClick={v.st5} style={v.ss5}>
                <span aria-hidden="true" style={v.sm5}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"กฎปิดเปิดโฆษณา"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"ตั้งจากตัวเลขของร้านคุณ"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp6} onClick={v.st6} style={v.ss6}>
                <span aria-hidden="true" style={v.sm6}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"แผนการตลาดและแผนงบ"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"เห็นภาพรวมทุกช่องทาง"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp7} onClick={v.st7} style={v.ss7}>
                <span aria-hidden="true" style={v.sm7}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"เช็กคู่แข่งและตลาด"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"ใครยิงอะไร ค่าโฆษณาแพงขึ้นไหม"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp8} onClick={v.st8} style={v.ss8}>
                <span aria-hidden="true" style={v.sm8}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"วิเคราะห์แชตและแอดมิน"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"หาว่าลูกค้าหลุดตรงไหน"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp9} onClick={v.st9} style={v.ss9}>
                <span aria-hidden="true" style={v.sm9}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"บอตตามลูกค้าที่เงียบ"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"ทักกลับคนที่เคยสนใจ"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp10} onClick={v.st10} style={v.ss10}>
                <span aria-hidden="true" style={v.sm10}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"รีพอร์ต Facebook และ TikTok"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"ตัวไหนทำต่อ ตัวไหนพัก"}
                  </span>
                </span>
              </button>
              <button type="button" aria-pressed={v.sp11} onClick={v.st11} style={v.ss11}>
                <span aria-hidden="true" style={v.sm11}>
                  {"✓"}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                  <strong style={{ fontFamily: "'Prompt',sans-serif", fontSize: "18px", lineHeight: "1.45", fontWeight: "700" }}>
                    {"สรุปยอดเข้า LINE"}
                  </strong>
                  <span style={{ fontSize: "16px", lineHeight: "1.5", color: "#4A5A73" }}>
                    {"ยอดขายและค่าแอดทุกเช้า"}
                  </span>
                </span>
              </button>
            </div>
            <p aria-live="polite" style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", minHeight: "1.6em", color: "#14233B", textAlign: "center", textWrap: "pretty" }}>
              {v.svcT}
            </p>
            <div style={{ width: "100%", boxSizing: "border-box", background: "#FFFFFF", border: "3px solid #0B1F3F", borderRadius: "20px", padding: "clamp(24px,4vw,40px)", display: "flex", flexDirection: "column", gap: "22px", alignItems: "center" }}>
              <p style={{ margin: "0", textAlign: "center", color: "#14233B", fontSize: "21px", lineHeight: "1.3" }}>
                {"ค่าบริการเริ่มต้น"}
                <br />
                <span data-pop="" style={{ fontFamily: "'Prompt',sans-serif", display: "inline-block", fontSize: "clamp(50px,8vw,80px)", fontWeight: "800", color: "#0B1F3F" }}>
                  {"20,000"}
                </span>
                {" บาท"}
              </p>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", width: "100%" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", width: "100%" }}>
                  <a href="#contact" style={{ fontFamily: "'Prompt',sans-serif", background: "#FF7A1A", color: "#0B1F3F", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "56px", padding: "12px 28px", borderRadius: "12px", fontSize: "19px", fontWeight: "700", textDecoration: "none", textAlign: "center", flex: "1 1 260px", maxWidth: "360px" }}>
                    {"นัดคุยกับทีม"}
                  </a>
                  <a href={v.quiz} style={{ fontFamily: "'Prompt',sans-serif", background: "#FFFFFF", color: "#0B1F3F", border: "2px solid #0B1F3F", boxSizing: "border-box", display: "inline-flex", flexDirection: "column", lineHeight: "1.45", alignItems: "center", justifyContent: "center", minHeight: "56px", padding: "8px 14px", borderRadius: "12px", fontSize: "19px", fontWeight: "700", textDecoration: "none", textAlign: "center", flex: "1 1 260px", maxWidth: "360px" }}>
                    {"เช็กว่าโฆษณาคุณรั่วตรงไหน"}
                    <span style={{ fontSize: "15px", fontWeight: "500" }}>
                      {"แบบประเมิน ไม่ถึง 5 นาที ไม่มีค่าใช้จ่าย"}
                    </span>
                  </a>
                </div>
                <p style={{ margin: "0", fontSize: "16px", color: "#4A5A73", textAlign: "center" }}>
                  {"คุยก่อนได้ ไม่ผูกมัด · ไม่ต้องให้รหัสผ่านบัญชีแอด"}
                </p>
              </div>
            </div>
          </div>
        </section>
        <section style={{ background: "#FFFFFF", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "center", justifyContent: "center" }}>
            <figure style={{ margin: "0", flex: "0 1 360px", background: "#DCE4F0", borderRadius: "18px", padding: "20px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "12px" }}>
              <figcaption style={{ fontSize: "16px", lineHeight: "1.5", color: "#3D4D66" }}>
                {"ตัวอย่างสรุปที่คุณได้ทุกเช้า (ตัวเลขสมมติ)"}
              </figcaption>
              <div style={{ background: "#FFFFFF", borderRadius: "14px", padding: "18px 18px 8px" }}>
                <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0 0 10px", fontSize: "20px", fontWeight: "700", color: "#14233B" }}>
                  {"สรุปแอดเมื่อวาน"}
                </p>
                <dl style={{ margin: "0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "10px 0", borderTop: "1px solid #E3E7EE", fontSize: "18px", lineHeight: "1.5" }}>
                    <dt style={{ color: "#4A5A73" }}>
                      {"ค่าแอด"}
                    </dt>
                    <dd style={{ margin: "0", fontWeight: "700", color: "#0B1F3F" }}>
                      {"48,500 บาท"}
                    </dd>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "10px 0", borderTop: "1px solid #E3E7EE", fontSize: "18px", lineHeight: "1.5" }}>
                    <dt style={{ color: "#4A5A73" }}>
                      {"ยอดขายจริง"}
                    </dt>
                    <dd style={{ margin: "0", fontWeight: "700", color: "#0B1F3F" }}>
                      {"276,450 บาท"}
                    </dd>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "10px 0", borderTop: "1px solid #E3E7EE", fontSize: "18px", lineHeight: "1.5" }}>
                    <dt style={{ color: "#4A5A73" }}>
                      {"ออเดอร์"}
                    </dt>
                    <dd style={{ margin: "0", fontWeight: "700", color: "#0B1F3F" }}>
                      {"312"}
                    </dd>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "10px 0", borderTop: "1px solid #E3E7EE", fontSize: "18px", lineHeight: "1.5" }}>
                    <dt style={{ color: "#4A5A73" }}>
                      {"ยอดขายต่อค่าแอด 1 บาท"}
                    </dt>
                    <dd style={{ margin: "0", fontWeight: "700", color: "#1B7A45" }}>
                      {"5.70 บาท"}
                    </dd>
                  </div>
                </dl>
              </div>
              <div style={{ background: "#FFFFFF", borderRadius: "14px", padding: "14px 18px", fontSize: "17px", lineHeight: "1.7", color: "#14233B" }}>
                {"ปิดแอดที่รั่วแล้ว 1 ตัว"}
                <br />
                {"ย้ายงบไปแอดที่ขายได้แล้ว"}
              </div>
            </figure>
            <div style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(26px,3.6vw,36px)", lineHeight: "1.4", color: "#14233B", textWrap: "balance" }}>
                {"เราดูแลค่าแอดของคุณ เหมือนเป็นเงินของเราเอง"}
              </h2>
              <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#4A5A73", textAlign: "left", textWrap: "pretty" }}>
                {"ก่อนเปิดงบเพิ่มหรือปิดแอดสักตัว เราเช็กแล้วเช็กอีก เพราะรู้ว่าตัดสินใจผิดหนึ่งครั้ง เงินที่หายคือเงินจริง"}
              </p>
              <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "18px", fontWeight: "600", color: "#14233B" }}>
                {"ทีม TORI by Digist Hub"}
              </p>
            </div>
          </div>
        </section>
        <section style={{ background: "#FBFAF6", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "32px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#14233B", textAlign: "center", textWrap: "balance" }}>
              {"คำถามที่พบบ่อย"}
            </h2>
            <div style={{ width: "100%", maxWidth: "760px" }}>
              <details style={{ borderBottom: "1px solid #DAD8CF" }}>
                <summary style={{ fontFamily: "'Prompt',sans-serif", cursor: "pointer", padding: "18px 4px", fontSize: "20px", fontWeight: "600", color: "#14233B", lineHeight: "1.5" }}>
                  {"คุยกับทีมแล้วต้องจ้างเลยไหม"}
                </summary>
                <p style={{ margin: "0", padding: "0 4px 20px", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73" }}>
                  {"ไม่ต้อง คุยก่อนได้ฟรี ทีมจะบอกว่าควรแก้จุดไหนก่อน"}
                </p>
              </details>
              <details style={{ borderBottom: "1px solid #DAD8CF" }}>
                <summary style={{ fontFamily: "'Prompt',sans-serif", cursor: "pointer", padding: "18px 4px", fontSize: "20px", fontWeight: "600", color: "#14233B", lineHeight: "1.5" }}>
                  {"ราคาเริ่มต้นรวมงบโฆษณาไหม"}
                </summary>
                <p style={{ margin: "0", padding: "0 4px 20px", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73" }}>
                  {"ไม่รวม งบโฆษณาจ่ายตรงให้แพลตฟอร์ม ทีมจะช่วยวางงบที่เหมาะกับธุรกิจคุณตอนคุยกัน"}
                </p>
              </details>
              <details style={{ borderBottom: "1px solid #DAD8CF" }}>
                <summary style={{ fontFamily: "'Prompt',sans-serif", cursor: "pointer", padding: "18px 4px", fontSize: "20px", fontWeight: "600", color: "#14233B", lineHeight: "1.5" }}>
                  {"มีทีมการตลาดอยู่แล้ว ทำงานร่วมกันได้ไหม"}
                </summary>
                <p style={{ margin: "0", padding: "0 4px 20px", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73" }}>
                  {"ได้ เราช่วยวางแผน วัดผล และดูแลส่วนที่ทีมคุณยังขาด"}
                </p>
              </details>
              <details style={{ borderBottom: "1px solid #DAD8CF" }}>
                <summary style={{ fontFamily: "'Prompt',sans-serif", cursor: "pointer", padding: "18px 4px", fontSize: "20px", fontWeight: "600", color: "#14233B", lineHeight: "1.5" }}>
                  {"ต้องให้รหัสผ่านบัญชีแอดไหม"}
                </summary>
                <p style={{ margin: "0", padding: "0 4px 20px", fontSize: "18px", lineHeight: "1.65", color: "#4A5A73" }}>
                  {"ไม่ต้อง คุยและทำแบบประเมินได้โดยไม่ต้องเชื่อมบัญชี"}
                </p>
              </details>
            </div>
          </div>
        </section>
        <section id="contact" style={{ background: "#0B1F3F", padding: "72px 0" }}>
          <div style={{ maxWidth: "1080px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", width: "100%", display: "flex", flexDirection: "column", gap: "26px", alignItems: "center" }}>
            <h2 style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(28px,4.2vw,42px)", lineHeight: "1.35", fontWeight: "700", color: "#FFFFFF", textAlign: "center", textWrap: "balance" }}>
              {"นัดคุยกับทีม"}
            </h2>
            <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#DCE6F5", textAlign: "center", textWrap: "pretty" }}>
              {"กรอกไว้ แล้วเจ้าหน้าที่จะติดต่อคุณกลับ คุยฟรี"}
            </p>
            {v.notDone && (<>
              <div style={{ width: "100%", maxWidth: "620px", background: "#FFFFFF", borderRadius: "20px", padding: "clamp(22px,4vw,36px)", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "18px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: "16px" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "17px", fontWeight: "600", color: "#14233B" }}>
                    {"ชื่อ"}
                    <input type="text" autoComplete="name" value={v.fname} onChange={v.set_fname} style={{ width: "100%", boxSizing: "border-box", minHeight: "54px", padding: "10px 14px", border: "1px solid #8B98AB", borderRadius: "10px", background: "#FFFFFF", color: "#14233B", fontFamily: "inherit", fontSize: "18px" }} />
                  </label>
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "17px", fontWeight: "600", color: "#14233B" }}>
                    {"LINE ID หรือเบอร์ของคุณ"}
                    <input type="text" autoComplete="off" value={v.phone} onChange={v.set_phone} style={{ width: "100%", boxSizing: "border-box", minHeight: "54px", padding: "10px 14px", border: "1px solid #8B98AB", borderRadius: "10px", background: "#FFFFFF", color: "#14233B", fontFamily: "inherit", fontSize: "18px" }} />
                  </label>
                </div>
                <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "17px", fontWeight: "600", color: "#14233B" }}>
                  {"งบแอดต่อเดือน"}
                  <select value={v.budget} onChange={v.set_budget} style={{ width: "100%", boxSizing: "border-box", minHeight: "54px", padding: "10px 14px", border: "1px solid #8B98AB", borderRadius: "10px", background: "#FFFFFF", color: "#14233B", fontFamily: "inherit", fontSize: "18px" }}>
                    <option value="">
                      {"เลือกงบ"}
                    </option>
                    <option value="ยังไม่เคยยิงแอด">
                      {"ยังไม่เคยยิงแอด"}
                    </option>
                    <option value="ไม่เกิน 30,000 บาท">
                      {"ไม่เกิน 30,000 บาท"}
                    </option>
                    <option value="30,000 – 100,000 บาท">
                      {"30,000 – 100,000 บาท"}
                    </option>
                    <option value="100,000 – 300,000 บาท">
                      {"100,000 – 300,000 บาท"}
                    </option>
                    <option value="มากกว่า 300,000 บาท">
                      {"มากกว่า 300,000 บาท"}
                    </option>
                  </select>
                </label>
                <div role="group" aria-label="ช่องทางที่ขาย" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <span style={{ fontSize: "17px", fontWeight: "600", color: "#14233B" }}>
                    {"ช่องทางที่ขาย (เลือกได้หลายข้อ)"}
                  </span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    <button type="button" aria-pressed={v.cp0} onClick={v.ct0} style={v.cs0}>
                      {"Facebook"}
                    </button>
                    <button type="button" aria-pressed={v.cp1} onClick={v.ct1} style={v.cs1}>
                      {"TikTok"}
                    </button>
                    <button type="button" aria-pressed={v.cp2} onClick={v.ct2} style={v.cs2}>
                      {"Shopee / Lazada"}
                    </button>
                    <button type="button" aria-pressed={v.cp3} onClick={v.ct3} style={v.cs3}>
                      {"LINE"}
                    </button>
                    <button type="button" aria-pressed={v.cp4} onClick={v.ct4} style={v.cs4}>
                      {"หน้าร้านหรืออื่น ๆ"}
                    </button>
                  </div>
                </div>
                <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#14233B" }}>
                  <strong>
                    {"บริการที่สนใจ:"}
                  </strong>
                  {" "}
                  {v.svcF}
                  {" "}
                  <a href="#offer" style={{ color: "#0B1F3F" }}>
                    {"เลือกบริการ"}
                  </a>
                </p>
                <p role="alert" style={{ margin: "0", minHeight: "1.5em", fontSize: "16px", lineHeight: "1.5", color: "#B3261E" }}>
                  {v.ferr}
                </p>
                <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
                  <input type="text" name="website" autoComplete="off" value={v.trap} onChange={v.set_trap} />
                </div>
                <button type="button" onClick={v.submit} style={{ border: "0", cursor: "pointer", width: "100%", fontFamily: "'Prompt',sans-serif", background: "#FF7A1A", color: "#0B1F3F", minHeight: "60px", padding: "12px 24px", boxSizing: "border-box", borderRadius: "12px", fontSize: "21px", fontWeight: "700", textDecoration: "none", textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {v.sendT}
                </button>
                <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#4A5A73", textAlign: "center" }}>
                  {"เมื่อกดส่ง ถือว่าคุณยินยอมให้ทีมใช้ข้อมูลนี้เพื่อติดต่อกลับ ตาม"}
                  <a href="/privacy" target="_blank" rel="noopener" style={{ color: "#0B1F3F" }}>
                    {"นโยบายความเป็นส่วนตัว"}
                  </a>
                </p>
              </div>
            </>)}
            {v.done && (<>
              <div role="status" style={{ width: "100%", maxWidth: "620px", background: "#FFFFFF", borderRadius: "20px", padding: "clamp(26px,5vw,44px)", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "16px", alignItems: "center", textAlign: "center" }}>
                <p style={{ fontFamily: "'Prompt',sans-serif", margin: "0", fontSize: "clamp(26px,4vw,34px)", lineHeight: "1.4", fontWeight: "700", color: "#14233B" }}>
                  {"ได้รับข้อมูลแล้ว"}
                </p>
                <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.65", color: "#14233B", textWrap: "pretty" }}>
                  {"เจ้าหน้าที่จะติดต่อคุณกลับที่ "}
                  <strong>
                    {v.phone}
                  </strong>
                  {" ถ้าอยากคุยเลย ทัก LINE ได้ทันที ข้อความที่กรอกไว้จะขึ้นให้พร้อมส่ง"}
                </p>
                <a href={v.lineUrl} target="_blank" rel="noopener" onClick={v.lineTap} style={{ fontFamily: "'Prompt',sans-serif", width: "100%", background: "#FF7A1A", color: "#0B1F3F", minHeight: "60px", padding: "12px 24px", boxSizing: "border-box", borderRadius: "12px", fontSize: "21px", fontWeight: "700", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {"ทัก LINE ตอนนี้"}
                </a>
              </div>
            </>)}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 28px", justifyContent: "center" }}>
              <a href="https://line.me/R/ti/p/@torimkt" target="_blank" rel="noopener" style={{ color: "#FFFFFF", fontSize: "18px", lineHeight: "1.6", padding: "8px 0" }}>
                {"ไม่อยากกรอก ทัก LINE @torimkt"}
              </a>
              <a href={v.quiz} target="_blank" rel="noopener" style={{ color: "#FFFFFF", fontSize: "18px", lineHeight: "1.6", padding: "8px 0" }}>
                {"ทำแบบประเมิน เช็กว่าโฆษณารั่วตรงไหน"}
              </a>
            </div>
          </div>
        </section>
        <footer style={{ background: "#081730", padding: "24px 20px", textAlign: "center", fontSize: "16px", lineHeight: "1.6", color: "#C9D6EA" }}>
          {"บริษัท ดิจิสท์ ฮับ จำกัด · "}
          <a href="/privacy" target="_blank" rel="noopener" style={{ color: "#FFFFFF" }}>
            {"นโยบายความเป็นส่วนตัว"}
          </a>
        </footer>
      </div>
      </>
    );
  }
}
