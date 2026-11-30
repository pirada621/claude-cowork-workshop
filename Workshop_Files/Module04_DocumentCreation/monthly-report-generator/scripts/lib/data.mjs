// Shared data normalisation, validation and view-model builder.
// Pure ESM, no dependencies. Used by build_report.mjs / parse_raw.mjs.

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];
const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

export const MONTHS = THAI_MONTHS;
export const MONTHS_SHORT = THAI_MONTHS_SHORT;

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function num(value) {
  if (typeof value === 'number') return value;
  const cleaned = String(value ?? '').replace(/[,\sบาท]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

export function fmtNumber(value, digits = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function signedPercent(ratio) {
  if (!Number.isFinite(ratio)) return '—';
  const pct = ratio * 100;
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

export function signedNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  const sign = n >= 0 ? '+' : '-';
  return `${sign}${fmtNumber(Math.abs(n))}`;
}

export function pctClass(ratio) {
  if (!Number.isFinite(ratio)) return '';
  return ratio >= 0 ? 'pos' : 'neg';
}

export function splitTitle(title) {
  const raw = String(title ?? '').trim() || 'รายงานสรุปผลการขาย';
  if (raw.includes('\n')) {
    const parts = raw.split('\n').map((s) => s.trim()).filter(Boolean);
    return [parts[0] ?? '', parts.slice(1).join(' ')];
  }
  const defaultSplit = raw.match(/^(รายงานสรุป)(ผลการขาย.*)$/);
  if (defaultSplit) return [defaultSplit[1], defaultSplit[2]];
  return [raw, ''];
}

export function monthIndex(thaiMonth) {
  const idx = THAI_MONTHS.indexOf(String(thaiMonth ?? '').trim());
  return idx;
}

export function buildMeta(meta = {}, overrides = {}) {
  const m = { ...meta, ...overrides };
  const monthIdx = monthIndex(m.month);
  const year = String(m.year ?? '').trim();
  const yearShort = year.length >= 2 ? year.slice(-2) : year;
  const monthLabel = [m.month, year].filter(Boolean).join(' ');
  const monthShort = monthIdx >= 0 ? `${THAI_MONTHS_SHORT[monthIdx]} ${yearShort}`.trim() : monthLabel;
  const prevIdx = monthIdx > 0 ? monthIdx - 1 : monthIdx;
  const prevMonthFull = prevIdx >= 0 ? THAI_MONTHS[prevIdx] : 'เดือนก่อนหน้า';
  const prevMonthShort = prevIdx >= 0 ? `${THAI_MONTHS_SHORT[prevIdx]} ${yearShort}`.trim() : 'เดือนก่อน';
  const nextIdx = monthIdx >= 0 ? (monthIdx + 1) % 12 : -1;
  const nextMonthLabel = m.nextMonth
    ? `เดือน${m.nextMonth}`
    : nextIdx >= 0
      ? `เดือน${THAI_MONTHS[nextIdx]} ${year}`
      : 'เดือนถัดไป';
  const quarter = monthIdx >= 0 ? Math.floor(monthIdx / 3) + 1 : '';
  const [titleLine1, titleLine2] = splitTitle(m.reportTitle);
  const reportTitle = String(m.reportTitle ?? 'รายงานสรุปผลการขาย').replaceAll('\n', ' ').trim();

  return {
    company: String(m.company ?? '').trim(),
    department: String(m.department ?? '').trim(),
    reportTitle,
    titleLine1,
    titleLine2,
    eyebrow: m.eyebrow || 'รายงานประจำเดือน · Monthly Sales Report',
    month: m.month ?? '',
    year,
    monthLabel,
    monthShort,
    prevMonthShort,
    prevMonthFull,
    nextMonthLabel,
    period: m.period ?? '',
    preparedDate: m.preparedDate ?? '',
    preparedBy: m.preparedBy ?? '',
    approvedBy: m.approvedBy ?? '',
    footerNote: m.footerNote || 'รายงานภายใน',
    docTagTop: m.confidential === false ? 'INTERNAL' : 'CONFIDENTIAL',
    fiscalTag: m.fiscalTag || (year && quarter ? `FY${year} / Q${quarter}` : ''),
    runningTitle: `${reportTitle} · ${monthLabel}`,
    shortTag: m.shortTag || 'SALES REPORT',
    documentTitle: `${reportTitle} — ${monthLabel}`,
  };
}

function statusForSatisfaction(value) {
  if (value >= 4.5) return { text: 'ดีมาก', cls: 'up' };
  if (value >= 4) return { text: 'ดี', cls: 'up' };
  if (value >= 3) return { text: 'พอใช้', cls: 'flat' };
  return { text: 'ต้องปรับปรุง', cls: 'watch' };
}

function markdownLiteToHtml(text) {
  // Only **bold** is supported; everything else is escaped.
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}

export function normaliseData(raw, overrides = {}) {
  if (!raw || typeof raw !== 'object') throw new Error('data must be a JSON object');

  const meta = buildMeta(raw.meta ?? {}, overrides.meta ?? {});
  const sales = raw.sales ?? {};
  const customers = raw.customers ?? {};

  const data = {
    meta,
    sales: {
      total: num(sales.total),
      target: num(sales.target),
      prevMonth: num(sales.prevMonth),
    },
    customers: {
      new: num(customers.new),
      active: num(customers.active),
      churn: num(customers.churn),
      satisfaction: num(customers.satisfaction),
    },
    products: Array.isArray(raw.products)
      ? raw.products.map((p) => ({ name: String(p.name ?? '').trim(), units: num(p.units), revenue: num(p.revenue) }))
      : [],
    team: Array.isArray(raw.team)
      ? raw.team.map((t) => ({ name: String(t.name ?? '').trim(), revenue: num(t.revenue) }))
      : [],
    issues: Array.isArray(raw.issues)
      ? raw.issues.map((i) => ({ problem: String(i.problem ?? '').trim(), action: String(i.action ?? '').trim() }))
      : [],
    plan: Array.isArray(raw.plan)
      ? raw.plan.map((p) => ({ task: String(p.task ?? '').trim(), owner: String(p.owner ?? '').trim() }))
      : [],
    highlights: Array.isArray(raw.highlights) ? raw.highlights.map(String) : [],
    topN: Number(raw.topN) || 4,
  };
  return data;
}

export function validateData(data, { allowMismatch = false, strictMeta = true } = {}) {
  const errors = [];
  const warnings = [];
  const { meta, sales, products, team } = data;

  if (strictMeta) {
    for (const key of ['company', 'preparedBy', 'preparedDate', 'period']) {
      if (!meta[key]) errors.push(`meta.${key} is required (ask the user; do not guess)`);
    }
    if (!meta.month) errors.push('meta.month is required (e.g. "มีนาคม")');
    if (!meta.year) errors.push('meta.year is required (e.g. "2569")');
  }
  for (const key of ['total', 'target', 'prevMonth']) {
    if (!Number.isFinite(sales[key]) || sales[key] <= 0) errors.push(`sales.${key} must be a positive number`);
  }
  if (!products.length) errors.push('products[] is empty');
  if (!team.length) errors.push('team[] is empty');
  products.forEach((p, i) => {
    if (!p.name) errors.push(`products[${i}].name is empty`);
    if (!Number.isFinite(p.revenue)) errors.push(`products[${i}].revenue is not a number`);
    if (!Number.isFinite(p.units)) errors.push(`products[${i}].units is not a number`);
  });
  team.forEach((t, i) => {
    if (!t.name) errors.push(`team[${i}].name is empty`);
    if (!Number.isFinite(t.revenue)) errors.push(`team[${i}].revenue is not a number`);
  });

  if (!errors.length) {
    const productSum = products.reduce((s, p) => s + p.revenue, 0);
    const teamSum = team.reduce((s, t) => s + t.revenue, 0);
    const tolerance = Math.max(1, sales.total * 0.005);
    if (Math.abs(productSum - sales.total) > tolerance) {
      const msg = `สินค้ารวม ${fmtNumber(productSum)} บาท ≠ ยอดขายรวม ${fmtNumber(sales.total)} บาท (ต่าง ${fmtNumber(productSum - sales.total)})`;
      if (allowMismatch) warnings.push(msg); else errors.push(msg);
    }
    if (Math.abs(teamSum - sales.total) > tolerance) {
      const msg = `ทีมขายรวม ${fmtNumber(teamSum)} บาท ≠ ยอดขายรวม ${fmtNumber(sales.total)} บาท (ต่าง ${fmtNumber(teamSum - sales.total)})`;
      if (allowMismatch) warnings.push(msg); else errors.push(msg);
    }
  }

  return { errors, warnings };
}

function buildHighlights(data) {
  const { sales, customers, products, meta } = data;
  const ach = sales.total / sales.target - 1;
  const mom = sales.total / sales.prevMonth - 1;
  const top = products.reduce((a, b) => (b.revenue > a.revenue ? b : a), products[0]);
  const topShare = top.revenue / sales.total;
  const overUnder = ach >= 0 ? 'สูงกว่า' : 'ต่ำกว่า';
  const growthWord = mom >= 0 ? 'เติบโต' : 'ลดลง';
  const signCls = ach >= 0 ? 'pos' : 'neg';
  const momCls = mom >= 0 ? 'pos' : 'neg';

  const items = [
    `<b>ยอดขายรวม ${fmtNumber(sales.total)} บาท</b> ${overUnder}เป้าหมาย (${fmtNumber(sales.target)} บาท) คิดเป็น <span class="${signCls}">${signedPercent(ach)}</span>`,
    `<b>${growthWord}จากเดือน${meta.prevMonthFull}</b> (${fmtNumber(sales.prevMonth)} บาท) ในอัตรา <span class="${momCls}">${signedPercent(mom)} MoM</span>`,
    `<b>ฐานลูกค้า</b> ได้ลูกค้าใหม่ ${fmtNumber(customers.new)} ราย คงฐาน Active ${fmtNumber(customers.active)} ราย ลูกค้ายกเลิก (Churn) ${fmtNumber(customers.churn)} ราย`,
    `<b>สินค้าเรือธง</b> กลุ่ม${escapeHtml(top.name)}ทำยอดสูงสุด ${fmtNumber(top.revenue)} บาท — คิดเป็น ${(topShare * 100).toFixed(1)}% ของยอดขายทั้งเดือน`,
  ];
  return items;
}

export function buildViewModel(data) {
  const { meta, sales, customers } = data;
  const ach = sales.total / sales.target - 1;
  const mom = sales.total / sales.prevMonth - 1;

  const productsAll = [...data.products].sort((a, b) => b.revenue - a.revenue);
  const topN = Math.max(1, data.topN || 4);
  const shownProducts = productsAll.slice(0, topN);
  const restProducts = productsAll.slice(topN);
  const productTotalUnits = productsAll.reduce((s, p) => s + p.units, 0);
  const productTotalRevenue = productsAll.reduce((s, p) => s + p.revenue, 0);

  const products = shownProducts.map((p, i) => ({
    rank: String(i + 1),
    name: escapeHtml(p.name),
    units: fmtNumber(p.units),
    revenue: fmtNumber(p.revenue),
  }));
  if (restProducts.length) {
    products.push({
      rank: '…',
      name: escapeHtml(`อื่น ๆ (${restProducts.length} รายการ)`),
      units: fmtNumber(restProducts.reduce((s, p) => s + p.units, 0)),
      revenue: fmtNumber(restProducts.reduce((s, p) => s + p.revenue, 0)),
    });
  }

  const teamAll = [...data.team].sort((a, b) => b.revenue - a.revenue);
  const team = teamAll.map((t, i) => ({
    rank: String(i + 1),
    name: escapeHtml(t.name),
    revenue: fmtNumber(t.revenue),
    share: `${((t.revenue / sales.total) * 100).toFixed(1)}%`,
    topBadge: i === 0 ? '<span class="star">TOP</span>' : '',
  }));

  const maxChart = Math.max(sales.total, sales.target, sales.prevMonth, 1);
  const chart = {
    prevShort: (sales.prevMonth / 1e6).toFixed(2),
    targetShort: (sales.target / 1e6).toFixed(2),
    actualShort: (sales.total / 1e6).toFixed(2),
    prevPct: Math.max(3, (sales.prevMonth / maxChart) * 100).toFixed(1),
    targetPct: Math.max(3, (sales.target / maxChart) * 100).toFixed(1),
    actualPct: Math.max(3, (sales.total / maxChart) * 100).toFixed(1),
    targetLinePct: ((sales.target / maxChart) * 100).toFixed(1),
    badge: `${ach >= 0 ? 'เกินเป้า' : 'ต่ำกว่าเป้า'} ${signedPercent(ach)}`,
    badgeClass: ach >= 0 ? 'pos' : 'neg',
    deltaText: `${signedNumber(sales.total - sales.prevMonth)} บาท จากเดือนก่อน`,
  };

  const satStatus = statusForSatisfaction(customers.satisfaction);
  const perf = {
    target: fmtNumber(sales.target),
    actual: fmtNumber(sales.total),
    momPrev: fmtNumber(sales.prevMonth),
    newCustomers: fmtNumber(customers.new),
    activeCustomers: fmtNumber(customers.active),
    churn: fmtNumber(customers.churn),
    satisfaction: Number.isFinite(customers.satisfaction) ? customers.satisfaction.toFixed(1) : '—',
    statusTarget: signedPercent(ach),
    classTarget: ach >= 0 ? 'up' : 'watch',
    statusMom: signedPercent(mom),
    classMom: mom >= 0 ? 'up' : 'watch',
    statusNew: 'เพิ่มขึ้น',
    classNew: 'up',
    statusActive: 'คงที่',
    classActive: 'flat',
    statusChurn: customers.churn > 3 ? 'สูง' : 'เฝ้าระวัง',
    classChurn: 'watch',
    statusSat: satStatus.text,
    classSat: satStatus.cls,
  };

  const highlights = (data.highlights.length ? data.highlights : buildHighlights(data)).map((h) => ({
    html: data.highlights.length ? markdownLiteToHtml(h) : h,
  }));

  return {
    meta,
    kpi: {
      total: fmtNumber(sales.total),
      achievement: signedPercent(ach),
      achievementClass: pctClass(ach),
      mom: signedPercent(mom),
      momClass: pctClass(mom),
      satisfaction: Number.isFinite(customers.satisfaction) ? customers.satisfaction.toFixed(1) : '—',
    },
    highlights,
    perf,
    chart,
    productCount: String(shownProducts.length),
    products,
    productTotal: { units: fmtNumber(productTotalUnits), revenue: fmtNumber(productTotalRevenue) },
    team,
    teamTotal: { revenue: fmtNumber(teamAll.reduce((s, t) => s + t.revenue, 0)) },
    issues: data.issues.map((i) => ({ problem: escapeHtml(i.problem), action: escapeHtml(i.action) })),
    plan: data.plan.map((p) => ({
      task: escapeHtml(p.task),
      ownerHtml: p.owner ? ` <span class="owner">— ${escapeHtml(p.owner)}</span>` : '',
    })),
  };
}

const SECTION_RE = /\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g;
const TOKEN_RE = /\{\{([\w.]+)\}\}/g;

function getPath(obj, path) {
  return path.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
}

export function renderTemplate(template, context) {
  let out = template;
  let prev;
  do {
    prev = out;
    out = out.replace(SECTION_RE, (_m, key, inner) => {
      const value = getPath(context, key);
      if (!Array.isArray(value)) return '';
      return value.map((item) => renderTemplate(inner, item)).join('');
    });
  } while (out !== prev);
  out = out.replace(TOKEN_RE, (_m, path) => {
    const value = getPath(context, path);
    return value == null ? '' : String(value);
  });
  return out;
}
