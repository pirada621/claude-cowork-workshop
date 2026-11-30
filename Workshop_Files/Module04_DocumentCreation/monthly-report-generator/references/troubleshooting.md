# Troubleshooting

## PDF

### PDF ออก 4 หน้าแทน 3
- เนื้อหายาวเกิน: ลดข้อความ highlight/issues หรือลด `topN`
- ตรวจว่าเทมเพลตยังมี `@page` A4 และ `page-break` ครบ
- เปิด `output/*.html` ใน Chrome แล้ว Print Preview ดูว่าล้นตรงไหน

### ภาษาไทยใน PDF เป็นกล่อง
- ตรวจว่า `assets/fonts/Anuphan-*.ttf` มีอยู่จริง
- ตรวจว่า HTML ที่สร้างมี `@font-face` ชี้ `assets/fonts/...`
- อย่าเปิด HTML ด้วย `file://` แบบที่บล็อก local font; build ใช้ `--allow-file-access-from-files`

### Chrome/Edge not found
- ติดตั้ง Chrome หรือ Edge
- หรือตั้ง `CHROME_PATH` เป็น path ของ `chrome.exe` / `msedge.exe`

## DOCX

### Word รายงาน 4–5 หน้า แต่ PDF 3 หน้า
- Word paginate ต่างจาก Chrome เล็กน้อย
- ตรวจหน้าจริงด้วย `verify_docx.ps1` (เปิดไฟล์ใหม่แล้วนับ)
- ลดความสูงแถว/ระยะ before ของ section หรือลดขนาดกราฟ
- อย่าเชื่อ `WORD pages` จากรอบ build อย่างเดียว ให้ reopen ตรวจ

### มีหน้าเปล่าหน้าสุดท้าย
- paragraph mark สุดท้ายตกไปหน้าถัดไป
- แก้โดยตั้งย่อหน้าสุดท้ายเป็น 1pt (`Set-Para 0 0 0 1; $sel.Font.Size = 1`)
- ตรวจ footer ว่าสูงไม่เกินพื้นที่ขอบล่าง (ตั้ง line spacing 10pt, before/after 0)

### กราฟไปอยู่หน้าใหม่ทั้งที่ที่เหลือยังเยอะ
- อย่าใช้ `InlineShapes.AddPicture` ลอย ๆ หลังตาราง
- ใส่รูปในแถวสุดท้ายของตาราง (merged cell) เพื่อล็อกตำแหน่ง
- ตั้ง `AllowBreakAcrossPages = $false`

### ตารางหัวข้อทับแถวรวม
- ตรวจว่าไม่มีตารางสองตัวติดกันโดยไม่มีย่อหน้าคั่น
- หลังสร้างตาราง ให้ `EndKey(6)` แล้วเพิ่มย่อหน้า 1pt ก่อนสร้างตารางถัดไป
- อย่าตั้งความสูงแถวเป็นแบบ exact (`HeightRule = 0`) กับแถวที่มีข้อความ

### `The requested member of the collection does not exist`
- มักเกิดจาก `Cell(row, col)` เมื่อตารางมีจำนวนคอลัมน์ไม่ตรง (ตารางถูก merge)
- ตรวจว่าได้ `AfterTable`/`TypeParagraph` คั่นก่อนสร้างตารางใหม่
- หลีกเลี่ยง `Borders.Item(-5/-6)` กับ cell; ใช้กับ table เท่านั้น

### `LineWidth` error
- ค่า `LineWidth` ต้องเป็น enum ที่ถูกต้องของ Word
- ใช้ `4` (0.5pt), `8` (1pt), `18` (2.25pt); **ห้ามใช้ 16**

### ฟอนต์ไม่ฝัง (`No embedded fonts found`)
- ยังไม่ได้ติดตั้ง Anuphan สำหรับผู้ใช้ปัจจุบัน → รัน `scripts/ensure_fonts.ps1`
- Word ไม่ได้เปิด `EmbedTrueTypeFonts` → ตรวจใน `make_docx.ps1`
- ปิด Word ที่ค้างอยู่แล้ว build ใหม่

### ภาษาไทยมีเส้นแดง spell-check
- `postprocess_docx.ps1` ต้องใส่ `w:noProof` ใน run ที่มีอักขระไทย
- ตรวจว่า `w:bidi="th-TH"` ถูกตั้งใน `styles.xml` และ run

### ZIP/DOCX เปิดไม่ได้หลัง repack
- ต้องใช้ชื่อ entry เป็น forward slash `/`
- `ZipFile.CreateFromDirectory` บน Windows อาจใส่ `\` ทำให้ Word เปิดไม่ได้
- สคริปต์ repack เองด้วย `ZipArchive` และแทน `\` → `/`

## ข้อมูล

### `JSON.parse` error ที่ขึ้นต้นด้วย `\uFEFF`
- ไฟล์มี BOM (PowerShell 5.1 `Set-Content -Encoding UTF8` ใส่ BOM)
- build ล่าสุด strip BOM แล้ว; ถ้าใช้สคริปต์เก่า ให้ save เป็น UTF-8 without BOM

### ผลรวมสินค้า/ทีมไม่ตรง
- ระบบจะหยุดและแจ้งส่วนต่าง (ไม่แก้ให้เงียบ ๆ)
- ตรวจข้อมูลต้นทาง; ถ้าจงใจไม่ครบ ให้ใช้ `--allow-mismatch` และระบุหมายเหตุ

### parse_raw ไม่พบข้อมูล
- ตรวจหัวข้อในไฟล์ดิบว่าตรงกับที่ parser คาด (เช่น `ยอดขาย:`, `สินค้าขายดี:`)
- รูปแบบสินค้าต้องเป็น `1. ชื่อ (40 เครื่อง, 1,000,000 บาท)`
- ถ้าไฟล์ไม่ตรงรูปแบบ ให้เขียน JSON เองตาม `references/data-schema.md`

### argument ภาษาไทยเพี้ยนบน PowerShell
- ใช้ `--meta meta.json` แทนการส่ง `--company "บริษัท ..."` ทาง command line
- หรือใช้ PowerShell 7 / ตั้ง code page UTF-8

## เครื่องมือ

### Word COM ค้าง/เปิดไฟล์ไม่ได้
- ปิด WINWORD.EXE ที่ค้าง แล้วรันใหม่
- ตรวจว่าไฟล์ปลายทางไม่ได้เปิดอยู่ใน Word
- `verify_docx.ps1` เปิดแบบ read-only; ถ้าค้างให้ kill process

### WinRT/PdfDocument error
- ต้องโหลด type ด้วย `ContentType = WindowsRuntime`
- `PdfPage` ไม่มี `Close()`; ให้ปล่อยให้ GC
- ใช้ Windows 10/11 ที่มี `Windows.Data.Pdf`

## Checklist ก่อนส่ง

- [ ] `verify_report.mjs` ขึ้น `VERIFY PASS`
- [ ] PDF 3 หน้า, DOCX 3 หน้าเมื่อ reopen
- [ ] เปิดภาพทุกหน้าแล้วไม่มีข้อความทับ/ล้น/หน้าเปล่า
- [ ] ตัวเลขสำคัญตรงกับ JSON ต้นทาง
- [ ] ฟอนต์ไทยไม่เป็นกล่อง
- [ ] บอกผู้ใช้ถึงไฟล์และข้อจำกัด (ถ้ามี)
