/**
 * tools/shoot.mjs — drive a real Chrome and prove the page actually renders.
 *
 * Usage: node tools/shoot.mjs <url> <out.png> [w] [h] [waitMs] [keys...]
 * Prints every console message and page error, and fails with exit 1 if the
 * page logged an uncaught error. This is a smoke gate, not a screenshot toy.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const [url, out, w = '1280', h = '720', wait = '2200', ...keys] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: node tools/shoot.mjs <url> <out.png> [w] [h] [waitMs] [keys...]');
  process.exit(2);
}

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--font-render-hinting=none'],
});
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1 });
const errors = [];
const logs = [];
page.on('console', (msg) => {
  logs.push(`[${msg.type()}] ${msg.text()}`);
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push('PAGEERROR ' + err.message));

await page.goto(url, { waitUntil: 'load', timeout: 30000 });
await page.waitForTimeout(Number(wait));
for (const key of keys) {
  if (key.startsWith('click:')) {
    const [x, y] = key.slice(6).split(',').map(Number);
    await page.mouse.click(x, y);
  } else if (key.startsWith('wait:')) {
    await page.waitForTimeout(Number(key.slice(5)));
  } else if (key === 'start') {
    await page.keyboard.press('Space');
  } else {
    await page.keyboard.press(key);
  }
  await page.waitForTimeout(500);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
await page.screenshot({ path: out });
const size = await page.evaluate(() => ({
  canvas: document.querySelector('canvas')?.width,
  canvasH: document.querySelector('canvas')?.height,
  title: document.title,
}));
console.log('page:', JSON.stringify(size));
console.log('console:', logs.slice(-25).join('\n') || '(none)');
if (errors.length) {
  console.error('ERRORS:\n' + errors.join('\n'));
  await browser.close();
  process.exit(1);
}
await browser.close();
console.log('OK ->', out);
