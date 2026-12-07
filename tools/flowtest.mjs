/**
 * tools/flowtest.mjs — exercises the screens that the flight smoke does not:
 * Draft, Scores entry + table, Library, Ending, Splash's music page, and the
 * pause overlay's own routes. Direct scene starts are deliberate: this tests
 * layout and wiring, not the transitions already covered by playtest.mjs.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const outDir = '_smoke';
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });

const shot = async (name) => { await page.waitForTimeout(500); await page.screenshot({ path: `${outDir}/${name}.png` }); console.log(name, await page.evaluate(() => window.__BLL__?.game?.scene?.getScenes(true).map((s) => s.scene.key))); };
const start = async (key, data = {}) => {
  await page.evaluate(([k, d]) => {
    const g = window.__BLL__.game;
    for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
    g.scene.start(k, d);
  }, [key, data]);
  await page.waitForTimeout(700);
};

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(2200);
await page.mouse.click(640, 340);
await page.keyboard.press('Space');
await page.waitForTimeout(700);
await page.keyboard.press('Enter');
await page.waitForTimeout(600);
// 0.64 opens with THE INTAKE. This flow is about the screens after a leg;
// accept the interview's skip path so the flight starts deterministically.
await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Hangar');
  if (s?.intakeActive) s.finishIntake();
});
await page.waitForTimeout(2400);
console.log('running', await page.evaluate(() => window.__BLL__.run?.stageIndex));

// Finish leg 1 -> Draft.
await page.evaluate(() => { const p = window.__BLL__.game.scene.getScene('Play'); p.progress = 1.01; p.finishLeg(); });
await page.waitForTimeout(2200);
await shot('11-draft');

// Take the first card.
await page.mouse.click(236, 334);
await page.waitForTimeout(900);
await shot('12-after-draft');

// Scores entry + table.
await page.evaluate(() => {
  const G = window.__BLL__;
  G.run.cleared = G.run.stages.slice(0, 6).map((s) => s.id);
});
await start('Scores', { entry: { kind: 'run', score: 1234, stages: 1 }, run: await page.evaluate(() => window.__BLL__.run) });
await shot('13-scores-entry');
await page.keyboard.press('KeyB');
await page.keyboard.press('KeyU');
await page.keyboard.press('KeyD');
await page.waitForTimeout(200);
await page.keyboard.press('Enter');
await page.waitForTimeout(700);
await shot('14-scores-table');
console.log('initials', await page.evaluate(() => window.__BLL__.save.highscores[0]));

// Library.
await start('Library', { from: 'scores' });
await shot('15-library');
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(400);
await shot('16-library-page2');

// Ending.
await page.evaluate(() => { window.__BLL__.run.stageIndex = Math.min(11, window.__BLL__.run.stages.length - 1); });
await start('Ending', { run: await page.evaluate(() => window.__BLL__.run) });
await shot('17-ending');

// Splash music page.
await start('Splash', { index: 9, from: 'title' });
await shot('18-splash-music');
await page.keyboard.press('Escape');
await page.waitForTimeout(500);
await shot('19-back');

// Mobile portrait: title and hangar.
const m = await browser.newPage({ viewport: { width: 430, height: 860 }, isMobile: true, hasTouch: true });
await m.goto(base, { waitUntil: 'load' });
await m.waitForTimeout(2200);
await m.touchscreen.tap(215, 430);
await m.waitForTimeout(400);
await m.screenshot({ path: `${outDir}/20-mobile-title.png` });
await m.close();

console.log('ERRORS:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
fs.writeFileSync(`${outDir}/flowtest.ok`, new Date().toISOString() + '\n');
