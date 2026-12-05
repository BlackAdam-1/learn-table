# กฎการทำงานประจำโปรเจกต์ (Workspace Rules)

## 1. อัปโหลดโค้ดล่าสุดขึ้น GitHub ทุกครั้งหลังแก้ไขโค้ด
- ทุกครั้งที่มีการแก้ไขโค้ดในโปรเจกต์นี้ ให้รันตรวจสอบ (`npm test` และ `npm run build`) ให้ผ่านก่อน
- จากนั้นให้ส่งโค้ดเวอร์ชันล่าสุดขึ้น GitHub Repository (`BlackAdam-1/learn-table`, branch `main`) ทุกครั้ง

## 2. ความปลอดภัยของ API Keys, Tokens และข้อมูลลับ (ห้ามหลุดเด็ดขาด)
- **ห้าม** เขียน API Key, Personal Access Token, Password หรือ Private Key ลงในซอร์สโค้ดโดยตรง (ต้องอ่านผ่าน `.env` / `import.meta.env.VITE_*` เท่านั้น และใช้ `.env.example` เป็นไฟล์ตัวอย่างที่ไม่มีค่าจริง)
- **ห้าม** อัปโหลดหรือ commit ไฟล์เหล่านี้ขึ้น GitHub โดยเด็ดขาด:
  - `.env`, `.env.*` (ยกเว้น `.env.example`)
  - `github.md`
  - `firebase.md`
  - `*-firebase-adminsdk-*.json`, `*service-account*.json`
  - ไฟล์ที่มี Token หรือ Key จริงทุกชนิด (`ghp_`, `github_pat_`, `AIzaSy`, `BEGIN PRIVATE KEY`)
- ก่อน Push ขึ้น GitHub ทุกครั้ง ต้องตรวจสอบรายชื่อไฟล์และสแกนเนื้อหาไฟล์ที่จะอัปโหลดว่าไม่มี Token/API Key จริงปะปนอยู่
