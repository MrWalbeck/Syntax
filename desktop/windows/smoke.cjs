'use strict';
const { chromium } = require('playwright-core');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const path = require('node:path');
const endpoint = 'http://127.0.0.1:19223';
const expectedPhoto = path.resolve(__dirname, '../../public/developer-photo.jpg');
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
async function open() {
  for (let i = 0; i < 45; i++) {
    try { return await chromium.connectOverCDP(endpoint, { timeout: 1800 }); }
    catch { await new Promise((resolve) => setTimeout(resolve, 750)); }
  }
  throw new Error('Installed Syntax did not start');
}
(async () => {
  const browser = await open();
  try {
    const context = browser.contexts()[0];
    let page = context.pages()[0];
    if (!page) page = await context.waitForEvent('page', { timeout: 15000 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const mode = process.argv[2];
    page.setDefaultTimeout(12000);
    if (mode === 'persist') {
      await page.getByRole('heading', { name: 'Android Transfer QA' }).waitFor();
      assert.equal(await page.locator('.syntax-desktop').getAttribute('data-desktop-layout'), 'focus');
      return;
    }
    await page.getByRole('button', { name: 'Skip' }).click();
    await page.getByPlaceholder('Your name').fill('Syntax QA');
    await page.getByRole('button', { name: 'Continue' }).click();
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await nav.getByRole('link', { name: 'Home' }).waitFor();
    assert.equal(await page.locator('.update-notice').count(), 0, 'Android update messaging must not appear on Windows');
    await fs.mkdir('qa-output', { recursive: true });
    await page.screenshot({ path: 'qa-output/Syntax-Windows-Home.png', animations: 'disabled' });
    const workspace = page.locator('.syntax-desktop');
    const win = page.viewportSize() ?? await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
    assert.ok(win.width >= 820, 'The test must run at a wide desktop size');
    const sidebar = page.locator('.sidebar .app-nav');
    await sidebar.waitFor();
    assert.equal(await page.locator('.sidebar .nav-item').count(), 6, 'Sidebar lists five screens and Settings');
    assert.equal(await sidebar.evaluate((element) => getComputedStyle(element).flexDirection), 'column');
    assert.equal(await page.locator('.page-home').evaluate((element) => getComputedStyle(element).display), 'grid');
    await page.keyboard.press('Control+2');
    await page.waitForURL('**#/learn');
    await page.keyboard.press('Control+k');
    await page.waitForURL('**#/library/search');
    await page.waitForFunction(() => document.activeElement?.id === 'global-search');
    await page.keyboard.type('noun');
    assert.equal(await page.getByRole('searchbox', { name: 'Search Syntax' }).inputValue(), 'noun');
    await page.keyboard.press('Control+,');
    await page.waitForURL('**#/profile/settings');
    await page.keyboard.press('Control+1');
    await page.waitForURL('**#/');
    await page.setViewportSize({ width: 680, height: 690 });
    // Below the wide breakpoint the sidebar gives way to the drawer and its button.
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.sidebar')).display === 'none');
    await page.waitForFunction(() => { const button = document.querySelector('.menu-btn'); return !!button && getComputedStyle(button).display !== 'none'; });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 680);
    await page.setViewportSize(win);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.sidebar')).display === 'flex');
    for (const name of ['Learn', 'Practice', 'Progress', 'Profile']) {
      await page.locator('.sidebar').getByRole('link', { name, exact: true }).click();
      await page.locator('main h1').first().waitFor();
    }
    await page.goto('syntax://app/index.html#/profile/about');
    const photo = page.locator('.portrait-photo');
    await photo.waitFor();
    await page.waitForFunction(() => document.querySelector('.portrait-photo')?.naturalWidth > 100);
    const bytes = await page.evaluate(async () => [...new Uint8Array(await (await fetch('./developer-photo.jpg')).arrayBuffer())]);
    assert.equal(hash(Buffer.from(bytes)), hash(await fs.readFile(expectedPhoto)));
    await page.screenshot({ path: 'qa-output/Syntax-Windows-About.png', animations: 'disabled' });
    const video = await page.evaluate(async () => {
      const clip = document.createElement('video');
      clip.muted = true;
      clip.src = './tutorial/quick-start.mp4';
      document.body.append(clip);
      try {
        await Promise.race([clip.play(), new Promise((_, reject) => setTimeout(() => reject(new Error('Offline video did not start')), 8000))]);
        await new Promise((resolve) => setTimeout(resolve, 350));
        return { width: clip.videoWidth, time: clip.currentTime };
      } finally { clip.pause(); clip.remove(); }
    });
    assert.ok(video.width > 0 && video.time > 0, 'Offline video did not play');
    const licenseLength = await page.evaluate(async () => (await (await fetch('./third-party-licenses.txt')).text()).length);
    assert.ok(licenseLength > 1000, 'License notices did not load');
    await page.goto('syntax://app/index.html#/profile/settings');
    await page.getByRole('heading', { name: 'Settings' }).waitFor();
    assert.equal(await page.getByText('Daily reminder', { exact: true }).count(), 0);
    assert.equal(await page.getByText('Haptics', { exact: true }).count(), 0);
    await page.getByRole('button', { name: 'Focus', exact: true }).click();
    assert.equal(await workspace.getAttribute('data-desktop-layout'), 'focus');
    await page.keyboard.press('Control+1');
    await page.waitForURL('**#/');
    assert.equal(await page.locator('.page-home').evaluate((element) => getComputedStyle(element).display), 'flex');
    await page.screenshot({ path: 'qa-output/Syntax-Windows-Focus-Layout.png', animations: 'disabled' });
    await page.goto('syntax://app/index.html#/profile/backup');
    const backupButton = page.getByRole('button', { name: /export backup/i });
    await backupButton.waitFor();
    const downloadPromise = page.waitForEvent('download');
    await backupButton.click();
    const download = await downloadPromise;
    const backup = JSON.parse(await fs.readFile(await download.path(), 'utf8'));
    assert.match(JSON.stringify(backup), /Syntax QA/);
    await page.locator('input[type=file]').setInputFiles({ name: 'roundtrip.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
    await page.getByRole('button', { name: 'Restore backup', exact: true }).click();
    await page.getByText('Backup restored.', { exact: true }).waitFor();
    const androidBackupPath = path.resolve(__dirname, 'fixtures/android-1.5.3-qa-backup.json');
    const fromAndroid = JSON.parse(await fs.readFile(androidBackupPath, 'utf8'));
    await page.locator('input[type=file]').setInputFiles(androidBackupPath);
    await page.getByRole('button', { name: 'Restore backup', exact: true }).click();
    await page.getByText('Backup restored.', { exact: true }).waitFor();
    const reExport = page.waitForEvent('download');
    await backupButton.click();
    const imported = JSON.parse(await fs.readFile(await (await reExport).path(), 'utf8'));
    assert.equal(imported.data.profile.name, fromAndroid.data.profile.name);
    assert.deepEqual(imported.data.answers, fromAndroid.data.answers);
    assert.equal(imported.data.progress.xp, fromAndroid.data.progress.xp);
    assert.equal(imported.data.settings.theme, fromAndroid.data.settings.theme);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
