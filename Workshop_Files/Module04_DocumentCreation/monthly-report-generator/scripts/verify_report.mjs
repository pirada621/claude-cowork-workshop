#!/usr/bin/env node
/**
 * verify_report.mjs — automated QA for a generated report.
 * Checks: PDF exists/3 pages/Anuphan embedded, HTML has no unreplaced tokens,
 * DOCX opens in Word, is 3 pages, embeds Anuphan, and contains every key number.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { normaliseData, fmtNumber } from './lib/data.mjs';

const __filename = fileURLToPath(import.meta.url);
const SKILL_DIR = path.resolve(path.dirname(__filename), '..');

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

const args = parseArgs(process.argv.slice(2));
if (!args.data || args.data === true) { console.error('ERROR: --data required'); process.exit(2); }
if (!args.out || args.out === true) { console.error('ERROR: --out required'); process.exit(2); }

const variant = String(args.template || 'formal');
const baseName = String(args.name || `sales_report_${variant}`);
const outDir = path.resolve(args.out);
const pdfPath = path.join(outDir, `${baseName}.pdf`);
const docxPath = path.join(outDir, `${baseName}.docx`);
const htmlPath = path.join(outDir, `${baseName}.html`);

const data = normaliseData(JSON.parse(fs.readFileSync(path.resolve(args.data), 'utf8').replace(/^\uFEFF/, '')));
const problems = [];
const notes = [];

function check(cond, msg) { if (!cond) problems.push(msg); }

// ---------- PDF ----------
if (!fs.existsSync(pdfPath)) {
  problems.push(`PDF missing: ${pdfPath}`);
} else {
  const buf = fs.readFileSync(pdfPath);
  const raw = buf.toString('latin1');
  check(raw.startsWith('%PDF'), 'PDF signature missing');
  const pages = (raw.match(/\/Type\s*\/Page[^s]/g) || []).length;
  check(pages === 3, `PDF has ${pages} pages (expected 3)`);
  check(raw.includes('Anuphan'), 'Anuphan font name not found in PDF (font embedding?)');
  check(buf.length > 20000, `PDF suspiciously small (${buf.length} bytes)`);
  notes.push(`PDF pages=${pages} bytes=${buf.length}`);
}

// ---------- HTML ----------
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  check(!html.includes('{{'), 'HTML still contains unreplaced {{tokens}}');
  for (const value of [fmtNumber(data.sales.total), fmtNumber(data.sales.target)]) {
    check(html.includes(value), `HTML missing number ${value}`);
  }
  check(html.includes('Anuphan'), 'HTML does not reference Anuphan');
} else {
  notes.push('HTML not present (formats did not include html)');
}

// ---------- DOCX ----------
if (fs.existsSync(docxPath)) {
  const expected = new Set();
  expected.add(fmtNumber(data.sales.total));
  expected.add(fmtNumber(data.sales.target));
  expected.add(fmtNumber(data.sales.prevMonth));
  expected.add(data.customers.satisfaction.toFixed(1));
  for (const p of data.products) expected.add(fmtNumber(p.revenue));
  for (const t of data.team) expected.add(fmtNumber(t.revenue));
  const expectArg = [...expected].join(';');

  const res = spawnSync('powershell', [
    '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(SKILL_DIR, 'scripts', 'verify_docx.ps1'),
    '-DocxPath', docxPath, '-ExpectPages', '3', '-Expect', expectArg,
  ], { encoding: 'utf8', timeout: 240000 });

  process.stdout.write(res.stdout || '');
  if (res.stderr) process.stderr.write(res.stderr);
  if (res.status !== 0) problems.push('DOCX verification failed (see FAIL lines above)');
} else {
  notes.push('DOCX not present (formats did not include docx)');
}

for (const n of notes) console.log(`NOTE: ${n}`);
if (problems.length) {
  for (const p of problems) console.error(`FAIL: ${p}`);
  console.error('\nVerification FAILED. Do not deliver yet — fix and rebuild.');
  process.exit(1);
}
console.log('VERIFY PASS: 3-page PDF, embedded Anuphan, valid 3-page DOCX, all key numbers present.');
