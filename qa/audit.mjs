// Design audit: loads every screen at phone and desktop widths in both themes
// and measures the things a design review should not have to guess at.
// Temporary tooling for this audit, not part of the app.
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const root = process.argv[2];
const out = process.argv[3];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const file = join(root, path === '/' ? 'index.html' : path);
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }); res.end(body); }
  catch { const body = await readFile(join(root, 'index.html')); res.writeHead(200, { 'content-type': 'text/html' }); res.end(body); }
});
await new Promise(done => server.listen(4173, done));
await mkdir(out, { recursive: true });

const day = (back) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const data = {
  profile: { name: 'Mahrosh Zahra', avatar: 0, level: 'Intermediate', goal: 10, setup: true },
  settings: { theme: 'dark', size: 'm', motion: false, haptics: true, sound: false, reminder: '20:00' },
  progress: { xp: 1468, completed: ['u1l1', 'u1l2'], positions: { u1l3: 1 }, lastLesson: 'u1l3', seconds: { [day(0)]: 720, [day(1)]: 480, [day(2)]: 300 }, days: [day(2), day(1), day(0)], streakBest: 6, daily: [day(1)], built: ['t001'] },
  notes: [{ id: 'n1', title: 'Noun phrases', body: 'A noun phrase has a head noun and optional modifiers.', updated: Date.now() }],
  bookmarks: ['u1l1'], history: ['The boy reads a book.'], favorites: ['The cat sat on the mat.'], custom: [], reviews: {}, answers: [{ id: 'q1', topic: 'Trees', correct: true, when: Date.now() }],
};

const routes = ['/', '/learn', '/learn/u1l1', '/practice', '/practice/quiz/quick', '/practice/flashcards', '/practice/test', '/tools/visualizer', '/tools/builder', '/tools/builder/blank', '/library', '/library/glossary', '/library/notes', '/library/search', '/progress', '/progress/achievements', '/profile', '/profile/settings', '/profile/backup', '/profile/about', '/profile/support', '/profile/widgets'];

const measure = () => {
  const out = { overflow: 0, small: [], unnamed: [], noAlt: [], clipped: [], contrast: [], headings: [] };
  const doc = document.documentElement;
  out.overflow = Math.max(0, doc.scrollWidth - doc.clientWidth);
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.1; };
  const label = (el) => (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 28) || el.tagName.toLowerCase();
  // 1. Tap targets
  for (const el of document.querySelectorAll('a[href], button, [role=button], input, select, textarea, summary')) {
    if (!visible(el) || el.closest('[inert]')) continue;
    // The switch draws a 44px hit area with ::before, so its own 32px box is not the target.
    if (el.classList.contains('toggle')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) out.small.push({ el: label(el), w: Math.round(r.width), h: Math.round(r.height) });
  }
  // 2. Accessible names
  for (const el of document.querySelectorAll('a[href], button, [role=button], input, select, textarea')) {
    if (!visible(el)) continue;
    const name = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || el.getAttribute('placeholder') || '').trim();
    if (!name) out.unnamed.push(el.outerHTML.slice(0, 90));
  }
  // 3. Images
  for (const img of document.querySelectorAll('img')) if (visible(img) && img.getAttribute('alt') === null) out.noAlt.push(img.getAttribute('src') || '');
  // 4. Clipped text
  for (const el of document.querySelectorAll('h1, h2, h3, strong, .tabbar-label, .caption, .quick-tile span:last-child, .chip')) {
    if (!visible(el) || !el.textContent.trim()) continue;
    const s = getComputedStyle(el);
    if (s.overflow === 'hidden' && el.scrollHeight > el.clientHeight + 2) out.clipped.push({ el: label(el), by: el.scrollHeight - el.clientHeight });
    if (el.scrollWidth > el.clientWidth + 2 && s.textOverflow !== 'ellipsis' && s.overflow !== 'visible') out.clipped.push({ el: label(el), wide: el.scrollWidth - el.clientWidth });
  }
  // 5. Text contrast against the nearest opaque background
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const bgOf = (el) => { for (let node = el; node; node = node.parentElement) { const c = parse(getComputedStyle(node).backgroundColor); if (c && c.a > 0.85) return c; } return parse(getComputedStyle(document.body).backgroundColor) ?? { r: 0, g: 0, b: 0, a: 1 }; };
  for (const el of document.querySelectorAll('p, span, strong, h1, h2, h3, li, a, button, small, label, .caption')) {
    if (!visible(el) || !el.textContent.trim()) continue;
    if (el.querySelector('p, span, strong, h1, h2, h3, li, a, button, small, label')) continue;
    const s = getComputedStyle(el);
    const fg = parse(s.color); if (!fg) continue;
    const size = parseFloat(s.fontSize), bold = Number(s.fontWeight) >= 600;
    const need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
    const r = ratio(fg, bgOf(el));
    if (r + 0.05 < need) out.contrast.push({ el: label(el), ratio: Math.round(r * 100) / 100, need, size: Math.round(size) });
  }
  // 6. Headings
  out.headings = [...document.querySelectorAll('h1')].filter(visible).length;
  return out;
};

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] });
const report = [];
for (const [size, w, h] of [['phone', 360, 800], ['desktop', 1000, 720]]) {
  for (const theme of ['dark', 'light']) {
    for (const route of routes) {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: size === 'phone', hasTouch: size === 'phone' });
      await page.evaluateOnNewDocument((raw) => { localStorage.setItem('CapacitorStorage.syntax.data', raw); localStorage.setItem('CapacitorStorage.syntax.hasLaunched', '1'); }, JSON.stringify({ appName: 'Syntax', version: '1.5.10', developer: 'Syed Rameez Haider Rizvi', schema: 1, exportedAt: new Date().toISOString(), data: { ...data, settings: { ...data.settings, theme } } }));
      await page.goto(`http://127.0.0.1:4173/#${route}`, { waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 700));
      const found = await page.evaluate(measure);
      const id = `${size}-${theme}-${route.replace(/\//g, '_') || 'home'}`;
      report.push({ screen: id, ...found });
      if (found.overflow || found.small.length || found.contrast.length || found.unnamed.length || found.noAlt.length || found.clipped.length) {
        await page.screenshot({ path: join(out, `${id}.png`), fullPage: false });
      }
      await page.close();
    }
  }
}
await browser.close();
server.close();
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 1));
const totals = { screens: report.length, overflow: 0, small: 0, contrast: 0, unnamed: 0, noAlt: 0, clipped: 0, noHeading: 0 };
for (const row of report) {
  totals.overflow += row.overflow ? 1 : 0;
  totals.small += row.small.length;
  totals.contrast += row.contrast.length;
  totals.unnamed += row.unnamed.length;
  totals.noAlt += row.noAlt.length;
  totals.clipped += row.clipped.length;
  totals.noHeading += row.headings ? 0 : 1;
}
console.log(JSON.stringify(totals));
for (const row of report) {
  const issues = [];
  if (row.overflow) issues.push(`overflow ${row.overflow}px`);
  if (row.small.length) issues.push(`small ${row.small.map(s => `${s.el}(${s.w}x${s.h})`).slice(0, 4).join(', ')}`);
  if (row.contrast.length) issues.push(`contrast ${row.contrast.map(c => `${c.el} ${c.ratio}:${c.need}`).slice(0, 4).join(', ')}`);
  if (row.unnamed.length) issues.push(`unnamed ${row.unnamed.length}`);
  if (row.noAlt.length) issues.push(`noalt ${row.noAlt.length}`);
  if (row.clipped.length) issues.push(`clipped ${row.clipped.map(c => c.el).slice(0, 3).join(', ')}`);
  if (!row.headings) issues.push('no h1');
  if (issues.length) console.log(row.screen, '|', issues.join(' | '));
}
