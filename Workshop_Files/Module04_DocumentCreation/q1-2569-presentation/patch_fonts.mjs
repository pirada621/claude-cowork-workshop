import AdmZip from 'adm-zip';
import fs from 'node:fs';

const SRC = 'build/base.pptx';
const OUT = 'build/fonted.pptx';
const LATIN = 'Inter';
const THAI = 'Anuphan';

function patchRunProps(xml) {
  // Self-closing rPr / defRPr: expand and add latin + cs.
  xml = xml.replace(/<(a:rPr|a:defRPr)([^>]*)\/>/g, (m, tag, attrs) => {
    return `<${tag}${attrs}><a:latin typeface="${LATIN}"/><a:cs typeface="${THAI}"/></${tag}>`;
  });

  // Blocks: point latin at Inter, insert cs after ea (or after latin).
  xml = xml.replace(/<(a:rPr|a:defRPr)([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => {
    let body = inner.replace(/<a:cs[^>]*\/>/g, '');
    if (/<a:latin[^>]*\/>/.test(body)) {
      body = body.replace(/<a:latin typeface="([^"]*)"\/>/g, (mm, face) =>
        `<a:latin typeface="${face === THAI ? THAI : LATIN}"/>`);
    } else {
      body += `<a:latin typeface="${LATIN}"/>`;
    }
    if (/<a:ea[^>]*\/>/.test(body)) {
      body = body.replace(/(<a:ea[^>]*\/>)/, `$1<a:cs typeface="${THAI}"/>`);
    } else {
      body = body.replace(/(<a:latin typeface="[^"]*"\/>)/, `$1<a:cs typeface="${THAI}"/>`);
    }
    return `<${tag}${attrs}>${body}</${tag}>`;
  });

  return xml;
}

const zip = new AdmZip(SRC);
let patched = 0, csCount = 0;

for (const entry of zip.getEntries()) {
  if (!/^ppt\/(slides|notesSlides|charts|diagrams|handoutMasters|slideMasters|slideLayouts)\/.*\.xml$/.test(entry.entryName)) continue;
  const before = entry.getData().toString('utf8');
  const after = patchRunProps(before);
  if (after !== before) {
    zip.updateFile(entry, Buffer.from(after, 'utf8'));
    patched++;
  }
  csCount += (after.match(/<a:cs typeface="Anuphan"\/>/g) || []).length;
}

// Theme fonts: latin Inter, complex-script Anuphan.
const themeEntry = zip.getEntry('ppt/theme/theme1.xml');
if (themeEntry) {
  let t = themeEntry.getData().toString('utf8');
  t = t.replace(/(<a:(?:major|minor)Font>)([\s\S]*?)(<\/a:(?:major|minor)Font>)/g, (m, open, inner, close) => {
    let body = inner;
    body = body.replace(/<a:latin typeface="[^"]*"\/>/, `<a:latin typeface="${LATIN}"/>`);
    body = body.replace(/<a:cs typeface="[^"]*"\/>/, `<a:cs typeface="${THAI}"/>`);
    return `${open}${body}${close}`;
  });
  zip.updateFile(themeEntry, Buffer.from(t, 'utf8'));
  console.log('theme patched');
}

zip.writeZip(OUT);
console.log(`patched parts=${patched}  cs runs=${csCount}  -> ${OUT}`);

// sanity: read back and count
const check = new AdmZip(OUT);
const slide1 = check.getEntry('ppt/slides/slide1.xml').getData().toString('utf8');
console.log('slide1 latin Inter:', (slide1.match(/<a:latin typeface="Inter"/g) || []).length);
console.log('slide1 cs Anuphan:', (slide1.match(/<a:cs typeface="Anuphan"/g) || []).length);
fs.statSync(OUT);
