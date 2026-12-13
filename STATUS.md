# สถานะโปรเจกต์ (Project Status) — TORI Ads Health Score v2

- **ชื่อโปรเจกต์:** TORI Ads Health Score v2 (`tori-social-growth-score`)
- **หน่วยงาน:** TORI Performance Marketing & Ads Automation (`บริษัท ดิจิสท์ ฮับ จำกัด`)
- **โฟลเดอร์โค้ดในเครื่อง:** `D:\torimarketing\Tori Score Web`
- **GitHub Repository:** `https://github.com/torithaimkt-tech/tori-social-growth-score.git`
  - Branch `main`: ผูก Auto-Deploy กับ Production บน Railway (โค้ดฟีเจอร์ล่าสุดที่ commit `4d9aec4`)
  - Branch `backup/project-status`: กิ่งสำรองงานและเอกสาร `STATUS.md` (แยกไว้เพื่อไม่ให้กระตุ้นการ Redeploy ทับ Production)
- **Production URL (Railway):** `https://tori-social-growth-score-production.up.railway.app/`
- **อัปเดตสถานะล่าสุด:** 13 ธันวาคม 2026

---

## 1. สิ่งที่ทำเสร็จแล้ว (Completed)

### 1.1 ระบบแบบประเมินปรับเส้นทางอัตโนมัติ (Adaptive 3-Route Quiz Funnel)
- **คัดกรองต้นทาง 5 ข้อ (`S1–S5`, ไม่คิดคะแนน):** เก็บข้อมูลยอดขายต่อเดือน (`S1`), งบแอดต่อเดือน (`S2`), ช่องทางขายหลัก (`S3`), บทบาทผู้ตอบ (`S4`) และผู้วางแผนการตลาดปัจจุบัน (`S5`)
- **แยกเส้นทางคำถามอัตโนมัติ 3 ระดับ:**
  1. **ชุดเต็ม (`full` — งบแอด 100,000+ บาท/เดือน):** คำถามแกนกลาง `C1–C7` + โมดูลเจาะลึกตามช่องทางขาย (`แชท M1–M4`, `Shopee SH1–SH3`, `TikTok T1–T7` รวมข้อเจาะลึก GMV Max `T4–T7`, `ธุรกิจบริการ SV1–SV3`) + โมดูลผู้มีอำนาจตัดสินใจ (`เจ้าของ O1–O3` หรือ `หัวหน้าการตลาด H1, H2, O3`) + ข้อสรุปปัญหาและความพร้อม (`E1–E2`)
  2. **ชุดกลาง (`mid` — งบแอด 50,000–100,000 บาท/เดือน):** คำถามแกนกลาง `C1–C7` + ข้อสรุป (`E1–E2`)
  3. **ชุดสั้น (`short` — งบแอดต่ำกว่า 50,000 / ยังไม่ยิงแอด / แค่กดโปรโมทโพสต์):** ถามสั้น 2 ข้อ (`C3` การวัดผล, `C4` ครีเอทีฟ) แล้วแสดงผลเบื้องต้นพร้อมปุ่มเข้า LINE OA
- **รองรับ URL Prefill & Tracking Parameters:** อ่านค่าคำตอบล่วงหน้าจาก Query String พร้อมบันทึก `landingPageUrl` (รวม `?fbclid=...`), `utm_*`, `ct` (Chat Token) และคุกกี้ `_fbp` / `_fbc` เก็บใน `sessionStorage` ตั้งแต่หน้าแรก

### 1.2 ระบบคำนวณคะแนน 5 ด้าน, Potential Score & Leak Scoring Policy v1
- **คะแนนการตลาด 5 ด้าน (`0–100` เฉพาะด้านที่ได้ตอบจริง):**
  1. `แผนการตลาด (planning)`
  2. `การวัดผล (tracking)`
  3. `ครีเอทีฟ (creative)`
  4. `ปิดการขาย (closing)`
  5. `ระบบรายงานและแจ้งเตือน (reporting)`
- **จัดกลุ่มระดับสุขภาพแอด:** `Scale Ready` (`78–100`), `Hidden Leak Alert` (`52–77`), `Critical Ad Leak` (`0–51`) พร้อมคำนวณ **คะแนนที่เป็นไปได้ (`Potential Score`, เพดานสูงสุด `94`)** เมื่อแก้ 3 จุดที่ได้คะแนนต่ำสุด
- **ประเมินเม็ดเงินแอดที่อาจรั่วต่อเดือน (`Leak Scoring Policy v1`):** คำนวณช่วงเงินรั่วรายเดือนจากหมวดวัดผล ครีเอทีฟ และระบบรายงาน คูณน้ำหนักตามช่องทางขายหลัก (จำกัดเพดานรวมไม่เกิน `45%` ของงบกลางช่วง)

### 1.3 หน้าผลวิเคราะห์เฉพาะบุคคล (3-Beat Result UI + TikTok Module)
- กราฟเปรียบเทียบคะแนนปัจจุบันกับคะแนนที่เป็นไปได้ + การ์ดเจาะจุดรั่วเฉพาะด้านที่ได้ต่ำกว่า `70` คะแนน เชื่อมโยงกับระบบ `Sales Signal Tracking` และรายงานมาตรฐาน `Report 1–6`
- **โมดูลรายงานเสริม TikTok & GMV Max (`T4–T7`):** แสดงคำแนะนำเฉพาะจุดที่คะแนนต่ำใน Report 4 และสลับตำแหน่งปุ่ม CTA LINE ขึ้นด้านบน/ด้านล่างอัตโนมัติตามผู้ดูแลแอด TikTok ปัจจุบัน (`T7`)
- ดีไซน์ตามอัตลักษณ์ `Airy Cool Ice-Blue-Grey Tech-HUD` + `Deep Midnight Navy (#102B52)` + `Vibrant Action Orange (#EA580C)` ใช้ระบบ SVG Line Icons ทั้งเว็บ

### 1.4 ด่านปลดล็อกผลลัพธ์, ระบบคัดเกรดลับหลังบ้าน และการเชื่อมต่อข้อมูล
- **Lead Unlock Gate & Anti-Duplicate:** เก็บชื่อ, เบอร์โทร, LINE ID, ลิงก์เพจ/ชื่อแบรนด์, อีเมล และความยินยอม PDPA มี Honeypot กันบอท, ระบบล็อกปุ่มกดซ้ำหน้าเว็บ และระบบกันข้อมูลซ้ำซ้อนใน `server.js` ภายใน 45 วินาที
- **คัดเกรดลับ `A-ตรงทาง` ถึง `F` (คิวโทร 1–6):** คำนวณเกรดหลังบ้านแยกจากคะแนนหน้าเว็บ (เกรด `A/B` คัดจากงบแอด `100,000+` บาท/เดือน ร่วมกับบทบาทผู้ตัดสินใจและระยะเวลาเริ่มงาน) และส่งเบอร์โทรสายตรงจาก Server **เฉพาะเกรด `A-ตรงทาง` เท่านั้น**
- **บันทึกข้อมูลลง Google Sheets อัตโนมัติ (`'Leads'!A:V`):** เชื่อม Google Sheets API v4 ด้วย Service Account (`RS256 JWT`) เขียนข้อมูลลีดครบ 22 คอลัมน์ (`A` ถึง `V` ไม่แตะคอลัมน์ `W` เป็นต้นไป) แบบ Non-blocking พร้อมระบบ Retry 1 ครั้งอัตโนมัติ
- **แจ้งเตือนลีดใหม่เข้ากลุ่ม LINE (`มินมิน🎀`) / Telegram / Webhooks:** รองรับ `/api/line-webhook` ผูกกลุ่ม LINE อัตโนมัติ และส่งสรุปลีด คิวโทร 2 ด้านต่ำสุด และโน้ตเปิดสายโทรเข้า LINE Group, Telegram, `BAANTORI_WEBHOOK_URL` หรือ `N8N_WEBHOOK_URL`
- **หน้ากระดาน CRM สำหรับทีมขาย (`/#/admin`):** ดูและกรองรายชื่อลีด อัปเดตสถานะ ลบ/นำเข้า JSON เช็กสถานะและทดสอบส่ง LINE รวมถึงดาวน์โหลดไฟล์ CSV (`UTF-8 BOM`) เปิดใน Excel ได้ทันที

---

## 2. สิ่งที่ยังค้างอยู่ และสิ่งที่ต้องทำ/แก้ไขต่อ (Pending & Next Actions)

### 2.1 โครงสร้างพื้นฐานและการเก็บข้อมูลบน Railway (สำคัญ)
- [ ] **ตรวจสอบ Persistent Volume บน Railway:** `server.js` บันทึกไฟล์ `leads.json` และ `line_notify_config.json` ลงใน `DATA_DIR` (ค่าเริ่มต้น `./data`) หากบน Railway ยังไม่ได้ผูก Volume ถาวรไว้ที่ `/app/data` (พร้อมตั้ง `DATA_DIR=/app/data`) ข้อมูลบนหน้า `/#/admin` และการตั้งค่าผูกกลุ่ม LINE ในไฟล์จะรีเซ็ตเมื่อมีการ Redeploy (แม้ข้อมูลลีดจะถูกส่งเข้า Google Sheets `'Leads'!A:V` ไว้แล้วก็ตาม)
- [ ] **ตรวจเช็ก Environment Variables บน Production ให้ครบ:** ยืนยันว่าบน Railway ตั้งค่า `GOOGLE_SERVICE_ACCOUNT_BASE64` (หรือ `GOOGLE_SERVICE_ACCOUNT_JSON`), `GOOGLE_SHEET_ID`, `LINE_CHANNEL_ACCESS_TOKEN`, `LINE_CHANNEL_SECRET`, `LINE_NOTIFY_TO`, `DIRECT_SALES_PHONE` และตั้ง `ADMIN_PIN` ใหม่แทนค่าเริ่มต้นในโค้ดเรียบร้อยแล้ว

### 2.2 ความปลอดภัยของโค้ดและ Repository (Security Hardening)
- [ ] **ปรับสถานะ GitHub Repo จาก Public เป็น Private:** ปัจจุบัน `torithaimkt-tech/tori-social-growth-score` ยังเป็น Public ทำให้บุคคลภายนอกเปิดดูสูตรเกรดลับและค่าคงที่เริ่มต้นใน `server.js` ได้ *(หมายเหตุ: ก่อนสลับเป็น Private ต้องตรวจสอบใน GitHub Settings > Applications > Railway ก่อนว่า Railway GitHub App มีสิทธิ์เข้าถึง Private Repo ของบัญชี `torithaimkt-tech` แล้ว เพื่อไม่ให้สาย Deploy ขาด)*
- [ ] **ลบค่า Fallback ที่ละเอียดอ่อนออกจากโค้ด (`server.js`):** รอบอัปเดตโค้ดถัดไปควรบังคับอ่าน `ADMIN_PIN`, `DIRECT_SALES_PHONE`, `GOOGLE_SHEET_ID` และ `LINE_NOTIFY_TO` จาก Environment Variables เท่านั้น และเพิ่ม Rate Limiting ที่ `/api/admin/*` และ `/api/leads`

### 2.3 ระบบส่งสัญญาณคุณภาพลีดกลับเข้า Meta (Offline / Server-Side CAPI)
- [ ] **เชื่อม Flow ส่ง Conversion ลีดคุณภาพ (`QualifiedLeadAB`) กลับเข้า Meta:** ใน commit `7bd0f06` ได้ปิดการยิง Meta Pixel / CAPI จากหน้าเว็บโดยตรงแล้วเปลี่ยนมาเก็บ `fbp`, `fbc`, `client_ip`, `user_agent` และ `page_url` ลง Google Sheets คอลัมน์ `P–T` แทน ขั้นถัดไปคือผูก `n8n` / `BaanTori` หรือสคริปต์อ่านสถานะจากชีท (คอลัมน์ `W` เป็นต้นไป) เพื่อยิง CAPI เฉพาะลีดเกรด `A–B` กลับไปสอนแอด Meta

### 2.4 การเชื่อมช่องทางรอบข้างและอัปเดตเอกสารประกอบ
- [ ] **ผูกบอทแชทเพจรับพารามิเตอร์ `ref=quiz_done`:** ตั้งค่าในระบบแชทบอทเพจให้แยกข้อความต้อนรับลูกค้าที่กดปุ่มทักแชทมาจากหน้าผลลัพธ์แบบประเมิน
- [ ] **ตั้งค่า LINE OA `@torimkt`:** ผูก Rich Menu 3 ปุ่ม (`ทำแบบประเมิน`, `ดูเคส`, `นัด Ads Audit`) และเตรียมแคมเปญบรอดแคสต์แจ้งเพื่อนเดิมใน LINE OA
- [ ] **อัปเดตเอกสารเก่าในโปรเจกต์ให้ตรงกับโค้ด v2 ล่าสุด:**
  - ปรับปรุง `README.md` (ยังเป็นรายละเอียดเวอร์ชันแรก 4 มิติ)
  - ปรับปรุง `01_อัตราการให้คะแนนและเกณฑ์คัดเกรดลีด_TORI_Ads_Health_Score.md` ให้ตรงกับกติกาเกรด `A/B` ล่าสุด (ไม่ล็อกยอดขาย 500k) และเพิ่มรายละเอียดคำถามโมดูล TikTok `T4–T7`

---

## 3. วิธีรันในเครื่อง (Local Development & Production Preview)

### ข้อกำหนดเบื้องต้น
- **Node.js:** เวอร์ชัน `18.0.0` ขึ้นไป
- ไฟล์ความลับในเครื่อง (ถูกกันไว้ใน `.gitignore` แล้ว **ห้าม commit ขึ้น Git เด็ดขาด**):
  - `.env` (คัดลอกโครงสร้างจาก `.env.example`)
  - `data/service-account.json` (ไฟล์คีย์ Google Service Account สำหรับเขียนลง Google Sheets)

### คำสั่งรันพัฒนาและทดสอบ
1. **ติดตั้งแพ็กเกจ:**
   ```bash
   npm install
   ```
2. **รันโหมดพัฒนา (แก้โค้ดหน้าเว็บแบบ Hot Reload):**
   - เปิด Terminal 1 รัน API Server (พอร์ต `3080`):
     ```bash
     npm start
     ```
   - เปิด Terminal 2 รัน Vite Dev Server (พอร์ต `5173` โดย Vite จะ proxy `/api` ไปที่ `http://localhost:3080` อัตโนมัติ):
     ```bash
     npm run dev
     ```
3. **รันโหมดเดียวกับ Production ในเครื่อง:**
   ```bash
   npm run build
   npm start
   ```
   - หน้าเว็บแบบประเมิน: `http://localhost:3080`
   - หน้าจัดการลีด CRM (ทีมขาย): `http://localhost:3080/#/admin`
   - เช็กสถานะเซิร์ฟเวอร์และการต่อ Google Sheets: `http://localhost:3080/api/health`

---

## 4. ตัวแปรสภาพแวดล้อม (Environment Variables)

ตั้งค่าในไฟล์ `.env` (ในเครื่อง) หรือในหน้า **Variables** บน Railway (ห้ามใส่ค่าจริงของคีย์ลับลงในไฟล์โค้ดหรือ Git):

| ตัวแปร | คำอธิบาย |
| :--- | :--- |
| `PORT` | พอร์ตที่รันเซิร์ฟเวอร์ (ค่าเริ่มต้น `3080`, Railway กำหนดให้อัตโนมัติ) |
| `DATA_DIR` | โฟลเดอร์เก็บไฟล์ `leads.json` และ `line_notify_config.json` (บน Railway แนะนำ `/app/data` คู่กับ Volume) |
| `ADMIN_PIN` | รหัส PIN สำหรับเข้าหน้า `/#/admin` และเรียก `/api/admin/*` |
| `PUBLIC_LINE_OA` | LINE OA ID ที่แสดงหน้าเว็บ (เช่น `@torimkt`) |
| `DIRECT_SALES_PHONE` | เบอร์โทรสายตรงที่ส่งให้เฉพาะลีดเกรด `A-ตรงทาง` |
| `GOOGLE_SHEET_ID` | Spreadsheet ID ของ Google Sheets ที่ใช้เก็บตารางแท็บ `Leads` (`A:V`) |
| `GOOGLE_SERVICE_ACCOUNT_BASE64` | ไฟล์ JSON ของ Google Service Account ที่แปลงเป็น Base64 แล้ว (แนะนำสำหรับตั้งบน Railway) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | ข้อความ JSON ของ Google Service Account แบบเต็ม (ใช้แทนตัวแปร Base64 ได้) |
| `NOTIFY_ALL_GRADES` | ตั้ง `true` เพื่อแจ้งเตือนทุกเกรดเข้าแชททีม หรือ `false` เพื่อแจ้งเฉพาะเกรด `A–B` |
| `LINE_CHANNEL_ACCESS_TOKEN` | Channel Access Token ของบอทแจ้งเตือน LINE |
| `LINE_CHANNEL_SECRET` | Channel Secret สำหรับตรวจลายเซ็น `x-line-signature` ที่ `/api/line-webhook` |
| `LINE_NOTIFY_TO` | Group ID หรือ User ID เป้าหมายที่จะให้บอทส่งแจ้งเตือนลีดเข้า LINE |
| `TELEGRAM_BOT_TOKEN` | (ทางเลือก) Bot Token สำหรับแจ้งเตือนลีดเข้า Telegram |
| `TELEGRAM_CHAT_ID` | (ทางเลือก) Chat ID เป้าหมายใน Telegram |
| `BAANTORI_WEBHOOK_URL` | (ทางเลือก) Webhook URL สำหรับส่งข้อมูลลีดเข้าแดชบอร์ด BaanTori |
| `N8N_WEBHOOK_URL` | (ทางเลือก) Webhook URL สำหรับส่งข้อมูลลีดเข้าเวิร์กโฟลว์ n8n |

---

## 5. วิธี Deploy ขึ้น Railway อย่างปลอดภัย

โปรเจกต์นี้ตั้งค่าการ Build และ Run ไว้ในไฟล์ `railway.json` เรียบร้อยแล้ว:
- **Builder:** `NIXPACKS`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Healthcheck Path:** `/api/health`

### ขั้นตอนการอัปเดตขึ้น Production ครั้งถัดไป
1. **ตรวจสอบก่อน Deploy:**
   - รัน `npm run build` ในเครื่องให้ผ่านโดยไม่มี Error
   - ตรวจ `git status` ยืนยันว่าไม่มีไฟล์ `.env` หรือ `data/*.json` (โดยเฉพาะ `service-account.json`) หลุดเข้ามาในรายการ Staged
   - ตรวจสอบบน Railway ว่าผูก Volume `/app/data` หรือสำรองข้อมูลจาก `/#/admin` (ปุ่มดาวน์โหลด CSV) ไว้เรียบร้อยแล้ว
2. **รวมกิ่งเข้า `main` เพื่อสั่ง Railway Auto-Deploy:**
   ```bash
   git checkout main
   git merge backup/project-status
   git push origin main
   ```
3. **ตรวจสอบหลัง Deploy:**
   - เปิด `/api/health` บนโดเมนจริงเพื่อตรวจว่า `{ "ok": true, "sheetsConfigured": true }` ทำงานปกติค่ะ
