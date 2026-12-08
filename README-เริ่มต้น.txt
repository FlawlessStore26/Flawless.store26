FLAWLESS.STORE — AI RESCALE STARTER

สิ่งที่เพิ่มเข้ามา
- AI Rescale 2x / 4x ผ่าน Replicate (google/upscaler)
- อัปโหลด JPG / PNG / WEBP สูงสุด 4 MB
- เปรียบเทียบภาพต้นฉบับและผลลัพธ์ พร้อมลิงก์ดาวน์โหลด
- ปุ่มเปิด LINE ร้านเพื่อส่งไฟล์ต่อ
- Netlify Function ซ่อน API token ไว้ฝั่งเซิร์ฟเวอร์

ข้อจำกัดสำคัญ
1) ฟีเจอร์ AI จะทำงานได้เมื่อ deploy ผ่าน Netlify ที่ build Functions ได้ และตั้งค่า REPLICATE_API_TOKEN แล้วเท่านั้น
2) Netlify Drop แบบลากโฟลเดอร์อย่างเดียวเหมาะกับ static files และไม่ build/deploy Functions ตาม workflow นี้ ต้อง deploy ผ่าน GitHub + Netlify หรือ Netlify CLI
3) เวอร์ชันนี้ยังไม่ได้ส่งไฟล์เข้า LINE OA อัตโนมัติ ปุ่ม LINE เปิดแชตและให้ลูกค้าแนบไฟล์ด้วยตนเอง การส่งอัตโนมัติต้องตั้งค่า LINE Messaging API และบัญชีผู้รับ/ปลายทางเพิ่มเติม
4) ไฟล์ผลลัพธ์ที่คืนจาก Replicate เป็นลิงก์ของผู้ให้บริการ ไม่ใช่คลังเก็บถาวร ควรเพิ่ม private storage และระบบแจ้งเตือน/หลังบ้านก่อนเปิดใช้เชิงพาณิชย์เต็มรูปแบบ
5) AI Upscale ไม่รับประกันการรักษาตัวอักษร โลโก้ สี หรือเส้นไดคัท ต้องตรวจไฟล์ก่อนผลิตทุกครั้ง

ตั้งค่า Replicate
- สมัคร/เข้าสู่ระบบ Replicate และสร้าง API token ที่ https://replicate.com/account/api-tokens
- ใน Netlify: Site configuration / Project configuration > Environment variables > Add variable
- Key: REPLICATE_API_TOKEN
- Value: วาง API token ของคุณ (ห้ามส่ง token ให้ผู้อื่นหรือใส่ใน HTML/JS)
- Trigger deploy ใหม่หลังบันทึกค่า

วิธี deploy ที่รองรับ Functions
- สร้าง GitHub repository ใหม่และอัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้เข้าไป (รวม netlify/functions และ netlify.toml)
- ใน Netlify เลือก Add new project > Import an existing project > GitHub
- เลือก repository นี้ แล้ว deploy
- เพิ่ม REPLICATE_API_TOKEN ใน Environment variables แล้ว deploy ใหม่

ราคา AI อ้างอิงจาก Replicate: Google Upscaler แสดงราคา $0.02 ต่อภาพในหน้ารุ่น ณ วันที่จัดทำ อัตราจริงอาจเปลี่ยนได้และมีค่าบริการอื่นของแพลตฟอร์มตามเงื่อนไข
