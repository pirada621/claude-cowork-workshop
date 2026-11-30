# Design & fonts

## Palette

| Token | ค่า | ใช้กับ |
|---|---|---|
| navy | `#1F3864` | หัวข้อ, เส้น accent, ปก |
| navy-soft | `#3a5286` | เส้นเป้าหมายในกราฟ |
| ink | `#1b1f27` | ข้อความหลัก |
| muted | `#6b7280` | ข้อความรอง |
| faint | `#9aa1ac` | label เล็ก, footer |
| line | `#e7e9ee` | เส้นตารางแนวนอน |
| line2 | `#d5d9e0` | กรอบตาราง Formal |
| pos | `#1f7a4d` | ตัวเลขบวก |
| neg | `#b42318` | ตัวเลขลบ |
| warn | `#b45309` | สถานะเฝ้าระวัง |
| kpi-bg | `#f4f6fa` | พื้น KPI |
| bar-prev | `#cdd3dd` | แท่งเดือนก่อน |
| bar-target | `#b7c0d6` | แท่งเป้าหมาย |

## Typography

- ฟอนต์เดียวทั้งรายงาน: **Anuphan** (Regular 400 / Medium 500 / SemiBold 600 / Bold 700)
- HTML body 10.2pt, line-height 1.5
- หัวข้อ section 12pt bold
- label อังกฤษ 7–7.5pt letter-spacing
- ตัวเลข KPI 16pt bold
- ตาราง 8.2–9.2pt
- Footer 8pt

## หน้าและระยะ

- A4 210×297mm
- ขอบ: บน 45pt / ล่าง 40pt / ซ้าย-ขวา 48pt
- Header distance 20pt, footer distance 22pt
- ความกว้างเนื้อหา ≈ 499pt
- เป้าหมาย 3 หน้าเป๊ะ

## ความต่างของ 2 เทมเพลต

| องค์ประกอบ | Formal | Modern |
|---|---|---|
| หัวข้อ section | แถบ navy ทึบ เต็มความกว้าง | พื้นอ่อน + เส้น accent ซ้าย 2.25pt |
| ตาราง | กรอบครบ + แถวสลับสี | เส้นแนวนอนบาง + แถวสลับสีอ่อน |
| ปก | จัดกลาง + กรอบเส้น navy รอบหน้า | จัดซ้าย + แถบ navy ด้านบน |
| โทน | ทางการ/ราชการ | โปร่ง/นำเสนอ |

ทั้งคู่ใช้ palette และโครง 7 ส่วนเดียวกัน

## ฟอนต์ใน PDF

- เรนเดอร์ HTML ด้วย Chrome/Edge headless
- Chrome ฝัง subset ของ Anuphan ใน PDF อัตโนมัติ
- ตรวจด้วย `verify_report.mjs` ว่าชื่อ `Anuphan` ปรากฏในไบต์ของ PDF
- ถ้าเครื่องปลายทางเปิด PDF ได้ปกติ แปลว่าไม่ต้องติดตั้งฟอนต์

## ฟอนต์ใน DOCX (สำคัญ)

1. ติดตั้ง Anuphan ต่อผู้ใช้ก่อน build:
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/ensure_fonts.ps1
   ```
   สคริปต์คัดลอก `.ttf` ไป `%LOCALAPPDATA%\Microsoft\Windows\Fonts`
   และลงทะเบียน `HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts`

2. Word ต้องเปิด `EmbedTrueTypeFonts = $true` และ `SaveSubsetFonts = $false`
   เพื่อให้ได้ `word/fonts/*.odttf` ครบ (โดยเฉพาะ Bold)

3. หลัง save `postprocess_docx.ps1` จะ:
   - เติม `w:cs="Anuphan"` / `w:ascii` / `w:hAnsi` ใน `rFonts`
   - ตั้ง `w:lang w:bidi="th-TH"` ใน `styles.xml` และ run ภาษาไทย
   - ใส่ `w:noProof` เฉพาะ run ที่มีอักขระไทย
   - เพิ่ม `w:pgBorders` สี navy สำหรับ Formal

4. ตรวจด้วย `verify_docx.ps1`:
   - มี `word/fonts/*.odttf` อย่างน้อย 1 ไฟล์
   - `fontTable.xml` อ้าง Anuphan + `embedRegular`
   - `styles.xml` มี `w:bidi="th-TH"`
   - เปิดใน Word แล้วได้ 3 หน้า และข้อความครบ

## เหตุผลที่ต้องฝังฟอนต์

DOCX เก็บเพียง "ชื่อฟอนต์" ไม่ได้เก็บตัวอักษรภาพ หากเครื่องปลายทางไม่มี Anuphan
Word จะแทนด้วยฟอนต์อื่นและสระ/วรรณยุกต์ไทยอาจเพี้ยนหรือเป็นกล่อง
การฝังทำให้ไฟล์ self-contained และแสดงใน preview ของ Claude Cowork ได้ถูกต้อง

## กราฟใน DOCX

- ใช้ PNG ที่เรนเดอร์จาก HTML การ์ดเดียวกัน (720×330 @2x)
- วางในแถวสุดท้ายของตารางผลการดำเนินงาน (merged 4 ช่อง)
- กำหนด `Width = 330pt` คงอัตราส่วน
- ข้อดี: ไม่ลอยไปหน้าอื่น, แก้ตำแหน่งได้ยากแต่ตำแหน่งถูกต้องเสมอ

## ข้อจำกัดที่รู้

- DOCX เป็นการประมาณดีไซน์ด้วย Word ไม่พิกเซลเหมือน PDF
- Word อาจปรับความสูงแถว/ระยะบรรทัดต่างจาก Chrome เล็กน้อย
- ต้องตรวจหน้าหลังเปิดจริงทุกครั้ง (in-build count อาจไม่ตรง)
