#!/usr/bin/env node
/**
 * parse_raw.mjs — extract report data from the workshop raw-data text format.
 *
 * Usage:
 *   node scripts/parse_raw.mjs <raw.txt> --out report-data.json \
 *     --company "บริษัท ..." --department "ฝ่ายขาย" \
 *     --prepared-by "ฝ่ายขายและการตลาด" --approved-by "ผู้จัดการฝ่ายขาย" \
 *     --prepared-date "3 เมษายน 2569" --period "1 – 31 มีนาคม 2569"
 *
 * If your source is CSV/Excel/free-form text, do not force this parser:
 * write report-data.json by hand following references/data-schema.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { num, normaliseData, validateData, fmtNumber } from './lib/data.mjs';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) { args[key] = next; i++; }
      else args[key] = true;
    } else args._.push(a);
  }
  return args;
}

function sectionLines(text, startLabel, stopLabels) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim().startsWith(startLabel));
  if (start < 0) return [];
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (stopLabels.some((s) => line.startsWith(s))) break;
    out.push(line);
  }
  return out;
}

function firstMatch(text, re) {
  const m = text.match(re);
  return m ? m[1] : undefined;
}

function suggestAction(problem) {
  const p = problem.toLowerCase();
  if (p.includes('สต็อก') || p.includes('stock') || p.includes('เหลือน้อย')) {
    return 'เร่งสั่งสต็อกเพิ่มและกำหนดจุดสั่งซื้อซ้ำ (Reorder Point) พร้อมติดตามยอดคงเหลือรายสัปดาห์';
  }
  if (p.includes('ยกเลิก') || p.includes('ราคา') || p.includes('churn')) {
    return 'ทบทวนกลยุทธ์ราคา จัดแพ็กเกจคุ้มค่า และเปิด Loyalty Program เพื่อรักษาฐานลูกค้า';
  }
  if (p.includes('crm') || p.includes('ระบบ') || p.includes('downtime')) {
    return 'ประสานทีม IT ตรวจสอบเสถียรภาพระบบ และจัดทำแผนสำรองข้อมูล/ระบบฉุกเฉิน';
  }
  return 'มอบหมายผู้รับผิดชอบ วิเคราะห์สาเหตุ และกำหนดวันติดตามผลภายใน 2 สัปดาห์';
}

function parseRaw(text) {
  const header = firstMatch(text, /รายงานประจำเดือน\s*([ก-๙]+)\s*(\d{4})/);
  const month = header ?? '';
  const year = firstMatch(text, /รายงานประจำเดือน\s*[ก-๙]+\s*(\d{4})/) ?? '';

  const salesLines = sectionLines(text, 'ยอดขาย:', ['ลูกค้า:', 'สินค้าขายดี:', 'ทีมขาย:', 'ปัญหาที่พบ:', 'แผนเดือนหน้า:']);
  const salesText = salesLines.join('\n');
  const total = num(firstMatch(salesText, /ยอดรวม:\s*([\d,]+)/) ?? '');
  const target = num(firstMatch(salesText, /เป้าหมาย:\s*([\d,]+)/) ?? '');
  const prevMonth = num(firstMatch(salesText, /เดือนที่แล้ว:\s*([\d,]+)/) ?? '');

  const customerLines = sectionLines(text, 'ลูกค้า:', ['สินค้าขายดี:', 'ทีมขาย:', 'ปัญหาที่พบ:', 'แผนเดือนหน้า:']);
  const customerText = customerLines.join('\n');
  const customers = {
    new: num(firstMatch(customerText, /ลูกค้าใหม่:\s*([\d,]+)/) ?? 0),
    active: num(firstMatch(customerText, /ลูกค้าเดิม:\s*([\d,]+)/) ?? 0),
    churn: num(firstMatch(customerText, /ลูกค้าหาย:\s*([\d,]+)/) ?? 0),
    satisfaction: num(firstMatch(customerText, /Satisfaction:\s*([\d.]+)/i) ?? 0),
  };

  const productLines = sectionLines(text, 'สินค้าขายดี:', ['ทีมขาย:', 'ปัญหาที่พบ:', 'แผนเดือนหน้า:']);
  const products = [];
  for (const line of productLines) {
    const m = line.match(/^\d+\.\s*(.+?)\s*\(([\d,]+)\s*([^,]+),\s*([\d,]+)\s*บาท\)/);
    if (m) products.push({ name: m[1].trim(), units: num(m[2]), revenue: num(m[4]) });
  }

  const teamLines = sectionLines(text, 'ทีมขาย:', ['ปัญหาที่พบ:', 'แผนเดือนหน้า:']);
  const team = [];
  for (const line of teamLines) {
    const m = line.match(/^-\s*(.+?):\s*([\d,]+)\s*บาท/);
    if (m) team.push({ name: m[1].trim(), revenue: num(m[2]) });
  }

  const issueLines = sectionLines(text, 'ปัญหาที่พบ:', ['แผนเดือนหน้า:']);
  const issues = issueLines.map((line) => {
    const raw = line.replace(/^-\s*/, '').trim();
    const actionMatch = raw.match(/แนวทาง(?:แก้ไข)?:\s*(.+)$/);
    if (actionMatch) {
      return { problem: raw.slice(0, raw.indexOf('แนวทาง')).replace(/[–—-]\s*$/, '').trim(), action: actionMatch[1].trim() };
    }
    return { problem: raw, action: suggestAction(raw) };
  });

  const planLines = sectionLines(text, 'แผนเดือนหน้า:', []);
  const plan = planLines
    .filter((l) => l.startsWith('-'))
    .map((l) => {
      const raw = l.replace(/^-\s*/, '').trim();
      const m = raw.match(/^(.+?)\s*[–—-]\s*(ผู้รับผิดชอบ|จัดซื้อ|การตลาด|IT|หัวหน้าทีมขาย|ฝ่ายขาย|บัญชี|ฝ่ายขายและการตลาด)\s*$/);
      if (m) return { task: m[1].trim(), owner: m[2].trim() };
      return { task: raw, owner: '' };
    });

  return {
    meta: { month, year },
    sales: { total, target, prevMonth },
    customers,
    products,
    team,
    issues,
    plan,
    highlights: [],
  };
}

const args = parseArgs(process.argv.slice(2));
const input = args._[0];
if (!input) {
  console.error('Usage: node scripts/parse_raw.mjs <raw.txt> --out report-data.json [meta flags]');
  process.exit(2);
}
const text = fs.readFileSync(path.resolve(input), 'utf8');
const raw = parseRaw(text);

let metaFromFile = {};
if (args.meta && args.meta !== true) {
  metaFromFile = JSON.parse(fs.readFileSync(path.resolve(args.meta), 'utf8').replace(/^\uFEFF/, ''));
}

const cliOverrides = {
  company: args.company,
  department: args.department,
  preparedBy: args['prepared-by'],
  approvedBy: args['approved-by'],
  preparedDate: args['prepared-date'],
  period: args.period,
  nextMonth: args['next-month'],
  reportTitle: args.title,
  footerNote: args['footer-note'],
};
for (const k of Object.keys(cliOverrides)) {
  if (cliOverrides[k] === undefined || cliOverrides[k] === true) delete cliOverrides[k];
}
const metaOverrides = { ...metaFromFile, ...cliOverrides };

raw.meta = { ...raw.meta, ...metaOverrides };
if (!raw.meta.period) {
  raw.meta.period = `เดือน${raw.meta.month} ${raw.meta.year}`.trim();
  console.error('WARN: --period not provided; using month label. Ask the user for the exact reporting period.');
}
if (!raw.meta.preparedDate) {
  console.error('WARN: --prepared-date not provided. Ask the user before delivering.');
}

const data = normaliseData(raw);
const { errors, warnings } = validateData(data, { strictMeta: false, allowMismatch: true });

const out = args.out && args.out !== true ? path.resolve(args.out) : path.resolve('report-data.json');
fs.writeFileSync(out, JSON.stringify(raw, null, 2) + '\n', 'utf8');

console.log(`WROTE ${out}`);
console.log(`ยอดขายรวม: ${fmtNumber(raw.sales.total)} บาท | เป้า: ${fmtNumber(raw.sales.target)} | เดือนก่อน: ${fmtNumber(raw.sales.prevMonth)}`);
console.log(`สินค้า: ${raw.products.length} | ทีมขาย: ${raw.team.length} | ปัญหา: ${raw.issues.length} | แผน: ${raw.plan.length}`);
for (const w of warnings) console.log(`WARN: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  process.exitCode = 1;
}
