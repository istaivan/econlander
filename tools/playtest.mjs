/**
 * tools/playtest.mjs — scripted smoke through the actual game flow.
 *
 * Boot → title → attract → hangar → play → pause → resume → journey save.
 * Fails on any page error and prints the active scene at each step so a broken
 * transition is named rather than photographed.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const outDir = process.argv[3] || '_smoke';
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) console.log('CONSOLE', m.text()); });

const state = async () => page.evaluate(() => ({
  scenes: window.__BLL__?.game?.scene?.getScenes(true).map((s) => s.scene.key),
  run: window.__BLL__?.run ? {
    stage: window.__BLL__.run.stageIndex, score: Math.round(window.__BLL__.run.score),
    xdr: +window.__BLL__.run.xdr.toFixed(2), cards: window.__BLL__.run.cards.length,
    hull: window.__BLL__.run.hull,
  } : null,
  audio: window.__BLL__?.audio?.track?.title,
}));
const shot = async (name) => { await page.screenshot({ path: `${outDir}/${name}.png` }); console.log(name, await state()); };
const key = async (k, wait = 500) => { await page.keyboard.press(k); await page.waitForTimeout(wait); };

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(2200);
// Real browsers focus the document; Playwright needs a click to do the same.
await page.mouse.click(640, 340);
await page.waitForTimeout(300);
await shot('01-title');

await key('KeyX', 700);
await shot('02-splash');
await key('KeyX', 500);
await shot('03-splash-next');
await key('KeyZ', 500);
await key('Escape', 600);
await shot('04-back-title');

await key('Space', 700);
await shot('05-hangar');
// The hangar opens with THE INTAKE on a fresh run. Open it, then take the
// skip path before asking Space to begin; otherwise this smoke sits on the
// interview and never flies.
await key('Space', 400);
await page.evaluate(() => {
  const h = window.__BLL__.game.scene.getScene('Hangar');
  if (h?.intakeActive) h.finishIntake();
});
await page.waitForTimeout(500);
await key('Space', 1600);
await shot('06-play');
console.log('flying', await page.evaluate(() => window.__BLL__.game.scene.getScenes(true).map((s) => s.scene.key)));

// Fly a little: rotate, thrust, fire.
await page.keyboard.down('ArrowRight');
await page.waitForTimeout(400);
await page.keyboard.up('ArrowRight');
await page.keyboard.down('ArrowUp');
await page.waitForTimeout(700);
await page.keyboard.up('ArrowUp');
await key('Space', 200);
await shot('07-flying');

await key('KeyP', 700);
await shot('08-pause');
await key('Escape', 700);
await shot('09-resumed');
await key('KeyJ', 500);
await shot('10-journey-saved');

console.log('ERRORS:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
fs.writeFileSync(path.join(outDir, 'playtest.ok'), new Date().toISOString() + '\n');
