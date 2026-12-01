# แดชบอร์ดงบประมาณ Q3/2569 (Live จาก Google Drive)

แดชบอร์ดแบบ Live Artifact (ประเภท Data) ที่ดึงข้อมูลจาก Google Drive connector ใหม่ทุกครั้งที่เปิด

- Artifact: https://claude.ai/artifact/MTBY7MNYYHHr6YuJ7XRyuc

## แหล่งข้อมูล

| ชุดข้อมูล | ไฟล์ใน Drive | เครื่องมือ connector |
|---|---|---|
| `categories` | `04_Budget/Q3_Budget_Draft_v2.xlsx` ชีต Summary | `download_file_content` |
| `departments` | `04_Budget/Q3_Budget_Draft_v2.xlsx` ชีต By_Department | `download_file_content` |
| `financials` | `04_financial_statement_q1q4.csv` | `read_file_content` |

สำเนาไฟล์ทั้งสองอยู่ใน `GoogleDrive_Lab_Pack/Drive_Content/` ของ repo นี้

## สิ่งที่แสดง

- KPI: งบรวม Q3, % เพิ่มจาก Q2, หมวดที่โตเร็วสุด, แผนกงบสูงสุด
- กราฟแท่ง Q2 vs Q3 ตามหมวด และกราฟโดนัทตามแผนก
- งบประมาณเทียบรายได้จริงรายไตรมาส (งบการเงินเป็นปี 2025 จึงจับคู่ตามไตรมาสเดียวกัน)
- ตารางหมวดและตารางแผนกที่กดหัวคอลัมน์เพื่อจัดเรียงได้

## ไฟล์

- `index.html` — หน้าแดชบอร์ด (loader ที่แตกไฟล์ .xlsx ในเบราว์เซอร์, calc ของ KPI และงบเทียบรายได้, กราฟ d3)
- `test_loaders.mjs` — ทดสอบ loader และ calc กับไฟล์จริงใน Node: `node test_loaders.mjs`
