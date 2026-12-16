/**
 * ============================================================================
 * ไฟล์ตั้งค่ากลางหน้าเซลเพจ TORI (https://check.digisthub.com)
 * เก็บไว้ที่เดียวกับไฟล์แก้แบบประเมิน (src/quizData.js) เพื่อให้ทีมแก้ข้อความ ลิงก์ และเปิด-ปิดส่วนต่างๆ ได้เองโดยไม่ต้องแก้โค้ด
 *
 * วิธีแก้ค่าต่างๆ (แก้เฉพาะข้อความในเครื่องหมาย '...' แล้วบันทึกไฟล์):
 * 1. switches (สวิตช์เปิด-ปิด):
 *    - round1PreviewOnly : true = แสดงเฉพาะจอแรก + เรื่องที่ 1 (สำหรับส่งตรวจรอบแรก), false = แสดงครบทั้งหน้า
 *    - showHeroVideo     : false = แสดงกราฟ 2 เส้นแทนระหว่างรอคลิป, true = แสดงวิดีโอ 60 วินาทีในจอแรก
 *    - showInteractiveChecks : true = เปิดช่องกรอกคำนวณเองในเรื่องที่ 1 และเรื่องที่ 3, false = ซ่อนช่องกรอก
 *    - showRealReportsSection : false = ซ่อนส่วนที่ 7 (ตัวอย่างรายงานจริง 3 ภาพ), true = เปิดแสดงเมื่อใส่ภาพจริงที่ปิดชื่อแบรนด์แล้ว
 *    - noindex           : true = ตั้ง noindex ช่วงทดลองไม่ให้ Google เก็บหน้า, false = เอาออกเมื่อได้รับอนุมัติขึ้นเว็บจริง
 * 2. links & tracking (ลิงก์และการวัดผล):
 *    - quizBaseUrl       : ลิงก์ปลายทางของปุ่มหลักทุกปุ่ม (ส่งต่อ UTM + fbclid + ref=salespage อัตโนมัติ)
 *    - lineUrl           : ลิงก์ปุ่มรองปรึกษาทีมทาง LINE (@torimkt)
 *    - metaPixelId       : รหัส Meta Pixel ตัวเดียวกับหน้าแบบประเมิน
 * 3. seo                 : หัวข้อแท็บเบราว์เซอร์ (title), คำอธิบาย (description) และภาพตอนแชร์ลิงก์ (ogImage 1200x630)
 * 4. hero                : ข้อความและวิดีโอในจอแรก (โลโก้ > หัวข้อ > ข้อความ > ปุ่ม > วิดีโอ/กราฟ 2 เส้น)
 * 5. stories             : เนื้อหาเรื่องที่ 1 ถึง 4 (คำถาม, ภาพประกอบ + alt ภาษาไทย, กราฟ, สอน, ลองเช็ก, ที่ TORI ทำ)
 * 6. resultPreview       : ส่วนที่ 5.5 (ทำแบบประเมินแล้วได้อะไร + ตัวเลขตัวอย่างหน้าผลประเมิน)
 * 7. scopeSection        : ส่วนที่ 6 (งานที่ TORI ดูแลให้ 8 ข้อ)
 * 8. realReportsSection  : ส่วนที่ 7 (พื้นที่ใส่ภาพรายงานจริง 3 ภาพ — ห้ามใช้ภาพ AI)
 * 9. closingSection      : ส่วนที่ 8 (หัวข้อปิดหน้า, FAQ กดเปิด-ปิดได้, และส่วนท้ายหน้า /privacy, /terms)
 * ============================================================================
 */

export const SALESPAGE_CONFIG = {
  switches: {
    round1PreviewOnly: false,
    showHeroVideo: false,
    showInteractiveChecks: true,
    showRealReportsSection: false,
    noindex: false
  },

  links: {
    quizBaseUrl: 'https://score.digisthub.com/',
    refValue: 'salespage',
    passthroughParams: [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'utm_id',
      'fbclid'
    ],
    lineUrl: 'https://line.me/R/ti/p/@torimkt',
    lineHandle: '@torimkt',
    privacyUrl: '/privacy',
    termsUrl: '/terms'
  },

  tracking: {
    metaPixelId: '29305279219130150',
    cookieDomain: '.digisthub.com',
    cookieNoticeText:
      'เว็บไซต์นี้ใช้คุกกี้และ Meta Pixel เพื่อวัดผลและปรับโฆษณาบน Facebook และ Instagram',
    cookieAcceptLabel: 'รับทราบ'
  },

  seo: {
    title: 'TORI by Digist Hub — 4 เรื่องที่ควรเช็กก่อนปรับงบแอด',
    description:
      'AI ช่วยเฝ้าแอดได้แล้ว แต่ตัวเลขที่คุณใช้ตัดสินใจครบหรือยัง สรุป 4 เรื่องที่ทีม TORI ตรวจก่อนปรับงบแอด พร้อมแบบประเมินระบบแอดฟรี ไม่ถึง 5 นาที',
    ogImage: '/img/salespage/og-tori-check-1200x630.webp'
  },

  brand: {
    logoUrl: 'https://score.digisthub.com/img/tori-logo.webp',
    logoFallbackUrl: '/img/tori-logo.webp',
    logoAlt: 'โลโก้ TORI by Digist Hub',
    logoHeaderLabel: 'TORI by Digist Hub',
    companyLegalName: 'บริษัท ดิจิสท์ ฮับ จำกัด'
  },

  commonLabels: {
    primaryCta: 'ประเมินระบบแอดของฉันฟรี',
    stickyCta: 'ประเมินระบบแอดของฉันฟรี',
    calcMicroCta: 'เช็กต่อให้ครบทั้ง 5 ด้านในแบบประเมินฟรี →',
    graphDisclaimer: 'ตัวอย่างสมมติเพื่ออธิบาย',
    teachHeading: 'สิ่งที่มักเกิดขึ้น',
    checkHeading: 'ลองเช็กธุรกิจของคุณ',
    toriDoesHeading: 'ที่ TORI ทำ',
    localCalcPrivacyNote: 'คำนวณในเครื่อง ไม่เก็บข้อมูล',
    salesSignalTerm: 'Sales Signal Tracking',
    salesSignalFirstExplain: 'ส่งยอดขายจริงกลับเข้า Meta เพื่อบอกว่าเราต้องการลูกค้าแบบไหน'
  },

  // [ส่วนที่ 1: เปิดหน้า] เรียงลำดับ: โลโก้ > หัวข้อ > ข้อความ > ปุ่ม > วิดีโอ
  hero: {
    headline: 'AI ช่วยเฝ้าแอดได้แล้ว แต่ตัวเลขที่คุณใช้ตัดสินใจ ครบหรือยัง',
    subtext: '4 เรื่องที่ทีมเราตรวจก่อนปรับงบแอด ใช้เช็กธุรกิจของคุณได้เลย',
    ctaLabel: 'ประเมินระบบแอดของฉันฟรี',
    underCta: 'ใช้เวลาไม่ถึง 5 นาที ไม่ต้องเชื่อมบัญชีแอด เห็นผลทันที',
    video: {
      src: '/video/tori-salespage-intro.mp4',
      poster: '/img/salespage/story1-chat-slip.webp',
      topPromptBar: 'เปิดเสียงฟังสรุป 1 นาที (มีซับไทยตลอดคลิป)',
      unmuteButtonLabel: 'เปิดเสียงฟัง 1 นาที',
      muteButtonLabel: 'ปิดเสียง',
      subtitles: [
        { start: 0, end: 9, text: 'ตอนนี้ AI ช่วยเฝ้าแอดและปิดแอดที่ไม่คุ้มให้เราได้แล้วนะคะ' },
        {
          start: 9,
          end: 20,
          text: 'แต่ก่อนจะให้ AI ตัดสินใจ มีเรื่องหนึ่งที่ต้องเช็กก่อน คือตัวเลขที่มันเห็น ครบหรือยัง'
        },
        {
          start: 20,
          end: 33,
          text: 'เช่น ลูกค้าทักวันนี้ แต่โอนพรุ่งนี้ หรือปิดการขายในแชต ยอดพวกนี้อาจไม่ถูกนับกลับไปที่แอด'
        },
        { start: 33, end: 40, text: 'แอดที่ดูเหมือนไม่คุ้ม อาจกำลังขายได้อยู่ก็ได้ค่ะ' },
        {
          start: 40,
          end: 51,
          text: 'เวลาทีม TORI ดูแลแบรนด์ เราเลยตรวจ 4 เรื่องก่อนปรับงบ คือ ยอดที่นับ คลิปที่ขาย แชตที่ปิด และแผนงบของแต่ละช่องทาง'
        },
        {
          start: 51,
          end: 60,
          text: 'ในหน้านี้เราสรุปวิธีเช็กทั้ง 4 เรื่องไว้ให้แล้ว หรือจะทำแบบประเมินฟรีก่อนก็ได้ค่ะ ใช้เวลาไม่ถึง 5 นาที'
        }
      ]
    },
    fallbackGraph: {
      title: 'เทียบตัวเลขที่ระบบแอดเห็น กับยอดขายจริงหลังบ้าน',
      realLineLabel: 'ยอดขายจริง',
      adLineLabel: 'ยอดบนจอแอด',
      gapCalloutLabel: 'ยอดในแชต / โอนข้ามวัน ไม่ถูกนับกลับ',
      xStartLabel: 'วันที่ 1',
      xMidLabel: 'วันที่ 4',
      xEndLabel: 'วันที่ 7'
    }
  },

  // เรื่องที่ 1–4 ใช้โครงเดียวกัน: คำถาม > ภาพเล็กประกอบ > กราฟ > สอนไม่เกิน 3 บรรทัด > ลองเช็ก > ที่ TORI ทำ
  stories: [
    {
      id: 'story1',
      numberLabel: 'เรื่องที่ 1 · ด้านการวัดผล',
      question: 'ROAS บนจอ นับยอดครบไหม',
      image: {
        src: '/img/salespage/story1-chat-slip.webp',
        alt: 'มือผู้หญิงไทยถือสมาร์ตโฟนเปิดดูแชตลูกค้าและสลิปโอนเงินในโฮมออฟฟิศแสงธรรมชาติ'
      },
      graph: {
        type: 'order_dots',
        adBoxTitle: 'ระบบแอด',
        adBoxSub: 'นับได้บางส่วน',
        realBoxTitle: 'ออเดอร์หลังบ้าน',
        realBoxSub: 'ยอดขายจริงทั้งหมด',
        lanes: [
          { id: 'l1', label: 'ซื้อทันทีหน้าเพจ', counted: true },
          { id: 'l2', label: 'ทักแชตและโอนในวันเดียว', counted: true },
          { id: 'l3', label: 'ปิดในแชต · โอนข้ามวัน', counted: false },
          { id: 'l4', label: 'ทักจากแอด · สั่งต่อใน LINE', counted: false },
          { id: 'l5', label: 'กดแอดแล้วซื้อทันที', counted: true }
        ],
        legendCounted: 'ส่งกลับถึงระบบแอด',
        legendMissed: 'หยุดกลางทาง แอดมองไม่เห็น'
      },
      teach:
        'ลูกค้าที่ปิดในแชต โอนข้ามวัน หรือสั่งผ่านช่องทางอื่น อาจไม่ถูกนับกลับไปที่แอด ตัวเลขบนจอจึงอาจต่ำกว่าความจริง',
      teachHighlight: 'ตัวเลขบนจอจึงอาจต่ำกว่าความจริง',
      checkPrompt: 'เทียบออเดอร์ 7 วันในระบบแอดกับหลังบ้าน ตรงกันไหม',
      interactiveCheck: {
        type: 'missing_orders',
        adInputLabel: 'ออเดอร์ในระบบแอด',
        adPlaceholder: 'เช่น 28',
        realInputLabel: 'ออเดอร์หลังบ้าน',
        realPlaceholder: 'เช่น 40',
        resultPrefix: 'ยอดที่แอดมองไม่เห็น',
        noGapNote: 'ตัวเลขในระบบแอดเท่ากับหรือสูงกว่าหลังบ้าน (ลองเช็กการนับซ้ำระหว่างแคมเปญเพิ่มเติม)'
      },
      toriDoes: {
        useSalesSignalFirstExplain: true,
        textAfterTerm: 'ส่งยอดขายจริงกลับเข้า Meta ให้ระบบเรียนรู้จากคนที่ซื้อ ไม่ใช่แค่คนที่ทัก'
      }
    },
    {
      id: 'story2',
      numberLabel: 'เรื่องที่ 2 · ด้านครีเอทีฟ',
      question: 'คลิปที่ขายได้ ขายเพราะอะไร',
      image: {
        src: '/img/salespage/story2-filming-setup.webp',
        alt: 'มุมถ่ายคลิปสินค้าของร้านค้าออนไลน์ไทยบนโต๊ะสีขาวพร้อมขาตั้งมือถือและไฟวงแหวนในแสงธรรมชาติ'
      },
      graph: {
        type: 'clip_rank_swap',
        viewLabel: 'เรียงตามยอดวิว',
        salesLabel: 'เรียงตามยอดขายจริง',
        clips: [
          { id: 'c1', name: 'คลิป A · เปิดด้วยคำถามลูกค้า', viewRank: 3, salesRank: 1, highlight: true },
          { id: 'c2', name: 'คลิป B · เปิดด้วยวิธีแก้ปัญหา', viewRank: 2, salesRank: 2, highlight: false },
          { id: 'c3', name: 'คลิป C · คลิปไวรัลคนดูเยอะ', viewRank: 1, salesRank: 3, highlight: false }
        ]
      },
      teach:
        'ยอดวิวบอกว่าคนดู แต่ไม่ได้บอกว่าคนซื้อ ให้ดูยอดขายแยกตามช่วงเปิดคลิปและเรื่องที่เล่า',
      teachHighlight: 'แต่ไม่ได้บอกว่าคนซื้อ',
      checkPrompt: '5 คลิปที่ขายดีเดือนที่แล้ว เปิดด้วยอะไร',
      interactiveCheck: null,
      toriDoes: {
        useSalesSignalFirstExplain: false,
        text: 'เทสคลิป คัดตัวที่ขายได้ พักแล้วนำกลับมาใช้ พร้อมดูคู่แข่งก่อนวางโจทย์รอบใหม่'
      },
      ctaPlacement: 'story2'
    },
    {
      id: 'story3',
      numberLabel: 'เรื่องที่ 3 · ด้านปิดการขาย',
      question: 'คนทักแล้วไม่ซื้อ ติดตรงไหน',
      image: {
        src: '/img/salespage/story3-admin-chat.webp',
        alt: 'พนักงานแอดมินคนไทยด้านข้างกำลังตอบแชตลูกค้าบนโน้ตบุ๊กในออฟฟิศสะอาดตาแสงธรรมชาติ'
      },
      graph: {
        type: 'chat_funnel',
        stages: [
          { id: 's1', label: 'คนทักจากแอด', widthPct: 100, highlight: false },
          { id: 's2', label: 'คุยต่อหลังคำตอบแรก', widthPct: 58, highlight: true, dropNote: 'หลุดช่วงคำตอบแรก / ไม่มีคนตาม' },
          { id: 's3', label: 'โอนซื้อจริง', widthPct: 24, highlight: false }
        ]
      },
      teach:
        'ถ้าคนทักเยอะแต่ซื้อน้อย อาจไม่ใช่ปัญหาที่แอด ให้แยกดูว่าติดที่คำตอบแรก ราคา หรือไม่มีคนตาม',
      teachHighlight: 'ติดที่คำตอบแรก ราคา หรือไม่มีคนตาม',
      checkPrompt: '100 แชตล่าสุด ปิดได้กี่ราย และกี่แชตที่ไม่มีใครตามต่อ',
      interactiveCheck: {
        type: 'close_rate',
        chatsInputLabel: 'จำนวนแชต',
        chatsPlaceholder: 'เช่น 100',
        ordersInputLabel: 'จำนวนที่ซื้อ',
        ordersPlaceholder: 'เช่น 18',
        resultPrefix: '% ปิดของคุณ'
      },
      toriDoes: {
        useSalesSignalFirstExplain: false,
        text: 'รายงาน % ปิดของแอดมินแต่ละคน และแยกแอดดึงลูกค้าเก่ากลับมาซื้อ'
      }
    },
    {
      id: 'story4',
      numberLabel: 'เรื่องที่ 4 · แผนการตลาดและระบบรายงาน',
      question: 'ก่อนให้ AI เฝ้าแอด ต้องมีอะไร',
      image: {
        src: '/img/salespage/story4-morning-summary.webp',
        alt: 'เจ้าของธุรกิจคนไทยถือแก้วกาแฟดูสรุปผลบนสมาร์ตโฟนริมหน้าต่างตอนเช้าในโฮมออฟฟิศ'
      },
      graph: {
        type: 'channel_budget_bars',
        channels: [
          { id: 'ch1', name: 'ช่องทางที่ 1', cpoLabel: 'ต้นทุนต่อออเดอร์ต่ำ', beforePct: 45, afterPct: 62, highlight: false },
          { id: 'ch2', name: 'ช่องทางที่ 2', cpoLabel: 'ต้นทุนต่อออเดอร์ปกติ', beforePct: 35, afterPct: 26, highlight: false },
          { id: 'ch3', name: 'ช่องทางที่ 3', cpoLabel: 'ต้นทุนต่อออเดอร์สูง', beforePct: 20, afterPct: 12, highlight: true }
        ],
        captionNote: 'ปรับสัดส่วนงบตามต้นทุนต่อออเดอร์จริง'
      },
      teach:
        'AI ทำตามกฎได้เร็ว แต่ถ้ากฎหรือตัวเลขไม่ครบ ก็ปิดแอดผิดตัวได้เร็วเหมือนกัน ต้องมีแผน งบ และเกณฑ์ที่ชัดก่อน',
      teachHighlight: 'ต้องมีแผน งบ และเกณฑ์ที่ชัดก่อน',
      checkPrompt: 'เดือนที่แล้ว แต่ละช่องทางได้ออเดอร์ละกี่บาท',
      interactiveCheck: null,
      toriDoes: {
        useSalesSignalFirstExplain: false,
        text: 'วางแผนรวม Facebook, TikTok และ Shopee ให้ AI เฝ้าตามกฎ มีทีมดูแล และสรุปเข้า LINE ทุกเช้า'
      }
    }
  ],

  // [ส่วนที่ 5.5: ทำแบบประเมินแล้วได้อะไร]
  resultPreview: {
    headline: 'แบบประเมินจะบอกคุณ 3 เรื่อง',
    bullets: [
      'คะแนน 5 ด้าน: วัดผล ครีเอทีฟ ปิดการขาย แผนการตลาด ระบบรายงาน',
      'จุดที่ควรแก้ก่อน พร้อมวิธีที่ทีมมืออาชีพทำ',
      'ประมาณการเงินที่อาจรั่วต่อเดือน'
    ],
    mappingNote:
      '4 เรื่องในหน้านี้ตรงกับด้านในผลประเมิน คือ เรื่องที่ 1 = วัดผล, เรื่องที่ 2 = ครีเอทีฟ, เรื่องที่ 3 = ปิดการขาย, เรื่องที่ 4 = แผนการตลาด + ระบบรายงาน',
    sampleBadge: 'ตัวอย่าง',
    // ตัวเลขตัวอย่างตรงกับโครงผลลัพธ์ของแบบประเมิน TORI Ads Health Score v2 (เฉลี่ย 5 ด้าน = 52 / แก้ 3 จุดขึ้นเป็น 79)
    sampleResult: {
      ownerTitle: 'ผลวิเคราะห์การตลาดของ แบรนด์ตัวอย่าง',
      totalScore: 52,
      potentialScore: 79,
      tierLabel: 'Hidden Leak Alert',
      potentialCaptionPrefix: 'แก้ 3 จุดนี้ คะแนนขึ้นเป็น',
      potentialCaptionSuffix: 'ได้',
      facetsHeading: '5 ด้านของคุณ',
      facets: [
        { id: 'tracking', name: 'การวัดผล', value: 35 },
        { id: 'reporting', name: 'ระบบรายงาน', value: 45 },
        { id: 'creative', name: 'ครีเอทีฟ', value: 50 },
        { id: 'closing', name: 'ปิดการขาย', value: 60 },
        { id: 'planning', name: 'แผนการตลาด', value: 70 }
      ]
    },
    ctaPlacement: 'result_preview'
  },

  // [ส่วนที่ 6: งานที่ TORI ดูแลให้] ไอคอนเส้น 2 คอลัมน์ ข้อละ 1 บรรทัด ห้ามใช้โลโก้จริงของแพลตฟอร์ม
  scopeSection: {
    headline: 'ดูแลตั้งแต่วางแผน จนถึงปิดการขาย',
    items: [
      { id: 'sc1', icon: 'layers', label: 'แผนรวมทุกช่องทาง' },
      { id: 'sc2', icon: 'search', label: 'ดูคู่แข่ง' },
      { id: 'sc3', icon: 'video', label: 'โจทย์คอนเทนต์' },
      { id: 'sc4', icon: 'signal', label: 'ส่งยอดขายจริงกลับ Meta' },
      { id: 'sc5', icon: 'sliders', label: 'เฝ้าแอดและปรับงบ' },
      { id: 'sc6', icon: 'chat', label: 'รายงานการตอบแชต' },
      { id: 'sc7', icon: 'refresh', label: 'ดึงลูกค้าเก่ากลับมา' },
      { id: 'sc8', icon: 'bell', label: 'สรุปเข้า LINE ทุกเช้า' }
    ],
    description:
      'เริ่มจากแบบประเมิน ทีมจะดูผลและโทรคุยกับธุรกิจที่เข้าเกณฑ์ ว่าควรแก้เรื่องไหนก่อน',
    budgetNote: 'เหมาะกับธุรกิจที่ใช้งบแอด 50,000 บาท/เดือนขึ้นไป'
  },

  // [ส่วนที่ 7: ตัวอย่างรายงานจริง] ซ่อนไว้ด้วย switches.showRealReportsSection = false จนกว่าจะมีภาพจริงที่ปิดชื่อแบรนด์แล้ว
  realReportsSection: {
    headline: 'ตัวอย่างรายงานจริงจากระบบดูแล',
    items: [
      {
        id: 'rep1',
        src: '/img/salespage/real-report-line-morning.webp',
        alt: 'ตัวอย่างภาพหน้าจอสรุปผลแอดและยอดขายส่งเข้า LINE ตอนเช้าแบบปิดชื่อแบรนด์',
        caption: 'สรุปยอดและแอดที่ปรับเข้า LINE ตอนเช้า'
      },
      {
        id: 'rep2',
        src: '/img/salespage/real-report-sales-signal.webp',
        alt: 'ตัวอย่างรายงานเทียบยอดขายจริงกับระบบแอดแบบปิดชื่อแบรนด์',
        caption: 'เทียบยอดขายจริงหลังบ้านกับระบบแอด'
      },
      {
        id: 'rep3',
        src: '/img/salespage/real-report-chat-closing.webp',
        alt: 'ตัวอย่างรายงานอัตราปิดการขายของทีมตอบแชตแบบปิดชื่อแบรนด์',
        caption: 'รายงานการตอบแชตและ % ปิดการขาย'
      }
    ]
  },

  // [ส่วนที่ 8: ปิดหน้า + FAQ + ท้ายหน้า]
  closingSection: {
    headline: 'ตอบ 4 เรื่องนี้ได้ครบไหม',
    subtext: 'ถ้ายังไม่แน่ใจ แบบประเมินจะช่วยบอกว่าควรเริ่มจากเรื่องไหน',
    ctaPlacement: 'footer',
    secondaryLineText: 'ปรึกษาทีมทาง LINE @torimkt',
    faqHeading: 'คำถามที่พบบ่อย',
    faqs: [
      {
        q: 'แบบประเมินมีค่าใช้จ่ายไหม',
        a: 'ไม่มีค่ะ ทำเสร็จแล้วเห็นผลบนหน้าเว็บทันที'
      },
      {
        q: 'ต้องให้สิทธิ์เข้าบัญชีแอดไหม',
        a: 'ไม่ต้องค่ะ แบบประเมินใช้แค่คำตอบของคุณ'
      },
      {
        q: 'มีทีมการตลาดอยู่แล้ว ทำได้ไหม',
        a: 'ได้ค่ะ เอาผลไปคุยกับทีมต่อได้ว่าควรแก้จุดไหนก่อน'
      }
    ],
    footerPrivacyLabel: 'นโยบายความเป็นส่วนตัว',
    footerTermsLabel: 'ข้อกำหนดการใช้งาน'
  }
};
