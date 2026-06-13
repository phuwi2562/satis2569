# เว็บแอพประเมินความพึงพอใจ สถานีสุขภาพชุมชนตำบลคำใหญ่

ชุดไฟล์นี้เป็น prototype พร้อมใช้งานสำหรับมือถือ และมีแดชบอร์ดผู้บริหารตามภาพตัวอย่าง

## ไฟล์สำคัญ

- `index.html` หน้าเว็บหลัก
- `styles.css` รูปแบบหน้าจอมือถือและแดชบอร์ด
- `app.js` logic แบบประเมิน, dashboard, localStorage และการส่งข้อมูล
- `apps-script.gs` Google Apps Script สำหรับบันทึกข้อมูลเข้า Google Sheet
- `DESIGN.md` เอกสารวิเคราะห์และออกแบบระบบ

## วิธีเชื่อม Google Sheet

1. เปิด Google Sheet ID `1zxzBANeGSYnvmKdbrKaAu0yRMYZGyRx1Ii-H3Pks3Pg`
2. ไปที่ Extensions > Apps Script
3. วางโค้ดจาก `apps-script.gs`
4. Deploy > New deployment > Web app
5. ตั้งค่า Execute as: Me และ Who has access: Anyone with the link
6. คัดลอก Web App URL
7. เปิด `app.js` แล้วใส่ URL ในบรรทัด `GOOGLE_SCRIPT_URL`

ตัวอย่าง:

```js
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/xxxx/exec";
```

## หมายเหตุ

- ถ้ายังไม่ใส่ `GOOGLE_SCRIPT_URL` ระบบจะบันทึกข้อมูลลง `localStorage` เพื่อทดสอบ flow และ dashboard ได้
- รายชื่อหมู่บ้านปรับตาม `Village mapping.docx` แล้ว รวม 12 หมู่บ้านของตำบลคำใหญ่
- dashboard ผู้บริหารถูกซ่อนไว้จากหน้าประชาชน ต้องกด `เข้าสู่ระบบผู้บริหาร` แล้ว login ก่อน โดยค่าเริ่มต้นคือ username `admin` และ password `123456`
- ก่อนใช้งานจริงควรเปลี่ยน `ADMIN_USERNAME` และ `ADMIN_PASSWORD` ใน `app.js`; หากต้องการความปลอดภัยจริงควรทำระบบยืนยันตัวตนฝั่ง server หรือจำกัดสิทธิ์ผ่าน Google account
- การแนบรูปภาพใน prototype นี้ยังไม่ส่งขึ้น Google Drive เพื่อเลี่ยงสิทธิ์เพิ่มเติม หากต้องการเก็บรูปจริงควรเพิ่ม Google Drive folder และอัปโหลดผ่าน Apps Script
