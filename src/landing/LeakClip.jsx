import React from 'react';
// built into the page, so the opening picture is there as soon as the page is
import openGood from './open/good.webp';
import openMeta from './open/meta.webp';
import openBundle from './open/bundle.webp';

export default class LeakClip extends React.Component {
  constructor(props) {
    super(props);
    this.total = 61.9; // seconds of voiceover
    this.state = { a: 0, on: false, calm: false, sound: false, muted: false, coming: false };
    this.box = React.createRef();
  }
  componentDidMount() {
    // Pictures load first, in story order, and the opening picture holds until they are all in.
    // A picture that failed on a weak connection is asked for again. The voice loads after them.
    const pics = ['good', 'bad', 'win', 'tiktok', 'meta', 'off', 'bundle', 'admin', 'bot', 'rival', 'logo-white'].map((n) => '/img/landing/' + n + '.webp');
    const get = (src, left = 12) => new Promise((ok) => {
      const i = new Image();
      const again = () => { clearTimeout(slow); i.onload = i.onerror = null; if (left && !this.gone) setTimeout(() => get(src, left - 1).then(ok), 400 * (13 - left)); else ok(); };
      const slow = setTimeout(again, 12000);
      i.onload = () => { clearTimeout(slow); (i.decode ? i.decode() : Promise.resolve()).then(ok, ok); };
      i.onerror = again;
      i.src = src;
    });
    this.ready = Promise.all(pics.map((p) => get(p))).then(() => {
      this.picsIn = true;
      if (this.box.current) this.box.current.querySelectorAll('img').forEach((i) => { if (i.complete && !i.naturalWidth) i.src = i.getAttribute('src'); });
    });
    this.ready.then(() => { if (!this.gone) this.loadVoice().catch(() => {}); });
    // Sound starts by itself wherever the browser allows it. Where it does not, the first tap
    // or key press anywhere on the page turns it on; a scroll does not count as a press.
    const AC = window.AudioContext || window.webkitAudioContext;
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: play with the ring switch off
    this.ctx = new AC();
    this.gain = this.ctx.createGain();
    this.gain.connect(this.ctx.destination);
    this.ctx.onstatechange = () => this.soundReady();
    this.onPress = () => {
      if (this.ctx.state === 'running') return;
      this.pressedAt = Date.now();
      this.ctx.resume().catch(() => {});
    };
    window.addEventListener('click', this.onPress, true);
    // iPhone sends no click for a tap on plain page area, only touchend
    window.addEventListener('touchend', this.onPress, true);
    window.addEventListener('keydown', this.onPress, true);

    // the clip plays only while it can be seen
    this.seen = false;
    this.onSeen = () => {
      const show = this.seen && !document.hidden;
      if (!show) { if (this.state.on) { this.away = true; this.stop(); } return; }
      if (this.away) { this.away = false; this.play(); }
      else this.begin();
    };
    this.io = new IntersectionObserver(([e]) => { this.seen = e.intersectionRatio >= 0.35; this.onSeen(); }, { threshold: [0, 0.35] });
    this.io.observe(this.box.current);
    document.addEventListener('visibilitychange', this.onSeen);

    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    // reduced motion still plays, as plain cuts between scenes instead of moving ones
    this.onMq = () => this.setState({ calm: this.mq.matches });
    this.mq.addEventListener('change', this.onMq);
    this.onMq();
    this.begin();
  }
  loadVoice() {
    if (this.voice) return this.voice;
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    this.voice = this.ready.then(() => fetch('/img/landing/voice2.mp4'))
      .then((x) => { if (!x.ok) throw new Error('voice ' + x.status); return x.arrayBuffer(); })
      .then((b) => new Promise((ok, no) => new OC(1, 1, 44100).decodeAudioData(b, ok, no)))
      .then((buf) => (this.buf = buf));
    this.voice.catch((e) => { console.warn('TORI voice load', e); this.voice = null; }); // the next press asks again
    return this.voice;
  }
  // first automatic run
  begin() {
    if (this.begun) return;
    this.ready
      // where sound is allowed, hold the picture a little longer so both start together
      .then(() => this.ctx.state === 'running' && Promise.race([this.loadVoice(), new Promise((ok) => setTimeout(ok, 3000))]).catch(() => {}))
      .then(() => {
        if (this.gone || this.begun || !this.seen || document.hidden) return;
        this.play(0);
      });
  }
  // with sound if it is allowed and loaded, otherwise silent until it is
  play(from) {
    if (!this.picsIn) return; // still holding the opening picture; begin() takes over when they are in
    this.begun = true;
    if (this.buf && this.ctx.state === 'running') return this.run(true, from);
    this.run(false, from);
    this.soundReady();
  }
  // sound is allowed: once the voice is in, a silent run starts over so the story is heard from the top
  soundReady() {
    if (this.ctx.state !== 'running' || this.state.muted) return;
    this.setState({ coming: true });
    this.loadVoice()
      .then(() => { if (!this.gone && this.playing && !this.sounding && !this.state.muted) this.run(true, 0); })
      .catch(() => {})
      .then(() => { if (!this.gone) this.setState({ coming: false }); });
  }
  componentWillUnmount() {
    this.gone = true;
    clearInterval(this.timer);
    this.hush();
    window.removeEventListener('click', this.onPress, true);
    window.removeEventListener('touchend', this.onPress, true);
    window.removeEventListener('keydown', this.onPress, true);
    document.removeEventListener('visibilitychange', this.onSeen);
    if (this.io) this.io.disconnect();
    if (this.ctx) { this.ctx.onstatechange = null; this.ctx.close(); }
    if (this.mq) this.mq.removeEventListener('change', this.onMq);
  }
  hush() {
    if (!this.src) return;
    this.src.onended = null;
    try { this.src.stop(); } catch (e) {}
    this.src = null;
  }
  run(sound, from) {
    clearInterval(this.timer);
    this.hush();
    this.playing = true; this.sounding = sound;
    const id = this.runId = (this.runId || 0) + 1;
    let a = from === undefined ? this.state.a : from, last = Date.now(), talking = false, zero = 0;
    if (sound && a < 60.65) {
      const ctx = this.ctx;
      // a refused resume never settles, so give up after a moment and go on without sound
      const allowed = Promise.race([ctx.resume(), new Promise((ok, no) => setTimeout(() => no(new Error('sound blocked')), 1500))]);
      Promise.all([this.loadVoice(), allowed]).then(([buf]) => {
        if (id !== this.runId) return;
        const src = this.src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.gain);
        src.onended = () => { talking = false; last = Date.now(); sound = null; };
        const lag = Math.min(0.4, ctx.outputLatency || ctx.baseLatency || 0); // speaker delay, longer on bluetooth
        zero = ctx.currentTime + lag - a;
        src.start(0, a);
        talking = true;
        if (!this.heardAt) this.heardAt = Date.now();
      }).catch((e) => {
        console.warn('TORI voice play', e);
        if (id !== this.runId) return;
        sound = this.sounding = false; last = Date.now(); this.setState({ sound: false });
      });
    } else if (sound) sound = null;
    this.setState({ a, on: true, sound: sound !== false });
    this.timer = setInterval(() => {
      const now = Date.now(), step = (now - last) / 1000;
      last = now;
      if (talking) a = Math.max(from || 0, this.ctx.currentTime - zero); // the voice leads, the picture follows
      else if (!sound) a += Math.min(step, 0.5);
      a = Math.min(this.total, a);
      this.setState({ a });
      if (a >= this.total) this.stop();
    }, 80);
  }
  stop() { this.playing = false; this.runId = (this.runId || 0) + 1; clearInterval(this.timer); this.hush(); this.setState({ on: false }); }
  renderVals() {
    const { on, calm, sound, muted, coming } = this.state;
    const a = this.begun ? this.state.a : 1.95; // before the first run: a still with the whole opening line
    const ended = a >= this.total, quiet = muted || !sound;
    // Just after the sound first starts, a second press still means "sound on": the button
    // has only now changed under the finger, so it must not mute or pause the story.
    const fresh = () => !!this.heardAt && Date.now() - this.heardAt < 3000;
    const t = a;
    // at: [second, value] pairs, the last one reached wins
    const at = (list) => list.reduce((a, b) => (t >= b[0] ? b : a))[1];
    const u = (n) => 'calc(' + n + '*var(--u))';
    // camera: [zoom, centre x, centre y] on a 1000 x 572 screen
    const C = {"r1": 2.42, "r2": 2.92, "r3": 4.29, "rep": 4.78, "good": 5.63, "rev": 8.8, "n49": 10.68, "bad": 12.01, "one1": 15.22, "win": 16.02, "tik": 18.55, "both": 19.79, "rule": 22.88, "one": 24.57, "six": 26.13, "gone": 28.07, "dash": 29.3, "num": 30.83, "strat": 33.54, "p950": 36.46, "meal": 38.55, "m23": 40.45, "adm": 41.78, "bot": 44.57, "rival": 46.68, "mkt": 50.06, "m41": 51.69, "cpm": 52.9, "ver": 54.8, "aud": 56.82, "end": 59.31};
    const [z, x, y] = at([[0, [1, 500, 286]], [C.rep + 0.45, [3, 180, 300]], [C.good, [1, 500, 286]]]);
    const cx = Math.min(1000 - 500 / z, Math.max(500 / z, x)), cy = Math.min(572 - 286 / z, Math.max(286 / z, y));
    const [mx, my] = at([[0, [640, 610]], [C.r3 + 0.1, [250, 350]]]);
    const off = [C.one + 0.4, C.one + 0.7, C.one + 1, 999].map((s) => t >= s);
    const sw = (o) => ({ justifySelf: 'end', display: 'block', width: u(84), height: u(46), borderRadius: u(23), background: o ? '#B9C4D2' : '#1F5FBF', position: 'relative', transition: calm ? 'none' : 'background .2s ease' });
    const kn = (o) => ({ position: 'absolute', display: 'block', top: u(5), left: u(o ? 5 : 43), width: u(36), height: u(36), borderRadius: '50%', background: '#fff', transition: calm ? 'none' : 'left .2s ease' });
    const au = (n) => ({ display: 'flex', alignItems: 'center', gap: u(22), height: u(92), boxSizing: 'border-box', padding: '0 ' + u(26), borderRadius: u(18), background: '#fff', border: u(2) + ' solid #E1E7EF', opacity: t >= n ? 1 : 0.25, transition: calm ? 'none' : 'opacity .25s ease' });
    const click = t > C.rep + 0.1 && t < C.rep + 0.45;
    const q = Math.min(1, Math.max(0, (t - C.num) / 1.5)), grow = 1 - Math.pow(1 - q, 3);
    const ring = (show, top, left, width, height, c) => ({ position: 'absolute', display: 'block', boxSizing: 'border-box', left: u(left), top: u(top), width: u(width), height: u(height),
      border: u(3) + ' solid ' + c, borderRadius: u(7), opacity: show ? 1 : 0, transition: calm ? 'none' : 'opacity .3s ease' });
    const P = [[["ยิง", 0], ["โฆษณา", 0.15], ["ให้", 0.52], ["ขายได้", 0.62]], [["ต้องดู", 1.2], ["3", 1.5], ["เครื่องมือ", 1.64], ["นี้!", 1.97]], [["รีพอร์ต", 2.42]], [["กฎ", 2.92], ["ปิดเปิด", 3.19], ["โฆษณา", 3.58]], [["แล้วก็", 4.22], ["กลยุทธ์", 4.29]], [["1.", 4.78], ["รีพอร์ต", 5.22]], [["กดเข้าไป", 5.63], ["เห็นเลยว่า", 6.19]], [["คอนเทนต์", 6.77], ["ไหน", 7.14], ["ดี", 7.25]], [["คอนเทนต์", 7.68], ["ไหน", 7.99], ["ไม่ดี", 8.1]], [["ภาพโปร", 8.8], ["ตัวนี้", 9.21]], [["วันเดียว", 9.53], ["จ่ายไป", 9.92], ["2,400", 10.25]], [["ขายได้", 10.68], ["14,000!", 11.43]], [["แต่", 12.01], ["คลิป", 12.18], ["สอนทำเมนู", 12.36], ["6", 12.9], ["ตัว", 13.21]], [["คน", 13.58], ["กดดู", 13.69], ["เยอะ", 14.08]], [["กลับ", 14.29], ["ขายได้แค่", 14.72], ["ออเดอร์", 15.22], ["เดียว!", 15.53]], [["ทีม", 16.02], ["เลยรู้ว่า", 16.25]], [["ครีเอทีฟ", 16.71], ["รอบหน้า", 17.04], ["ต้องทำ", 17.7], ["แบบไหน", 18.03]], [["และ", 18.55], ["มีรีพอร์ต", 18.86], ["แยก", 19.28]], [["ทั้ง", 19.57], ["TikTok", 19.79], ["และ", 20.04], ["Facebook", 20.52]], [["เพราะ", 20.75], ["คลิป", 21.26], ["ที่ขายได้", 21.43]], [["ไม่เหมือนกัน", 22.03]], [["2.", 22.88], ["กฎ", 23.33], ["ปิดเปิด", 23.54], ["โฆษณา", 23.91]], [["ตีหนึ่ง", 24.57]], [["ปิด", 24.99], ["โฆษณา", 25.15], ["ที่", 25.49], ["ขาดทุน", 25.61]], [["หกโมงเช้า", 26.13], ["เปิดตัวที่ดี", 26.98], ["กลับมา", 27.62]], [["ส่วน", 28.07], ["โฆษณา", 28.4], ["ที่", 28.69], ["หยุดไปแล้ว", 28.8]], [["Meta", 29.3], ["ไม่ขึ้นยอด", 29.42], ["ให้เห็น", 30.19]], [["แต่", 30.83], ["ระบบเรา", 30.89], ["ยังตามยอด", 31.32], ["ได้อีก", 31.88]], [["77,000", 32.19], ["บาท!", 33.13]], [["3.", 33.54], ["กลยุทธ์", 33.91]], [["ของ", 34.59], ["ราคาสูง", 34.72]], [["ต้องเขียน", 35.44], ["ให้", 35.84], ["รู้สึก", 35.94], ["คุ้ม", 36.17]], [["950", 36.46], ["บาท", 37.29], ["ฟังดู", 37.62], ["แพง", 37.95]], [["แต่", 38.55], ["ถ้าบอกว่า", 38.61], ["กินได้", 39.1], ["41", 39.54], ["มื้อ", 39.77]], [["ตก", 40.45], ["มื้อละ", 40.56], ["23", 40.89], ["บาท", 41.03], ["เอง!", 41.51]], [["แอดมิน", 41.78], ["ก็", 42.23], ["ต้องรู้ว่า", 42.32]], [["ตอบยังไง", 42.83], ["ให้", 43.33], ["ปิดการขาย", 43.46], ["ได้", 43.97]], [["ใคร", 44.57], ["ทัก", 44.66], ["แล้ว", 44.86], ["เงียบ", 45.01]], [["ให้", 45.28], ["บอทขุด", 45.52], ["ตาม", 45.88], ["กลับมา", 46.08]], [["แล้วดู", 46.68], ["คู่แข่ง", 47.0], ["ด้วย", 47.33]], [["ว่าขาย", 47.6], ["มุมไหน", 48.03]], [["และตอนนี้", 48.75], ["แข่งกัน", 49.13], ["กี่ราย", 49.56]], [["ตลาดนี้", 50.06], ["มีคู่แข่ง", 50.58], ["6", 51.07], ["แบรนด์", 51.22]], [["41", 51.69], ["โฆษณา", 52.15]], [["ค่าโฆษณา", 52.9], ["แพงขึ้น", 53.37], ["13%", 53.81]], [["แบบนี้", 54.8], ["ยังไม่", 55.11], ["ดันงบ", 55.38]], [["ปรับโปร", 55.92], ["ก่อน!", 56.29]], [["ทั้งหมดนี้", 56.82], ["เรา", 57.51], ["เริ่มจาก", 57.63]], [["ออดิต", 58.14], ["บัญชี", 58.36], ["ของคุณ", 58.65], ["ก่อน", 58.94]], [["นัดคุย", 59.31], ["กับทีม", 59.63], ["ได้เลย", 59.89], ["ครับ!", 60.18]]];
    const pi = P.reduce((m, p, n) => (t >= p[0][1] ? n : m), 0), ph = P[pi];
    const wi = ph.reduce((m, w, n) => (t >= w[1] ? n : m), 0);
    const words = {};
    for (let k = 0; k < 5; k++) {
      const w = ph[k], said = calm || k <= wi, cur = !calm && k === wi;
      words['wd' + k] = w ? w[0] : '';
      words['ws' + k] = { display: w ? 'inline-block' : 'none', whiteSpace: 'nowrap', color: cur ? '#FFD24A' : '#fff', opacity: said ? 1 : 0,
        transform: !said ? 'translateY(.35em) scale(.7)' : cur && t < w[1] + 0.16 ? 'scale(1.1)' : 'scale(1)',
        transition: calm || !said ? 'none' : 'transform .16s ease-out, opacity .08s linear' };
    }
    const S = [['Open', 0], ['Good', C.good], ['Bad', C.bad], ['Win', C.win], ['Tik', C.tik], ['Rule', C.rule], ['Auto', C.one], ['Gone', C.gone], ['Strat', C.strat], ['Adm', C.adm], ['Bot', C.bot], ['Riv', C.rival], ['Mkt', C.mkt], ['Aud', C.aud], ['End', C.end]];
    const now = S.reduce((m, x) => (t >= x[1] ? x : m))[0], is = {};
    S.forEach((x) => { is['is' + x[0]] = { position: 'absolute', inset: 0, visibility: x[0] === now ? 'visible' : 'hidden' }; });
    const SRC = { Open: ['หน้าจอจริง', 'ข้อมูลจริง'], Good: ['ยอดจริงจากระบบของเรา', 'เฉพาะ 3 พ.ย. 2026'], Bad: ['รีพอร์ตจริง ธุรกิจตัวอย่าง', '2 – 8 พ.ย. 2026'], Win: ['โฆษณาจริง', '6 – 19 พ.ย. 2026'], Tik: ['รีพอร์ตจริง ธุรกิจตัวอย่าง', '21 พ.ย. – 4 ธ.ค. 2026'], Rule: ['หน้าจอจริงจาก Meta', '1 ม.ค. – 16 ธ.ค. 2026'], Auto: ['ข้อมูลจริง ธุรกิจตัวอย่าง', '22 ต.ค. – 16 ธ.ค. 2026'], Gone: ['ตัวเลขจริง ธุรกิจตัวอย่าง', '30 ต.ค. – 16 ธ.ค. 2026'], Strat: ['โฆษณาจริง ธุรกิจตัวอย่าง', 'เซ็ต 2 กก. แถม 60 ก.'], Adm: ['รีพอร์ตแอดมินจริง', '9 – 15 พ.ย. 2026'], Bot: ['Botcake ของ Pancake', 'เช็ก 17 ธ.ค. 2026'], Riv: ['จาก Ad Library', '7 ธ.ค. 2026'], Mkt: t < C.cpm ? ['ตลาดข้าวบุก Ad Library', '7 ธ.ค. 2026'] : ['คลิปโฆษณาเดียวกัน', '2 – 8 พ.ย. เทียบ 7 – 13 ธ.ค.'], Aud: ['ขั้นตอนของเรา', 'ทำก่อนเริ่มงาน'], End: ['TORI', 'by Digist Hub'] }[now];
    const cd = (n, s) => { const hot = t >= s && t < (n === 1 ? C.r2 : n === 2 ? C.r3 : C.rep) || n === 1 && t >= C.rep; return { flex: '1 1 0', minWidth: 0, background: '#fff', borderRadius: u(18), overflow: 'hidden', boxSizing: 'border-box', border: u(6) + ' solid ' + (hot ? '#FF7A1A' : '#ffffff'), transform: hot ? 'translateY(' + u(-6) + ') scale(1.04)' : 'none', transition: calm ? 'none' : 'transform .2s ease-out, border-color .2s ease' }; };
    const v = {
      ...words, ...is, src1: SRC[0], src2: SRC[1],
      cd1: cd(1, C.r1), cd2: cd(2, C.r2), cd3: cd(3, C.r3),
      s49: t >= C.n49, s1: t >= C.one1, both: t >= C.both, nz: t >= C.num,
      p950: t >= C.p950 && t < C.meal, pmeal: t >= C.meal && t < C.m23, p23: t >= C.m23,
      pop: { position: 'absolute', left: u(70), top: u(180), width: u(860), height: u(240), borderRadius: u(28), background: '#0B1F3F', border: u(6) + ' solid #FF7A1A', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: !calm && t < C.both + 0.18 ? 'scale(1.12)' : 'scale(1)', transition: calm ? 'none' : 'transform .2s ease-out' },
      d41: { opacity: t >= C.m41 ? 1 : 0.12 }, dcpm: { display: 'flex', flexDirection: 'column', opacity: t >= C.cpm ? 1 : 0.12 },
      dver: { position: 'absolute', left: 0, right: 0, bottom: 0, height: u(130), background: '#0B1F3F', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(22), whiteSpace: 'nowrap', visibility: now === 'Mkt' && t >= C.ver ? 'visible' : 'hidden' },
      rulez: t >= C.aud + 1.75,
      au1: au(C.aud + 0.2), au2: au(C.aud + 0.7), au3: au(C.aud + 1.2),
      tg1: sw(off[0]), tg2: sw(off[1]), tg3: sw(off[2]), tg4: sw(off[3]), kn1: kn(off[0]), kn2: kn(off[1]), kn3: kn(off[2]), kn4: kn(off[3]),
      clock: t < C.six ? '01:00' : '06:00', rule: t < C.six ? 'ปิดโฆษณาที่ขาดทุน' : 'เปิดแคมเปญที่ดีกลับมา',
      ringG: ring(t >= C.rev, 254, 12, 976, 134, '#FF7A1A'),
      ringN: ring(t >= C.bad + 0.5, 254, 12, 976, 172, '#C0392B'),
      ringO: ring(t >= C.dash, 146, 770, 228, 284, '#FF7A1A'),
      ringM: ring(t >= C.meal && t < C.adm, 190, 588, 356, 66, '#C0392B'),
      ringW: ring(t >= C.adm + 1.0, 312, 34, 930, 190, '#1B7F50'),
      ringB2: ring(t >= C.bot + 0.9, 70, 10, 980, 328, '#FF7A1A'),
      big: Math.round(77109 * grow).toLocaleString('en-US'),
      cam: { position: 'absolute', inset: 0, transformOrigin: '0 0',
        transform: 'translate(' + u(500 - cx * z) + ',' + u(286 - cy * z) + ') scale(' + z + ')',
        transition: calm || (t >= C.good && t < C.good + 0.6) ? 'none' : 'transform .6s cubic-bezier(.5,0,.2,1)' },
      cur: { position: 'absolute', left: u(mx), top: u(my), display: t < C.good ? 'block' : 'none',
        transform: click ? 'scale(.8)' : 'scale(1)', transformOrigin: '0 0',
        transition: calm ? 'none' : 'left .6s ease, top .6s ease, transform .15s ease' },
      showPlay: this.begun && !on && a > 0 && !ended,
      ended, quiet, coming,
      barStyle: { width: (this.begun ? a / this.total * 100 : 0) + '%', height: '100%', background: '#FF7A1A' },
      // pressing play is a choice to watch it move, so motion is on from here
      fresh: on && !quiet && fresh(),
      replay: () => { this.setState({ calm: false }); this.play(0); },
      // a press on the picture pauses or plays, unless that press has just turned the sound on
      toggle: () => {
        if (on && fresh()) return;
        if (Date.now() - (this.pressedAt || 0) < 600 && on) return;
        if (on) return this.stop();
        if (ended) return v.replay();
        this.setState({ calm: false });
        this.play(this.begun ? undefined : 0);
      },
      mute: () => {
        if (on && fresh()) return;
        // on a phone the touch turns the sound on before the click arrives: that press means "on"
        const justOn = Date.now() - (this.pressedAt || 0) < 600;
        const next = justOn ? false : !quiet;
        this.gain.gain.value = next ? 0 : 1;
        this.setState({ muted: next });
        if (!next && !sound && on && !justOn) setTimeout(() => this.soundReady());
      }
    };
    return v;
  }
  render() {
    const v = this.renderVals();
    return (
      <>
      <div ref={this.box} style={{ containerType: "inline-size", width: "100%", background: "#0B1F3F", color: "#fff", fontFamily: "'IBM Plex Sans Thai',sans-serif" }}>
        <div onClick={v.toggle} style={{ "--u": ".1cqw", cursor: "pointer", position: "relative", width: "100%", height: "calc(572*var(--u))", overflow: "hidden", background: "#F4F6F9" }}>
          <div style={v.cam}>
            <div style={v.isOpen}>
              <div style={{ width: "100%", height: "100%", boxSizing: "border-box", background: "linear-gradient(160deg,#16305A,#0B1F3F)", padding: "calc(26*var(--u)) calc(30*var(--u)) 0" }}>
                <div style={{ fontFamily: "'Prompt',sans-serif", fontWeight: "700", color: "#fff", fontSize: "calc(50*var(--u))", lineHeight: "1.4", textAlign: "center" }}>
                  <span style={{ color: "#FFD24A", fontSize: "calc(66*var(--u))" }}>
                    {"3 เครื่องมือหลัก"}
                  </span>
                  <br />
                  {"ที่ต้องดูในการยิงโฆษณา"}
                </div>
                <div style={{ display: "flex", gap: "calc(20*var(--u))", marginTop: "calc(20*var(--u))" }}>
                  <div style={v.cd1}>
                    <span style={{ position: "relative", display: "block", height: "calc(206*var(--u))", overflow: "hidden", background: "#fff" }}>
                      <img decoding="sync" src={openGood} alt="รีพอร์ตคอนเทนต์จริงของธุรกิจตัวอย่าง" style={{ position: "absolute", display: "block", left: "0", top: "0", width: "calc(300*var(--u))", height: "auto" }} />
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "calc(12*var(--u))", padding: "calc(14*var(--u)) calc(16*var(--u))", height: "calc(100*var(--u))", boxSizing: "border-box" }}>
                      <span style={{ width: "calc(52*var(--u))", height: "calc(52*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontFamily: "'Prompt',sans-serif", fontSize: "calc(32*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                        {"1"}
                      </span>
                      <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(34*var(--u))", lineHeight: "1.25", fontWeight: "700", color: "#0B1F3F" }}>
                        {"รีพอร์ต"}
                      </span>
                    </span>
                  </div>
                  <div style={v.cd2}>
                    <span style={{ position: "relative", display: "block", height: "calc(206*var(--u))", overflow: "hidden", background: "#fff" }}>
                      <img decoding="sync" src={openMeta} alt="หน้าจอจริงจากตัวจัดการโฆษณา Meta" style={{ position: "absolute", display: "block", left: "0", top: "0", width: "calc(300*var(--u))", height: "auto" }} />
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "calc(12*var(--u))", padding: "calc(14*var(--u)) calc(16*var(--u))", height: "calc(100*var(--u))", boxSizing: "border-box" }}>
                      <span style={{ width: "calc(52*var(--u))", height: "calc(52*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontFamily: "'Prompt',sans-serif", fontSize: "calc(32*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                        {"2"}
                      </span>
                      <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(34*var(--u))", lineHeight: "1.25", fontWeight: "700", color: "#0B1F3F" }}>
                        {"กฎปิดเปิดโฆษณา"}
                      </span>
                    </span>
                  </div>
                  <div style={v.cd3}>
                    <span style={{ position: "relative", display: "block", height: "calc(206*var(--u))", overflow: "hidden", background: "#fff" }}>
                      <img decoding="sync" src={openBundle} alt="โฆษณาจริงของธุรกิจตัวอย่าง 950 บาท 41 มื้อ" style={{ position: "absolute", display: "block", left: "0", top: "0", width: "calc(300*var(--u))", height: "auto" }} />
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "calc(12*var(--u))", padding: "calc(14*var(--u)) calc(16*var(--u))", height: "calc(100*var(--u))", boxSizing: "border-box" }}>
                      <span style={{ width: "calc(52*var(--u))", height: "calc(52*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontFamily: "'Prompt',sans-serif", fontSize: "calc(32*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                        {"3"}
                      </span>
                      <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(34*var(--u))", lineHeight: "1.25", fontWeight: "700", color: "#0B1F3F" }}>
                        {"กลยุทธ์"}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div style={v.isGood}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img decoding="sync" src="/img/landing/good.webp" alt="รีพอร์ต Facebook วันที่ 3 พ.ย. ภาพโปร Bundle950 จ่าย 2,455 บาท ขายได้ 14,472 บาท 15 ออเดอร์ ROAS 5.90" style={{ position: "absolute", display: "block", left: "0", top: "calc(60*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"1"}
                  </span>
                  {"รีพอร์ต Facebook · วันเดียว 3 พ.ย."}
                </div>
                <span style={v.ringG}>
                </span>
                {v.s49 && (<>
                  <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(132*var(--u))", background: "#0B1F3F", display: "flex", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: "calc(38*var(--u))", lineHeight: "1.5", color: "#fff", fontWeight: "600" }}>
                      {"จ่าย 2,455 ขายได้"}
                    </span>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(84*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#7FE0C3", fontVariantNumeric: "tabular-nums" }}>
                      {"14,472 บาท"}
                    </span>
                  </div>
                </>)}
              </div>
            </div>
            <div style={v.isBad}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img decoding="sync" src="/img/landing/bad.webp" alt="รีพอร์ตจริง กลุ่มไม่ควรทำต่อ คลิปเมนู 6 ตัว ใช้ 1,851 บาท ได้ 1 ออเดอร์" style={{ position: "absolute", display: "block", left: "0", top: "calc(60*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"1"}
                  </span>
                  {"รีพอร์ต Facebook · 7 วัน (2–8 พ.ย.)"}
                </div>
                <span style={v.ringN}>
                </span>
                {v.s1 && (<>
                  <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(132*var(--u))", background: "#C0392B", display: "flex", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: "calc(36*var(--u))", lineHeight: "1.5", color: "#fff", fontWeight: "600" }}>
                      {"ใช้ไป 1,851 บาท ได้"}
                    </span>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(72*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#FFD24A", fontVariantNumeric: "tabular-nums" }}>
                      {"1 ออเดอร์"}
                    </span>
                  </div>
                </>)}
              </div>
            </div>
            <div style={v.isWin}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img decoding="sync" src="/img/landing/win.webp" alt="ภาพเปิดของโฆษณาจริง 3 ตัว" style={{ position: "absolute", display: "block", left: "0", top: "calc(52*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"1"}
                  </span>
                  {"โฆษณาจริงที่ขายดี"}
                </div>
                <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(112*var(--u))", background: "#0B1F3F", display: "flex", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: "calc(44*var(--u))", lineHeight: "1.5", color: "#FFD24A", fontWeight: "700" }}>
                    {"ตัวไหนขายได้ ทำต่อจากตัวนั้น"}
                  </span>
                </div>
              </div>
            </div>
            <div style={v.isTik}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img decoding="sync" src="/img/landing/tiktok.webp" alt="รีพอร์ตครีเอเตอร์ TikTok จริง ปิดชื่อครีเอเตอร์แล้ว" style={{ position: "absolute", display: "block", left: "0", top: "calc(44*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"1"}
                  </span>
                  {"รีพอร์ต TikTok · ใครดี ใครควรพัก"}
                </div>
                {v.both && (<>
                  <div style={v.pop}>
                    <span style={{ fontSize: "calc(42*var(--u))", lineHeight: "1.4", fontWeight: "600", color: "#fff" }}>
                      {"มีรีพอร์ตแยกทั้ง"}
                    </span>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(76*var(--u))", lineHeight: "1.35", fontWeight: "700", color: "#FFD24A" }}>
                      {"TikTok และ Facebook"}
                    </span>
                  </div>
                </>)}
              </div>
            </div>
            <div style={v.isRule}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img src="/img/landing/meta.webp" alt="หน้าจอจริงจากตัวจัดการโฆษณา Metaของธุรกิจตัวอย่าง" style={{ position: "absolute", display: "block", left: "-calc(1080*var(--u))", top: "-calc(20*var(--u))", width: "calc(2080*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"2"}
                  </span>
                  {"กฎปิดเปิดโฆษณา · หน้าจอจริงจาก Meta"}
                </div>
              </div>
            </div>
            <div style={v.isAuto}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"2"}
                  </span>
                  {"กฎปิดเปิดโฆษณา · ธุรกิจตัวอย่าง"}
                </div>
                <div style={{ position: "absolute", left: "0", right: "0", top: "calc(58*var(--u))" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) calc(140*var(--u)) calc(140*var(--u)) calc(116*var(--u)) calc(120*var(--u))", alignItems: "center", columnGap: "calc(10*var(--u))", padding: "0 calc(26*var(--u))", height: "calc(50*var(--u))", background: "#F4F6F9" }}>
                    <span style={{ fontSize: "calc(26*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600" }}>
                      {"โฆษณา"}
                    </span>
                    <span style={{ fontSize: "calc(26*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"ใช้ไป"}
                    </span>
                    <span style={{ fontSize: "calc(26*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"ขายได้"}
                    </span>
                    <span style={{ fontSize: "calc(26*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"ROAS"}
                    </span>
                    <span style={{ fontSize: "calc(26*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"เปิด"}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) calc(140*var(--u)) calc(140*var(--u)) calc(116*var(--u)) calc(120*var(--u))", alignItems: "center", columnGap: "calc(10*var(--u))", padding: "0 calc(26*var(--u))", height: "calc(84*var(--u))", borderTop: "calc(2*var(--u)) solid #E1E7EF" }}>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden" }}>
                      {"CantQuitRice"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"2,110"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"2,908"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#C0392B", fontWeight: "700", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"1.38"}
                    </span>
                    <span style={v.tg1}>
                      <span style={v.kn1}>
                      </span>
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) calc(140*var(--u)) calc(140*var(--u)) calc(116*var(--u)) calc(120*var(--u))", alignItems: "center", columnGap: "calc(10*var(--u))", padding: "0 calc(26*var(--u))", height: "calc(84*var(--u))", borderTop: "calc(2*var(--u)) solid #E1E7EF" }}>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden" }}>
                      {"SummerPromo2kg"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"1,291"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"1,558"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#C0392B", fontWeight: "700", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"1.21"}
                    </span>
                    <span style={v.tg2}>
                      <span style={v.kn2}>
                      </span>
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) calc(140*var(--u)) calc(140*var(--u)) calc(116*var(--u)) calc(120*var(--u))", alignItems: "center", columnGap: "calc(10*var(--u))", padding: "0 calc(26*var(--u))", height: "calc(84*var(--u))", borderTop: "calc(2*var(--u)) solid #E1E7EF" }}>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden" }}>
                      {"TastesLikeRice"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"1,175"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"950"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#C0392B", fontWeight: "700", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"0.81"}
                    </span>
                    <span style={v.tg3}>
                      <span style={v.kn3}>
                      </span>
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) calc(140*var(--u)) calc(140*var(--u)) calc(116*var(--u)) calc(120*var(--u))", alignItems: "center", columnGap: "calc(10*var(--u))", padding: "0 calc(26*var(--u))", height: "calc(84*var(--u))", borderTop: "calc(2*var(--u)) solid #E1E7EF" }}>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden" }}>
                      {"OldCustTwoSets"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"20,661"}
                    </span>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "400", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"52,120"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#1B7F50", fontWeight: "700", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {"2.52"}
                    </span>
                    <span style={v.tg4}>
                      <span style={v.kn4}>
                      </span>
                    </span>
                  </div>
                </div>
                <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(126*var(--u))", background: "#0B1F3F", display: "flex", alignItems: "center", gap: "calc(30*var(--u))", padding: "0 calc(30*var(--u))", boxSizing: "border-box" }}>
                  <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(74*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#FFD24A", fontVariantNumeric: "tabular-nums" }}>
                    {v.clock}
                  </span>
                  <span style={{ fontSize: "calc(40*var(--u))", lineHeight: "1.35", fontWeight: "600", color: "#fff" }}>
                    {v.rule}
                  </span>
                </div>
              </div>
            </div>
            <div style={v.isGone}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img decoding="sync" src="/img/landing/off.webp" alt="หน้าจอจริงจาก Meta โฆษณาที่ปิดแล้ว ช่องผลลัพธ์เป็นขีด" style={{ position: "absolute", display: "block", left: "0", top: "calc(60*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"2"}
                  </span>
                  {"โฆษณาที่หยุดแล้ว · หน้าจอจริงจาก Meta"}
                </div>
                <span style={v.ringO}>
                </span>
                {v.nz && (<>
                  <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(288*var(--u))", background: "#0B1F3F", display: "flex", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center", whiteSpace: "nowrap" }}>
                    <span style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <span style={{ fontSize: "calc(36*var(--u))", lineHeight: "1.5", color: "#DCE6F5", fontWeight: "600" }}>
                        {"แต่ระบบเรายังตามยอดได้อีก"}
                      </span>
                      <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(116*var(--u))", lineHeight: "1.2", fontWeight: "700", color: "#FFD24A", fontVariantNumeric: "tabular-nums" }}>
                        {v.big}
                        <span style={{ fontSize: "calc(46*var(--u))" }}>
                          {" บาท"}
                        </span>
                      </span>
                      <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#fff", fontWeight: "600" }}>
                        {"จาก 75 ออเดอร์"}
                      </span>
                    </span>
                  </div>
                </>)}
              </div>
            </div>
            <div style={v.isStrat}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img decoding="sync" src="/img/landing/bundle.webp" alt="โฆษณาจริงของธุรกิจตัวอย่าง เซ็ต 950 บาท กินได้ 41 มื้อ" style={{ position: "absolute", display: "block", left: "0", top: "calc(56*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"3"}
                  </span>
                  {"กลยุทธ์ · ทำให้ราคาสูงรู้สึกคุ้ม"}
                </div>
                <span style={v.ringM}>
                </span>
                {v.p950 && (<>
                  <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(176*var(--u))", background: "#0B1F3F", display: "flex", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center", whiteSpace: "nowrap" }}>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(84*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#fff", fontVariantNumeric: "tabular-nums" }}>
                      {"950 บาท"}
                    </span>
                    <span style={{ fontSize: "calc(44*var(--u))", lineHeight: "1.5", color: "#FFB4A8", fontWeight: "700" }}>
                      {"ฟังดูแพง?"}
                    </span>
                  </div>
                </>)}
                {v.pmeal && (<>
                  <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(176*var(--u))", background: "#0B1F3F", display: "flex", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center", whiteSpace: "nowrap" }}>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(84*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#fff", fontVariantNumeric: "tabular-nums" }}>
                      {"41 มื้อ"}
                    </span>
                    <span style={{ fontSize: "calc(40*var(--u))", lineHeight: "1.5", color: "#DCE6F5", fontWeight: "600" }}>
                      {"ในเซ็ตเดียว"}
                    </span>
                  </div>
                </>)}
                {v.p23 && (<>
                  <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "calc(176*var(--u))", background: "#0B1F3F", display: "flex", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center", whiteSpace: "nowrap" }}>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(100*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#FFD24A", fontVariantNumeric: "tabular-nums" }}>
                      {"มื้อละ 23 บาท"}
                    </span>
                  </div>
                </>)}
              </div>
            </div>
            <div style={v.isAdm}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <div style={{ position: "absolute", inset: "0", background: "#f6f5f1" }}>
                </div>
                <img decoding="sync" src="/img/landing/admin.webp" alt="รีพอร์ตแอดมินจริง ยอด 333 บาท ควรเสนอ 1 กก. 490 บาทส่งฟรี" style={{ position: "absolute", display: "block", left: "0", top: "calc(56*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"3"}
                  </span>
                  {"กลยุทธ์ · แอดมินตอบให้ปิดการขาย"}
                </div>
                <span style={v.ringW}>
                </span>
              </div>
            </div>
            <div style={v.isBot}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <img decoding="sync" src="/img/landing/bot.webp" alt="บอทขุดจริงใน Botcake ขุดฟรี 24 ชม. สนใจน้อย 268 คน สนใจมาก 92 คน" style={{ position: "absolute", display: "block", left: "0", top: "calc(64*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"3"}
                  </span>
                  {"กลยุทธ์ · บอทขุดคนที่ทักแล้วเงียบ (คน)"}
                </div>
                <span style={v.ringB2}>
                </span>
              </div>
            </div>
            <div style={v.isRiv}>
              <div style={{ position: "absolute", left: "0", top: "0", background: "#fff", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))" }}>
                <div style={{ position: "absolute", inset: "0", background: "#faf9f7" }}>
                </div>
                <img decoding="sync" src="/img/landing/rival.webp" alt="รีพอร์ตคู่แข่งจริง โฆษณาที่วิ่งนานขายมุมไหน ปิดชื่อแบรนด์แล้ว" style={{ position: "absolute", display: "block", left: "0", top: "calc(60*var(--u))", width: "calc(1000*var(--u))", height: "auto" }} />
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"3"}
                  </span>
                  {"กลยุทธ์ · คู่แข่งขายมุมไหน"}
                </div>
              </div>
            </div>
            <div style={v.isMkt}>
              <div style={{ position: "absolute", left: "0", top: "0", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))", background: "#F4F6F9" }}>
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(60*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", gap: "calc(14*var(--u))", padding: "0 calc(22*var(--u))", boxSizing: "border-box", fontSize: "calc(28*var(--u))", fontWeight: "600", whiteSpace: "nowrap" }}>
                  <span style={{ width: "calc(42*var(--u))", height: "calc(42*var(--u))", borderRadius: "50%", flex: "none", background: "#FF7A1A", color: "#0B1F3F", display: "grid", placeItems: "center", fontSize: "calc(28*var(--u))", lineHeight: "1", fontWeight: "700" }}>
                    {"3"}
                  </span>
                  {"กลยุทธ์ · ตลาดตอนนี้แน่นแค่ไหน"}
                </div>
                <div style={{ position: "absolute", left: "calc(26*var(--u))", top: "calc(76*var(--u))", width: "calc(534*var(--u))", height: "calc(356*var(--u))", boxSizing: "border-box", borderRadius: "calc(18*var(--u))", background: "#fff", border: "calc(2*var(--u)) solid #E1E7EF", padding: "calc(14*var(--u)) calc(24*var(--u))", display: "flex", flexDirection: "column" }}>
                  <span style={{ display: "flex", alignItems: "baseline", gap: "calc(12*var(--u))", whiteSpace: "nowrap" }}>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(74*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#14233B" }}>
                      {"6"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "600" }}>
                      {"แบรนด์คู่แข่งตรง"}
                    </span>
                  </span>
                  <div style={v.d41}>
                    <span style={{ display: "flex", alignItems: "baseline", gap: "calc(12*var(--u))", whiteSpace: "nowrap" }}>
                      <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(74*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#14233B" }}>
                        {"41"}
                      </span>
                      <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "600" }}>
                        {"โฆษณาที่เปิดอยู่"}
                      </span>
                    </span>
                    <span style={{ display: "flex", flexWrap: "wrap", gap: "calc(6*var(--u))" }}>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#FF7A1A" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                      <span style={{ width: "calc(27*var(--u))", height: "calc(27*var(--u))", borderRadius: "calc(6*var(--u))", background: "#8FA6C8" }}>
                      </span>
                    </span>
                    <span style={{ fontSize: "calc(26*var(--u))", lineHeight: "1.5", color: "#B34700", fontWeight: "600", marginTop: "calc(6*var(--u))" }}>
                      {"สีส้ม 21 ตัว มาจากเจ้าใหม่เจ้าเดียว"}
                    </span>
                  </div>
                </div>
                <div style={{ position: "absolute", left: "calc(580*var(--u))", top: "calc(76*var(--u))", width: "calc(394*var(--u))", height: "calc(356*var(--u))", boxSizing: "border-box", borderRadius: "calc(18*var(--u))", background: "#fff", border: "calc(2*var(--u)) solid #E1E7EF", padding: "calc(14*var(--u)) calc(24*var(--u))", display: "flex", flexDirection: "column" }}>
                  <div style={v.dcpm}>
                    <span style={{ fontSize: "calc(28*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600", whiteSpace: "nowrap" }}>
                      {"ค่าแสดงโฆษณา 1,000 ครั้ง"}
                    </span>
                    <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(74*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#C0392B" }}>
                      {"+13%"}
                    </span>
                    <span style={{ display: "flex", alignItems: "flex-end", gap: "calc(26*var(--u))", height: "calc(210*var(--u))" }}>
                      <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: "calc(2*var(--u))", flex: "1" }}>
                        <span style={{ fontSize: "calc(38*var(--u))", color: "#14233B", fontWeight: "700", lineHeight: "1.3", whiteSpace: "nowrap" }}>
                          {"113 บาท"}
                        </span>
                        <span style={{ display: "block", width: "100%", height: "calc(84*var(--u))", borderRadius: "calc(8*var(--u)) calc(8*var(--u)) 0 0", background: "#8FA6C8" }}>
                        </span>
                        <span style={{ fontSize: "calc(27*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600" }}>
                          {"2–8 พ.ย."}
                        </span>
                      </span>
                      <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: "calc(2*var(--u))", flex: "1" }}>
                        <span style={{ fontSize: "calc(38*var(--u))", color: "#14233B", fontWeight: "700", lineHeight: "1.3", whiteSpace: "nowrap" }}>
                          {"127 บาท"}
                        </span>
                        <span style={{ display: "block", width: "100%", height: "calc(95*var(--u))", borderRadius: "calc(8*var(--u)) calc(8*var(--u)) 0 0", background: "#C0392B" }}>
                        </span>
                        <span style={{ fontSize: "calc(27*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600" }}>
                          {"7–13 ธ.ค."}
                        </span>
                      </span>
                    </span>
                  </div>
                </div>
                <div style={v.dver}>
                  <span style={{ fontSize: "calc(50*var(--u))", lineHeight: "1.5", color: "#fff", fontWeight: "700" }}>
                    {"ยังไม่ดันงบ"}
                  </span>
                  <span style={{ fontSize: "calc(50*var(--u))", lineHeight: "1.5", color: "#FF9A4D", fontWeight: "700" }}>
                    {"→"}
                  </span>
                  <span style={{ fontFamily: "'Prompt',sans-serif", fontSize: "calc(72*var(--u))", lineHeight: "1.3", fontWeight: "700", color: "#FFD24A" }}>
                    {"ปรับโปรก่อน"}
                  </span>
                </div>
              </div>
            </div>
            <div style={v.isAud}>
              <div style={{ position: "absolute", left: "0", top: "0", overflow: "hidden", width: "calc(1000*var(--u))", height: "calc(572*var(--u))", background: "#F4F6F9" }}>
                <div style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "calc(52*var(--u))", background: "#16305A", color: "#fff", display: "flex", alignItems: "center", padding: "0 calc(24*var(--u))", boxSizing: "border-box", fontSize: "calc(22*var(--u))", fontWeight: "600" }}>
                  {"ออดิตบัญชีคุณก่อน"}
                </div>
                <div style={{ position: "absolute", left: "calc(30*var(--u))", right: "calc(30*var(--u))", top: "calc(70*var(--u))", display: "flex", flexDirection: "column", gap: "calc(14*var(--u))" }}>
                  <div style={v.au1}>
                    <span style={{ width: "calc(56*var(--u))", height: "calc(56*var(--u))", borderRadius: "50%", flex: "none", background: "#DDF3E7", display: "grid", placeItems: "center" }}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#1B7F50" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ width: "calc(36*var(--u))", height: "calc(36*var(--u))", flex: "none" }}>
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span style={{ fontSize: "calc(38*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "700", flex: "1" }}>
                      {"ยอดต่อบิล"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600" }}>
                      {"บิลละกี่บาท"}
                    </span>
                  </div>
                  <div style={v.au2}>
                    <span style={{ width: "calc(56*var(--u))", height: "calc(56*var(--u))", borderRadius: "50%", flex: "none", background: "#DDF3E7", display: "grid", placeItems: "center" }}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#1B7F50" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ width: "calc(36*var(--u))", height: "calc(36*var(--u))", flex: "none" }}>
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span style={{ fontSize: "calc(38*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "700", flex: "1" }}>
                      {"จุดคุ้มทุน"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600" }}>
                      {"จ่ายค่าโฆษณาได้แค่ไหน"}
                    </span>
                  </div>
                  <div style={v.au3}>
                    <span style={{ width: "calc(56*var(--u))", height: "calc(56*var(--u))", borderRadius: "50%", flex: "none", background: "#DDF3E7", display: "grid", placeItems: "center" }}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#1B7F50" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ width: "calc(36*var(--u))", height: "calc(36*var(--u))", flex: "none" }}>
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span style={{ fontSize: "calc(38*var(--u))", lineHeight: "1.5", color: "#14233B", fontWeight: "700", flex: "1" }}>
                      {"ลูกค้าโอนช้า"}
                    </span>
                    <span style={{ fontSize: "calc(34*var(--u))", lineHeight: "1.5", color: "#5B6B82", fontWeight: "600" }}>
                      {"ใช้เวลากี่วัน"}
                    </span>
                  </div>
                </div>
                {v.rulez && (<>
                  <div style={{ position: "absolute", left: "calc(30*var(--u))", right: "calc(30*var(--u))", bottom: "calc(24*var(--u))", height: "calc(146*var(--u))", boxSizing: "border-box", borderRadius: "calc(18*var(--u))", background: "#0B1F3F", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
                    <span style={{ fontSize: "calc(32*var(--u))", lineHeight: "1.5", color: "#DCE6F5", fontWeight: "600" }}>
                      {"กฎปิดเปิดโฆษณา"}
                    </span>
                    <span style={{ fontSize: "calc(54*var(--u))", color: "#FFD24A", fontWeight: "700", lineHeight: "1.35" }}>
                      {"จากตัวเลขของคุณเอง"}
                    </span>
                  </div>
                </>)}
              </div>
            </div>
            <div style={v.isEnd}>
              <div style={{ width: "100%", height: "100%", background: "linear-gradient(160deg,#16305A,#0B1F3F)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "calc(18*var(--u))", textAlign: "center" }}>
                <img src="/img/landing/logo-white.webp" alt="TORI" style={{ display: "block", height: "calc(128*var(--u))", width: "auto" }} />
                <span style={{ fontFamily: "'Prompt',sans-serif", fontWeight: "700", fontSize: "calc(66*var(--u))", lineHeight: "1.35", color: "#fff" }}>
                  {"ออดิตบัญชีคุณก่อน"}
                  <br />
                  <span style={{ color: "#FFD24A" }}>
                    {"นัดคุยกับทีม"}
                  </span>
                </span>
              </div>
            </div>
            <div aria-hidden="true" style={v.cur}>
              <svg viewBox="0 0 24 24" style={{ width: "calc(26*var(--u))", height: "calc(26*var(--u))", display: "block" }}>
                <path d="M4 2l15 11-7 1 4 7-3 1.5-4-7-5 5z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          {v.showPlay && (<>
            <button type="button" aria-label="เล่นคลิป" style={{ position: "absolute", inset: "0", width: "100%", border: "0", padding: "0", background: "#0B1F3F73", cursor: "pointer", display: "grid", placeItems: "center" }}>
              <span style={{ width: "clamp(68px,13cqw,92px)", aspectRatio: "1", borderRadius: "50%", background: "#FF7A1A", display: "grid", placeItems: "center", boxShadow: "0 6px 24px #00000059" }}>
                <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: "52%", height: "52%" }}>
                  <path d="M8 4.5l12 7.5-12 7.5z" fill="#0B1F3F" />
                </svg>
              </span>
            </button>
          </>)}
        </div>
        <div style={{ padding: "10px 16px 8px", display: "flex", flexDirection: "column", gap: "6px" }}>
          <p style={{ margin: "0", minHeight: "2.9em", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", alignContent: "center", columnGap: ".3em", textAlign: "center", fontFamily: "'Prompt',sans-serif", fontSize: "clamp(23px,4.4cqw,32px)", fontWeight: "700", lineHeight: "1.45" }}>
            <span style={v.ws0}>
              {v.wd0}
            </span>
            <span style={v.ws1}>
              {v.wd1}
            </span>
            <span style={v.ws2}>
              {v.wd2}
            </span>
            <span style={v.ws3}>
              {v.wd3}
            </span>
            <span style={v.ws4}>
              {v.wd4}
            </span>
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button type="button" onClick={v.ended ? v.replay : v.mute} style={{ flex: "none", minHeight: "44px", padding: "0 12px", border: v.quiet && !v.ended ? "0" : "1px solid #8FA6C8", borderRadius: "22px", background: v.quiet && !v.ended ? "#FF7A1A" : "#16305A", color: v.quiet && !v.ended ? "#0B1F3F" : "#fff", fontFamily: "inherit", fontWeight: "700", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap" }}>
              {!v.ended && (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: "19px", height: "19px" }}>
                  <path d={v.quiet || v.fresh ? "M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" : "M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"} />
                </svg>
              )}
              {v.ended ? "ดูอีกครั้ง" : v.coming && v.quiet ? "เสียงกำลังมา" : v.quiet ? "เปิดเสียง" : v.fresh ? "เสียงเปิดแล้ว" : "ปิดเสียง"}
            </button>
            <div aria-hidden="true" style={{ flex: "1 1 0", height: "5px", borderRadius: "3px", background: "#35507C", overflow: "hidden" }}>
              <div style={v.barStyle}>
              </div>
            </div>
            <span style={{ fontSize: "13px", lineHeight: "1.4", color: "#DCE6F5", textAlign: "right", marginLeft: "auto", whiteSpace: "nowrap" }}>
              {v.src1}
              <br />
              {v.src2}
            </span>
          </div>
        </div>
      </div>
      </>
    );
  }
}
