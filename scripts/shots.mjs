// Temporary: renders Home at phone sizes from a built bundle and asserts that a
// thumb released on a tab opens that tab. Not part of the app.
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const root = process.argv[2];
const out = process.argv[3];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };

const server = createServer(async (req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const file = join(root, path === '/' ? 'index.html' : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    const body = await readFile(join(root, 'index.html'));
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(body);
  }
});
await new Promise(done => server.listen(4173, done));
await mkdir(out, { recursive: true });

const day = (back) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const data = {
  profile: { name: 'Mahrosh Zahra', avatar: 0, level: 'Beginner', goal: 10, setup: true },
  settings: { theme: 'dark', size: 'm', motion: false, haptics: true, sound: false, reminder: '' },
  progress: { xp: 468, completed: ['u1l1'], positions: {}, lastLesson: 'u1l2', seconds: { [day(0)]: 0, [day(1)]: 480, [day(2)]: 300 }, days: [day(2), day(1), day(0)], streakBest: 3, daily: [], built: [] },
  notes: [], bookmarks: [], history: [], favorites: [], custom: [], reviews: {}, answers: [],
};
const store = JSON.stringify({ appName: 'Syntax', version: '1.5.9', developer: 'Syed Rameez Haider Rizvi', schema: 1, exportedAt: new Date().toISOString(), data });
const seed = (raw) => {
  localStorage.setItem('CapacitorStorage.syntax.data', raw);
  localStorage.setItem('CapacitorStorage.syntax.hasLaunched', '1');
};

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] });
const open = async (label) => {
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(seed, store);
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle0' });
  await page.waitForSelector('.home-quick', { timeout: 20000 });
  await new Promise(r => setTimeout(r, 900));
  return page;
};

for (const [label, size] of [['phone-360', 'm'], ['phone-360-large-text', 'l']]) {
  const page = await open(label);
  await page.evaluate((scale) => { document.documentElement.dataset.fontScale = scale; }, size);
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: join(out, `${label}.png`) });
  const box = await page.$eval('.home-hello h1', el => ({ height: el.getBoundingClientRect().height, line: parseFloat(getComputedStyle(el).lineHeight) || 0 })).catch(() => null);
  console.log(label, JSON.stringify(box));
  await page.$eval('.home-quick', el => el.scrollIntoView({ block: 'center' }));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: join(out, `${label}-quick-actions.png`) });
  await page.close();
}

// The collapsed (icons only) bar, which appears once the page is scrolled.
const compact = await open('compact');
await compact.evaluate(() => { document.getElementById('main')?.scrollTo({ top: 400 }); window.scrollTo(0, 400); });
await compact.mouse.move(180, 400);
await compact.mouse.wheel({ deltaY: 400 });
await new Promise(r => setTimeout(r, 900));
await compact.screenshot({ path: join(out, 'phone-tab-compact.png'), clip: { x: 0, y: 690, width: 360, height: 110 } });
console.log('compact diag', JSON.stringify(await compact.evaluate(() => { const shell = document.querySelector('.app-shell'), col = document.querySelector('.app-column'); return { cls: shell?.className, x: getComputedStyle(shell).getPropertyValue('--drawer-x'), p: getComputedStyle(shell).getPropertyValue('--drawer-p'), transform: col ? getComputedStyle(col).transform : null, bar: document.querySelector('.tabbar')?.className, scrollLeft: document.documentElement.scrollLeft, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }; })));
await compact.close();

// Drawer: pull it out with a finger, stop half way, let go.
const page = await open('phone-360');
await page.touchscreen.touchStart(4, 420);
await page.touchscreen.touchMove(70, 420);
await page.touchscreen.touchMove(150, 420);
await new Promise(r => setTimeout(r, 250));
await page.screenshot({ path: join(out, 'phone-drawer-held.png') });
await page.touchscreen.touchEnd();
await new Promise(r => setTimeout(r, 600));
await page.screenshot({ path: join(out, 'phone-drawer-open.png') });
await page.close();

// Tab bar: release a thumb on each of the five tabs and check the tab that opens.
const routes = ['#/', '#/learn', '#/practice', '#/progress', '#/profile'];
const results = [];
for (let i = 0; i < routes.length; i += 1) {
  const tab = await open('tab');
  const bar = await tab.$eval('.tabbar', el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y + r.height / 2, w: r.width }; });
  const x = bar.x + 6 + ((bar.w - 12) / 5) * (i + 0.5);
  await tab.touchscreen.touchStart(x, bar.y);
  await tab.touchscreen.touchMove(x + 6, bar.y);
  await tab.touchscreen.touchMove(x, bar.y);
  if (i === 2) {
    await new Promise(r => setTimeout(r, 250));
    await tab.screenshot({ path: join(out, 'phone-tab-scrub.png') });
    console.log('scrub diag', i, JSON.stringify(await tab.evaluate(() => { const shell = document.querySelector('.app-shell'), col = document.querySelector('.app-column'); return { cls: shell?.className, x: getComputedStyle(shell).getPropertyValue('--drawer-x'), transform: col ? getComputedStyle(col).transform : null, bar: document.querySelector('.tabbar')?.className, scrollLeft: document.documentElement.scrollLeft }; })));
  }
  await tab.touchscreen.touchEnd();
  await new Promise(r => setTimeout(r, 600));
  const hash = await tab.evaluate(() => location.hash || '#/');
  results.push({ tab: i, releasedAt: Math.round(x), opened: hash, expected: routes[i], ok: hash === routes[i] });
  await tab.close();
}
console.log('tab scrub', JSON.stringify(results));
const wrong = results.filter(entry => !entry.ok);
await browser.close();
server.close();
if (wrong.length) {
  console.error('tab scrub mismatches', JSON.stringify(wrong));
  process.exit(1);
}
