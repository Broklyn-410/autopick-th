# คู่มือเปิดเว็บไซต์ออนไลน์ฟรี 100% (เปิดได้ 24 ชม. แม้ปิดคอม)

คู่มือนี้จะช่วยให้คุณนำเว็บไซต์แคตตาล็อกสินค้า Affiliate รถยนต์ขึ้นออนไลน์ **ฟรี 100%** ไม่มีค่าโฮสติ้ง ไม่มีค่าฐานข้อมูล ลูกค้าเข้าดูได้ตลอด 24 ชั่วโมงแม้ปิดคอมพิวเตอร์ที่บ้าน

---

## เปรียบเทียบแพลตฟอร์มฟรี (เลือกอันใดอันหนึ่ง)

| แพลตฟอร์ม | ค่าใช้จ่าย | Bandwidth | รองรับ `/api/*` | แนะนำสำหรับ |
| --- | --- | --- | --- | --- |
| **Cloudflare Pages** (แนะนำที่สุด) | ฟรี | ไม่จำกัด | รองรับ (`functions/api/*`) | ต้องการความเร็วสูง + API ฟรี + ไม่กลัวคนเข้าเยอะ |
| **Vercel** | ฟรี (Hobby) | 100 GB/เดือน | รองรับ (`api/*`) | ใช้ง่าย กด Deploy จาก GitHub ไม่กี่คลิก |
| **GitHub Pages** | ฟรี | เหมาะกับเว็บทั่วไป | ไม่รองรับ (ใช้ `data/products.json` อัตโนมัติ) | ต้องการความเรียบง่าย 100% Static |
| **Netlify** | ฟรี | 100 GB/เดือน | ไม่ได้ผูกฟังก์ชันไว้ (ใช้ fallback อัตโนมัติ) | ทางเลือกสำรอง |

> เว็บไซต์ถูกออกแบบให้ **ไม่พังแน่นอน**: หากไม่มี API หรือดึง Google Sheet ไม่ได้ ระบบจะสลับไปใช้ไฟล์ `public/data/products.json` ที่รวมอยู่ในเว็บโดยอัตโนมัติ

---

## ขั้นตอนเตรียมโปรเจกต์ (ทำครั้งเดียว ~1 นาที)

1. สร้าง repository ใหม่บน GitHub (เลือก Private หรือ Public ก็ได้ — ถ้าใช้ GitHub Pages ฟรีให้เลือก Public)
2. อัปโหลดโค้ดในโฟลเดอร์ `X:\WEBPAGE` ขึ้น GitHub (รอให้คุณตรวจสอบก่อนแล้วค่อยสั่ง push)

```bash
cd X:\WEBPAGE
git init
git add .
git commit -m "Initial car affiliate storefront"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
git push -u origin main
```

---

## วิธีที่ 1: Cloudflare Pages (แนะนำ — ฟรี 100% Bandwidth ไม่จำกัด ~5 นาที)

1. สมัคร/เข้าสู่ระบบ [https://dash.cloudflare.com](https://dash.cloudflare.com) (ฟรี)
2. ไปที่ **Workers & Pages** → กด **Create** → แท็บ **Pages** → **Connect to Git**
3. เลือก Repository ที่เพิ่งอัปโหลดขึ้น GitHub
4. ตั้งค่า Build ตามนี้:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. กด **Save and Deploy** รอประมาณ 1–2 นาที
6. คุณจะได้ลิงก์เว็บออนไลน์ เช่น `https://<project>.pages.dev` พร้อมใช้ 24 ชม. ทันที!
   - ทดสอบ API สถานะ: `https://<project>.pages.dev/api/health`
   - ทดสอบ API สินค้า: `https://<project>.pages.dev/api/products`

---

## วิธีที่ 2: Vercel (ฟรี ใช้งานง่าย ~3 นาที)

1. สมัคร/เข้าสู่ระบบ [https://vercel.com](https://vercel.com) ด้วย GitHub
2. กด **Add New...** → **Project** → เลือก Repository ของคุณ
3. Vercel จะอ่านค่าจาก `vercel.json` ให้อัตโนมัติ (`npm run build` และโฟลเดอร์ `dist`)
4. กด **Deploy** รอ 1–2 นาที
5. ได้ลิงก์ `https://<project>.vercel.app` พร้อม API `/api/products`, `/api/click`, `/api/health` ทันที

---

## วิธีที่ 3: GitHub Pages (ฟรี 100% Static Auto-Deploy ~3 นาที)

1. เปิด Repository บน GitHub (ต้องเป็น Public สำหรับแผนฟรี)
2. ไปที่ **Settings** → **Pages**
3. ตรง **Build and deployment → Source** เลือก **GitHub Actions**
4. ทุกครั้งที่ push ขึ้น branch `main` ไฟล์ `.github/workflows/deploy.yml` จะ build และ deploy เว็บให้อัตโนมัติ
5. เว็บจะออนไลน์ที่ `https://<USERNAME>.github.io/<REPO_NAME>/`

---

## เชื่อมต่อ Google Sheet เพื่ออัปเดตสินค้าแบบสด (ไม่ต้อง Rebuild เว็บ)

API `/api/products` รองรับการดึงข้อมูลสดจาก Google Sheet ID `1s-GiGsnQmNeZxXgJoMptqOS1X3C7K62bjL_d5A1nGCU` พร้อมแคช 5 นาที และจะ fallback ไปใช้ `data/products.json` อัตโนมัติหากชีตเป็นส่วนตัวหรือมีปัญหา

### ขั้นตอนเปิดใช้งาน Live Sheet

1. เปิด Google Sheet ของคุณ → ไปที่ **File (ไฟล์)** → **Share (แชร์)** → **Publish to web (เผยแพร่ไปยังเว็บ)**
2. เลือกแท็บที่ต้องการ (เช่น แท็บรายการสินค้า) และเลือกรูปแบบเป็น **Comma-separated values (.csv)** → กด **Publish**
3. คัดลอกลิงก์ CSV ที่ได้ (ตัวอย่างเช่น `https://docs.google.com/spreadsheets/d/1s-GiGsnQmNeZxXgJoMptqOS1X3C7K62bjL_d5A1nGCU/export?format=csv&gid=0`)
4. นำไปใส่เป็น Environment Variable ชื่อ `SHEET_CSV_URL`:
   - **Cloudflare Pages**: Settings → Environment variables → เพิ่ม `SHEET_CSV_URL`
   - **Vercel**: Settings → Environment Variables → เพิ่ม `SHEET_CSV_URL`
5. กด Redeploy 1 ครั้ง จากนั้นเมื่อแก้ไขข้อมูลใน Google Sheet เว็บจะอัปเดตเองภายใน ~5 นาที (หรือทดสอบทันทีด้วย `/api/products?refresh=1`)

> **หมายเหตุ:** หากคุณไม่ได้แชร์ชีตเป็นสาธารณะ ไม่ต้องกังวล เว็บจะยังทำงานได้ปกติโดยดึงข้อมูลจาก `data/products.json` ที่แพ็กไว้ในเว็บ

---

## (ทางเลือก) เก็บสถิติการคลิกลิงก์ Affiliate ฟรี

Endpoint `POST /api/click` จะรับ `{ productId, modelSlug, shop }` และบันทึก log ไว้ในระบบฟรีอยู่แล้ว:
- ดูได้ใน **Cloudflare Pages → Functions → Logs** หรือ **Vercel → Logs**
- หากต้องการส่งเข้า Google Sheet ของตัวเองฟรี: สร้าง **Google Apps Script Web App** ที่รับ `doPost(e)` แล้วนำ URL ไปใส่เป็น Environment Variable ชื่อ `CLICK_WEBHOOK_URL`
- หากใช้ Cloudflare Pages สามารถผูก **Cloudflare KV** (แพ็กเกจฟรี) ในชื่อ binding `CLICKS_KV` ได้เช่นกัน (ดูตัวอย่างใน `wrangler.toml`)

---

## วิธีอัปเดตข้อมูลและรูปภาพจากเครื่องคอม (`sync_data.py`)

เมื่อมีการเพิ่มรุ่นรถ รูปภาพ หรือสินค้าใหม่ในเครื่องหรือใน Google Sheet ให้รันคำสั่งนี้:

```bash
cd X:\WEBPAGE
python scripts/sync_data.py
```

สคริปต์จะอัปเดต:
- `public/data/products.json`
- `public/data/stats.json`
- `public/images/<model-slug>/`

จากนั้นนำขึ้นออนไลน์ด้วยการ push ขึ้น GitHub:

```bash
git add public/data public/images
git commit -m "Sync latest car models and products"
git push
```

แพลตฟอร์มที่คุณเลือก (Cloudflare Pages / Vercel / GitHub Pages) จะ build และอัปเดตเว็บให้อัตโนมัติภายใน 1–2 นาที

---

## Checklist ความเรียบร้อย

- [ ] ทดสอบเข้า `/` เปิดหน้าแรกและคลิกเลือกรุ่นรถได้ปกติ
- [ ] ทดสอบเข้า `/api/health` (บน Cloudflare / Vercel) ต้องได้ `{ "ok": true, ... }`
- [ ] ทดสอบเข้า `/api/products` (บน Cloudflare / Vercel) ต้องได้รายการ `models` และ `products`
- [ ] ลองปิดคอมแล้วเปิดเว็บจากมือถือ 4G/5G เพื่อยืนยันว่าเว็บออนไลน์ 24 ชม.
