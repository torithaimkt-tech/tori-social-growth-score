// TORI Ads Health Score v2 — Adaptive 5-Facet Marketing & Ads Assessment + Leak Scoring Policy v1

export const BRAND_META = {
  brand: 'TORI Performance Marketing & Ads Automation',
  coreMottoPre: 'วางแผนการตลาดให้ขายได้ ',
  coreMottoAccent: 'คือเรื่องตัวเลข ไม่ใช่ฟลุ๊ค',
  titlePre: 'การตลาดและแอดของคุณ ',
  titleAccent: '“รั่วตรงไหน?”',
  titlePost: '',
  subtitle:
    'เช็กว่าแผน งบ คอนเทนต์ และการวัดผลของคุณ รั่วตรงไหน — วางแผนการตลาดให้ขายได้ คือเรื่องตัวเลข ไม่ใช่ฟลุ๊ค คนที่ทำยอดได้ซ้ำๆ ตัดสินใจจากรายงาน ไม่ได้ใช้ความรู้สึกค่ะ',
  cta: 'เริ่มเช็กฟรี ไม่ถึง 5 นาที',
  underCta: 'คำถามปรับตามธุรกิจของคุณ ใช้เวลาไม่ถึง 5 นาที',
  steps: [
    {
      icon: 'chart',
      title: 'คะแนนการตลาด 5 ด้าน',
      text: 'แผนการตลาด · การวัดผล · ครีเอทีฟ · ปิดการขาย · ระบบรายงานและแจ้งเตือน'
    },
    {
      icon: 'leak',
      title: 'ประเมินเงินแอดที่อาจรั่วต่อเดือน',
      text: 'อ่านจากกราฟรู้ทันทีว่ารั่วด้านไหน เดือนละเท่าไร และแก้ 3 จุดแล้วคะแนนขึ้นได้แค่ไหน'
    },
    {
      icon: 'report',
      title: 'ชี้ทางแก้จาก 6 รายงานจริง',
      text: 'เทียบวิธีที่มืออาชีพตัดสินใจจาก Sales Signal Tracking และรายงานหลัก 6 ตัว'
    }
  ],
  prefilled: (n) => `ระบบกรอกคำตอบเบื้องต้นให้แล้ว ${n} ข้อ ตอบต่ออีกไม่กี่ข้อก็ดูผลวิเคราะห์ได้เลยค่ะ`,
  resultTitle: 'ผลวิเคราะห์การตลาดของ ',
  disclaimer: 'นี่คือการวิเคราะห์เบื้องต้นจากคำตอบของคุณ ต้องดูข้อมูลจริงของธุรกิจจึงจะแม่นยำ',
  cookieNotice:
    'เว็บไซต์นี้ใช้คุกกี้และ Meta Pixel เพื่อวัดผลและปรับโฆษณาบน Facebook และ Instagram',
  footer: '© 2026 TORI Marketing (บริษัท ดิจิสท์ ฮับ จำกัด) · TORI Performance Marketing & Ads Automation'
};

export const CONTACT_INFO = {
  companyLegal: 'บริษัท ดิจิสท์ ฮับ จำกัด (DIGIST HUB CO., LTD.)',
  taxId: '0125559023620',
  pageId: '100398361955838',
  fbUrl: 'https://www.facebook.com/torimarketing/',
  messengerUrl: 'https://m.me/100398361955838',
  lineId: '@torimkt',
  email: 'digisthub@gmail.com'
};

export const UNLOCK_COPY = {
  eyebrow: 'ผลวิเคราะห์การตลาดของคุณพร้อมแล้วค่ะ',
  title: 'กรอกข้อมูลเพื่อดูกราฟผลวิเคราะห์ฉบับเต็ม',
  text: 'ดูคะแนนการตลาดรายด้าน จุดที่เงินแอดอาจรั่วต่อเดือน และแนวทางแก้ไขจากรายงานที่ทีมมืออาชีพใช้ตัดสินใจทันทีบนหน้าเว็บค่ะ',
  offerTitle: 'กราฟผลวิเคราะห์ Ads Health Score ฉบับเต็ม',
  offerSub: 'เกจคะแนนปัจจุบันเทียบคะแนนที่เป็นไปได้ · จุดรั่วรายด้าน · ประมาณการเงินแอดที่อาจรั่วต่อเดือน',
  consent:
    'ข้าพเจ้ายินยอมให้ TORI Marketing เก็บข้อมูลติดต่อ ลิงก์เพจ และผลประเมินนี้ เพื่อแสดงผลวิเคราะห์และติดต่อให้คำแนะนำด้านการตลาด โดยถอนความยินยอมได้ทุกเมื่อผ่าน LINE @torimkt ค่ะ',
  submit: 'ดูผลวิเคราะห์ฉบับเต็มทันที',
  privacy: 'ข้อมูลธุรกิจและคำตอบของคุณถูกเก็บเป็นความลับสูงสุด ไม่เปิดเผยต่อบุคคลภายนอกค่ะ'
};

// Base + 6 Standard Reports (consistent icon keys across the entire web app)
export const REPORTS = {
  sales_signal: {
    id: 'sales_signal',
    icon: 'eye',
    badge: 'ฐานของทุกรายงาน',
    name: 'Sales Signal Tracking',
    short: 'Sales Signal',
    firstExplain: 'ส่งยอดขายจริงกลับเข้า Meta เพื่อบอกว่าเราต้องการลูกค้าแบบไหน',
    desc: 'ส่งยอดขายจริงกลับเข้า Meta เพื่อบอกว่าเราต้องการลูกค้าแบบไหน ใช้ได้ทั้งสินค้าและบริการ'
  },
  r1: {
    id: 'r1',
    icon: 'search',
    badge: 'Report 1',
    name: 'คู่แข่ง',
    short: 'คู่แข่ง',
    desc: 'คู่แข่งยิงอะไร ดันโปรอะไร'
  },
  r2: {
    id: 'r2',
    icon: 'chat',
    badge: 'Report 2',
    name: 'แชทลูกค้า',
    short: 'แชทลูกค้า',
    desc: 'ลูกค้าถามอะไร ปิดได้กี่ %'
  },
  r3: {
    id: 'r3',
    icon: 'box',
    badge: 'Report 3',
    name: 'สินค้าที่ขายได้',
    short: 'สินค้า',
    desc: 'สินค้าและโปรไหนขายดีจากแอด'
  },
  r4: {
    id: 'r4',
    icon: 'video',
    badge: 'Report 4',
    name: 'ครีเอทีฟ',
    short: 'ครีเอทีฟ',
    desc: 'Hook และการตัดต่อแบบไหนขายได้'
  },
  r5: {
    id: 'r5',
    icon: 'target',
    badge: 'Report 5',
    name: 'วัตถุประสงค์แคมเปญ',
    short: 'วัตถุประสงค์',
    desc: 'ยอดขายกับทักแชท แบบไหนคุ้มกว่า'
  },
  r6: {
    id: 'r6',
    icon: 'auction',
    badge: 'Report 6',
    name: 'การประมูลและการส่งแอด',
    short: 'การประมูล',
    desc: 'แพงขึ้นไหม ชนกับใคร'
  }
};

export const SIX_REPORT_LIST = [REPORTS.r1, REPORTS.r2, REPORTS.r3, REPORTS.r4, REPORTS.r5, REPORTS.r6];

// 5 Marketing Facets in display/flow order
export const FACET_ORDER = ['planning', 'tracking', 'creative', 'closing', 'reporting'];

export const FACETS = {
  planning: {
    id: 'planning',
    name: 'แผนการตลาด',
    shortName: 'แผนการตลาด',
    monetized: false,
    reportIds: ['r1', 'r3', 'r5', 'r6'],
    reportText: 'Report 1 + 3 + 5 + 6',
    proWatch: 'มืออาชีพคำนวณงบและคอนเทนต์ย้อนจากเป้า ย้ายงบตามต้นทุนต่อออเดอร์จริงทุกสัปดาห์ และวางปฏิทินแคมเปญทั้งปีค่ะ',
    leakCard: {
      title: 'งบและเป้าของคุณยังวางจากความรู้สึก',
      shortTitle: 'งบแบ่งจากความรู้สึก',
      whatPre: 'เป้าไม่ถูกแปลงเป็นงบและคอนเทนต์ ',
      whatHighlight: 'เงินเลยไปอยู่ช่องทางที่คุ้นมือ',
      whatPost: '',
      proDoes: 'คำนวณย้อนจากเป้า ย้ายงบตามต้นทุนต่อออเดอร์ มีปฏิทินแคมเปญทั้งปี',
      checkToday: 'เดือนที่แล้ว แต่ละช่องทางได้ออเดอร์ละกี่บาท',
      reportIds: ['r1', 'r3', 'r5', 'r6'],
      reportText: 'Report 1 + 3 + 5 + 6',
      toriHelps: 'วางแผนการตลาดทุกช่องทางรายเดือน ตั้งแต่เป้าถึงโปร'
    }
  },
  tracking: {
    id: 'tracking',
    name: 'การวัดผล',
    shortName: 'การวัดผล',
    monetized: true,
    baseLow: 0.1,
    baseHigh: 0.18,
    leakReason: 'ยอดที่ขายได้แต่ไม่ถูกส่งกลับ ทำให้แพลตฟอร์มไปหาคนชอบทัก แทนคนที่ซื้อจริง',
    reportIds: ['sales_signal'],
    reportText: 'Sales Signal Tracking',
    proWatch:
      'มืออาชีพใช้ Sales Signal Tracking (ส่งยอดขายจริงกลับเข้า Meta เพื่อบอกว่าเราต้องการลูกค้าแบบไหน) แล้วตัดสินจากเงินที่เข้าจริงค่ะ',
    leakCard: {
      title: 'Meta ยังไม่รู้ว่าลูกค้าแบบไหนซื้อจริง',
      shortTitle: 'ตัวเลขในจอแอดไม่ตรงกับยอดขายจริง',
      whatPre: 'ยอดในแชท ซื้อข้ามวัน COD ตีกลับ ทำให้ตัวเลขไม่ตรงกับยอดขายจริง ',
      whatHighlight: 'ระบบจึงหาคนชอบทัก ไม่ใช่คนซื้อ',
      whatPost: '',
      proDoes: 'ส่งยอดขายจริงกลับเข้าระบบทุกออเดอร์ แล้วตัดสินจากเงินที่เข้า',
      checkToday: 'ออเดอร์ 7 วันในแพลตฟอร์ม ตรงกับหลังบ้านไหม',
      reportIds: ['sales_signal'],
      reportText: 'Sales Signal Tracking',
      toriHelps: 'Sales Signal Tracking ใช้ได้ทั้งสินค้าและบริการ'
    }
  },
  creative: {
    id: 'creative',
    name: 'ครีเอทีฟ',
    shortName: 'ครีเอทีฟ',
    monetized: true,
    baseLow: 0.12,
    baseHigh: 0.2,
    leakReason: 'งบราว 3 ใน 10 บาทลงกับคลิปที่ไม่ขายเลย ถ้าไม่มีรอบหมุนคลิป จะจ่ายค่าทดสอบแบบนี้ทุกเดือน',
    reportIds: ['r4', 'r2', 'r1'],
    reportText: 'Report 4 + 2 + 1',
    proWatch: 'มืออาชีพดูรายงานครีเอทีฟแยกตาม Hook เอาคำถามลูกค้าในแชทมาเปิดคลิป และมีรอบ เทส → ตัวชนะ → พัก → รวมดาว ค่ะ',
    leakCard: {
      title: 'คอนเทนต์ของคุณยังทำจากความรู้สึก',
      shortTitle: 'คอนเทนต์ยังทำจากความรู้สึก',
      whatPre: 'ไม่รู้ว่า Hook ไหนขาย ',
      whatHighlight: 'คลิปใหม่เลยเหมือนเสี่ยงดวง',
      whatPost: '',
      proDoes: 'แยกผลตาม Hook ใช้คำถามลูกค้าเปิดคลิป มีรอบ เทส → ตัวชนะ → พัก → รวมดาว',
      checkToday: '5 คลิปขายดีเดือนที่แล้ว เปิดด้วยอะไร',
      reportIds: ['r4', 'r2', 'r1'],
      reportText: 'Report 4 + 2 + 1',
      toriHelps: 'รายงานครีเอทีฟรายสัปดาห์ + โจทย์คลิปรอบหน้า'
    }
  },
  closing: {
    id: 'closing',
    name: 'ปิดการขาย',
    shortName: 'ปิดการขาย',
    monetized: false,
    reportIds: ['r2', 'r3'],
    reportText: 'Report 2 + 3',
    proWatch: 'มืออาชีพวัด % ปิดการขายรายแอดมิน มีบอทรับช่วงกลางคืน ระบบตามแชทอัตโนมัติ และแยกแอดชวนลูกค้าเก่ากลับมาซื้อซ้ำค่ะ',
    leakCard: {
      title: 'เงินแอดรั่วหลังลูกค้าทักมาแล้ว',
      shortTitle: 'เงินแอดรั่วหลังลูกค้าทักมาแล้ว',
      whatPre: 'ทักแล้วไม่มีใครตาม แชทดึกรอถึงเช้า ',
      whatHighlight: 'ลูกค้าเก่าก็ไม่ถูกชวนกลับ',
      whatPost: '',
      proDoes: 'วัด % ปิดรายแอดมิน มีบอทกลางคืน ระบบตามแชท และแอดลูกค้าเก่า',
      checkToday: '100 แชทล่าสุด ปิดได้กี่ราย กี่แชทไม่มีใครตาม',
      reportIds: ['r2', 'r3'],
      reportText: 'Report 2 + 3',
      toriHelps: 'รายงานแชทแอดมิน บอทกลางคืน ระบบตามแชท'
    }
  },
  reporting: {
    id: 'reporting',
    name: 'ระบบรายงานและแจ้งเตือน',
    shortName: 'ระบบรายงาน',
    monetized: true,
    baseLow: 0.15,
    baseHigh: 0.23,
    leakReason: 'แม้บัญชีที่มีระบบดูแล แอดที่ไม่ทำเงินยังใช้งบเกินจำเป็นราว 15–23% ก่อนโดนปิด ถ้าไม่มีใครเฝ้า จะรั่วมากกว่านี้',
    reportIds: ['sales_signal', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
    reportText: 'ทุกรายงาน',
    proWatch:
      'มืออาชีพให้ยอดขาย ค่าแอด แอดที่ระบบปรับ เงิน COD รอเข้า และสต็อกใกล้หมด เด้งเข้า LINE ทุกเช้า พร้อมเอเจนต์เฝ้าแอด 24 ชม. ค่ะ',
    leakCard: {
      title: 'คุณรู้ตัวเลขช้าไป 1 วัน',
      shortTitle: 'รู้ตัวเลขช้าไป 1 วัน',
      whatPre: 'กว่าจะรู้ยอด ค่าแอด เงิน COD สต็อก ',
      whatHighlight: 'ปัญหาก็เกิดไปแล้ว',
      whatPost: '',
      proDoes: 'ตัวเลขสำคัญเด้งเข้า LINE ทุกเช้า เอเจนต์เฝ้าแอด 24 ชม.',
      checkToday: 'ตอนนี้รู้ยอดเมื่อวานหรือยัง',
      reportIds: ['sales_signal', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
      reportText: 'ทุกรายงาน',
      toriHelps: 'แจ้งเตือนเข้า LINE: ยอดขาย ค่าแอด แอดที่ระบบปรับ เงิน COD รอเข้า สต็อกใกล้หมด และแชทแอดมิน'
    }
  }
};

export const SCORE_TIERS = [
  {
    min: 78,
    id: 'scale_ready',
    name: 'Scale Ready',
    color: '#12A150',
    bgColor: '#ECFDF3',
    text: 'พื้นฐานการวางแผนและวัดผลของคุณแข็งแรงกว่าแบรนด์ส่วนใหญ่ ก้าวต่อไปคือขยายยอดขายด้วยรอบหมุนครีเอทีฟและระบบเฝ้างบ 24 ชม. ค่ะ'
  },
  {
    min: 52,
    id: 'hidden_leak',
    name: 'Hidden Leak Alert',
    color: '#B57600',
    barColor: '#E9A100',
    bgColor: '#FFF8E6',
    text: 'การตลาดของคุณสร้างยอดขายได้แล้ว แต่ยังมีจุดที่งบแอดอาจรั่วซ่อนอยู่จากการตัดสินใจโดยขาดรายงานตัวเลขจริงในบางด้านค่ะ'
  },
  {
    min: 0,
    id: 'critical_leak',
    name: 'Critical Ad Leak',
    color: '#D92D20',
    bgColor: '#FEF3F2',
    text: 'งบแอดของคุณมีความเสี่ยงรั่วสูงจากการดูตัวเลขหน้าจอที่ไม่ตรงกับยอดขายจริง หรือขาดระบบติดตามและแจ้งเตือนรายวันค่ะ'
  }
];

export const CHANNEL_MULTIPLIERS = {
  s3_chat: { tracking: 1.2, creative: 1.0, reporting: 1.0, label: 'แชท Facebook / LINE' },
  s3_shopee: { tracking: 1.3, creative: 0.8, reporting: 0.9, label: 'Shopee' },
  s3_tiktok: { tracking: 0.8, creative: 1.3, reporting: 0.9, label: 'TikTok Shop' },
  s3_service: { tracking: 1.3, creative: 0.8, reporting: 1.0, label: 'ธุรกิจบริการ / เก็บลีด' }
};

// All Questions (Screening S1-S5, Core C1-C7, Modules M/SH/T/SV/O/H, Closing E1-E2)
export const QUESTIONS = [
  // ================= 1.2 ห้าข้อคัดกรอง (ไม่นับคะแนน) =================
  {
    id: 'S1',
    code: 'S1',
    section: 'screening',
    title: 'ยอดขายรวมทุกช่องทางต่อเดือน',
    type: 'single',
    options: [
      { id: 's1_lt200k', label: 'ต่ำกว่า 200,000', short: 'ต่ำกว่า 200,000', icon: 'coin', is500kPlus: false },
      { id: 's1_200_500k', label: '200,000–500,000', short: '200,000–500,000', icon: 'coins', is500kPlus: false },
      { id: 's1_500k_1m', label: '500,000–1,000,000', short: '500,000–1,000,000', icon: 'trend', is500kPlus: true },
      { id: 's1_1_3m', label: '1–3 ล้าน', short: '1–3 ล้าน', icon: 'chart', is500kPlus: true },
      { id: 's1_gt3m', label: 'มากกว่า 3 ล้าน', short: 'มากกว่า 3 ล้าน', icon: 'crown', is500kPlus: true }
    ]
  },
  {
    id: 'S2',
    code: 'S2',
    section: 'screening',
    title: 'งบแอดรวมทุกช่องทางต่อเดือน',
    hint: 'นับรวมงบ Facebook, TikTok (รวม GMV Max), Shopee และทุกช่องทางรวมกันค่ะ',
    type: 'single',
    options: [
      {
        id: 's2_none',
        label: 'ยังไม่ยิง / แค่กดโปรโมทโพสต์',
        short: 'ยังไม่ยิง / โปรโมทโพสต์',
        icon: 'spark',
        routeTier: 'short',
        midpoint: 0,
        is100kPlus: false
      },
      {
        id: 's2_lt50k',
        label: 'ต่ำกว่า 50,000',
        short: 'ต่ำกว่า 50,000',
        icon: 'coin',
        routeTier: 'short',
        midpoint: 0,
        is100kPlus: false
      },
      {
        id: 's2_50_100k',
        label: '50,000–100,000',
        short: '50,000–100,000',
        icon: 'coins',
        routeTier: 'medium',
        midpoint: 75000,
        is100kPlus: false
      },
      {
        id: 's2_100_300k',
        label: '100,000–300,000',
        short: '100,000–300,000',
        icon: 'trend',
        routeTier: 'full',
        midpoint: 200000,
        is100kPlus: true
      },
      {
        id: 's2_gt300k',
        label: 'มากกว่า 300,000',
        short: 'มากกว่า 300,000',
        icon: 'rocket',
        routeTier: 'full',
        midpoint: 300000,
        is100kPlus: true
      }
    ]
  },
  {
    id: 'S3',
    code: 'S3',
    section: 'screening',
    title: 'ขายผ่านช่องทางไหนเป็นหลัก (เลือกได้ 2)',
    hint: 'เลือกได้สูงสุด 2 ช่องทางหลักของธุรกิจคุณค่ะ',
    type: 'multi',
    max: 2,
    options: [
      {
        id: 's3_chat',
        label: 'แชท Facebook / LINE',
        short: 'แชท Facebook / LINE',
        icon: 'chat',
        module: 'chat',
        isTrongThang: true
      },
      {
        id: 's3_shopee',
        label: 'Shopee',
        short: 'Shopee',
        icon: 'bag',
        module: 'shopee',
        isTrongThang: false
      },
      {
        id: 's3_tiktok',
        label: 'TikTok Shop',
        short: 'TikTok Shop',
        icon: 'music',
        module: 'tiktok',
        isTrongThang: false
      },
      {
        id: 's3_service',
        label: 'ธุรกิจบริการ / เก็บลีด',
        short: 'ธุรกิจบริการ / เก็บลีด',
        icon: 'briefcase',
        module: 'service',
        isTrongThang: false
      }
    ]
  },
  {
    id: 'S4',
    code: 'S4',
    section: 'screening',
    title: 'คุณมีบทบาทอะไรในธุรกิจ',
    type: 'single',
    options: [
      {
        id: 's4_owner',
        label: 'เจ้าของ / ผู้บริหาร',
        short: 'เจ้าของ / ผู้บริหาร',
        icon: 'crown',
        roleType: 'owner',
        isDecisionMaker: true,
        isAgency: false
      },
      {
        id: 's4_head',
        label: 'หัวหน้าการตลาด / ผู้จัดการ',
        short: 'หัวหน้าการตลาด / ผู้จัดการ',
        icon: 'target',
        roleType: 'head',
        isDecisionMaker: true,
        isAgency: false
      },
      {
        id: 's4_staff',
        label: 'ทีมการตลาด / แอดมิน',
        short: 'ทีมการตลาด / แอดมิน',
        icon: 'users',
        roleType: 'staff',
        isDecisionMaker: false,
        isAgency: false
      },
      {
        id: 's4_agency',
        label: 'เอเจนซี่ / ฟรีแลนซ์',
        short: 'เอเจนซี่ / ฟรีแลนซ์',
        icon: 'briefcase',
        roleType: 'agency',
        isDecisionMaker: false,
        isAgency: true
      }
    ]
  },
  {
    id: 'S5',
    code: 'S5',
    section: 'screening',
    title: 'ตอนนี้ใครวางแผนการตลาดของธุรกิจ',
    type: 'single',
    options: [
      { id: 's5_none', label: 'ไม่มีแผน ยิงแอดตามโอกาส', short: 'ไม่มีแผน ยิงตามโอกาส', icon: 'spark' },
      { id: 's5_owner', label: 'เจ้าของวางเองคนเดียว', short: 'เจ้าของวางเองคนเดียว', icon: 'user' },
      { id: 's5_split', label: 'มีคนทำ แต่แยกกันทำแต่ละแพลตฟอร์ม', short: 'แยกกันทำรายแพลตฟอร์ม', icon: 'layers' },
      { id: 's5_unified', label: 'มีแผนรวมทุกช่องทาง', short: 'มีแผนรวมทุกช่องทาง', icon: 'chart' }
    ]
  },

  // ================= หมวด 1: แผนการตลาด (C1, C2, C6) =================
  {
    id: 'C1',
    code: 'C1',
    facet: 'planning',
    title: 'ตั้งเป้ายอดขายรายเดือนแล้ว คุณแปลงเป็นแผนยังไง',
    type: 'single',
    reportIds: ['r3'],
    reportLabel: 'Report 3 · สินค้าที่ขายได้',
    knowledge: {
      pre: '',
      highlight: 'เป้าที่ไม่ถูกแปลงเป็นแผน เป็นแค่ความหวัง',
      post: ' มืออาชีพคำนวณย้อนว่าต้องใช้กี่บาท กี่คลิป กี่โปร'
    },
    options: [
      { id: 'c1_1', label: 'ไม่ได้ตั้งเป้า', icon: 'dash', score: 20, level: 1, callHint: 'ยังไม่ได้ตั้งเป้ายอดขายรายเดือน' },
      { id: 'c1_2', label: 'ตั้งเป้า แต่ไม่ได้แปลงเป็นแผน', icon: 'flag', score: 35, level: 2, callHint: 'ตั้งเป้ายอดขายแต่ยังไม่ได้แปลงเป็นแผนงาน' },
      { id: 'c1_3', label: 'ตั้งเป้าแล้วกำหนดงบแอดคร่าวๆ', icon: 'coins', score: 60, level: 3, callHint: 'กำหนดงบแอดจากเป้าแบบคร่าวๆ' },
      { id: 'c1_4', label: 'แปลงเป็นงบ จำนวนคอนเทนต์ และโปรรายสัปดาห์', icon: 'chart', score: 100, level: 4 }
    ]
  },
  {
    id: 'C2',
    code: 'C2',
    facet: 'planning',
    title: 'แบ่งงบระหว่าง Facebook / TikTok / Shopee จากอะไร',
    type: 'single',
    reportIds: ['r3', 'r5'],
    reportLabel: 'Report 3 + Report 5',
    knowledge: {
      pre: 'งบมักไปอยู่',
      highlight: 'ช่องทางที่คุ้นมือ ไม่ใช่ที่คุ้มที่สุด',
      post: ' มืออาชีพย้ายงบตามต้นทุนต่อออเดอร์ทุกสัปดาห์'
    },
    options: [
      { id: 'c2_1', label: 'ใช้ช่องทางเดียว', icon: 'dot', score: 25, level: 1, callHint: 'ยังพึ่งพาช่องทางเดียว' },
      { id: 'c2_2', label: 'แบ่งตามที่ถนัด', icon: 'heart', score: 30, level: 2, callHint: 'แบ่งงบตามความถนัดแทนต้นทุนต่อออเดอร์' },
      { id: 'c2_3', label: 'แบ่งตามยอดขายของแต่ละช่องทาง', icon: 'coins', score: 60, level: 3, callHint: 'แบ่งงบตามยอดขายรวมแต่ยังไม่ได้เทียบต้นทุนต่อออเดอร์จริง' },
      { id: 'c2_4', label: 'แบ่งตามต้นทุนต่อออเดอร์จริง ย้ายงบทุกสัปดาห์', icon: 'chart', score: 100, level: 4 }
    ]
  },
  {
    id: 'C6',
    code: 'C6',
    facet: 'planning',
    title: 'วันแคมเปญอย่าง 12.12 คุณเตรียมยังไง',
    type: 'single',
    reportIds: ['r1', 'r6'],
    reportLabel: 'Report 1 + Report 6',
    knowledge: {
      pre: 'วันแคมเปญ ',
      highlight: 'ค่าแอดแพงขึ้นทั้งตลาด',
      post: ' คนที่เตรียมล่วงหน้าได้ยอดคุ้มกว่า'
    },
    options: [
      { id: 'c6_1', label: 'ไม่ได้เตรียม', icon: 'dash', score: 20, level: 1, callHint: 'ไม่ได้เตรียมแผนวันแคมเปญล่วงหน้า' },
      { id: 'c6_2', label: 'ทำโปรตามที่แพลตฟอร์มชวน', icon: 'bell', score: 40, level: 2, callHint: 'ทำโปรวันแคมเปญตามที่แพลตฟอร์มชวนเท่านั้น' },
      { id: 'c6_3', label: 'วางโปรเองล่วงหน้าไม่กี่วัน', icon: 'calendar', score: 60, level: 3 },
      { id: 'c6_4', label: 'ปฏิทินทั้งปี + ดูโปรคู่แข่ง + เตรียมล่วงหน้า', icon: 'chart', score: 100, level: 4 }
    ]
  },

  // ================= หมวด 2: การวัดผล (C3 + ช่องทาง) =================
  {
    id: 'C3',
    code: 'C3',
    facet: 'tracking',
    title: 'ยอดขายที่แพลตฟอร์มโชว์ ตรงกับเงินเข้าจริงแค่ไหน',
    type: 'single',
    reportIds: ['sales_signal'],
    reportLabel: 'Sales Signal Tracking (ส่งยอดขายจริงกลับเข้า Meta เพื่อบอกว่าเราต้องการลูกค้าแบบไหน)',
    knowledge: {
      pre: 'ยอดในแชท ซื้อข้ามวัน และ COD ตีกลับ ทำให้ตัวเลขไม่ตรงกับยอดขายจริง ดูแค่หน้าจอ ',
      highlight: 'อาจปิดแอดที่ขายได้จริงทิ้ง',
      post: ''
    },
    options: [
      { id: 'c3_1', label: 'ไม่เคยเทียบ', icon: 'dash', score: 20, level: 1, callHint: 'ยังไม่เคยเทียบตัวเลขบนจอกับยอดเงินเข้าจริง' },
      { id: 'c3_2', label: 'น่าจะใกล้เคียง', icon: 'eye', score: 30, level: 2, callHint: 'ดูตัวเลขจากหน้าจอแพลตฟอร์มเป็นหลักโดยยังไม่ได้ผูกยอดจริง' },
      { id: 'c3_3', label: 'เคยเทียบแล้วไม่ตรง ไม่รู้ว่าทำไม', icon: 'search', score: 55, level: 3, callHint: 'พบว่าตัวเลขบนจอไม่ตรงกับยอดขายจริงแต่ยังแยกสาเหตุรายแอดไม่ได้' },
      { id: 'c3_4', label: 'รู้ยอดจริงทุกแอด เพราะส่งยอดจริงกลับเข้าระบบ', icon: 'check', score: 100, level: 4 }
    ]
  },
  {
    id: 'M1',
    code: 'M1',
    facet: 'tracking',
    channelModule: 'chat',
    title: 'ออเดอร์ที่ปิดในแชท ถูกส่งกลับเข้า Meta ครบไหม',
    type: 'single',
    reportIds: ['sales_signal'],
    reportLabel: 'Sales Signal Tracking',
    knowledge: {
      pre: 'ยอดที่ส่งกลับบอก Meta ว่าต้องการลูกค้าแบบไหน ถ้าไม่ส่ง ',
      highlight: 'ระบบจะหาคนชอบทัก ไม่ใช่คนซื้อ',
      post: ''
    },
    options: [
      { id: 'm1_1', label: 'ไม่รู้ว่าต้องส่ง', icon: 'dash', score: 20, level: 1, callHint: 'ยอดที่ปิดในแชทยังไม่ถูกส่งกลับเข้า Meta' },
      { id: 'm1_2', label: 'ไม่แน่ใจ', icon: 'question', score: 30, level: 2, callHint: 'ไม่แน่ใจว่ายอดในแชทถูกส่งกลับเข้า Meta หรือไม่' },
      { id: 'm1_3', label: 'ส่งบางส่วน', icon: 'layers', score: 55, level: 3, callHint: 'ส่งยอดซื้อจากแชทกลับเข้า Meta ได้เพียงบางส่วน' },
      { id: 'm1_4', label: 'ส่งครบทุกออเดอร์อัตโนมัติ', icon: 'check', score: 95, level: 4 }
    ]
  },
  {
    id: 'M2',
    code: 'M2',
    facet: 'tracking',
    channelModule: 'chat',
    title: 'คุณยิงแคมเปญวัตถุประสงค์แบบไหน',
    type: 'single',
    reportIds: ['r5'],
    reportLabel: 'Report 5 · วัตถุประสงค์แคมเปญ',
    knowledge: {
      pre: 'ยอดขายหาคนพร้อมจ่าย ทักแชทหาคนอยากคุย ',
      highlight: 'ต้องเทียบที่ต้นทุนต่อออเดอร์ ไม่ใช่ต่อแชท',
      post: ''
    },
    options: [
      { id: 'm2_1', label: 'ทักแชทอย่างเดียว', icon: 'chat', score: 35, level: 1, callHint: 'ยิงแคมเปญทักแชทอย่างเดียวโดยไม่ได้เทียบกับแคมเปญยอดขาย' },
      { id: 'm2_2', label: 'ยอดขายอย่างเดียว', icon: 'coins', score: 40, level: 2, callHint: 'ยิงแคมเปญยอดขายอย่างเดียว' },
      { id: 'm2_3', label: 'ทั้งสองแบบ ไม่ได้เทียบผล', icon: 'layers', score: 55, level: 3 },
      { id: 'm2_4', label: 'คู่กัน ตัดสินจากต้นทุนต่อออเดอร์จริง', icon: 'target', score: 100, level: 4 }
    ]
  },
  {
    id: 'SH1',
    code: 'SH1',
    facet: 'tracking',
    channelModule: 'shopee',
    title: 'ยิงแอด Facebook พาคนเข้า Shopee แบบไหน',
    type: 'single',
    reportIds: ['sales_signal'],
    reportLabel: 'Sales Signal Tracking',
    knowledge: {
      pre: 'ลิงก์ธรรมดาทำให้ ',
      highlight: 'Meta ไม่รู้ว่าใครซื้อ',
      post: ' CPAS ทำให้ระบบเห็นยอดขายจริง'
    },
    options: [
      { id: 'sh1_1', label: 'ไม่ได้ยิง', icon: 'dash', score: 30, level: 1, callHint: 'ยังไม่ได้ยิงแอดพาคนเข้า Shopee แบบวัดยอด (CPAS)' },
      { id: 'sh1_2', label: 'ลิงก์ร้านธรรมดา', icon: 'link', score: 35, level: 2, callHint: 'ยิงลิงก์ร้าน Shopee ธรรมดา ทำให้ Meta ไม่เห็นยอดซื้อจริง' },
      { id: 'sh1_3', label: 'ผ่าน Affiliate', icon: 'users', score: 50, level: 3 },
      { id: 'sh1_4', label: 'CPAS วัดยอดจาก Shopee ได้จริง', icon: 'check', score: 95, level: 4 }
    ]
  },
  {
    id: 'SH2',
    code: 'SH2',
    facet: 'tracking',
    channelModule: 'shopee',
    title: 'รู้ไหมว่าสินค้าตัวไหนใน Shopee ขายได้เพราะแอด',
    type: 'single',
    reportIds: ['r3'],
    reportLabel: 'Report 3 · สินค้าที่ขายได้',
    options: [
      { id: 'sh2_1', label: 'ไม่รู้', icon: 'dash', score: 20, level: 1, callHint: 'ยังไม่รู้ว่าสินค้าตัวไหนใน Shopee ขายได้เพราะแอด' },
      { id: 'sh2_2', label: 'ดูยอดรวมร้าน', icon: 'bag', score: 40, level: 2 },
      { id: 'sh2_3', label: 'ดูรายสินค้าบ้าง', icon: 'box', score: 60, level: 3 },
      { id: 'sh2_4', label: 'รู้รายสินค้าและรายแอด', icon: 'chart', score: 95, level: 4 }
    ]
  },
  {
    id: 'T1',
    code: 'T1',
    facet: 'tracking',
    channelModule: 'tiktok',
    title: 'ยิงแอด TikTok แบบไหน',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    knowledge: {
      pre: 'แอดยอดวิวดูดี ',
      highlight: 'แต่ไม่ได้บอกว่าขายได้',
      post: ' งบควรไปอยู่กับคลิปที่ขายแล้ว'
    },
    options: [
      { id: 't1_1', label: 'ยอดวิวหรือผู้ติดตาม', icon: 'eye', score: 20, level: 1, callHint: 'ยิง TikTok เน้นยอดวิวหรือผู้ติดตามแทนยอดขายจริง' },
      { id: 't1_2', label: 'ทุ่มงบให้คลิปเดียว', icon: 'video', score: 35, level: 2, callHint: 'ทุ่มงบ TikTok ให้คลิปเดียว' },
      { id: 't1_3', label: 'เปิด GMV Max ทิ้งไว้', icon: 'spark', score: 65, level: 3 },
      { id: 't1_4', label: 'GMV Max + ดันเฉพาะคลิปที่ขายแล้ว', icon: 'chart', score: 95, level: 4 }
    ]
  },
  {
    id: 'T2',
    code: 'T2',
    facet: 'tracking',
    channelModule: 'tiktok',
    title: 'รู้ไหมว่ายอดมาจากคลิปไหน ครีเอเตอร์คนไหน',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    options: [
      { id: 't2_1', label: 'ไม่รู้', icon: 'dash', score: 20, level: 1, callHint: 'ยังไม่รู้ว่ายอดขายมาจากคลิปหรือครีเอเตอร์คนไหน' },
      { id: 't2_2', label: 'รู้คร่าวๆ', icon: 'eye', score: 45, level: 2 },
      { id: 't2_3', label: 'รู้รายคลิป', icon: 'video', score: 70, level: 3 },
      { id: 't2_4', label: 'รู้รายคลิปและรายครีเอเตอร์', icon: 'chart', score: 95, level: 4 }
    ]
  },
  {
    id: 'SV1',
    code: 'SV1',
    facet: 'tracking',
    channelModule: 'service',
    title: 'ลีดที่ปิดเป็นลูกค้าได้จริง ถูกส่งกลับเข้า Meta ไหม',
    type: 'single',
    reportIds: ['sales_signal'],
    reportLabel: 'Sales Signal Tracking',
    knowledge: {
      pre: 'ส่งแค่ว่ามีคนกรอกฟอร์ม ',
      highlight: 'ระบบจะหาคนชอบกรอก ไม่ใช่คนจ่ายเงิน',
      post: ''
    },
    options: [
      { id: 'sv1_1', label: 'ไม่รู้ว่าต้องส่ง', icon: 'dash', score: 20, level: 1, callHint: 'ลีดที่ปิดเป็นลูกค้าจริงยังไม่ถูกส่งกลับเข้า Meta' },
      { id: 'sv1_2', label: 'ไม่แน่ใจ', icon: 'question', score: 30, level: 2, callHint: 'ไม่แน่ใจว่าลีดที่ปิดการขายถูกส่งกลับเข้า Meta หรือไม่' },
      { id: 'sv1_3', label: 'ส่งบางส่วน', icon: 'layers', score: 55, level: 3 },
      { id: 'sv1_4', label: 'ส่งครบทุกราย', icon: 'check', score: 95, level: 4 }
    ]
  },

  // ================= หมวด 3: ครีเอทีฟ (C4, C5) =================
  {
    id: 'C4',
    code: 'C4',
    facet: 'creative',
    title: 'ก่อนทำคอนเทนต์รอบใหม่ คุณใช้ข้อมูลอะไร',
    type: 'single',
    reportIds: ['r1', 'r2', 'r4'],
    reportLabel: 'Report 1, 2, 4',
    knowledge: {
      pre: '',
      highlight: 'คอนเทนต์ที่ขายได้ไม่ใช่ฟลุ๊ค',
      post: ' มืออาชีพดูว่า Hook ไหนขาย แล้วเอาคำถามลูกค้ามาเปิดคลิป'
    },
    options: [
      { id: 'c4_1', label: 'ความรู้สึก หรือตามเทรนด์', icon: 'heart', score: 20, level: 1, callHint: 'ทำคอนเทนต์รอบใหม่จากความรู้สึกหรือตามเทรนด์' },
      { id: 'c4_2', label: 'ยอดไลก์และยอดวิว', icon: 'eye', score: 30, level: 2, callHint: 'ตัดสินคอนเทนต์จากยอดไลก์และยอดวิว' },
      { id: 'c4_3', label: 'ยอดขายของแต่ละคลิป', icon: 'coins', score: 60, level: 3 },
      { id: 'c4_4', label: 'Hook + แชทลูกค้า + คู่แข่ง', icon: 'chart', score: 100, level: 4 }
    ]
  },
  {
    id: 'C5',
    code: 'C5',
    facet: 'creative',
    title: 'คลิปที่เคยขายดีแล้วถูกปิดไป ทำอะไรต่อ',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    knowledge: {
      pre: '',
      highlight: 'คลิปที่เคยชนะคือสินทรัพย์',
      post: ' พักให้คนลืม แล้วนำกลับมารวมดาว มักขายได้อีกรอบ'
    },
    options: [
      { id: 'c5_1', label: 'ปิดแล้วก็จบ', icon: 'dash', score: 20, level: 1, callHint: 'คลิปที่เคยขายดีพอปิดแล้วปล่อยทิ้งเลย ไม่มีรอบนำกลับมาใช้' },
      { id: 'c5_2', label: 'เปิดตัวเดิมกลับตอนยอดตก', icon: 'refresh', score: 35, level: 2 },
      { id: 'c5_3', label: 'พักไว้ หยิบมาใช้ตามความรู้สึก', icon: 'clock', score: 55, level: 3 },
      { id: 'c5_4', label: 'เทส → คัดตัวชนะ → พัก → รวมดาว', icon: 'chart', score: 100, level: 4 }
    ]
  },

  // ================= หมวด 4: ปิดการขาย (C7 + ช่องทาง) =================
  {
    id: 'C7',
    code: 'C7',
    facet: 'closing',
    title: 'มีแผนให้ลูกค้าเก่ากลับมาซื้อซ้ำไหม',
    type: 'single',
    reportIds: ['r3', 'r2'],
    reportLabel: 'Report 3 + Report 2',
    knowledge: {
      pre: '',
      highlight: 'ลูกค้าเก่าคือยอดขายที่ถูกที่สุด',
      post: ' แต่ถ้ายิงแอดรวม เงินจะหมดไปกับคนที่เพิ่งซื้อ'
    },
    options: [
      { id: 'c7_1', label: 'ไม่มี เน้นลูกค้าใหม่', icon: 'dash', score: 20, level: 1, callHint: 'ยังไม่มีแผนดึงลูกค้าเก่ากลับมาซื้อซ้ำ' },
      { id: 'c7_2', label: 'ส่งโปรใน LINE บ้าง', icon: 'chat', score: 40, level: 2 },
      { id: 'c7_3', label: 'มีแอดลูกค้าเก่าบ้าง', icon: 'refresh', score: 60, level: 3 },
      { id: 'c7_4', label: 'แยกแอดใหม่กับเก่า ตามรอบซื้อซ้ำ + LINE OA', icon: 'chart', score: 100, level: 4 }
    ]
  },
  {
    id: 'M3',
    code: 'M3',
    facet: 'closing',
    channelModule: 'chat',
    title: 'ใน 100 แชทจากแอด ปิดได้กี่ราย',
    type: 'single',
    reportIds: ['r2'],
    reportLabel: 'Report 2 · แชทลูกค้า',
    knowledge: {
      pre: 'แอดมินแต่ละคนปิดได้ไม่เท่ากัน ไม่วัดรายคน ',
      highlight: 'จะไม่รู้ว่ารั่วที่แอดหรือที่แชท',
      post: ''
    },
    options: [
      { id: 'm3_1', label: 'ไม่เคยวัด', icon: 'dash', score: 25, level: 1, callHint: 'ยังไม่เคยวัด % ปิดการขายในแชท' },
      { id: 'm3_2', label: 'ต่ำกว่า 20', icon: 'chat', score: 50, level: 2, callHint: 'อัตราปิดการขายในแชทต่ำกว่า 20%' },
      { id: 'm3_3', label: '20–30', icon: 'trend', score: 80, level: 3 },
      { id: 'm3_4', label: 'มากกว่า 30 + รู้ % รายแอดมิน', icon: 'chart', score: 95, level: 4 }
    ]
  },
  {
    id: 'M4',
    code: 'M4',
    facet: 'closing',
    channelModule: 'chat',
    title: 'แชทกลางคืน และคนที่ทักแล้วยังไม่ซื้อ ใครดูแล',
    type: 'single',
    reportIds: ['r2'],
    reportLabel: 'Report 2 · แชทลูกค้า',
    knowledge: {
      pre: 'คนที่ทักมาคือคนที่คุณจ่ายค่าแอดแล้ว ',
      highlight: 'ไม่มีใครตาม เงินก้อนนั้นก็หายไป',
      post: ''
    },
    options: [
      { id: 'm4_1', label: 'ไม่มี รอตอบเช้า', icon: 'clock', score: 25, level: 1, callHint: 'แชทกลางคืนต้องรอตอบเช้าและยังไม่มีระบบตามแชท' },
      { id: 'm4_2', label: 'แอดมินตามเองเมื่อว่าง', icon: 'users', score: 55, level: 2 },
      { id: 'm4_3', label: 'บอทกลางคืน + ระบบตามแชทอัตโนมัติ', icon: 'check', score: 95, level: 4 }
    ]
  },
  {
    id: 'SH3',
    code: 'SH3',
    facet: 'closing',
    channelModule: 'shopee',
    title: 'คนถามในแชท Shopee แล้วยังไม่สั่ง มีคนตามไหม',
    type: 'single',
    reportIds: ['r2'],
    reportLabel: 'Report 2 · แชทลูกค้า',
    options: [
      { id: 'sh3_1', label: 'ไม่มี', icon: 'dash', score: 25, level: 1, callHint: 'ไม่มีคนตามแชทลูกค้าที่ถามค้างไว้ใน Shopee' },
      { id: 'sh3_2', label: 'ตอบเมื่อว่าง', icon: 'clock', score: 55, level: 2 },
      { id: 'sh3_3', label: 'มีคนหรือบอทตามทุกแชท', icon: 'check', score: 95, level: 4 }
    ]
  },
  {
    id: 'T3',
    code: 'T3',
    facet: 'closing',
    channelModule: 'tiktok',
    title: 'ค่าคอมโค้ดครีเอเตอร์ คุมยังไง',
    type: 'single',
    reportIds: ['r3'],
    reportLabel: 'Report 3 · สินค้าที่ขายได้',
    knowledge: {
      pre: 'ค่าคอมที่ไม่มีใครคุม ',
      highlight: 'กินกำไรทีละออเดอร์',
      post: ' ทั้งที่ยอดบนจอยังดูดี'
    },
    options: [
      { id: 't3_1', label: 'ไม่ได้ใช้ครีเอเตอร์', icon: 'dash', score: 30, level: 1 },
      { id: 't3_2', label: 'ใช้ แต่ไม่ได้ดู', icon: 'eye', score: 35, level: 2, callHint: 'ใช้โค้ดครีเอเตอร์แต่ยังไม่ได้คุมค่าคอมต่อออเดอร์' },
      { id: 't3_3', label: 'ตั้งเองบางครั้ง', icon: 'coins', score: 60, level: 3 },
      { id: 't3_4', label: 'เช็กทุกโค้ด ตั้งให้คุ้มกับยอด', icon: 'check', score: 95, level: 4 }
    ]
  },
  {
    id: 'T4',
    code: 'T4',
    facet: 'planning',
    channelModule: 'tiktok',
    tiktokDeepDive: true,
    title: 'เลือกสินค้าเข้า GMV Max ยังไง',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    options: [
      { id: 't4_1', label: 'ใส่ทุกสินค้าในร้านรวมกัน', icon: 'layers', score: 20, level: 1, callHint: 'ใส่ทุกสินค้าในร้านรวมกันใน GMV Max' },
      { id: 't4_2', label: 'ใส่เฉพาะตัวขายดีตัวเดียว', icon: 'box', score: 50, level: 2, callHint: 'ใส่เฉพาะตัวขายดีตัวเดียวใน GMV Max' },
      { id: 't4_3', label: 'แยกแคมเปญตามสินค้า ตั้งเป้า ROI ต่างกัน', icon: 'target', score: 75, level: 3 },
      { id: 't4_4', label: 'แยกตามสินค้า และตัดตัวที่ไม่คุ้มออกทุกสัปดาห์', icon: 'chart', score: 95, level: 4 }
    ]
  },
  {
    id: 'T5',
    code: 'T5',
    facet: 'creative',
    channelModule: 'tiktok',
    tiktokDeepDive: true,
    title: 'คลิปที่ยอดวิวดีแต่ขายไม่ได้ ทำยังไง',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    options: [
      { id: 't5_1', label: 'ปล่อยไว้แบบเดิม', icon: 'dash', score: 20, level: 1, callHint: 'ปล่อยคลิปที่ยอดวิวดีแต่ขายไม่ได้ไว้แบบเดิม' },
      { id: 't5_2', label: 'ลบหรือหยุดคลิป', icon: 'clock', score: 40, level: 2, callHint: 'ลบหรือหยุดคลิปที่วิวดีแต่ยังไม่ขายแทนการสลับตะกร้า' },
      { id: 't5_3', label: 'สลับสินค้าในตะกร้าเป็นตัวที่เข้ากับคลิป', icon: 'refresh', score: 75, level: 3 },
      { id: 't5_4', label: 'เช็กทุกสัปดาห์ สลับตะกร้า แล้วเอาคลิปที่เริ่มขายไปดันต่อ', icon: 'chart', score: 95, level: 4 }
    ]
  },
  {
    id: 'T6',
    code: 'T6',
    facet: 'creative',
    channelModule: 'tiktok',
    tiktokDeepDive: true,
    title: 'เพิ่มคลิปใหม่เข้าแคมเปญ TikTok บ่อยแค่ไหน',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    options: [
      { id: 't6_1', label: 'ไม่ได้เพิ่ม ใช้ชุดเดิม', icon: 'dash', score: 20, level: 1, callHint: 'ไม่ได้เพิ่มคลิปใหม่เข้าแคมเปญ TikTok ใช้ชุดเดิม' },
      { id: 't6_2', label: 'นานๆ ครั้ง เมื่อยอดตก', icon: 'clock', score: 45, level: 2, callHint: 'เพิ่มคลิปใหม่เข้าแคมเปญ TikTok นานๆ ครั้งเมื่อยอดตก' },
      { id: 't6_3', label: 'ทุกเดือน', icon: 'calendar', score: 70, level: 3 },
      { id: 't6_4', label: 'ทุกสัปดาห์ แยกมุมขายชัดเจน', icon: 'video', score: 95, level: 4 }
    ]
  },
  {
    id: 'T7',
    code: 'T7',
    facet: 'planning',
    scored: false,
    channelModule: 'tiktok',
    tiktokDeepDive: true,
    title: 'ตอนนี้ใครดูแลแอด TikTok',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    options: [
      { id: 't7_1', label: 'เจ้าของทำเอง ไม่ค่อยมีเวลา', icon: 'user', tiktokHelp: 'high' },
      { id: 't7_2', label: 'ทีมในร้านทำ แต่ยังไม่มั่นใจ', icon: 'users', tiktokHelp: 'high' },
      { id: 't7_3', label: 'ใช้เอเจนซีอยู่', icon: 'briefcase', tiktokHelp: 'mid' },
      { id: 't7_4', label: 'ทำเองได้ ผลดีอยู่แล้ว', icon: 'check', tiktokHelp: 'low' }
    ]
  },
  {
    id: 'SV2',
    code: 'SV2',
    facet: 'closing',
    channelModule: 'service',
    title: 'ลีดเข้ามาแล้ว ติดต่อกลับเร็วแค่ไหน',
    type: 'single',
    reportIds: ['r2'],
    reportLabel: 'Report 2 · แชทลูกค้า',
    options: [
      { id: 'sv2_1', label: 'วันถัดไปหรือนานกว่า', icon: 'clock', score: 25, level: 1, callHint: 'ติดต่อลีดกลับช้ากว่า 1 วัน' },
      { id: 'sv2_2', label: 'ภายในวัน', icon: 'bell', score: 55, level: 2 },
      { id: 'sv2_3', label: 'ภายใน 1 ชั่วโมง มีแจ้งเตือนทันที', icon: 'check', score: 95, level: 4 }
    ]
  },
  {
    id: 'SV3',
    code: 'SV3',
    facet: 'closing',
    channelModule: 'service',
    title: 'ลีด 100 ราย กลายเป็นลูกค้ากี่ราย',
    type: 'single',
    reportIds: ['r2'],
    reportLabel: 'Report 2 · แชทลูกค้า',
    options: [
      { id: 'sv3_1', label: 'ไม่รู้', icon: 'dash', score: 25, level: 1, callHint: 'ยังไม่เคยวัดอัตราปิดลีดเป็นลูกค้าจริง' },
      { id: 'sv3_2', label: 'รู้คร่าวๆ', icon: 'eye', score: 50, level: 2 },
      { id: 'sv3_3', label: 'รู้แยกตามแอดและคนที่โทร', icon: 'chart', score: 95, level: 4 }
    ]
  },

  // ================= หมวด 5: ระบบรายงานและแจ้งเตือน (Owner O1-O3 / Head H1-H2+O3) =================
  {
    id: 'O1',
    code: 'O1',
    facet: 'reporting',
    roleModule: ['owner'],
    title: 'รู้ยอดขาย ค่าแอด และกำไรของเมื่อวาน ตอนไหน',
    type: 'single',
    reportIds: ['sales_signal', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
    reportLabel: 'ทุกรายงาน',
    knowledge: {
      pre: 'ต้องถามทีมถึงจะรู้ ',
      highlight: 'ปัญหาเกิดไปแล้ว 1 วันก่อนคุณเห็น',
      post: ''
    },
    options: [
      { id: 'o1_1', label: 'สิ้นเดือน', icon: 'calendar', score: 20, level: 1, callHint: 'รู้ยอดขายและค่าแอดจริงตอนสิ้นเดือน' },
      { id: 'o1_2', label: 'ต้องถามทีมก่อน', icon: 'chat', score: 35, level: 2, callHint: 'ต้องถามทีมก่อนถึงจะรู้ยอดขายและค่าแอดของเมื่อวาน' },
      { id: 'o1_3', label: 'เปิดดูเองทุกวัน', icon: 'eye', score: 60, level: 3 },
      { id: 'o1_4', label: 'เด้งเข้า LINE ทุกเช้าอัตโนมัติ', icon: 'bell', score: 100, level: 4 }
    ]
  },
  {
    id: 'O2',
    code: 'O2',
    facet: 'reporting',
    roleModule: ['owner'],
    title: 'รู้ไหมว่าเงิน COD รอเข้าเท่าไร และสินค้าตัวไหนใกล้หมด',
    type: 'single',
    reportIds: ['r3'],
    reportLabel: 'Report 3 · สินค้าที่ขายได้',
    knowledge: {
      pre: 'แอดดีแต่ของหมด หรือยอดดีแต่เงินไม่เข้า ',
      highlight: 'ก็คือเสียโอกาส',
      post: ''
    },
    options: [
      { id: 'o2_1', label: 'ไม่รู้', icon: 'dash', score: 20, level: 1, callHint: 'ยังไม่มีแจ้งเตือนยอดเงิน COD รอเข้าและสต็อกใกล้หมด' },
      { id: 'o2_2', label: 'ต้องเปิดหลายระบบดูเอง', icon: 'layers', score: 40, level: 2 },
      { id: 'o2_3', label: 'มีคนสรุปให้บางวัน', icon: 'users', score: 60, level: 3 },
      { id: 'o2_4', label: 'แจ้งเตือนเงินรอเข้าและสต็อกอัตโนมัติ', icon: 'bell', score: 100, level: 4 }
    ]
  },
  {
    id: 'H1',
    code: 'H1',
    facet: 'reporting',
    roleModule: ['head'],
    title: 'คุณรายงานผลให้ผู้บริหารยังไง',
    type: 'single',
    reportIds: ['sales_signal', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
    reportLabel: 'ทุกรายงาน',
    knowledge: {
      pre: '',
      highlight: 'เวลาทำรายงานคือเวลาที่ไม่ได้คิดแคมเปญ',
      post: ' ให้ระบบทำรายงาน แล้วใช้เวลาวางแผน'
    },
    options: [
      { id: 'h1_1', label: 'สรุปตอนสิ้นเดือน', icon: 'calendar', score: 20, level: 1, callHint: 'ยังต้องสรุปรายงานให้ผู้บริหารตอนสิ้นเดือน' },
      { id: 'h1_2', label: 'ทำสไลด์เองทุกสัปดาห์', icon: 'layers', score: 40, level: 2, callHint: 'เสียเวลาทำสไลด์รายงานผลเองทุกสัปดาห์' },
      { id: 'h1_3', label: 'มีแดชบอร์ด แต่ต้องอัปเดตเอง', icon: 'chart', score: 60, level: 3 },
      { id: 'h1_4', label: 'ผู้บริหารเห็นยอดจริงใน LINE ทุกเช้าอัตโนมัติ', icon: 'bell', score: 100, level: 4 }
    ]
  },
  {
    id: 'H2',
    code: 'H2',
    facet: 'reporting',
    roleModule: ['head'],
    title: 'ทีมมีคนพอสำหรับยิงแอด ทำคอนเทนต์ และดูข้อมูลไหม',
    type: 'single',
    reportIds: ['r4'],
    reportLabel: 'Report 4 · ครีเอทีฟ',
    knowledge: {
      pre: 'ปัญหาส่วนใหญ่ไม่ใช่ฝีมือ แต่',
      highlight: 'งานซ้ำๆ กินเวลาจนไม่มีใครดูข้อมูล',
      post: ''
    },
    options: [
      { id: 'h2_1', label: 'คนเดียวทำทุกอย่าง', icon: 'user', score: 20, level: 1, callHint: 'ในทีมมีคนเดียวต้องรับผิดชอบทุกอย่าง' },
      { id: 'h2_2', label: 'มีคน แต่ไม่มีใครดูข้อมูล', icon: 'users', score: 40, level: 2, callHint: 'มีทีมงานแต่ยังไม่มีคนโฟกัสวิเคราะห์ข้อมูลจริง' },
      { id: 'h2_3', label: 'มีครบ แต่ทำงานแยกกัน', icon: 'layers', score: 60, level: 3 },
      { id: 'h2_4', label: 'ครบ + มีระบบอัตโนมัติช่วยงานซ้ำๆ', icon: 'check', score: 100, level: 4 }
    ]
  },
  {
    id: 'O3',
    code: 'O3',
    facet: 'reporting',
    roleModule: ['owner', 'head'],
    title: 'ถ้าแอดเริ่มขาดทุนตอนตี 2 กว่าจะมีคนเห็นคือเมื่อไร',
    type: 'single',
    reportIds: ['sales_signal', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
    reportLabel: 'ทุกรายงาน',
    knowledge: {
      pre: 'รอคนตื่นมาเห็นตอน 9 โมง ',
      highlight: 'เท่ากับเสียเงินฟรี 7 ชั่วโมงทุกคืน',
      post: ''
    },
    options: [
      { id: 'o3_1', label: 'ไม่รู้', icon: 'dash', score: 20, level: 1, callHint: 'ไม่มีระบบเฝ้าตัดแอดช่วงกลางคืน' },
      { id: 'o3_2', label: 'เช้าวันรุ่งขึ้น', icon: 'clock', score: 40, level: 2, callHint: 'แอดที่กินงบตอนกลางคืนต้องรอคนมาเห็นตอนเช้า' },
      { id: 'o3_3', label: 'มีคนเช็กหลายรอบต่อวัน', icon: 'eye', score: 60, level: 3 },
      { id: 'o3_4', label: 'เอเจนต์เฝ้า 24 ชม. ตามกฎ', icon: 'shield', score: 95, level: 4 }
    ]
  },

  // ================= ข้อปิดท้าย (ชุดเต็มและชุดกลาง, ไม่นับคะแนน) =================
  {
    id: 'E1',
    code: 'E1',
    section: 'closing_meta',
    title: 'ปัญหาที่หนักใจที่สุดตอนนี้ (เลือก 2)',
    hint: 'เลือกได้สูงสุด 2 ข้อ เพื่อเน้นคำแนะนำให้ตรงกับโจทย์ของคุณที่สุดค่ะ',
    type: 'multi',
    max: 2,
    options: [
      {
        id: 'e1_plan',
        label: 'ไม่มีคนวางแผนการตลาดภาพรวม แยกกันยิงรายแพลตฟอร์ม',
        short: 'ขาดคนวางแผนการตลาดภาพรวม',
        icon: 'layers'
      },
      {
        id: 'e1_signal',
        label: 'ตัวเลขในแพลตฟอร์มไม่ตรงกับยอดขายจริง ตัดสินใจปรับงบยาก',
        short: 'ตัวเลขในจอแอดไม่ตรงกับยอดขายจริง',
        icon: 'eye'
      },
      {
        id: 'e1_creative',
        label: 'คลิปล้าไว คอนเทนต์ใหม่ทำยอดไม่ได้ซ้ำๆ',
        short: 'คลิปล้าไว คอนเทนต์ใหม่ไม่ค่อยขาย',
        icon: 'video'
      },
      {
        id: 'e1_closing',
        label: 'แชทหรือลีดเข้าเยอะ แต่ปิดการขายจริงได้น้อย',
        short: 'ทักเยอะแต่ปิดการขายได้น้อย',
        icon: 'chat'
      },
      {
        id: 'e1_report',
        label: 'รู้ตัวเลขช้า ต้องคอยถามยอด ค่าแอด และเช็กสต็อกเอง',
        short: 'รู้ตัวเลขช้า ต้องเฝ้าและถามยอดเอง',
        icon: 'bell'
      }
    ]
  },
  {
    id: 'E2',
    code: 'E2',
    section: 'closing_meta',
    title: 'ถ้าเจอทีมที่ใช่ จะเริ่มได้เมื่อไร',
    type: 'single',
    options: [
      { id: 'e2_now', label: 'ภายในเดือนนี้', short: 'ภายในเดือนนี้', icon: 'rocket', timeTier: 'ready_3m' },
      { id: 'e2_1_3m', label: '1–3 เดือน', short: '1–3 เดือน', icon: 'calendar', timeTier: 'ready_3m' },
      { id: 'e2_unsure', label: 'ยังไม่แน่ใจ', short: 'ยังไม่แน่ใจ', icon: 'clock', timeTier: 'unsure' },
      { id: 'e2_score_only', label: 'แค่อยากรู้คะแนน', short: 'แค่อยากรู้คะแนน', icon: 'eye', timeTier: 'score_only' }
    ]
  }
];

export const QUESTION_BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));

// Report 4 — TikTok Shop Module Insights & Conditional LINE Invitation
export const TIKTOK_REPORT_COPY = {
  badge: 'Report 4 · ครีเอทีฟ (TikTok Shop)',
  title: 'คำแนะนำเจาะลึกแอด TikTok Shop ของคุณ',
  healthyNote: 'การแยกสินค้า สลับตะกร้า และเติมคลิปใหม่เข้าแคมเปญ TikTok ของคุณวางระบบไว้ดีแล้วค่ะ',
  lowMessages: {
    T4: 'GMV Max ที่ใส่สินค้ารวมกันทั้งร้าน มักเอางบไปลงตัวที่ขายง่ายแต่กำไรบาง แยกแคมเปญตามสินค้าจะคุมได้ว่างบไปลงตัวที่ทำกำไรจริง',
    T5: 'คลิปที่คนดูเยอะแต่ไม่มีคนซื้อ บ่อยครั้งไม่ได้แย่ที่คลิป แต่ปักสินค้าผิดตัว ลองสลับสินค้าในตะกร้าให้ตรงกับเรื่องในคลิปก่อนจะลบทิ้ง',
    T6: 'GMV Max ต้องมีคลิปใหม่ป้อนเข้าไปเรื่อยๆ ถ้าใช้ชุดเดิมนาน คนเห็นซ้ำจนต้นทุนต่อออเดอร์ค่อยๆ ขึ้น'
  },
  ctaText:
    'อยากให้ทีม TORI ช่วยตั้ง GMV Max แยกสินค้า สลับตะกร้า และวางรอบคลิปใหม่ให้ไหมคะ ทักทีมทาง LINE ได้เลยค่ะ',
  ctaBtnLabel: 'ทักทีมทาง LINE ให้ช่วยตั้งแอด TikTok'
};

// Single Case Study on Result Page (tailored by lowest facet, zero client names / zero exact private metrics / zero "นับเกิน")
export const CASE_STUDIES = {
  tracking: {
    badge: 'เคสจริงจากแบรนด์ขายผ่านแชทที่เราดูแล',
    title: 'เชื่อม Sales Signal Tracking ส่งยอดจริงกลับเข้าระบบ เลิกตัดสินแอดจากตัวเลขหน้าจอที่ไม่ตรงยอดขายจริง',
    text: 'ก่อนปรับระบบ แบรนด์ตัดสินใจเพิ่มและปิดแอดจากตัวเลขในจอแพลตฟอร์ม ซึ่งไม่ตรงกับยอดขายจริงเพราะยอดปิดในแชทและยอดปลายทางไม่ถูกนับครบ ทีม TORI จึงวาง Sales Signal Tracking ส่งยอดขายจริงกลับเข้าระบบทุกออเดอร์ ทำให้แพลตฟอร์มเรียนรู้ลักษณะคนซื้อจริง และมีสรุปยอดขาย ค่าแอด เงิน COD รอเข้า และสต็อกใกล้หมด เด้งเข้า LINE ผู้บริหารทุกเช้าค่ะ'
  },
  planning: {
    badge: 'เคสจริงจากแบรนด์หลายช่องทางที่เราดูแล',
    title: 'เปลี่ยนจากการแบ่งงบตามความคุ้นมือ เป็นแผนรายสัปดาห์ตามต้นทุนต่อออเดอร์จริง',
    text: 'เดิมแบรนด์แยกทีมยิง Facebook, TikTok และ Shopee ออกจากกันโดยไม่มีแผนรวม ทีม TORI เข้าไปเชื่อมรายงานสินค้าที่ขายได้และวัตถุประสงค์แคมเปญ คำนวณงบและจำนวนคอนเทนต์ย้อนจากเป้ารายเดือน พร้อมย้ายงบไปช่องทางที่ต้นทุนต่อออเดอร์คุ้มที่สุดทุกสัปดาห์ค่ะ'
  },
  creative: {
    badge: 'เคสจริงจากระบบหมุนครีเอทีฟที่เราดูแลทุกสัปดาห์',
    title: 'เลิกทำคลิปตามความรู้สึก เปลี่ยนมาใช้คำถามลูกค้าในแชท + รอบหมุน “เทส → ตัวชนะ → พัก → รวมดาว”',
    text: 'ทีม TORI แยกผลยอดขายตาม Hook เปิดคลิป ดึงคำถามที่ลูกค้าถามบ่อยจากรายงานแชทและโปรของคู่แข่งมาตั้งเป็นโจทย์คลิปรอบถัดไป ส่วนคลิปที่เคยชนะแล้วเริ่มล้าก็นำไปพักแล้วกลับมาทำแคมเปญรวมดาว ทำให้มีคลิปทำเงินหมุนเวียนต่อเนื่องโดยไม่ต้องเสี่ยงดวงใหม่ทุกรอบค่ะ'
  },
  closing: {
    badge: 'เคสจริงจากแบรนด์ที่อุดรูรั่วหลังลูกค้าทักแชท',
    title: 'วัด % ปิดการขายรายแอดมิน + บอทกลางคืน & ระบบตามแชท ดึงยอดกลับมาโดยไม่ต้องเพิ่มงบแอด',
    text: 'หลายแบรนด์เข้าใจว่าแอดไม่ดี แต่พอดูรายงานแชทลูกค้าพบว่าแชทช่วงดึกรอตอบตอนเช้าและคนที่ถามค้างไว้ไม่มีใครตาม ทีม TORI จึงวางรายงานวัด % ปิดการขายรายแอดมิน เสริมบอทรับช่วงกลางคืน ระบบตามแชทอัตโนมัติ และแยกแอดลูกค้าเก่าตามรอบซื้อซ้ำค่ะ'
  },
  reporting: {
    badge: 'เคสจริงจากระบบรายงานและเอเจนต์เฝ้าแอด 24 ชม.',
    title: 'ไม่ต้องรอลูกน้องสรุปสิ้นเดือน — แอดที่ระบบปรับ เงินรอเข้า และสต็อกใกล้หมด เด้งเข้า LINE ทุกเช้า',
    text: 'แทนที่จะปล่อยให้แอดกินงบฟรีช่วงตี 2 จนถึงเช้า หรือแอดขายดีแต่สินค้าหมดสต็อกโดยไม่รู้ตัว ทีม TORI ตั้งเอเจนต์เฝ้าปรับแอดตามกฎตลอด 24 ชม. พร้อมส่งแจ้งเตือนเข้า LINE ทุกเช้าครบทั้งยอดขาย ค่าแอด แอดที่ระบบปรับ เงิน COD รอเข้า และรายการสต็อกใกล้หมดค่ะ'
  }
};

export const AUDIT_DELIVERABLES = [
  {
    step: '01 · ตรวจความแม่นยำการวัดผล',
    title: 'เทียบตัวเลขในแพลตฟอร์มกับยอดขายจริงหลังบ้าน',
    desc: 'เช็กว่ายอดในแชท ยอดซื้อข้ามวัน หรือ Shopee/TikTok ตกหล่นตรงไหน และวางแนวทางเชื่อม Sales Signal Tracking ให้ตรงกับธุรกิจคุณค่ะ'
  },
  {
    step: '02 · ผ่าแผนงบและรอบครีเอทีฟ',
    title: 'เช็กสัดส่วนงบรายช่องทางและคลิปที่แบกยอดอยู่ตอนนี้',
    desc: 'ดูจากรายงานจริงว่างบกระจุกอยู่ในแอดที่ไม่ขายกี่เปอร์เซ็นต์ พร้อมชี้แนวทางจัดรอบ เทส → ตัวชนะ → พัก → รวมดาว ค่ะ'
  },
  {
    step: '03 · ชี้จุดรั่วในแชทและระบบแจ้งเตือน',
    title: 'สรุปลำดับแก้ 3 จุดแรกที่กู้คืนงบได้เร็วที่สุด',
    desc: 'เช็กจังหวะรับแชทกลางคืน การตามลูกค้าที่ยังไม่ซื้อ และออกแบบรายงานแจ้งเตือนเข้า LINE สำหรับผู้บริหารโดยเฉพาะค่ะ'
  }
];

export const FAQ_ITEMS = [
  {
    q: 'ทีมการตลาดของ TORI เหมาะกับธุรกิจขนาดไหนคะ?',
    a: 'ระบบวางแผนการตลาดภาพรวมและ Ads Automation ของเราออกแบบมาให้คุ้มค่าที่สุดสำหรับแบรนด์ที่มียอดขายต่อเนื่อง 500,000 บาท/เดือนขึ้นไป หรือใช้งบโฆษณารวมตั้งแต่ 50,000 – 100,000 บาท/เดือนขึ้นไป จนถึงระดับหลายแสนหรือหลักล้านบาทต่อเดือนค่ะ'
  },
  {
    q: 'ต่างจากคนรับกดยิงแอดรายแพลตฟอร์มหรือเอเจนซี่ทั่วไปอย่างไรคะ?',
    a: 'เราไม่ได้ดูแค่ค่าคลิกหรือตัวเลขบนหน้าจอแพลตฟอร์มค่ะ แต่เราวางแผนการตลาดภาพรวมจาก Sales Signal Tracking (ส่งยอดขายจริงกลับเข้า Meta) และรายงานหลัก 6 ตัว มีเอเจนต์เฝ้าแอด 24 ชม. ดูลึกถึง % ปิดการขายในแชท และส่งแจ้งเตือนยอดขาย ค่าแอด เงิน COD รอเข้า และสต็อกใกล้หมดเข้า LINE ทุกเช้าค่ะ'
  },
  {
    q: 'ตัวเลข “เงินแอดที่อาจรั่วต่อเดือน” คำนวณมาจากอะไรคะ?',
    a: 'คำนวณจากช่วงงบโฆษณาที่คุณตอบ คูณกับอัตรารั่วพื้นฐานของหมวดที่ได้คะแนนต่ำกว่าเกณฑ์และปรับตามช่องทางขายหลัก โดยใช้อัตราอ้างอิงจากข้อมูลจริงของแบรนด์ที่เราดูแล และจำกัดเพดานรวมไม่เกิน 45% ของงบเพื่อไม่ให้นับจุดรั่วซ้ำกันค่ะ'
  },
  {
    q: 'ถ้าต้องการขอประเมินละเอียดจากข้อมูลจริง ต้องเตรียมอะไรบ้างคะ?',
    a: 'ไม่ต้องส่งรหัสผ่านบัญชีใดๆ ค่ะ เพียงแอด LINE พร้อมส่งรหัสผลประเมิน TORI-XXX ทีมการตลาดจะนัดพูดคุยสั้นๆ เพื่อดูภาพรวมช่องทางขาย งบแอด และยอดขายจริงหลังบ้าน แล้วสรุปจุดที่ควรแก้เป็นลำดับแรกให้ชัดเจนค่ะ'
  }
];

export const PREFILL_PARAM_MAP = {
  s1: 'S1',
  s2: 'S2',
  s3: 'S3',
  s4: 'S4',
  s5: 'S5',
  q1: 'S3',
  q2: 'S4',
  q13: 'S1',
  q14: 'S2',
  q15: 'E2'
};

// ================= Route & Dynamic Question Flow Helpers =================

export function getRouteContext(answers = {}) {
  const s1Opt = QUESTION_BY_ID.S1.options.find((o) => (answers.S1 ?? []).includes(o.id));
  const s2Opt = QUESTION_BY_ID.S2.options.find((o) => (answers.S2 ?? []).includes(o.id));
  const s3Opts = QUESTION_BY_ID.S3.options.filter((o) => (answers.S3 ?? []).includes(o.id));
  const s4Opt = QUESTION_BY_ID.S4.options.find((o) => (answers.S4 ?? []).includes(o.id));

  const routeTier = s2Opt?.routeTier || 'full'; // default 'full' before S2 answered
  const roleType = s4Opt?.roleType || 'owner';
  const channelModules = s3Opts.map((o) => o.module);
  const isTrongThang = s3Opts.some((o) => Boolean(o.isTrongThang || String(o.label || '').includes('แชท')));
  const hasTiktok = channelModules.includes('tiktok');
  const t1PickedId = (answers.T1 ?? [])[0] || '';
  const usesGmvMax = t1PickedId === 't1_3' || t1PickedId === 't1_4';

  return {
    s1Opt,
    s2Opt,
    s3Opts,
    s4Opt,
    routeTier,
    roleType,
    channelModules,
    isTrongThang,
    hasTiktok,
    usesGmvMax,
    budgetMidpoint: s2Opt?.midpoint ?? 0
  };
}

export function getActiveQuestionsForFacet(facetId, ctx) {
  const { routeTier, roleType, channelModules, hasTiktok, usesGmvMax } = ctx;

  if (routeTier === 'short') {
    if (facetId === 'planning') {
      if (!hasTiktok) return [];
      const list = [];
      if (usesGmvMax) list.push(QUESTION_BY_ID.T4);
      list.push(QUESTION_BY_ID.T7);
      return list;
    }
    if (facetId === 'tracking') {
      const list = [QUESTION_BY_ID.C3];
      if (hasTiktok) list.push(QUESTION_BY_ID.T1, QUESTION_BY_ID.T2);
      return list;
    }
    if (facetId === 'creative') {
      const list = [QUESTION_BY_ID.C4];
      if (hasTiktok) list.push(QUESTION_BY_ID.T5, QUESTION_BY_ID.T6);
      return list;
    }
    if (facetId === 'closing') {
      return hasTiktok ? [QUESTION_BY_ID.T3] : [];
    }
    return [];
  }

  if (facetId === 'planning') {
    const list = [QUESTION_BY_ID.C1, QUESTION_BY_ID.C2, QUESTION_BY_ID.C6];
    if (hasTiktok && usesGmvMax) list.push(QUESTION_BY_ID.T4);
    if (hasTiktok) list.push(QUESTION_BY_ID.T7);
    return list;
  }

  if (facetId === 'tracking') {
    const list = [QUESTION_BY_ID.C3];
    if (routeTier === 'full') {
      if (channelModules.includes('chat')) list.push(QUESTION_BY_ID.M1, QUESTION_BY_ID.M2);
      if (channelModules.includes('shopee')) list.push(QUESTION_BY_ID.SH1, QUESTION_BY_ID.SH2);
    }
    if (hasTiktok) list.push(QUESTION_BY_ID.T1, QUESTION_BY_ID.T2);
    if (routeTier === 'full' && channelModules.includes('service')) {
      list.push(QUESTION_BY_ID.SV1);
    }
    return list;
  }

  if (facetId === 'creative') {
    const list = [QUESTION_BY_ID.C4, QUESTION_BY_ID.C5];
    if (hasTiktok) list.push(QUESTION_BY_ID.T5, QUESTION_BY_ID.T6);
    return list;
  }

  if (facetId === 'closing') {
    const list = [QUESTION_BY_ID.C7];
    if (routeTier === 'full') {
      if (channelModules.includes('chat')) list.push(QUESTION_BY_ID.M3, QUESTION_BY_ID.M4);
      if (channelModules.includes('shopee')) list.push(QUESTION_BY_ID.SH3);
    }
    if (hasTiktok) list.push(QUESTION_BY_ID.T3);
    if (routeTier === 'full' && channelModules.includes('service')) {
      list.push(QUESTION_BY_ID.SV2, QUESTION_BY_ID.SV3);
    }
    return list;
  }

  if (facetId === 'reporting') {
    if (routeTier !== 'full') return [];
    if (roleType === 'owner') return [QUESTION_BY_ID.O1, QUESTION_BY_ID.O2, QUESTION_BY_ID.O3];
    if (roleType === 'head') return [QUESTION_BY_ID.H1, QUESTION_BY_ID.H2, QUESTION_BY_ID.O3];
    return [];
  }

  return [];
}

export function getActiveFacets(answers = {}) {
  const ctx = getRouteContext(answers);
  return FACET_ORDER.map((fid) => ({
    id: fid,
    ...FACETS[fid],
    questions: getActiveQuestionsForFacet(fid, ctx)
  })).filter((f) => f.questions.some((q) => q.scored !== false));
}

// Interstitial pacing mode: 'midway_only' keeps 1 high-impact summary after Facet 2 and uses inline guide banners elsewhere
export const INTERSTITIAL_MODE = 'midway_only';

// Builds full ordered flow including Category Interstitial steps (`done_<facetId>`) and T4–T7 right after T3
export function visibleSteps(answers = {}) {
  const ctx = getRouteContext(answers);
  const steps = [
    QUESTION_BY_ID.S1,
    QUESTION_BY_ID.S2,
    QUESTION_BY_ID.S3,
    QUESTION_BY_ID.S4,
    QUESTION_BY_ID.S5
  ];

  const activeFacets = getActiveFacets(answers);
  activeFacets.forEach((f, idx) => {
    const regularQuestions = f.questions.filter((q) => !q.tiktokDeepDive);
    steps.push(...regularQuestions);

    // Place T4 (when T1 = GMV Max), T5, T6, T7 immediately after T3 in the closing block
    if (f.id === 'closing' && ctx.hasTiktok) {
      if (ctx.usesGmvMax) {
        steps.push(QUESTION_BY_ID.T4);
      }
      steps.push(QUESTION_BY_ID.T5, QUESTION_BY_ID.T6, QUESTION_BY_ID.T7);
    }

    const shouldInsertInterstitial =
      ctx.routeTier !== 'short' &&
      (INTERSTITIAL_MODE === 'every_facet' ||
        (INTERSTITIAL_MODE === 'midway_only' && idx === 1));

    if (shouldInsertInterstitial) {
      const nextFacet = activeFacets[idx + 1] || null;
      const remainingFacets = activeFacets.length - idx - 1;
      steps.push({
        id: `done_${f.id}`,
        type: 'interstitial',
        facetId: f.id,
        facetIndex: idx + 1,
        totalFacets: activeFacets.length,
        nextFacetName: nextFacet?.name || null,
        remainingFacets
      });
    }
  });

  if (ctx.routeTier !== 'short') {
    steps.push(QUESTION_BY_ID.E1, QUESTION_BY_ID.E2);
  }

  return steps;
}

// Inline 1-line consultant guide banner shown only at natural section transitions & final question
export function getQuestionGuideNote(question, answers = {}) {
  if (!question || question.type === 'interstitial') return null;
  const qs = realQuestions(answers);
  const idx = qs.findIndex((item) => item.id === question.id);
  if (idx < 0) return null;

  if (idx === qs.length - 1) {
    return 'ข้อสุดท้ายแล้วค่ะ ตอบข้อนี้แล้วดูกราฟผลวิเคราะห์ได้เลย';
  }

  if (question.id === 'S1') {
    return 'เริ่มจากข้อมูลพื้นฐาน 5 ข้อสั้นๆ เพื่อปรับชุดคำถามให้ตรงกับธุรกิจของคุณค่ะ';
  }

  if (question.facet) {
    const prevQ = idx > 0 ? qs[idx - 1] : null;
    if (!prevQ || prevQ.facet !== question.facet) {
      const guideByFacet = {
        planning: 'เริ่มหมวดแผนการตลาด · ดูวิธีแปลงเป้ายอดขายเป็นงบและคอนเทนต์ค่ะ',
        tracking: 'หมวดการวัดผล · เช็กว่าตัวเลขบนจอแอดตรงกับยอดขายจริงแค่ไหนค่ะ',
        creative: 'เกินครึ่งทางแล้วค่ะ ต่อด้วยหมวดครีเอทีฟและรอบหมุนคลิปที่ขายได้',
        closing: 'หมวดปิดการขาย · เช็กจุดที่ลูกค้าทักแล้วอาจหลุดกลางทางค่ะ',
        reporting: 'หมวดสุดท้าย · ระบบรายงานและแจ้งเตือนตัวเลขสำคัญรายวันค่ะ'
      };
      return guideByFacet[question.facet] || null;
    }
  }

  return null;
}

export function visibleQuestions(answers = {}) {
  return visibleSteps(answers);
}

export function realQuestions(answers = {}) {
  return visibleSteps(answers).filter((s) => s.type !== 'interstitial');
}

export function isAllAnswered(answers = {}) {
  const qs = realQuestions(answers);
  return qs.length > 0 && qs.every((q) => q.optional || (answers[q.id] ?? []).length > 0);
}

export function getPickedOptions(answers = {}, questionId) {
  const q = QUESTION_BY_ID[questionId];
  if (!q) return [];
  return (answers[questionId] ?? [])
    .map((optId) => q.options.find((o) => o.id === optId))
    .filter(Boolean);
}

export function formatPickedText(answers = {}, questionId) {
  return getPickedOptions(answers, questionId)
    .map((o) => o.short ?? o.label)
    .join(' + ');
}

export function formatPickedFullLabel(answers = {}, questionId, separator = ', ') {
  return getPickedOptions(answers, questionId)
    .map((o) => o.label)
    .join(separator);
}

export function buildAnswersLabelMap(answers = {}) {
  const out = {};
  for (const q of realQuestions(answers)) {
    const text = formatPickedFullLabel(answers, q.id, ', ');
    if (text) {
      out[q.code || q.id] = text;
    }
  }
  return out;
}

// ================= Leak Scoring Policy v1 =================

export function getScoreSemanticColor(score) {
  if (score < 50) return '#D92D20';
  if (score < 70) return '#E9A100';
  return '#12A150';
}

export function getRiskLevel(score) {
  if (score < 50) return { level: 'สูง', label: 'ความเสี่ยงสูง', color: '#D92D20', bg: '#FEF3F2' };
  if (score < 70) return { level: 'กลาง', label: 'ความเสี่ยงกลาง', color: '#B57600', bg: '#FFF8E6' };
  return { level: 'ต่ำ', label: 'หมวดนี้ทำได้ดี', color: '#12A150', bg: '#ECFDF3' };
}

function roundToThousand(n) {
  return Math.round(n / 1000) * 1000;
}

export function formatBahtRange(low, high) {
  if (low === high) return `฿${high.toLocaleString('th-TH')}`;
  return `฿${low.toLocaleString('th-TH')}–${high.toLocaleString('th-TH')}`;
}

export function getEffectiveMultipliers(answers = {}) {
  const pickedIds = answers.S3 ?? [];
  const chosen = pickedIds.map((id) => CHANNEL_MULTIPLIERS[id]).filter(Boolean);
  if (chosen.length === 0) {
    return { tracking: 1.0, creative: 1.0, reporting: 1.0 };
  }
  return {
    tracking: Math.max(...chosen.map((c) => c.tracking)),
    creative: Math.max(...chosen.map((c) => c.creative)),
    reporting: Math.max(...chosen.map((c) => c.reporting))
  };
}

export function computeSingleFacetLeak(facetId, facetScore, answers = {}) {
  const ctx = getRouteContext(answers);
  const f = FACETS[facetId];
  if (!f) return null;

  const risk = getRiskLevel(facetScore);
  if (ctx.routeTier === 'short' || ctx.budgetMidpoint <= 0) {
    return { monetized: false, showBaht: false, risk };
  }

  if (!f.monetized) {
    return { monetized: false, showBaht: false, risk };
  }

  if (facetScore >= 70) {
    return {
      monetized: true,
      showBaht: false,
      lowRate: 0,
      highRate: 0,
      lowBaht: 0,
      highBaht: 0,
      risk
    };
  }

  const scoreFactor = facetScore < 50 ? 1.0 : 0.5;
  const mults = getEffectiveMultipliers(answers);
  const chMult = mults[facetId] ?? 1.0;

  const lowRate = f.baseLow * scoreFactor * chMult;
  const highRate = f.baseHigh * scoreFactor * chMult;
  const lowBaht = roundToThousand(ctx.budgetMidpoint * lowRate);
  const highBaht = roundToThousand(ctx.budgetMidpoint * highRate);

  return {
    monetized: true,
    showBaht: highBaht > 0,
    lowRate,
    highRate,
    lowBaht,
    highBaht,
    rangeText: formatBahtRange(lowBaht, highBaht),
    reason: f.leakReason,
    risk
  };
}

export function computeTotalLeakPolicy(facetScores = [], answers = {}) {
  const ctx = getRouteContext(answers);
  if (ctx.routeTier === 'short' || ctx.budgetMidpoint <= 0) {
    return {
      showMoneySection: false,
      allHealthy: false,
      items: [],
      riskBadges: []
    };
  }

  const allHealthy = facetScores.every((s) => s.value >= 70);
  const items = [];
  const riskBadges = [];
  let sumLowRate = 0;
  let sumHighRate = 0;

  for (const s of facetScores) {
    const leak = computeSingleFacetLeak(s.id, s.value, answers);
    if (!leak) continue;
    if (FACETS[s.id].monetized) {
      if (leak.showBaht) {
        sumLowRate += leak.lowRate;
        sumHighRate += leak.highRate;
        items.push({
          id: s.id,
          name: s.name,
          shortName: s.shortName,
          score: s.value,
          color: getScoreSemanticColor(s.value),
          lowRate: leak.lowRate,
          highRate: leak.highRate,
          lowBaht: leak.lowBaht,
          highBaht: leak.highBaht,
          rangeText: leak.rangeText,
          reason: leak.reason
        });
      }
    } else {
      riskBadges.push({
        id: s.id,
        name: s.name,
        score: s.value,
        ...leak.risk
      });
    }
  }

  // Sort monetized leak items from largest leak to smallest
  items.sort((a, b) => b.highBaht - a.highBaht);

  const hitCapLow = sumLowRate > 0.45;
  const hitCapHigh = sumHighRate > 0.45;
  const hitCap = hitCapLow || hitCapHigh;
  const cappedLowRate = Math.min(sumLowRate, 0.45);
  const cappedHighRate = Math.min(sumHighRate, 0.45);

  const totalLowBaht = roundToThousand(ctx.budgetMidpoint * cappedLowRate);
  const totalHighBaht = roundToThousand(ctx.budgetMidpoint * cappedHighRate);

  return {
    showMoneySection: true,
    allHealthy,
    hasMonetizedLeak: items.length > 0,
    budgetMidpoint: ctx.budgetMidpoint,
    sumLowRate,
    sumHighRate,
    cappedLowRate,
    cappedHighRate,
    hitCap,
    bothHitCap: hitCapLow && hitCapHigh,
    totalLowBaht,
    totalHighBaht,
    totalRangeText: items.length > 0 ? formatBahtRange(totalLowBaht, totalHighBaht) : null,
    items,
    riskBadges
  };
}

// ================= Secret Lead Grading & Queue (Section 3.3 & 3.4) =================

export function computeSecretGrade(answers = {}) {
  const ctx = getRouteContext(answers);
  const e2Opt = getPickedOptions(answers, 'E2')[0];

  const isAgency = Boolean(ctx.s4Opt?.isAgency);
  const isDecisionMaker = Boolean(ctx.s4Opt?.isDecisionMaker); // owner OR head
  const is500kPlus = Boolean(ctx.s1Opt?.is500kPlus);
  const is100kPlus = Boolean(ctx.s2Opt?.is100kPlus);
  const timeTier = e2Opt?.timeTier ?? 'unsure';
  const isTrongThang = ctx.isTrongThang;

  // F: ตอบว่าแค่อยากรู้คะแนน หรือเป็นเอเจนซี่ / ฟรีแลนซ์
  if (isAgency || timeTier === 'score_only') {
    return {
      grade: 'F',
      gradeLabel: 'F',
      isTrongThang: false,
      isDirectPhoneEligible: false,
      isPriorityAB: false,
      queueRank: 6,
      followUp: 'คิว 6 · ไม่โทร ให้ LINE OA ส่งเนื้อหาตามรอบ (แค่อยากรู้คะแนน / เอเจนซี่-ฟรีแลนซ์)'
    };
  }

  // D: ชุดสั้น (งบต่ำกว่า 50,000 / ยังไม่ยิง / แค่กดโปรโมทโพสต์)
  if (ctx.routeTier === 'short') {
    return {
      grade: 'D',
      gradeLabel: 'D',
      isTrongThang,
      isDirectPhoneEligible: false,
      isPriorityAB: false,
      queueRank: 6,
      followUp: 'คิว 6 · ไม่โทร ให้ LINE OA ส่งเนื้อหาความรู้ตามรอบ (งบต่ำกว่า 50,000)'
    };
  }

  // A: งบแอด 100,000 ขึ้นไป (ไม่ดูยอดขาย) + เจ้าของ/ผู้บริหาร หรือหัวหน้าการตลาด + เริ่มได้ภายในเดือนนี้ หรือ 1–3 เดือน
  if (is100kPlus && isDecisionMaker && timeTier === 'ready_3m') {
    if (isTrongThang) {
      return {
        grade: 'A',
        gradeLabel: 'A-ตรงทาง',
        isTrongThang: true,
        isDirectPhoneEligible: true,
        isPriorityAB: true,
        queueRank: 1,
        followUp: 'คิว 1 · โทรภายในวันเดียวกัน (เห็นเบอร์โทรตรงในหน้าผลแล้ว ถ้าโทรมาก่อนคุยได้เลย)'
      };
    }
    return {
      grade: 'A',
      gradeLabel: 'A',
      isTrongThang: false,
      isDirectPhoneEligible: false,
      isPriorityAB: true,
      queueRank: 2,
      followUp: 'คิว 2 · โทรภายในวันเดียวกัน เปิดด้วยเรื่องแผนการตลาดภาพรวม และ CPAS หรือ GMV Max'
    };
  }

  // B: งบแอด 100,000 ขึ้นไป (ไม่ดูยอดขาย) แต่คนตอบเป็นทีมการตลาด/แอดมิน หรือตอบ "ยังไม่แน่ใจ"
  if (is100kPlus) {
    if (isTrongThang) {
      return {
        grade: 'B',
        gradeLabel: 'B-ตรงทาง',
        isTrongThang: true,
        isDirectPhoneEligible: false,
        isPriorityAB: true,
        queueRank: 3,
        followUp: 'คิว 3 · โทรภายใน 1–2 วัน (ชวนประเมินข้อมูลจริงร่วมกับผู้มีอำนาจตัดสินใจ)'
      };
    }
    return {
      grade: 'B',
      gradeLabel: 'B',
      isTrongThang: false,
      isDirectPhoneEligible: false,
      isPriorityAB: true,
      queueRank: 4,
      followUp: 'คิว 4 · โทรเมื่อเคลียร์คิวบนแล้ว เปิดด้วยเรื่องแผนภาพรวมและช่องทางหลักของลูกค้า'
    };
  }

  // C: งบแอด 50,000–100,000 (ชุดกลาง)
  if (isTrongThang) {
    return {
      grade: 'C',
      gradeLabel: 'C-ตรงทาง',
      isTrongThang: true,
      isDirectPhoneEligible: false,
      isPriorityAB: false,
      queueRank: 5,
      followUp: 'คิว 5 · ส่ง LINE ชวนนัดประเมินเมื่อพร้อมขยายงบ'
    };
  }

  return {
    grade: 'C',
    gradeLabel: 'C',
    isTrongThang: false,
    isDirectPhoneEligible: false,
    isPriorityAB: false,
    queueRank: 6,
    followUp: 'คิว 6 · ไม่โทร ให้ LINE OA ส่งเนื้อหาตามรอบ'
  };
}

// ================= Full Assessment & Potential Score Computation =================

export function buildAllAnswersSummary(answers = {}) {
  return realQuestions(answers).map((q, idx) => ({
    no: idx + 1,
    id: q.id,
    code: q.code || q.id,
    question: q.title,
    answer: formatPickedText(answers, q.id) || '-'
  }));
}

export function computeAssessment(answers = {}) {
  const ctx = getRouteContext(answers);
  const activeFacets = getActiveFacets(answers);
  const allCompleteNow = isAllAnswered(answers);

  // Gather answered scored questions (exclude unscored items such as T7)
  const answeredScoredItems = [];
  const scores = activeFacets.map((f) => {
    let sum = 0;
    let count = 0;
    let lowestReasonInFacet = null;
    let lowestQScoreInFacet = 999;
    const lowAnswers = [];
    const strongAnswers = [];

    for (const q of f.questions) {
      if (q.scored === false) continue;
      const opt = getPickedOptions(answers, q.id)[0];
      if (!opt && q.tiktokDeepDive && !allCompleteNow) {
        continue;
      }
      const scoredOpts = q.options.filter((o) => typeof o.score === 'number');
      const maxScore = scoredOpts.length > 0 ? Math.max(...scoredOpts.map((o) => o.score)) : 100;
      const minScore = scoredOpts.length > 0 ? Math.min(...scoredOpts.map((o) => o.score)) : 20;
      const val = opt?.score ?? minScore;
      sum += val;
      count += 1;
      answeredScoredItems.push({ qId: q.id, facetId: f.id, score: val, maxScore });

      if (opt) {
        if (val < 70) {
          lowAnswers.push({
            qId: q.id,
            questionTitle: q.title,
            pickedLabel: opt.label,
            reason: opt.callHint || null,
            score: val
          });
        } else if (val >= 95) {
          strongAnswers.push({
            qId: q.id,
            questionTitle: q.title,
            pickedLabel: opt.label
          });
        }
      }

      if (val < lowestQScoreInFacet) {
        lowestQScoreInFacet = val;
        lowestReasonInFacet = opt?.callHint || opt?.label || null;
      }
    }

    lowAnswers.sort((a, b) => a.score - b.score);

    const value = count > 0 ? Math.round(sum / count) : 0;
    return {
      id: f.id,
      name: f.name,
      shortName: f.shortName,
      monetized: f.monetized,
      value,
      color: getScoreSemanticColor(value),
      lowestReason: lowestReasonInFacet,
      lowAnswers,
      strongAnswers,
      leakCard: f.leakCard
    };
  });

  const sortedScoresAsc = [...scores].sort((a, b) => a.value - b.value);
  const total =
    scores.length > 0 ? Math.round(scores.reduce((acc, s) => acc + s.value, 0) / scores.length) : 0;

  // Potential Score (Section 3.2): เปลี่ยน 3 ข้อที่ต่ำสุดเป็นคะแนนเต็มของข้อนั้น แล้วคิดคะแนนรวมใหม่ ไม่เกิน 94
  const upgradedMap = new Map();
  [...answeredScoredItems]
    .sort((a, b) => a.score - b.score || b.maxScore - b.score - (a.maxScore - a.score))
    .slice(0, 3)
    .forEach((item) => upgradedMap.set(item.qId, item.maxScore));

  const potentialFacetValues = activeFacets.map((f) => {
    let sum = 0;
    let count = 0;
    for (const q of f.questions) {
      if (q.scored === false) continue;
      const opt = getPickedOptions(answers, q.id)[0];
      if (!opt && q.tiktokDeepDive && !allCompleteNow) continue;
      const scoredOpts = q.options.filter((o) => typeof o.score === 'number');
      const minScore = scoredOpts.length > 0 ? Math.min(...scoredOpts.map((o) => o.score)) : 20;
      const orig = opt?.score ?? minScore;
      sum += upgradedMap.has(q.id) ? upgradedMap.get(q.id) : orig;
      count += 1;
    }
    return count > 0 ? Math.round(sum / count) : 0;
  });

  const rawPotential =
    potentialFacetValues.length > 0
      ? Math.round(potentialFacetValues.reduce((a, b) => a + b, 0) / potentialFacetValues.length)
      : total;
  const potentialScore = Math.max(total, Math.min(94, rawPotential));

  const tier = SCORE_TIERS.find((t) => total >= t.min) ?? SCORE_TIERS[SCORE_TIERS.length - 1];
  const lowestFacet = sortedScoresAsc[0] || null;
  const secondLowestFacet = sortedScoresAsc[1] || null;
  const leakCardsToShow = sortedScoresAsc.filter((s) => s.value < 70);

  const leakPolicy = computeTotalLeakPolicy(scores, answers);
  const gradeInfo = computeSecretGrade(answers);

  const lowestCodeMap = {
    planning: 'PL',
    tracking: 'TR',
    creative: 'CR',
    closing: 'CL',
    reporting: 'RP'
  };
  const suffix = lowestFacet ? lowestCodeMap[lowestFacet.id] || 'MK' : 'MK';
  const code = `TORI-${gradeInfo.grade}${total}-${suffix}`;

  const painPoints = formatPickedText(answers, 'E1');
  const callNoteReason = lowestFacet?.lowestReason
    ? `ด้าน${lowestFacet.name}ได้ ${lowestFacet.value}/100 เพราะ${lowestFacet.lowestReason}`
    : lowestFacet
      ? `ด้าน${lowestFacet.name}ได้ ${lowestFacet.value}/100`
      : '';

  let tiktokReport = null;
  if (ctx.hasTiktok) {
    const checkIds = ctx.usesGmvMax ? ['T4', 'T5', 'T6'] : ['T5', 'T6'];
    const lowItems = [];
    for (const qId of checkIds) {
      const pickedOpt = getPickedOptions(answers, qId)[0];
      if (pickedOpt && Number(pickedOpt.level) <= 2) {
        lowItems.push({
          id: qId,
          questionTitle: QUESTION_BY_ID[qId]?.title || qId,
          pickedLabel: pickedOpt.label,
          level: pickedOpt.level,
          message: TIKTOK_REPORT_COPY.lowMessages[qId]
        });
      }
    }
    const t7Opt = getPickedOptions(answers, 'T7')[0] || null;
    const tiktokHelp = t7Opt?.tiktokHelp || null;
    const ctaOnTop = t7Opt?.id === 't7_1' || t7Opt?.id === 't7_2';
    tiktokReport = {
      enabled: true,
      usesGmvMax: ctx.usesGmvMax,
      lowItems,
      t7Id: t7Opt?.id || null,
      t7Label: t7Opt?.label || '',
      tiktokHelp,
      ctaOnTop
    };
  }

  return {
    routeTier: ctx.routeTier,
    roleType: ctx.roleType,
    scores,
    sortedScoresAsc,
    total,
    potentialScore,
    tier,
    lowestFacet,
    secondLowestFacet,
    leakCardsToShow,
    leakPolicy,
    tiktokReport,
    tiktokHelp: tiktokReport?.tiktokHelp || null,
    ...gradeInfo,
    code,
    archetypeName: lowestFacet ? `จุดรั่วหลัก: ${lowestFacet.name}` : tier.name,
    channel: formatPickedText(answers, 'S3'),
    role: formatPickedText(answers, 'S4'),
    whoPlans: formatPickedText(answers, 'S5'),
    monthlyRevenue: formatPickedText(answers, 'S1'),
    adBudget: formatPickedText(answers, 'S2'),
    painPoints,
    timeline: formatPickedText(answers, 'E2'),
    callNoteReason
  };
}
