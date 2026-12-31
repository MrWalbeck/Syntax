// Temporary: renders the Home screen at phone sizes from a built bundle.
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

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] });
for (const [label, width, height, size] of [['phone-360', 360, 800, 'm'], ['phone-360-large-text', 360, 800, 'l']]) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument((raw, scale) => {
    localStorage.setItem('CapacitorStorage.syntax.data', raw);
    localStorage.setItem('CapacitorStorage.syntax.hasLaunched', '1');
    localStorage.setItem('syntax.lessonAudioLanguage', 'en');
    document.documentElement.dataset.fontScale = scale;
  }, store, size);
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle0' });
  await page.waitForSelector('.home-quick', { timeout: 20000 });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: join(out, `${label}.png`) });
  // The quick actions card sits below the fold on a phone.
  await page.$eval('.home-quick', el => el.scrollIntoView({ block: 'center' }));
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: join(out, `${label}-quick-actions.png`) });
  if (label === 'phone-360') {
    await page.$eval('#main', el => el.scrollTo({ top: 0 }));
    await new Promise(r => setTimeout(r, 400));
    // Pull the drawer out with a finger and stop half way, then let go.
    await page.touchscreen.touchStart(4, 420);
    void 0;
    await page.touchscreen.touchMove(70, 420);
    await page.touchscreen.touchMove(150, 420);
    await new Promise(r => setTimeout(r, 250));
    await page.screenshot({ path: join(out, 'phone-drawer-held.png') });
    await page.touchscreen.touchEnd();
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: join(out, 'phone-drawer-open.png') });
    await page.keyboard.press('Escape');
    await new Promise(r => setTimeout(r, 400));
    // Slide a thumb across the tab bar and stop on the third tab.
    const bar = await page.$eval('.tabbar', el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y + r.height / 2, w: r.width }; });
    await page.touchscreen.touchStart(bar.x + bar.w * 0.1, bar.y);
    await page.touchscreen.touchMove(bar.x + bar.w * 0.35, bar.y);
    await page.touchscreen.touchMove(bar.x + bar.w * 0.5, bar.y);
    await new Promise(r => setTimeout(r, 250));
    await page.screenshot({ path: join(out, 'phone-tab-scrub.png') });
    await page.touchscreen.touchEnd();
    await new Promise(r => setTimeout(r, 600));
  }
  // The greeting must stay on one line: measure it rather than trusting the eye.
  const box = await page.$eval('.home-hello h1', el => ({ height: el.getBoundingClientRect().height, line: parseFloat(getComputedStyle(el).lineHeight) || 0, text: el.textContent })).catch(() => null);
  console.log(label, JSON.stringify(box));
  await page.close();
}
await browser.close();
server.close();
