/**
 * tools/constrainttest.mjs — the tape is a constraint, not paint.
 *
 * The sales claim is that the financial graph is a surface. This gate starts a
 * real Play scene in each grammar that draws the tape as floor, wall, ridge,
 * coastline or horizon, flies the ship into that drawn line, and asserts a
 * reserve ship was spent. It also checks the ninth-life retirement and the
 * Moon Patrol crater floor.
 *
 * Run: node tools/constrainttest.mjs
 */
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let failures = 0;
const check = (ok, label, detail) => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ' ' + JSON.stringify(detail) : ''}`);
};
const wait = (n) => page.waitForTimeout(n);

await page.goto(base, { waitUntil: 'load' });
await wait(2200);
await page.mouse.click(640, 360);
await wait(700);

const startMode = async (mode) => {
  await page.evaluate(async (m) => {
    const G = window.__BLL__;
    const g = G.game;
    for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
    const { createRun } = await import('/js/core/run.js');
    G.run = createRun('graham', 20261207);
    G.run.stageIndex = G.run.stages.findIndex((s) => s.mode === m);
    G.run.lives = 3; G.run.hull = 100;
    g.scene.start('Play', {});
  }, mode);
  await wait(1800);
};

const contact = async (mode, place) => {
  await startMode(mode);
  const before = await page.evaluate((pl) => {
    const s = window.__BLL__.game.scene.getScene('Play');
    s.ship.invuln = 0;
    s.ship.respawnGrace = 0;
    // eslint-disable-next-line no-new-func
    new Function('s', pl)(s);
    s.ship.vx = 0; s.ship.vy = 0;
    return { lives: s.lives, hull: s.hull, stage: s.stage.mode, dead: s.dead };
  }, place);
  await wait(320);
  const after = await page.evaluate(() => {
    const s = window.__BLL__.game.scene.getScene('Play');
    return { lives: s.lives, hull: s.hull, dead: s.dead, invuln: s.ship.invuln };
  });
  check(after.lives < before.lives || after.dead, `${mode}: tape contact costs a ship`, { before, after });
};

await contact('scramble', `s.ship.y = s.scrambleFloor(s.progress) + 2;`);
await contact('sectionz', `s.ship.y = s.corridorFloor(s.progress) + 2;`);
await contact('vanguard', `const p = s.progress + 0.03; s.ship.x = s.wallL(p) + 4; s.ship.y = 300;`);
await contact('zaxxon', `s.ship.x = 640; s.ship.alt = 0.1; s.ship.y = s.ridgeAt(640) - 2;`);
await contact('breach', `s.ship.x = 500; s.ship.y = s.hullFloor(500) - 4;`);
await contact('seapatrol', `s.ship.x = 500; s.ship.y = s.seaY(500) - 4;`);
await contact('canalrun', `const p = Math.min(1, s.chartProgress + (s.ship.x / 1280) * 0.18 * s.timeZoom); s.ship.y = 720 - 24 - s.tape.at(p) * 52 - 4;`);
await contact('lander', `const g = s.landerGround(640); s.ship.x = 640; s.ship.y = g - 12; s.ship.vy = 260; s.ship.angle = 0;`);

// The eight grammars that used to draw the chart straight across the
// playfield: the line is a two-sided barrier, not paint.
const barrier = async (mode, place) => {
  await startMode(mode);
  const before = await page.evaluate((pl) => {
    const s = window.__BLL__.game.scene.getScene('Play');
    s.ship.invuln = 0; s.ship.respawnGrace = 0;
    // eslint-disable-next-line no-new-func
    const y = new Function('s', `return (${pl});`)(s);
    s.ship.chartPrev = -6;
    s.ship.chartPrevY = y - 6;
    s.ship.y = y - 2;
    s.ship.vy = 420;
    return { lives: s.lives, hull: s.hull, y, stage: s.stage.mode };
  }, place);
  await wait(340);
  const after = await page.evaluate(() => {
    const s = window.__BLL__.game.scene.getScene('Play');
    return { lives: s.lives, hull: s.hull, dead: s.dead };
  });
  check(after.lives < before.lives || after.dead, `${mode}: chart line is a barrier`, { before, after });
};

await barrier('dogfight', `(() => { const p = Math.min(1, s.progress + (640 / 1280) * 0.2); s.ship.x = 640; return 300 + (1 - s.tape.at(p)) * 180; })()`);
await barrier('armor', `(() => { const p = Math.min(1, s.progress + (640 / 1280) * 0.2); s.ship.x = 640; return 300 + (1 - s.tape.at(p)) * 150; })()`);
await barrier('gravitywell', `(() => { const p = Math.min(1, s.progress + (900 / 1280) * 0.2); s.ship.x = 900; return 240 + (1 - s.tape.at(p)) * 240; })()`);
await barrier('orbitwatch', `(() => { const p = Math.min(1, s.progress + (640 / 1280) * 0.2); s.ship.x = 640; return 240 + (1 - s.tape.at(p)) * 240; })()`);
await barrier('containment', `(() => { s.ship.x = 900; return s.coreY(900); })()`);
await barrier('loop', `(() => { s.ship.x = 900; return s.loopY(900); })()`);
await barrier('facility', `(() => { s.ship.x = 700; return s.planY(700); })()`);

// The ninth reserve ship retires the ladder for the rest of the run, and the
// HUD must not keep advertising a passed threshold.
await startMode('lander');
const cap = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.lives = 9; s.run.score = 500000; s.run.nextLifeAt = 119000; s.run.lifeCapReached = false;
  s.checkExtraLives();
  s.updateHudText();
  return { cap: s.run.lifeCapReached, lives: s.lives, hud: s.hudTexts.lives.text };
});
check(cap.cap === true, 'ninth life retires the extra-life ladder', cap);
check(!/NEXT 119,000/.test(cap.hud), 'HUD stops advertising a passed next-life threshold', { hud: cap.hud });
const savedCap = await page.evaluate(async () => {
  const { makeJourney } = await import('/js/core/state.js');
  const { createRun } = await import('/js/core/run.js');
  const r = createRun('graham', 20261207);
  r.lifeCapReached = true;
  return makeJourney(r).lifeCapReached;
});
check(savedCap === true, 'life cap survives a Journey save', { savedCap });

// Moon craters are pits across their whole footprint, not just the centre.
await startMode('moonpatrol');
const moon = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  // Craters scroll; scan the visible band for the first real bowl instead of
  // assuming one sits 400 px ahead at this progress.
  let c = null;
  for (let x = 80; x < 1200; x += 6) {
    c = s.moonCraterAt(x);
    if (c) break;
  }
  if (!c) return { found: false };
  s.ship.x = c.center; s.ship.invuln = 0; s.ship.respawnGrace = 0; s.ship.onGround = true;
  s.ship.y = s.moonGroundAt(c.center);
  return { found: true, lives: s.lives, strength: c.strength, width: c.width, x: c.center };
});
await wait(250);
const moonAfter = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { lives: s.lives, dead: s.dead };
});
check(moon.found && (moonAfter.lives < moon.lives || moonAfter.dead), 'Moon crater footprint costs a ship', { moon, moonAfter });

console.log(`ERRORS: ${errors.length ? errors.join(' | ') : 'none'}`);
console.log(failures ? `FAILURES: ${failures}` : 'FAILURES: none');
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
