import pptxgen from 'pptxgenjs';

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'ฝ่ายขายและการตลาด';
pptx.company = 'ABC Technology Co., Ltd.';
pptx.subject = 'รายงานผลการดำเนินงาน Q1/2569 และกลยุทธ์ Q2';
pptx.title = 'Q1/2569 Business Review & Q2 Strategy';
pptx.lang = 'th-TH';
pptx.theme = {
  headFontFace: 'Inter',
  bodyFontFace: 'Inter',
  lang: 'th-TH',
};

const SW = 13.333;
const SH = 7.5;
const M = 0.62;
const CW = SW - M * 2;

const C = {
  navy: '003087',
  navyDeep: '001E5A',
  blue: '0073CF',
  blueSoft: 'E8F1FB',
  orange: 'FF6900',
  orangeSoft: 'FFF0E6',
  ink: '333333',
  muted: '6B7280',
  faint: '9AA3B2',
  line: 'DDE3EC',
  light: 'F5F7FA',
  white: 'FFFFFF',
  green: '1F7A4D',
  greenSoft: 'E7F4ED',
  red: 'B42318',
};

const LATIN = 'Inter';
const THAI = 'Anuphan';
const TOTAL = 13;

function tx(slide, text, o = {}) {
  const opts = {
    x: o.x ?? M,
    y: o.y ?? 1.6,
    w: o.w ?? 5,
    h: o.h ?? 0.4,
    fontFace: LATIN,
    fontSize: o.fontSize ?? 12,
    color: o.color ?? C.ink,
    bold: o.bold ?? false,
    align: o.align ?? 'left',
    valign: o.valign ?? 'top',
    margin: o.margin ?? 0,
    charSpacing: o.charSpacing ?? 0,
    lineSpacingMultiple: o.lineSpacingMultiple ?? 1,
    breakLine: false,
    isTextBox: true,
    ...o,
  };
  delete opts.fit;
  slide.addText(text, opts);
}

function shape(slide, type, o) {
  slide.addShape(type, {
    x: o.x, y: o.y, w: o.w, h: o.h,
    fill: o.fill ? { color: o.fill, transparency: o.transparency ?? 0 } : { color: C.white, transparency: 100 },
    line: o.line ? { color: o.line, width: o.lineWidth ?? 1 } : { color: 'FFFFFF', transparency: 100 },
    rectRadius: o.rectRadius,
    shadow: o.shadow,
  });
}

function footer(slide, n) {
  shape(slide, pptx.ShapeType.line, { x: M, y: 7.02, w: CW, h: 0, line: C.line, lineWidth: 0.75 });
  tx(slide, 'ABC Technology Co., Ltd.  ·  Q1/2569 Business Review', {
    x: M, y: 7.1, w: 8, h: 0.22, fontSize: 8, color: C.faint, charSpacing: 0.4,
  });
  tx(slide, `${String(n).padStart(2, '0')} / ${TOTAL}`, {
    x: SW - M - 1.2, y: 7.1, w: 1.2, h: 0.22, fontSize: 8, color: C.faint, align: 'right', charSpacing: 0.6,
  });
}

function baseSlide({ n, eyebrow, title, kicker }) {
  const slide = pptx.addSlide();
  slide.background = { color: C.white };
  tx(slide, eyebrow.toUpperCase(), {
    x: M, y: 0.38, w: 8.6, h: 0.24, fontSize: 8.5, bold: true, color: C.blue, charSpacing: 1.6,
  });
  tx(slide, title, {
    x: M, y: 0.64, w: 10.4, h: 0.58, fontSize: 23, bold: true, color: C.navy, lineSpacingMultiple: 0.95,
  });
  if (kicker) {
    tx(slide, kicker, {
      x: SW - M - 2.9, y: 0.76, w: 2.9, h: 0.34, fontSize: 9.5, color: C.muted, align: 'right',
    });
  }
  shape(slide, pptx.ShapeType.line, { x: M, y: 1.32, w: CW, h: 0, line: C.line, lineWidth: 0.75 });
  footer(slide, n);
  return slide;
}

function kpiCard(slide, { x, y, w, h, value, label, delta, deltaColor, accent }) {
  shape(slide, pptx.ShapeType.roundRect, { x, y, w, h, fill: C.light, rectRadius: 0.08 });
  shape(slide, pptx.ShapeType.rect, { x, y, w: 0.06, h, fill: accent || C.navy });
  tx(slide, value, { x: x + 0.18, y: y + 0.14, w: w - 0.3, h: 0.55, fontSize: 27, bold: true, color: C.navy, lineSpacingMultiple: 0.9 });
  tx(slide, label, { x: x + 0.18, y: y + 0.74, w: w - 0.3, h: 0.3, fontSize: 10.5, color: C.muted });
  if (delta) tx(slide, delta, { x: x + 0.18, y: y + h - 0.4, w: w - 0.3, h: 0.24, fontSize: 9.5, bold: true, color: deltaColor || C.green });
}

function chip(slide, text, { x, y, w, h = 0.28, bg = C.blueSoft, color = C.blue, size = 8.5 }) {
  shape(slide, pptx.ShapeType.roundRect, { x, y, w, h, fill: bg, rectRadius: 0.14 });
  tx(slide, text, { x, y: y + 0.02, w, h: h - 0.02, fontSize: size, bold: true, color, align: 'center', valign: 'middle' });
}

/* ================= SLIDE 1 — TITLE ================= */
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  shape(s, pptx.ShapeType.rect, { x: 0, y: 0, w: SW, h: 0.14, fill: C.orange });
  shape(s, pptx.ShapeType.rect, { x: M, y: 1.18, w: 0.07, h: 1.0, fill: C.orange });
  tx(s, 'ABC TECHNOLOGY CO., LTD.', { x: M + 0.22, y: 1.2, w: 7, h: 0.3, fontSize: 11, bold: true, color: '9FC0EE', charSpacing: 2.2 });
  tx(s, 'Q1/2569 BUSINESS REVIEW  ·  Q2 STRATEGY', { x: M + 0.22, y: 1.55, w: 7.5, h: 0.28, fontSize: 9, color: '7FB2F0', charSpacing: 1.8 });

  tx(s, 'รายงานผลการดำเนินงาน Q1/2569', { x: M, y: 2.62, w: 11.6, h: 0.95, fontSize: 42, bold: true, color: C.white, lineSpacingMultiple: 0.98 });
  tx(s, 'และกลยุทธ์ Q2', { x: M, y: 3.55, w: 9, h: 0.8, fontSize: 34, bold: true, color: '9FC0EE', lineSpacingMultiple: 1 });

  shape(s, pptx.ShapeType.line, { x: M, y: 4.72, w: 3.4, h: 0, line: C.orange, lineWidth: 2 });

  tx(s, '5 เมษายน 2569', { x: M, y: 4.95, w: 3.4, h: 0.32, fontSize: 13, bold: true, color: C.white });
  tx(s, 'ฝ่ายขายและการตลาด', { x: M, y: 5.3, w: 4.2, h: 0.3, fontSize: 11, color: 'C9D8F2' });

  tx(s, 'CONFIDENTIAL — FOR INTERNAL USE ONLY', { x: SW - M - 3.9, y: 6.65, w: 3.9, h: 0.24, fontSize: 8, color: '7FB2F0', align: 'right', charSpacing: 1.2 });

  // Hidden font-anchor runs: ensure PowerPoint embeds Anuphan (Thai complex-script font).
  s.addText('ก', { x: -3, y: -3, w: 0.4, h: 0.4, fontFace: THAI, fontSize: 1, color: C.navy });
  s.addText('ก', { x: -3, y: -2, w: 0.4, h: 0.4, fontFace: THAI, fontSize: 1, bold: true, color: C.navy });
  s.addNotes('เปิดด้วยภาพรวมสั้น ๆ: Q1 ปิดที่ 4.58 ล้านบาท เกินเป้า 7.3% และมีนาคมเป็นเดือนที่ดีที่สุด จากนั้นพาเข้าสู่กลยุทธ์ Q2 ที่ตั้งเป้า 5.5 ล้านบาท');
}

/* ================= SLIDE 2 — EXEC SUMMARY ================= */
{
  const s = baseSlide({
    n: 2,
    eyebrow: '01 · Executive Summary',
    title: 'ไตรมาสแรกปิดเกินเป้า และมีนาคมคือเดือนที่ดีที่สุด',
    kicker: 'Q1/2569 · ม.ค. – มี.ค.',
  });

  const cw = (CW - 0.48) / 4;
  const cards = [
    { value: '4.58M', label: 'ยอดขายรวม Q1 (บาท)', delta: '+7.3% สูงกว่าเป้า 4.27M', accent: C.navy },
    { value: '135', label: 'ลูกค้าใหม่ (ราย)', delta: '+12.5% สูงกว่าเป้า 120 ราย', accent: C.blue },
    { value: '4.2', label: 'CSAT (เต็ม 5.0)', delta: '+0.2 สูงกว่าเป้า 4.0', accent: C.orange },
    { value: '91%', label: 'Customer Retention', delta: '+6 pp สูงกว่าเป้า 85%', accent: C.green },
  ];
  cards.forEach((c, i) => kpiCard(s, { x: M + i * (cw + 0.16), y: 1.55, w: cw, h: 1.5, ...c }));

  tx(s, '3 สิ่งที่ต้องรู้', { x: M, y: 3.35, w: 4, h: 0.3, fontSize: 11, bold: true, color: C.navy, charSpacing: 0.6 });

  const insights = [
    {
      no: '01', title: 'มีนาคมทำสถิติ 1.93M บาท',
      body: 'เติบโต 38% จากกุมภาพันธ์ และเป็นเดือนที่สูงที่สุดในประวัติศาสตร์บริษัท',
      color: C.orange,
    },
    {
      no: '02', title: 'โน้ตบุ๊กคือเรือธง 54% ของรายได้',
      body: 'พอร์ตยังกระจุกตัวในสินค้าเดียว เสี่ยงต่อการแข่งขันราคาและสต็อก',
      color: C.blue,
    },
    {
      no: '03', title: 'ประสิทธิภาพการขายยังมีช่องว่าง',
      body: 'ดีลเฉลี่ย 33,900 บาท และ Sales Cycle 34 วัน ต่ำกว่าเป้า ต้องเร่งปรับ',
      color: C.navy,
    },
  ];
  const iw = (CW - 0.4) / 3;
  insights.forEach((it, i) => {
    const x = M + i * (iw + 0.2);
    shape(s, pptx.ShapeType.roundRect, { x, y: 3.72, w: iw, h: 2.35, fill: C.white, line: C.line, lineWidth: 1, rectRadius: 0.08 });
    tx(s, it.no, { x: x + 0.2, y: 3.88, w: 0.8, h: 0.4, fontSize: 18, bold: true, color: it.color });
    tx(s, it.title, { x: x + 0.2, y: 4.3, w: iw - 0.4, h: 0.62, fontSize: 13, bold: true, color: C.navy, lineSpacingMultiple: 1.05 });
    tx(s, it.body, { x: x + 0.2, y: 4.98, w: iw - 0.4, h: 0.95, fontSize: 9.8, color: C.muted, lineSpacingMultiple: 1.15 });
  });

  tx(s, 'BEST MONTH EVER  ·  MAR 1.93M', {
    x: M, y: 6.35, w: 6, h: 0.3, fontSize: 9, bold: true, color: C.orange, charSpacing: 1.4,
  });

  s.addNotes('สรุป 4 ตัวเลขหลัก แล้วเน้น 3 ข้อ: มีนาคมทำสถิติ, พอร์ตพึ่งโน้ตบุ๊ก, และ productivity ต่อดีลยังต่ำกว่าเป้า');
}

/* ================= SLIDE 3 — Q1 PERFORMANCE ================= */
{
  const s = baseSlide({
    n: 3,
    eyebrow: '02 · Q1 Performance',
    title: 'รายได้รายเดือนเร่งตัวขึ้นต่อเนื่อง',
    kicker: 'Actual revenue · THB',
  });

  // chart card
  shape(s, pptx.ShapeType.roundRect, { x: M, y: 1.55, w: 7.55, h: 4.55, fill: C.white, line: C.line, lineWidth: 1, rectRadius: 0.08 });
  tx(s, 'ยอดขายรายเดือน', { x: M + 0.25, y: 1.7, w: 4, h: 0.3, fontSize: 11, bold: true, color: C.navy });
  tx(s, 'หน่วย: ล้านบาท', { x: M + 0.25, y: 1.97, w: 3, h: 0.22, fontSize: 8, color: C.faint, charSpacing: 0.4 });

  const plotX = M + 0.75;
  const baseY = 5.02;
  const plotW = 6.35;
  const maxH = 2.55;
  const maxVal = 2.0;
  const vals = [1.245, 1.395, 1.925];
  const labels = ['ม.ค.', 'ก.พ.', 'มี.ค.'];
  const barW = 1.0;
  const gap = (plotW - barW * 3) / 2;

  // grid lines
  for (let i = 0; i <= 4; i++) {
    const v = i * 0.5;
    const y = baseY - (v / maxVal) * maxH;
    shape(s, pptx.ShapeType.line, { x: plotX, y, w: plotW, h: 0, line: C.line, lineWidth: 0.5 });
    tx(s, v.toFixed(1), { x: plotX - 0.45, y: y - 0.1, w: 0.38, h: 0.2, fontSize: 7.5, color: C.faint, align: 'right' });
  }

  // average target line 1.42
  const ty = baseY - (1.425 / maxVal) * maxH;
  shape(s, pptx.ShapeType.line, { x: plotX, y: ty, w: plotW, h: 0, line: C.blue, lineWidth: 1.25 });
  tx(s, '— เป้าเฉลี่ย 1.42M / เดือน', { x: M + 4.35, y: 1.72, w: 2.95, h: 0.22, fontSize: 7.8, bold: true, color: C.blue, align: 'right' });

  vals.forEach((v, i) => {
    const x = plotX + i * (barW + gap);
    const h = (v / maxVal) * maxH;
    shape(s, pptx.ShapeType.roundRect, { x, y: baseY - h, w: barW, h, fill: i === 2 ? C.navy : 'B9C4D8', rectRadius: 0.04 });
    tx(s, v.toFixed(2), { x, y: baseY - h - 0.5, w: barW, h: 0.26, fontSize: 10.5, bold: true, color: i === 2 ? C.navy : C.muted, align: 'center' });
    tx(s, labels[i], { x, y: baseY + 0.08, w: barW, h: 0.25, fontSize: 9, color: C.muted, align: 'center' });
  });

  // MoM pills under month labels
  chip(s, '+12.0% MoM', { x: plotX + barW + gap + barW / 2 - 0.55, y: 5.45, w: 1.1, bg: C.greenSoft, color: C.green, size: 8 });
  chip(s, '+38.0% MoM', { x: plotX + 2 * (barW + gap) + barW / 2 - 0.55, y: 5.45, w: 1.1, bg: C.greenSoft, color: C.green, size: 8 });

  // right insights
  const rx = M + 7.85;
  shape(s, pptx.ShapeType.roundRect, { x: rx, y: 1.55, w: SW - M - rx, h: 4.55, fill: C.light, rectRadius: 0.08 });
  tx(s, '4.58M', { x: rx + 0.25, y: 1.78, w: 3.6, h: 0.6, fontSize: 30, bold: true, color: C.navy });
  tx(s, 'ยอดขายรวม Q1 (บาท)', { x: rx + 0.25, y: 2.38, w: 3.6, h: 0.26, fontSize: 10, color: C.muted });

  shape(s, pptx.ShapeType.line, { x: rx + 0.25, y: 2.82, w: 3.6, h: 0, line: C.line, lineWidth: 0.75 });

  const rows = [
    ['ม.ค.', '1.25M', 'จุดเริ่มต้น'],
    ['ก.พ.', '1.40M', '+12.0% MoM'],
    ['มี.ค.', '1.93M', '+38.0% MoM'],
  ];
  rows.forEach((r, i) => {
    const y = 3.0 + i * 0.55;
    tx(s, r[0], { x: rx + 0.25, y, w: 0.7, h: 0.25, fontSize: 9.5, color: C.muted });
    tx(s, r[1], { x: rx + 0.95, y: y - 0.03, w: 1.4, h: 0.3, fontSize: 13, bold: true, color: C.navy });
    tx(s, r[2], { x: rx + 2.3, y: y + 0.01, w: 1.55, h: 0.24, fontSize: 8.5, color: i === 2 ? C.green : C.muted, align: 'right' });
  });

  tx(s, 'เร่งเครื่องชัดเจนในไตรมาส', { x: rx + 0.25, y: 4.95, w: 3.5, h: 0.3, fontSize: 11, bold: true, color: C.navy });
  tx(s, 'การเติบโตเร่งตัวจากหลักสิบเป็นเกือบสี่สิบเปอร์เซ็นต์ในเดือนเดียว สะท้อนทั้งดีมานด์และประสิทธิภาพทีมขาย', {
    x: rx + 0.25, y: 5.25, w: 3.55, h: 0.8, fontSize: 9.2, color: C.muted, lineSpacingMultiple: 1.15,
  });

  s.addNotes('ชี้ให้เห็นเส้นเป้าเฉลี่ย 1.42 ล้านต่อเดือน: มกราคมต่ำกว่าเป้า กุมภาพันธ์ใกล้เป้า และมีนาคมทะยานเกินเป้าชัดเจน');
}

/* ================= SLIDE 4 — Q1 VS TARGET ================= */
{
  const s = baseSlide({
    n: 4,
    eyebrow: '03 · Target vs Actual',
    title: 'ภาพรวมทำได้ 107.3% ของเป้า แต่ยังมี 2 จุดที่ต้องเร่ง',
    kicker: 'Q1/2569 scorecard',
  });

  // left big number card
  shape(s, pptx.ShapeType.roundRect, { x: M, y: 1.55, w: 4.55, h: 4.55, fill: C.navy, rectRadius: 0.1 });
  tx(s, 'ACHIEVEMENT', { x: M + 0.32, y: 1.8, w: 3.5, h: 0.24, fontSize: 8.5, bold: true, color: '9FC0EE', charSpacing: 1.8 });
  tx(s, '107.3%', { x: M + 0.32, y: 2.08, w: 3.9, h: 0.95, fontSize: 48, bold: true, color: C.white });
  tx(s, 'ของเป้าหมาย Q1', { x: M + 0.32, y: 3.02, w: 3.5, h: 0.3, fontSize: 11, color: 'C9D8F2' });

  // progress bar
  shape(s, pptx.ShapeType.roundRect, { x: M + 0.32, y: 3.55, w: 3.9, h: 0.14, fill: '2A4A8C', rectRadius: 0.07 });
  shape(s, pptx.ShapeType.roundRect, { x: M + 0.32, y: 3.55, w: 3.9 * 1.0, h: 0.14, fill: C.orange, rectRadius: 0.07 });
  shape(s, pptx.ShapeType.line, { x: M + 0.32 + 3.9 * 0.932, y: 3.42, w: 0, h: 0.4, line: C.white, lineWidth: 1 });

  const stats = [
    ['เป้าหมาย', '4.27M'],
    ['ผลจริง', '4.58M'],
    ['ส่วนต่าง', '+310K'],
  ];
  stats.forEach((st, i) => {
    const x = M + 0.32 + i * 1.32;
    tx(s, st[0], { x, y: 3.9, w: 1.2, h: 0.22, fontSize: 8.5, color: '9FC0EE' });
    tx(s, st[1], { x, y: 4.14, w: 1.25, h: 0.34, fontSize: 14, bold: true, color: C.white });
  });

  tx(s, 'เติบโต +920K จาก Q1 สู่เป้า Q2', { x: M + 0.32, y: 5.35, w: 3.9, h: 0.3, fontSize: 9.5, color: 'C9D8F2' });

  // right KPI scorecard
  const kx = M + 4.85;
  const kw = SW - M - kx;
  shape(s, pptx.ShapeType.roundRect, { x: kx, y: 1.55, w: kw, h: 4.55, fill: C.white, line: C.line, lineWidth: 1, rectRadius: 0.08 });

  const headerY = 1.72;
  tx(s, 'ตัวชี้วัด', { x: kx + 0.22, y: headerY, w: 2.4, h: 0.24, fontSize: 8.5, bold: true, color: C.muted, charSpacing: 0.4 });
  tx(s, 'เป้า', { x: kx + 3.05, y: headerY, w: 1.0, h: 0.24, fontSize: 8.5, bold: true, color: C.muted, align: 'right' });
  tx(s, 'จริง', { x: kx + 4.1, y: headerY, w: 1.0, h: 0.24, fontSize: 8.5, bold: true, color: C.muted, align: 'right' });
  tx(s, 'ผล', { x: kx + 5.15, y: headerY, w: 0.95, h: 0.24, fontSize: 8.5, bold: true, color: C.muted, align: 'right' });
  shape(s, pptx.ShapeType.line, { x: kx + 0.2, y: 2.02, w: kw - 0.4, h: 0, line: C.line, lineWidth: 0.75 });

  const kpis = [
    ['ยอดขายรวม', '4.27M', '4.58M', '107.3%', true],
    ['ลูกค้าใหม่', '120', '135', '112.5%', true],
    ['Retention', '85%', '91%', '107.1%', true],
    ['CSAT', '4.0', '4.2', '105.0%', true],
    ['Average Deal Size', '35,000', '33,900', '96.9%', false],
    ['Sales Cycle', '30 วัน', '34 วัน', '88.2%', false],
  ];
  kpis.forEach((k, i) => {
    const y = 2.12 + i * 0.6;
    if (i % 2 === 1) shape(s, pptx.ShapeType.rect, { x: kx + 0.15, y: y - 0.06, w: kw - 0.3, h: 0.52, fill: C.light });
    tx(s, k[0], { x: kx + 0.22, y: y + 0.05, w: 2.6, h: 0.28, fontSize: 9.8, color: C.ink });
    tx(s, k[1], { x: kx + 2.9, y: y + 0.05, w: 1.1, h: 0.28, fontSize: 9.8, color: C.muted, align: 'right' });
    tx(s, k[2], { x: kx + 3.95, y: y + 0.05, w: 1.1, h: 0.28, fontSize: 9.8, bold: true, color: C.navy, align: 'right' });
    chip(s, k[3], {
      x: kx + 5.12, y: y + 0.05, w: 0.92, h: 0.27,
      bg: k[4] ? C.greenSoft : C.orangeSoft, color: k[4] ? C.green : C.orange, size: 8,
    });
  });

  shape(s, pptx.ShapeType.ellipse, { x: kx + 0.22, y: 5.92, w: 0.1, h: 0.1, fill: C.green });
  tx(s, 'เกินเป้า 4 ตัวชี้วัด', { x: kx + 0.4, y: 5.85, w: 2.2, h: 0.2, fontSize: 8, color: C.green });
  tx(s, 'ต้องเร่ง: ดีลเฉลี่ยและรอบการขาย', { x: kx + 2.4, y: 5.85, w: kw - 2.6, h: 0.2, fontSize: 8, bold: true, color: C.orange, align: 'right' });

  s.addNotes('ย้ำว่าภาพรวมเกินเป้า แต่ Deal Size และ Sales Cycle ยังไม่ถึงเป้า จึงเป็นโจทย์หลักของ Q2 ในการเพิ่ม productivity');
}

/* ================= SLIDE 5 — PRODUCT ================= */
{
  const s = baseSlide({
    n: 5,
    eyebrow: '04 · Product Performance',
    title: 'โน้ตบุ๊กคือเรือธง แต่พอร์ตยังกระจุกตัว',
    kicker: 'Revenue mix Q1',
  });

  const mix = [
    { name: 'โน้ตบุ๊ก', pct: 54, color: C.navy },
    { name: 'จอมอนิเตอร์', pct: 22, color: C.blue },
    { name: 'แท็บเล็ต', pct: 16, color: '7FB2F0' },
    { name: 'อื่น ๆ', pct: 8, color: C.orange },
  ];

  // 100% stacked bar
  const bx = M;
  const by = 1.95;
  const bw = CW;
  const bh = 0.72;
  let cursor = bx;
  mix.forEach((m) => {
    const w = (m.pct / 100) * bw;
    shape(s, pptx.ShapeType.rect, { x: cursor, y: by, w, h: bh, fill: m.color });
    tx(s, `${m.pct}%`, { x: cursor, y: by + 0.19, w, h: 0.34, fontSize: 14, bold: true, color: C.white, align: 'center' });
    cursor += w;
  });

  // legend cards
  const lw = (CW - 0.54) / 4;
  mix.forEach((m, i) => {
    const x = M + i * (lw + 0.18);
    shape(s, pptx.ShapeType.rect, { x, y: 3.15, w: 0.14, h: 0.14, fill: m.color });
    tx(s, m.name, { x: x + 0.24, y: 3.1, w: lw - 0.3, h: 0.3, fontSize: 10.5, bold: true, color: C.ink });
    tx(s, `สัดส่วนรายได้ ${m.pct}%`, { x: x + 0.24, y: 3.38, w: lw - 0.3, h: 0.24, fontSize: 8.5, color: C.muted });
  });

  // insight blocks
  const iy = 3.95;
  shape(s, pptx.ShapeType.roundRect, { x: M, y: iy, w: CW * 0.48, h: 2.05, fill: C.light, rectRadius: 0.08 });
  tx(s, '54%', { x: M + 0.25, y: iy + 0.18, w: 1.7, h: 0.6, fontSize: 28, bold: true, color: C.navy });
  tx(s, 'ของรายได้มาจากโน้ตบุ๊ก', { x: M + 1.95, y: iy + 0.32, w: 3.8, h: 0.4, fontSize: 11, bold: true, color: C.navy });
  tx(s, 'แม้เป็นจุดแข็ง แต่การพึ่งสินค้าเดียวทำให้เสี่ยงต่อสงครามราคาและปัญหาสต็อก', {
    x: M + 0.25, y: iy + 0.95, w: CW * 0.48 - 0.5, h: 0.7, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.15,
  });

  shape(s, pptx.ShapeType.roundRect, { x: M + CW * 0.5 + 0.18, y: iy, w: CW * 0.48 - 0.18, h: 2.05, fill: C.orangeSoft, rectRadius: 0.08 });
  tx(s, 'โอกาส Q2', { x: M + CW * 0.5 + 0.42, y: iy + 0.2, w: 2, h: 0.26, fontSize: 9, bold: true, color: C.orange, charSpacing: 1 });
  tx(s, 'ดัน Cross-sell อุปกรณ์เสริมและสัญญาบริการ', { x: M + CW * 0.5 + 0.42, y: iy + 0.55, w: CW * 0.48 - 0.8, h: 0.7, fontSize: 13, bold: true, color: C.navy, lineSpacingMultiple: 1.05 });
  tx(s, 'เพิ่มสัดส่วนรายได้จากจอ สาย/อะแดปเตอร์ และบริการหลังการขาย เพื่อลดการพึ่งโน้ตบุ๊ก', {
    x: M + CW * 0.5 + 0.42, y: iy + 1.2, w: CW * 0.48 - 0.85, h: 0.7, fontSize: 9.5, color: C.ink, lineSpacingMultiple: 1.15,
  });

  s.addNotes('โน้ตบุ๊ก 54% เป็นทั้งจุดแข็งและความเสี่ยง ต้องใช้ Q2 ในการ cross-sell จอและบริการเพื่อกระจายพอร์ต');
}

/* ================= SLIDE 6 — TEAM ================= */
{
  const s = baseSlide({
    n: 6,
    eyebrow: '05 · Team Performance',
    title: 'ทีมเล็กแต่สร้างยอดเกินเป้า — สมหมายคือ Top Performer',
    kicker: 'Sales contribution Q1',
  });

  const team = [
    { name: 'สมหมาย', val: 2.625, share: 57.4, top: true, note: 'CSAT 4.5 · ลูกค้าใหม่ 22 ราย' },
    { name: 'สุดา', val: 1.02, share: 22.3, top: false, note: 'CSAT 4.3 · ลูกค้าใหม่ 12 ราย' },
    { name: 'วิรัช', val: 0.78, share: 17.0, top: false, note: 'CSAT 4.0 · ลูกค้าใหม่ 8 ราย' },
    { name: 'อื่น ๆ', val: 0.15, share: 3.3, top: false, note: 'Pre-sales / Support' },
  ];

  const labelW = 1.55;
  const barX = M + 1.95;
  const barMaxW = 3.9;
  const plotTop = 1.7;
  const rowH = 1.0;
  const maxVal = 3.0;

  // baseline
  shape(s, pptx.ShapeType.line, { x: barX, y: plotTop + rowH * 4 - 0.15, w: barMaxW, h: 0, line: C.line, lineWidth: 0.75 });

  team.forEach((t, i) => {
    const y = plotTop + i * rowH;
    tx(s, t.name, { x: M, y: y + 0.1, w: labelW, h: 0.3, fontSize: 11, bold: true, color: C.ink });
    if (t.top) chip(s, 'TOP', { x: M + 0.86, y: y + 0.11, w: 0.62, h: 0.24, bg: C.orange, color: C.white, size: 7.5 });

    shape(s, pptx.ShapeType.roundRect, { x: barX, y: y + 0.08, w: barMaxW, h: 0.34, fill: 'EEF1F6', rectRadius: 0.05 });
    const w = Math.max(0.12, (t.val / maxVal) * barMaxW);
    shape(s, pptx.ShapeType.roundRect, { x: barX, y: y + 0.08, w, h: 0.34, fill: i === 0 ? C.navy : 'B9C4D8', rectRadius: 0.05 });

    tx(s, `${t.val.toFixed(2)}M`, { x: barX + w + 0.12, y: y + 0.1, w: 0.9, h: 0.3, fontSize: 11, bold: true, color: C.navy });
    tx(s, `${t.share.toFixed(1)}%`, { x: 7.05, y: y + 0.11, w: 0.75, h: 0.28, fontSize: 10.5, bold: true, color: C.muted, align: 'right' });
    tx(s, t.note, { x: barX, y: y + 0.46, w: 4.6, h: 0.24, fontSize: 8.3, color: C.faint });
  });

  // right card
  const rx = M + 7.9;
  shape(s, pptx.ShapeType.roundRect, { x: rx, y: 1.55, w: SW - M - rx, h: 4.55, fill: C.navy, rectRadius: 0.1 });
  tx(s, 'TEAM SNAPSHOT', { x: rx + 0.28, y: 1.8, w: 3.4, h: 0.24, fontSize: 8.5, bold: true, color: '9FC0EE', charSpacing: 1.6 });
  tx(s, '4.58M', { x: rx + 0.28, y: 2.1, w: 3.5, h: 0.55, fontSize: 28, bold: true, color: C.white });
  tx(s, 'ยอดรวมทั้งทีม Q1', { x: rx + 0.28, y: 2.65, w: 3.5, h: 0.24, fontSize: 9.5, color: 'C9D8F2' });

  shape(s, pptx.ShapeType.line, { x: rx + 0.28, y: 3.02, w: 3.55, h: 0, line: '2A4A8C', lineWidth: 0.75 });

  const facts = [
    ['131%', 'ของเป้าส่วนตัว สมหมาย'],
    ['3 คน', 'ขายหลัก ครอบคลุม 97% ของยอด'],
    ['4.3', 'CSAT เฉลี่ยของทีมขาย'],
  ];
  facts.forEach((f, i) => {
    const y = 3.18 + i * 0.82;
    tx(s, f[0], { x: rx + 0.28, y, w: 1.15, h: 0.34, fontSize: 15, bold: true, color: C.orange });
    tx(s, f[1], { x: rx + 1.62, y: y + 0.04, w: 2.3, h: 0.4, fontSize: 9, color: 'C9D8F2', lineSpacingMultiple: 1 });
  });

  shape(s, pptx.ShapeType.line, { x: rx + 0.28, y: 5.5, w: 3.55, h: 0, line: '2A4A8C', lineWidth: 0.75 });
  tx(s, 'ความเสี่ยง: พึ่งพาคนขายหลักเพียง 3 คน', { x: rx + 0.28, y: 5.62, w: 3.55, h: 0.3, fontSize: 9, color: 'C9D8F2' });

  s.addNotes('ชี้ว่าทีมขายหลักเพียง 3 คนสร้างยอดเกือบทั้งหมด สมหมายทำ 131% ของเป้าส่วนตัว แต่ความเสี่ยงคือ key-person dependency');
}

/* ================= SLIDE 7 — CHALLENGES ================= */
{
  const s = baseSlide({
    n: 7,
    eyebrow: '06 · Challenges & Learnings',
    title: '3 ปัญหาที่กินโอกาสเติบโตใน Q1',
    kicker: 'What we learned',
  });

  const items = [
    {
      no: '01',
      title: 'สต็อกไม่พอช่วง Peak',
      body: 'โน้ตบุ๊กรุ่น A1 ขาดสต็อกช่วงมีนาคม ต้องเลื่อนส่งมอบและเสี่ยงเสียโอกาสปิดการขาย',
      lesson: 'วาง Reorder Point + Forecast ล่วงหน้า 8 สัปดาห์',
    },
    {
      no: '02',
      title: 'สงครามราคา Mid-range',
      body: 'คู่แข่งลดราคาในกลุ่มแท็บเล็ตและจอมอนิเตอร์ กดดัน Margin และทำให้ปิดดีลช้าลง',
      lesson: 'แข่งขันด้วยแพ็กเกจ + บริการ ไม่ใช่ลดราคา',
    },
    {
      no: '03',
      title: 'CRM ไม่เสถียร',
      body: 'ระบบล่ม 2 ชั่วโมง กระทบการติดตามลูกค้าและความต่อเนื่องของ Pipeline',
      lesson: 'ตั้ง SLA 99.5% + แผนสำรองข้อมูล',
    },
  ];

  const w = (CW - 0.48) / 3;
  items.forEach((it, i) => {
    const x = M + i * (w + 0.24);
    shape(s, pptx.ShapeType.roundRect, { x, y: 1.6, w, h: 3.7, fill: C.white, line: C.line, lineWidth: 1, rectRadius: 0.08 });
    shape(s, pptx.ShapeType.rect, { x, y: 1.6, w, h: 0.08, fill: i === 1 ? C.orange : C.navy });
    tx(s, it.no, { x: x + 0.26, y: 1.85, w: 1, h: 0.4, fontSize: 20, bold: true, color: C.orange });
    tx(s, it.title, { x: x + 0.26, y: 2.35, w: w - 0.52, h: 0.62, fontSize: 14, bold: true, color: C.navy, lineSpacingMultiple: 1.05 });
    tx(s, it.body, { x: x + 0.26, y: 3.0, w: w - 0.52, h: 0.85, fontSize: 9.8, color: C.muted, lineSpacingMultiple: 1.2 });

    shape(s, pptx.ShapeType.roundRect, { x: x + 0.26, y: 3.95, w: w - 0.52, h: 1.05, fill: C.light, rectRadius: 0.06 });
    tx(s, 'บทเรียน', { x: x + 0.42, y: 4.07, w: 1.2, h: 0.22, fontSize: 8, bold: true, color: C.blue, charSpacing: 0.8 });
    tx(s, it.lesson, { x: x + 0.42, y: 4.33, w: w - 0.84, h: 0.55, fontSize: 9.5, bold: true, color: C.navy, lineSpacingMultiple: 1.1 });
  });

  tx(s, 'ทั้ง 3 ข้อถูกยกเป็นวาระในแผน Q2 — ไม่ปล่อยให้เป็นปัญหาเดิมซ้ำ', {
    x: M, y: 5.55, w: CW, h: 0.3, fontSize: 10, color: C.muted,
  });

  s.addNotes('อธิบายแต่ละปัญหาและบทเรียนสั้น ๆ แล้วเชื่อมว่า Q2 plan จะเข้าไปแก้ทั้งสามเรื่องโดยตรง');
}

/* ================= SLIDE 8 — Q2 STRATEGY ================= */
{
  const s = baseSlide({
    n: 8,
    eyebrow: '07 · Q2 Strategy',
    title: 'เป้า Q2: 5.5 ล้านบาท เติบโต 20% จาก Q1',
    kicker: 'Q2/2569 ambition',
  });

  // left ambition card
  shape(s, pptx.ShapeType.roundRect, { x: M, y: 1.55, w: 4.55, h: 4.55, fill: C.navy, rectRadius: 0.1 });
  tx(s, 'Q2 TARGET', { x: M + 0.3, y: 1.8, w: 3.6, h: 0.24, fontSize: 8.5, bold: true, color: '9FC0EE', charSpacing: 1.8 });
  tx(s, '5.5M', { x: M + 0.3, y: 2.1, w: 3.8, h: 0.95, fontSize: 52, bold: true, color: C.white });
  tx(s, 'บาท', { x: M + 0.3, y: 3.05, w: 2, h: 0.3, fontSize: 12, color: 'C9D8F2' });
  tx(s, '+20% จาก Q1  ·  +920K', { x: M + 0.3, y: 3.55, w: 3.9, h: 0.3, fontSize: 11, bold: true, color: C.orange });
  shape(s, pptx.ShapeType.line, { x: M + 0.3, y: 4.05, w: 3.9, h: 0, line: '2A4A8C', lineWidth: 0.75 });
  tx(s, 'ไม่ใช่แค่ขายให้มากขึ้น แต่ต้องขายให้มีคุณภาพขึ้น — ดีลใหญ่ขึ้น รอบสั้นลง และทีมทำงานเป็นระบบ', {
    x: M + 0.3, y: 4.22, w: 3.9, h: 1.1, fontSize: 9.5, color: 'C9D8F2', lineSpacingMultiple: 1.2,
  });

  // right pillars
  const px = M + 4.85;
  const pw = SW - M - px;
  const pillars = [
    { no: '01', title: 'ขยายฐานลูกค้าใหม่', desc: 'New Logo 50 ราย จาก SME และ Enterprise', color: C.blue },
    { no: '02', title: 'เพิ่มมูลค่าต่อดีล', desc: 'Average Deal Size +15% ด้วยโซลูชันและบริการ', color: C.orange },
    { no: '03', title: 'ยกระดับประสิทธิภาพทีม', desc: 'Sales Cycle -20% และ Pipeline ที่คาดการณ์ได้', color: C.navy },
  ];
  pillars.forEach((p, i) => {
    const y = 1.55 + i * 1.55;
    shape(s, pptx.ShapeType.roundRect, { x: px, y, w: pw, h: 1.35, fill: C.light, rectRadius: 0.08 });
    shape(s, pptx.ShapeType.rect, { x: px, y, w: 0.07, h: 1.35, fill: p.color });
    tx(s, p.no, { x: px + 0.25, y: y + 0.18, w: 0.7, h: 0.4, fontSize: 17, bold: true, color: p.color });
    tx(s, p.title, { x: px + 0.95, y: y + 0.18, w: pw - 1.2, h: 0.34, fontSize: 13, bold: true, color: C.navy });
    tx(s, p.desc, { x: px + 0.95, y: y + 0.58, w: pw - 1.2, h: 0.6, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.1 });
  });

  s.addNotes('วางกรอบ Q2 ว่าเป้าคือ 5.5 ล้านบาท เติบโต 20% และจะไปถึงด้วย 3 เสาหลัก ไม่ใช่การกดยอดอย่างเดียว');
}

/* ================= SLIDE 9 — Q2 PLAYS ================= */
{
  const s = baseSlide({
    n: 9,
    eyebrow: '07 · Q2 Strategy',
    title: '3 กลยุทธ์หลักที่ลงมือทำได้ทันที',
    kicker: 'Strategic plays',
  });

  const plays = [
    {
      no: '01', title: 'ขยายฐานลูกค้าใหม่', color: C.blue,
      bullets: ['เจาะ 3 อุตสาหกรรมเป้าหมาย: การผลิต, ค้าปลีก, การศึกษา', 'สร้างพันธมิตรและ Referral Program', 'แคมเปญ Outbound + Webinar รายเดือน'],
      kpi: 'New Logo 50 ราย',
    },
    {
      no: '02', title: 'เพิ่มมูลค่าต่อดีล', color: C.orange,
      bullets: ['จัดแพ็กเกจ Device + Service + Warranty', 'Cross-sell จอ อุปกรณ์เสริม และสัญญาบริการรายปี', 'เน้นสินค้า Margin สูงและดีลขนาดใหญ่'],
      kpi: 'Deal Size 39,000 บาท',
    },
    {
      no: '03', title: 'ยกระดับประสิทธิภาพทีม', color: C.navy,
      bullets: ['อบรม Consultative Selling และ Objection Handling', 'CRM Pipeline Review รายสัปดาห์', 'Coaching รายคนทุกสองสัปดาห์'],
      kpi: 'Sales Cycle 27 วัน',
    },
  ];

  const w = (CW - 0.48) / 3;
  plays.forEach((p, i) => {
    const x = M + i * (w + 0.24);
    shape(s, pptx.ShapeType.roundRect, { x, y: 1.58, w, h: 4.2, fill: C.white, line: C.line, lineWidth: 1, rectRadius: 0.08 });
    shape(s, pptx.ShapeType.ellipse, { x: x + 0.24, y: 1.78, w: 0.5, h: 0.5, fill: p.color });
    tx(s, p.no, { x: x + 0.24, y: 1.86, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: C.white, align: 'center' });
    tx(s, p.title, { x: x + 0.86, y: 1.82, w: w - 1.05, h: 0.55, fontSize: 13.5, bold: true, color: C.navy, lineSpacingMultiple: 1.0 });

    p.bullets.forEach((b, j) => {
      const y = 2.55 + j * 0.75;
      shape(s, pptx.ShapeType.rect, { x: x + 0.28, y: y + 0.11, w: 0.08, h: 0.08, fill: p.color });
      tx(s, b, { x: x + 0.48, y, w: w - 0.75, h: 0.62, fontSize: 9.6, color: C.ink, lineSpacingMultiple: 1.12 });
    });

    shape(s, pptx.ShapeType.roundRect, { x: x + 0.24, y: 4.95, w: w - 0.48, h: 0.6, fill: C.light, rectRadius: 0.06 });
    tx(s, 'KPI', { x: x + 0.4, y: 5.06, w: 0.5, h: 0.2, fontSize: 7.5, bold: true, color: C.faint, charSpacing: 1 });
    tx(s, p.kpi, { x: x + 0.85, y: 5.03, w: w - 1.2, h: 0.26, fontSize: 10, bold: true, color: p.color, align: 'right' });
  });

  s.addNotes('ทั้งสาม play ต้องทำพร้อมกัน: หาลูกค้าใหม่ เพิ่มขนาดดีล และทำให้ทีมปิดเร็วขึ้น ตัวชี้วัดถูกกำหนดชัดเจนราย play');
}

/* ================= SLIDE 10 — ROADMAP ================= */
{
  const s = baseSlide({
    n: 10,
    eyebrow: '07 · Q2 Strategy',
    title: 'Roadmap Q2: เดือนต่อเดือน ต้องเห็นผลชัด',
    kicker: 'Apr — Jun 2569',
  });

  const phases = [
    {
      month: 'เมษายน', eng: 'APR', owner: 'เจ้าภาพ: ฝ่ายขาย · จัดซื้อ', items: ['Kick-off เป้ารายคนและ Incentive', 'เปิดตัวแพ็กเกจโซลูชันใหม่', 'เติมสต็อกโน้ตบุ๊ก 50 เครื่อง'],
    },
    {
      month: 'พฤษภาคม', eng: 'MAY', owner: 'เจ้าภาพ: การตลาด · IT', items: ['เปิด Loyalty Program', 'อบรม Consultative Selling', 'ทำให้ CRM เสถียร + Pipeline Review'],
    },
    {
      month: 'มิถุนายน', eng: 'JUN', owner: 'เจ้าภาพ: ฝ่ายขาย', items: ['เร่งปิด Big Deal ประจำไตรมาส', 'ทบทวน Pipeline รายสัปดาห์', 'สรุปผลและเตรียมแผน Q3'],
    },
  ];

  const w = (CW - 0.48) / 3;
  // timeline line
  shape(s, pptx.ShapeType.line, { x: M + 0.4, y: 2.22, w: CW - 0.8, h: 0, line: C.line, lineWidth: 2 });

  phases.forEach((p, i) => {
    const x = M + i * (w + 0.24);
    tx(s, p.month, { x, y: 1.6, w, h: 0.4, fontSize: 16, bold: true, color: C.navy });
    tx(s, p.eng, { x, y: 1.98, w, h: 0.22, fontSize: 8, bold: true, color: C.faint, charSpacing: 1.6 });

    shape(s, pptx.ShapeType.ellipse, { x: x + w / 2 - 0.12, y: 2.1, w: 0.24, h: 0.24, fill: i === 1 ? C.orange : C.navy });
    shape(s, pptx.ShapeType.ellipse, { x: x + w / 2 - 0.2, y: 2.02, w: 0.4, h: 0.4, fill: C.white, line: i === 1 ? C.orange : C.navy, lineWidth: 1.5 });
    shape(s, pptx.ShapeType.ellipse, { x: x + w / 2 - 0.1, y: 2.12, w: 0.2, h: 0.2, fill: i === 1 ? C.orange : C.navy });

    shape(s, pptx.ShapeType.roundRect, { x, y: 2.62, w, h: 2.95, fill: C.light, rectRadius: 0.08 });
    p.items.forEach((it, j) => {
      const y = 2.85 + j * 0.8;
      tx(s, String(j + 1).padStart(2, '0'), { x: x + 0.24, y, w: 0.35, h: 0.24, fontSize: 8, bold: true, color: i === 1 ? C.orange : C.blue });
      tx(s, it, { x: x + 0.62, y: y - 0.03, w: w - 0.85, h: 0.68, fontSize: 9.6, color: C.ink, lineSpacingMultiple: 1.1 });
    });

    shape(s, pptx.ShapeType.line, { x: x + 0.24, y: 4.95, w: w - 0.48, h: 0, line: C.line, lineWidth: 0.75 });
    tx(s, p.owner, { x: x + 0.24, y: 5.06, w: w - 0.48, h: 0.26, fontSize: 8.3, color: C.muted });
  });

  tx(s, 'ทุกเดือนมี checkpoint รายสัปดาห์ — วัด Pipeline, Win Rate และยอดปิดจริง', {
    x: M, y: 5.85, w: CW, h: 0.3, fontSize: 10, color: C.muted,
  });

  s.addNotes('เดินตาม roadmap 3 เดือน โดยมี checkpoint รายสัปดาห์เพื่อปรับแผนได้ทันทีหากตัวเลขไม่ตามเป้า');
}

/* ================= SLIDE 11 — BUDGET ================= */
{
  const s = baseSlide({
    n: 11,
    eyebrow: '08 · Budget Requirement',
    title: 'งบ Q2 รวม 3.80 ล้านบาท — เน้นการตลาดและทีมขาย',
    kicker: 'THB · Q2/2569',
  });

  // left summary card
  shape(s, pptx.ShapeType.roundRect, { x: M, y: 1.55, w: 4.3, h: 4.55, fill: C.navy, rectRadius: 0.1 });
  tx(s, 'TOTAL BUDGET', { x: M + 0.3, y: 1.8, w: 3.5, h: 0.24, fontSize: 8.5, bold: true, color: '9FC0EE', charSpacing: 1.8 });
  tx(s, '3.80M', { x: M + 0.3, y: 2.08, w: 3.6, h: 0.8, fontSize: 42, bold: true, color: C.white });
  tx(s, 'บาท · ลดลง 50K จาก Q1', { x: M + 0.3, y: 2.9, w: 3.6, h: 0.28, fontSize: 10, color: 'C9D8F2' });

  shape(s, pptx.ShapeType.line, { x: M + 0.3, y: 3.38, w: 3.65, h: 0, line: '2A4A8C', lineWidth: 0.75 });

  const shifts = [
    ['Marketing', '+100K', C.green],
    ['IT & Software', '-150K', C.orange],
    ['การเดินทาง', '+50K', C.green],
    ['อบรม / พัฒนา', '-50K', C.orange],
  ];
  shifts.forEach((sh, i) => {
    const y = 3.55 + i * 0.55;
    tx(s, sh[0], { x: M + 0.3, y, w: 2.0, h: 0.26, fontSize: 9.5, color: 'C9D8F2' });
    tx(s, sh[1], { x: M + 3.0, y: y - 0.02, w: 1.0, h: 0.28, fontSize: 10.5, bold: true, color: sh[2], align: 'right' });
  });

  // right table
  const tx0 = M + 4.6;
  const tw = SW - M - tx0;
  const rows = [
    [
      { text: 'หมวดงบประมาณ', options: { bold: true, color: C.white, fill: { color: C.navy }, fontSize: 8.8 } },
      { text: 'Q2 (บาท)', options: { bold: true, color: C.white, fill: { color: C.navy }, fontSize: 8.8, align: 'right' } },
      { text: 'เทียบ Q1', options: { bold: true, color: C.white, fill: { color: C.navy }, fontSize: 8.8, align: 'right' } },
    ],
  ];
  const body = [
    ['เงินเดือน', '2,500,000', '—'],
    ['Marketing', '600,000', '+100,000'],
    ['IT & Software', '150,000', '-150,000'],
    ['การเดินทาง', '250,000', '+50,000'],
    ['อบรม / พัฒนา', '100,000', '-50,000'],
    ['สำนักงาน', '120,000', '—'],
    ['อื่น ๆ', '80,000', '—'],
  ];
  body.forEach((r, i) => {
    const up = r[2].startsWith('+');
    const down = r[2].startsWith('-');
    rows.push([
      { text: r[0], options: { fontSize: 9.2, color: C.ink } },
      { text: r[1], options: { fontSize: 9.2, color: C.navy, bold: true, align: 'right' } },
      { text: r[2], options: { fontSize: 9.2, color: up ? C.green : down ? C.orange : C.faint, align: 'right' } },
    ]);
  });
  rows.push([
    { text: 'รวมทั้งสิ้น', options: { bold: true, fontSize: 9.8, color: C.navy, fill: { color: C.blueSoft } } },
    { text: '3,800,000', options: { bold: true, fontSize: 9.8, color: C.navy, fill: { color: C.blueSoft }, align: 'right' } },
    { text: '-50,000', options: { bold: true, fontSize: 9.8, color: C.orange, fill: { color: C.blueSoft }, align: 'right' } },
  ]);

  s.addTable(rows, {
    x: tx0, y: 1.55, w: tw,
    colW: [tw * 0.46, tw * 0.31, tw * 0.23],
    rowH: 0.42,
    border: { type: 'solid', color: C.line, pt: 0.75 },
    fill: { color: C.white },
    fontFace: LATIN,
    valign: 'middle',
    margin: [0.02, 0.1, 0.02, 0.1],
  });

  tx(s, 'งบที่เพิ่มขึ้นทุ่มไปที่ Marketing +100K เพื่อสร้าง Pipeline ใหม่ และลด IT ลงหลังปิดโครงการปรับระบบ', {
    x: tx0, y: 5.5, w: tw, h: 0.55, fontSize: 8.8, color: C.muted, lineSpacingMultiple: 1.1,
  });

  s.addNotes('งบ Q2 ลดลงเล็กน้อย 50K แต่เพิ่ม Marketing 100K เพื่อสร้าง pipeline ใหม่ แลกกับการลด IT และงบอบรมบางส่วน');
}

/* ================= SLIDE 12 — MILESTONES ================= */
{
  const s = baseSlide({
    n: 12,
    eyebrow: '09 · Key Milestones',
    title: 'Milestones Q2: 5 หมุดหมายที่ต้องส่งให้ได้',
    kicker: 'Apr — Jun 2569',
  });

  const milestones = [
    { date: '15 เม.ย.', title: 'อนุมัติแผนและงบ Q2', desc: 'Board + ผู้บริหารอนุมัติ 3.80M', color: C.navy },
    { date: '30 เม.ย.', title: 'แพ็กเกจใหม่พร้อมขาย', desc: 'เปิดตัวโซลูชัน + เติมสต็อก 50 เครื่อง', color: C.blue },
    { date: '31 พ.ค.', title: 'Loyalty + ทีมพร้อม', desc: 'เปิด Loyalty Program และอบรมครบ 100%', color: C.orange },
    { date: '15 มิ.ย.', title: 'CRM เสถียร ≥99.5%', desc: 'ปิด downtime และมีแผนสำรองข้อมูล', color: C.blue },
    { date: '30 มิ.ย.', title: 'ปิดยอด Q2 ≥5.5M', desc: 'สรุปผลและเตรียมแผน Q3', color: C.green },
  ];

  const w = (CW - 0.48) / 5;
  shape(s, pptx.ShapeType.line, { x: M + 0.3, y: 2.28, w: CW - 0.6, h: 0, line: C.line, lineWidth: 2 });

  milestones.forEach((m, i) => {
    const x = M + i * (w + 0.12);
    shape(s, pptx.ShapeType.ellipse, { x: x + w / 2 - 0.1, y: 2.18, w: 0.2, h: 0.2, fill: m.color });
    tx(s, m.date, { x, y: 1.62, w, h: 0.28, fontSize: 11, bold: true, color: m.color, align: 'center' });
    tx(s, String(i + 1).padStart(2, '0'), { x, y: 1.9, w, h: 0.22, fontSize: 8, color: C.faint, align: 'center', charSpacing: 1 });

    shape(s, pptx.ShapeType.roundRect, { x, y: 2.55, w, h: 2.0, fill: C.light, rectRadius: 0.08 });
    tx(s, m.title, { x: x + 0.15, y: 2.75, w: w - 0.3, h: 0.72, fontSize: 10.5, bold: true, color: C.navy, align: 'center', lineSpacingMultiple: 1.05 });
    tx(s, m.desc, { x: x + 0.15, y: 3.42, w: w - 0.3, h: 0.85, fontSize: 8.3, color: C.muted, align: 'center', lineSpacingMultiple: 1.15 });
  });

  tx(s, 'Milestone ทุกตัวผูกกับเจ้าภาพและวันที่ชัดเจน — ติดตามใน Weekly War Room', {
    x: M, y: 4.95, w: CW, h: 0.3, fontSize: 10, color: C.muted,
  });

  s.addNotes('ไล่ timeline 5 หมุดหมาย ตั้งแต่อนุมัติงบจนปิดยอด 30 มิถุนายน โดยทุกหมุดมีเจ้าภาพและวันที่ชัดเจน');
}

/* ================= SLIDE 13 — NEXT STEPS ================= */
{
  const s = baseSlide({
    n: 13,
    eyebrow: '10 · Next Steps & Q&A',
    title: 'สิ่งที่ขออนุมัติวันนี้',
    kicker: 'Decisions required',
  });

  const asks = [
    { no: '01', title: 'อนุมัติงบ Q2 3.80M', desc: 'โดยเฉพาะ Marketing +100K เพื่อสร้าง Pipeline ใหม่', color: C.blue },
    { no: '02', title: 'อนุมัติแพ็กเกจและ Loyalty', desc: 'โครงสร้างราคาใหม่และสิทธิประโยชน์ลูกค้า', color: C.orange },
    { no: '03', title: 'ตั้ง Weekly War Room', desc: 'ทุกวันจันทร์ · เจ้าภาพ: ฝ่ายขายและการตลาด', color: C.navy },
  ];

  const w = (CW - 0.4) / 3;
  asks.forEach((a, i) => {
    const x = M + i * (w + 0.2);
    shape(s, pptx.ShapeType.roundRect, { x, y: 1.58, w, h: 1.95, fill: C.light, rectRadius: 0.08 });
    tx(s, a.no, { x: x + 0.24, y: 1.76, w: 1, h: 0.36, fontSize: 18, bold: true, color: a.color });
    tx(s, a.title, { x: x + 0.24, y: 2.14, w: w - 0.48, h: 0.55, fontSize: 13, bold: true, color: C.navy, lineSpacingMultiple: 1.05 });
    tx(s, a.desc, { x: x + 0.24, y: 2.72, w: w - 0.48, h: 0.7, fontSize: 9.3, color: C.muted, lineSpacingMultiple: 1.15 });
  });

  // Q&A band
  shape(s, pptx.ShapeType.roundRect, { x: M, y: 4.35, w: CW, h: 1.55, fill: C.navy, rectRadius: 0.1 });
  tx(s, 'Q&A', { x: M + 0.4, y: 4.55, w: 2.2, h: 0.7, fontSize: 34, bold: true, color: C.white });
  tx(s, 'ขอบคุณ  ·  พร้อมรับฟังความคิดเห็นและข้อเสนอแนะ', { x: M + 2.5, y: 4.72, w: 6.2, h: 0.35, fontSize: 12, color: 'C9D8F2' });
  tx(s, 'Next review: 5 พฤษภาคม 2569  ·  Mid-quarter check', { x: M + 2.5, y: 5.15, w: 6.2, h: 0.3, fontSize: 9.5, bold: true, color: '9FC0EE' });

  s.addNotes('ปิดด้วย 3 สิ่งที่ขออนุมัติ และนัด mid-quarter review 5 พฤษภาคม เพื่อติดตามความคืบหน้า');
}

await pptx.writeFile({ fileName: 'build/base.pptx' });
console.log('WROTE build/base.pptx');
