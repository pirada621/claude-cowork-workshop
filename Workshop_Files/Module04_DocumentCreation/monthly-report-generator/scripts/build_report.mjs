#!/usr/bin/env node
/**
 * build_report.mjs — render a Thai monthly sales report (HTML → PDF, Word).
 *
 * Usage:
 *   node scripts/build_report.mjs --data report-data.json --template formal \
 *     --out output --formats pdf,docx,html
 *
 * Options:
 *   --template formal|modern   (required)
 *   --out <dir>                output folder (default: ./output)
 *   --formats pdf,docx,html    any subset (default: pdf,docx)
 *   --name <basename>          default: sales_report_<variant>
 *   --allow-mismatch           do not fail when product/team sums differ from total
 *   --no-verify                skip automatic verification
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  normaliseData, validateData, buildViewModel, renderTemplate, fmtNumber,
} from './lib/data.mjs';

const __filename = fileURLToPath(import.meta.url);
const SKILL_DIR = path.resolve(path.dirname(__filename), '..');
const TEMPLATE_DIR = path.join(SKILL_DIR, 'assets', 'templates');
const FONT_DIR = path.join(SKILL_DIR, 'assets', 'fonts');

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

function fail(msg) {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  fail('Chrome/Edge not found. Set CHROME_PATH to chrome.exe / msedge.exe.');
}

function fileUrl(p) {
  return 'file:///' + path.resolve(p).replaceAll('\\', '/').replaceAll(' ', '%20');
}

function runChrome(chrome, args, label) {
  const res = spawnSync(chrome, args, { encoding: 'utf8', timeout: 120000 });
  if (res.status !== 0) {
    console.error(res.stdout || '');
    console.error(res.stderr || '');
    fail(`${label} failed (Chrome exit ${res.status})`);
  }
}

function pdfPageCount(pdfPath) {
  const buf = fs.readFileSync(pdfPath);
  const text = buf.toString('latin1');
  return (text.match(/\/Type\s*\/Page[^s]/g) || []).length;
}

function chartHtml(view) {
  const c = view.chart;
  return `<!DOCTYPE html><html lang="th"><head><meta charset="utf-8">
<style>
@font-face{font-family:"Anuphan";src:url("${fileUrl(path.join(FONT_DIR, 'Anuphan-Regular.ttf'))}") format("truetype");font-weight:400}
@font-face{font-family:"Anuphan";src:url("${fileUrl(path.join(FONT_DIR, 'Anuphan-SemiBold.ttf'))}") format("truetype");font-weight:600}
@font-face{font-family:"Anuphan";src:url("${fileUrl(path.join(FONT_DIR, 'Anuphan-Bold.ttf'))}") format("truetype");font-weight:700}
*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}
body{font-family:"Anuphan",sans-serif;color:#1b1f27;width:720px;height:330px;padding:18px 22px}
.t{font-size:16px;font-weight:600}.s{font-size:12px;color:#9aa1ac;margin-bottom:14px}
.plot{position:relative;height:190px;display:flex;align-items:flex-end;gap:44px;padding:22px 20px 0}
.tline{position:absolute;left:20px;right:20px;border-top:1.5px dashed #3a5286}
.tline span{position:absolute;right:0;top:-16px;font-size:11px;color:#3a5286;background:#fff;padding-left:6px}
.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.bar{width:100%;max-width:110px;border-radius:6px 6px 0 0;position:relative}
.prev{background:#cdd3dd}.target{background:#b7c0d6}.actual{background:#1F3864}
.bv{position:absolute;top:-19px;left:0;right:0;text-align:center;font-size:13px;font-weight:600}
.bl{font-size:12px;color:#6b7280;margin-top:8px}
</style></head><body>
<div class="t">ยอดขาย เทียบเป้าหมาย</div><div class="s">หน่วย: ล้านบาท</div>
<div class="plot">
  <div class="tline" style="bottom:${c.targetLinePct}%"><span>เป้า ${c.targetShort}</span></div>
  <div class="col"><div class="bar prev" style="height:${c.prevPct}%"><span class="bv">${c.prevShort}</span></div><div class="bl">${view.meta.prevMonthShort}</div></div>
  <div class="col"><div class="bar target" style="height:${c.targetPct}%"><span class="bv">${c.targetShort}</span></div><div class="bl">เป้าหมาย</div></div>
  <div class="col"><div class="bar actual" style="height:${c.actualPct}%"><span class="bv">${c.actualShort}</span></div><div class="bl">ผลจริง ${view.meta.monthShort}</div></div>
</div>
</body></html>`;
}

const args = parseArgs(process.argv.slice(2));
if (!args.data || args.data === true) fail('--data <report-data.json> is required');
if (!args.template || args.template === true) fail('--template formal|modern is required');
const variant = String(args.template).toLowerCase();
if (!['formal', 'modern'].includes(variant)) fail('--template must be "formal" or "modern"');

const outDir = path.resolve(args.out && args.out !== true ? args.out : 'output');
const formats = String(args.formats || 'pdf,docx').split(',').map((s) => s.trim()).filter(Boolean);
const baseName = String(args.name && args.name !== true ? args.name : `sales_report_${variant}`);

const rawData = JSON.parse(fs.readFileSync(path.resolve(args.data), 'utf8').replace(/^\uFEFF/, ''));
const data = normaliseData(rawData);
const { errors, warnings } = validateData(data, { allowMismatch: Boolean(args['allow-mismatch']) });
for (const w of warnings) console.warn(`WARN: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.error('\nAsk the user for the missing values, or fix the data file. Do not guess.');
  process.exit(1);
}

const view = buildViewModel(data);
fs.mkdirSync(outDir, { recursive: true });
const buildDir = path.join(outDir, '.build');
fs.mkdirSync(buildDir, { recursive: true });

const viewPath = path.join(buildDir, 'report-view.json');
fs.writeFileSync(viewPath, JSON.stringify(view, null, 2), 'utf8');

const templatePath = path.join(TEMPLATE_DIR, `${variant}.html`);
const css = fs.readFileSync(path.join(TEMPLATE_DIR, 'base.css'), 'utf8');
let html = fs.readFileSync(templatePath, 'utf8');
html = html.replace('{{CSS}}', css);
html = renderTemplate(html, view);

// Local fonts so the HTML is self-contained apart from this folder.
const fontsOut = path.join(outDir, 'assets', 'fonts');
fs.mkdirSync(fontsOut, { recursive: true });
for (const f of ['Anuphan-Regular.ttf', 'Anuphan-Medium.ttf', 'Anuphan-SemiBold.ttf', 'Anuphan-Bold.ttf']) {
  fs.copyFileSync(path.join(FONT_DIR, f), path.join(fontsOut, f));
}

const htmlPath = path.join(outDir, `${baseName}.html`);
fs.writeFileSync(htmlPath, html, 'utf8');
console.log(`HTML  ${htmlPath}`);

const chrome = findChrome();
let pdfPath = null;
let chartPng = null;

if (formats.includes('pdf') || formats.includes('docx')) {
  const chartHtmlPath = path.join(buildDir, 'chart.html');
  fs.writeFileSync(chartHtmlPath, chartHtml(view), 'utf8');
  chartPng = path.join(buildDir, 'chart.png');
  runChrome(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--force-device-scale-factor=2', '--window-size=720,330',
    '--default-background-color=FFFFFFFF', '--virtual-time-budget=2500',
    `--screenshot=${chartPng}`, fileUrl(chartHtmlPath),
  ], 'chart screenshot');
}

if (formats.includes('pdf')) {
  pdfPath = path.join(outDir, `${baseName}.pdf`);
  runChrome(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
    '--no-pdf-header-footer', '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=3000', `--print-to-pdf=${pdfPath}`, fileUrl(htmlPath),
  ], 'PDF render');
  const pages = pdfPageCount(pdfPath);
  console.log(`PDF   ${pdfPath}  (${pages} หน้า)`);
  if (pages !== 3) console.warn(`WARN: PDF has ${pages} pages; the template is designed for exactly 3.`);
}

if (formats.includes('docx')) {
  const docxPath = path.join(outDir, `${baseName}.docx`);
  const ps = spawnSync('powershell', [
    '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(SKILL_DIR, 'scripts', 'make_docx.ps1'),
    '-ViewJson', viewPath, '-Variant', variant, '-Out', docxPath, '-ChartPng', chartPng || '',
  ], { stdio: 'inherit', timeout: 240000 });
  if (ps.status !== 0) fail(`Word build failed (exit ${ps.status})`);
  console.log(`DOCX  ${docxPath}`);
}

if (!args['no-verify'] && formats.includes('pdf')) {
  const verifyArgs = [
    path.join(SKILL_DIR, 'scripts', 'verify_report.mjs'),
    '--data', path.resolve(args.data),
    '--out', outDir,
    '--name', baseName,
    '--template', variant,
  ];
  const vs = spawnSync(process.execPath, verifyArgs, { stdio: 'inherit', timeout: 240000 });
  if (vs.status !== 0) {
    console.error('WARN: verification reported problems. Inspect the messages above before delivering.');
    process.exitCode = 1;
  }
}

console.log(`\nเสร็จสิ้น: ${path.join(outDir, baseName)}.{pdf,docx}`);
console.log(`ยอดขายรวม ${fmtNumber(data.sales.total)} บาท | เป้า ${fmtNumber(data.sales.target)} | เดือนก่อน ${fmtNumber(data.sales.prevMonth)}`);
