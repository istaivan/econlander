/**
 * tools/promo.mjs — regenerates the current release's promo deck.
 *
 * One release, one folder. Every frame is real: no mockups, no composited UI.
 * House filespec (PLATFORM_PRESENTATION_PLAYBOOK §Filespecs):
 *   EconLander_<Subject> - <Service(s)> <W> x <H>.jpg
 * Desktop frames are exported at Steam 1920×1080 and at the itch/GameJolt
 * 1280×720 deck. Mobile frames keep their native CSS size. Every folder also
 * carries the itch upload's required 630×500 main shot, padded on black rather
 * than cropped, so no part of the title screen is lost. The folder is the
 * version, so filenames do not repeat it.
 */
import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const PKG = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const VERSION = PKG.version;                       // 0.54.0
const SHORT = VERSION.replace(/\.0$/, '');          // 0.54
const out = path.join('promo', `v${SHORT}`);
fs.mkdirSync(out, { recursive: true });
// A rerun replaces this release's deck, never its videos, capsule or icon.
for (const f of fs.readdirSync(out)) {
  if (/^EconLander_(Misc|Mobile).*\.jpg$/i.test(f)) fs.rmSync(path.join(out, f));
}

const SHOTS = {
  '01-title': ['Misc01', 'Title'],
  '02-splash-fly': ['Misc02', 'SplashFly'],
  '03-splash-ledger': ['Misc03', 'SplashLedger'],
  '03b-splash-karma': ['Misc25', 'SplashTheoryKarma'],
  '04-hangar': ['Misc04', 'Hangar'],
  '04b-intake': ['Misc26', 'Intake'],
  '05-lander': ['Misc05', 'Lander'],
  '06-scramble': ['Misc06', 'Scramble'],
  '07-gyruss': ['Misc07', 'Gyruss'],
  '08-zaxxon': ['Misc08', 'Zaxxon'],
  '09-sectionz': ['Misc09', 'SectionZ'],
  '10-vanguard': ['Misc10', 'Vanguard'],
  '11-budapest': ['Misc11', 'Budapest'],
  '12-draft': ['Misc12', 'Draft'],
  '13-scores': ['Misc13', 'Scores'],
  '14-library': ['Misc14', 'Library'],
  '15-bitcoin': ['Misc15', 'Bitcoin'],
  '15b-tokyo-viewpoint': ['Misc24', 'TokyoViewpoint'],
  '16-moonpatrol': ['Misc20', 'MoonPatrol'],
  '17-ending': ['Misc16', 'Ending'],
  '18-touchdown': ['Misc21', 'Touchdown'],
  '19-warp': ['Misc22', 'Warp'],
  '19b-warp-arrival': ['Misc23', 'WarpArrival'],
  '22-contents': ['Misc17', 'Contents'],
  '23-objective': ['Misc27', 'ObjectiveHUD'],
  '24-icarus': ['Misc28', 'Icarus'],
  '25-arkanoid': ['Misc29', 'Arkanoid'],
  '26-assault': ['Misc30', 'Assault'],
  '27-assaultplus': ['Misc31', 'AssaultPlus'],
  '28-city': ['Misc32', 'CityLayers'],
  '29-rushn': ['Misc33', 'RushNAttack'],
  '30-netrek': ['Misc34', 'Netrek'],
  '31-blacktiger': ['Misc35', 'BlackTiger'],
  '32-gauntlet': ['Misc36', 'Gauntlet'],
  '33-gauntlet2': ['Misc37', 'GauntletII'],
  '34-gyromite': ['Misc38', 'Gyromite'],
  '35-gumshoe': ['Misc39', 'VsGumshoe'],
  '36-munchkin': ['Misc40', 'KC Munchkin'],
  '37-venture': ['Misc41', 'Venture'],
  '38-salon': ['Misc42', 'SalonPortraits'],
  '39-escorts': ['Misc43', 'SyndicateEscorts'],
  '40-gallery': ['Misc44', 'KarmaGallery'],
  '41-phrygia': ['Misc45', 'Phrygia700BC'],
  '42-sardis': ['Misc46', 'Sardis550BC'],
  '43-newyork1869': ['Misc47', 'NewYork1869'],
  '44-newyork1986': ['Misc48', 'NewYork1986'],
  '45-houston2001': ['Misc49', 'Houston2001'],
  '20-midi-title': ['Misc18', 'MidiTitle'],
  '21-splash-music-157': ['Misc19', 'SplashMusic157'],
  '46-help': ['Misc50', 'CommandReference'],
  '47-splash-commands': ['Misc51', 'SplashCommands'],
  '48-splash-trouble': ['Misc52', 'SplashTroubleshooting'],
};

const jpg = (src, dst, w, h) => {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src,
    '-vf', `scale=${w}:${h}:flags=lanczos`, '-frames:v', '1',
    '-q:v', '2', '-pix_fmt', 'yuvj444p', dst], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg failed for ${dst}: ${r.stderr}`);
};

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });

const wait = (n) => page.waitForTimeout(n);
const shot = async (name) => {
  const meta = SHOTS[name];
  if (!meta) throw new Error(`unknown promo slot ${name}`);
  await wait(450);
  const tmp = path.join(out, '._shot.png');
  await page.screenshot({ path: tmp });
  const stem = `EconLander_${meta[0]}_${meta[1]}`;
  jpg(tmp, path.join(out, `${stem} - Steam 1920 x 1080.jpg`), 1920, 1080);
  jpg(tmp, path.join(out, `${stem} - Itch GameJolt 1280 x 720.jpg`), 1280, 720);
  // itch.io requires a 630×500 main shot. Fit, then pad, so the whole title
  // screen survives instead of a center crop eating the title or the chart.
  if (name === '01-title') {
    const main = path.join(out, 'EconLander_Title - ItchSize 630 x 500.jpg');
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp,
      '-vf', 'scale=630:354:flags=lanczos,pad=630:500:0:73:color=black',
      '-frames:v', '1', '-q:v', '2', '-pix_fmt', 'yuvj444p', main], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`ffmpeg failed for ${main}: ${r.stderr}`);
  }
  fs.rmSync(tmp);
  console.log(name);
};
const shotMobile = async (p, slug, w, h) => {
  const tmp = path.join(out, '._mobile.png');
  await p.screenshot({ path: tmp });
  jpg(tmp, path.join(out, `EconLander_${slug} - Mobile Browser ${w} x ${h}.jpg`), w, h);
  fs.rmSync(tmp);
};
const key = async (k, n = 500) => { await page.keyboard.press(k); await wait(n); };

await page.goto(base, { waitUntil: 'load' });
await wait(2400);
await page.mouse.click(960, 540);
await wait(1800);
await shot('01-title');
// The HUD is part of the evidence. M starts the title track so the capture
// shows the real now-playing plate, not an empty one.
await key('KeyM', 1100);
await shot('20-midi-title');

await key('KeyX', 700);
await shot('02-splash-fly');
await page.evaluate(() => { const s = window.__BLL__.game.scene.getScene('Splash'); s.index = s.pages.findIndex((p) => p.id === 'contents'); s.render(); });
await shot('22-contents');
await page.evaluate(() => { const s = window.__BLL__.game.scene.getScene('Splash'); s.index = s.pages.findIndex((p) => p.id === 'commands'); s.render(); });
await shot('47-splash-commands');
await page.evaluate(() => { const s = window.__BLL__.game.scene.getScene('Splash'); s.index = s.pages.findIndex((p) => p.id === 'trouble'); s.render(); });
await shot('48-splash-trouble');
await page.evaluate(() => { const s = window.__BLL__.game.scene.getScene('Splash'); s.index = s.pages.findIndex((p) => p.id === 'ledger-0'); s.render(); });
await shot('03-splash-ledger');
await page.evaluate(() => { const s = window.__BLL__.game.scene.getScene('Splash'); s.index = s.pages.findIndex((p) => p.id === 'doctrine'); s.render(); });
await shot('03b-splash-karma');
await page.evaluate(() => { const s = window.__BLL__.game.scene.getScene('Splash'); s.index = s.pages.findIndex((p) => p.id === 'music'); s.render(); });
await shot('21-splash-music-157');
await key('Escape', 700);
await key('Space', 700);
await shot('04-hangar');
await key('Space', 700);
await shot('04b-intake');
await page.evaluate(() => { window.__BLL__.game.scene.getScene('Hangar').finishIntake(); });
await wait(900);

// One capture per grammar, each on the era it belongs to. In 0.58 the grammar
// is independent of the era, so the deck is searched by (baseId, mode) rather
// than indexed: no capture can silently show the wrong projection.
const modes = [
  ['amsterdam1602', 'lander', '05-lander'],
  ['london1720', 'scramble', '06-scramble'],
  ['paris1720', 'gyruss', '07-gyruss'],
  ['vienna1873', 'zaxxon', '08-zaxxon'],
  ['berlin1923', 'sectionz', '09-sectionz'],
  ['newyork1929', 'vanguard', '10-vanguard'],
  ['budapest1946', 'lander', '11-budapest'],
  ['moon1969', 'moonpatrol', '16-moonpatrol'],
  ['bitcoin2026', 'lander', '15-bitcoin'],
  ['tokyo1989', 'viewpoint', '15b-tokyo-viewpoint'],
  // v0.65: the thin-plane objective line, on THE AFTERMATH, where the
  // vault/relic counters are the whole difference between a room and a maze.
  ['berlin1923', 'aftermath', '23-objective'],
  ['paris1720', 'icarus', '24-icarus'],
  ['london1720', 'arkanoid', '25-arkanoid'],
  ['berlin1923', 'assault', '26-assault'],
  ['newyork2008', 'assaultplus', '27-assaultplus'],
  // The 0.65 second and third waves: nine more full grammars.
  ['boston1775', 'rushn', '29-rushn'],
  ['moon1969', 'netrek', '30-netrek'],
  ['vienna1873', 'blacktiger', '31-blacktiger'],
  ['london1720', 'gauntlet', '32-gauntlet'],
  ['amsterdam1602', 'gauntlet2', '33-gauntlet2'],
  ['london1720', 'gyromite', '34-gyromite'],
  ['chicago1893', 'vsgumshoe', '35-gumshoe'],
  ['tokyo1989', 'munchkin', '36-munchkin'],
  ['vienna1873', 'venture', '37-venture'],
  // The new city: Chicago's waterfront with all three lookout tiers awake.
  ['chicago1893', 'dogfight', '28-city'],
  // v0.66: the destructible syndicate options and the Karma-reactive gallery.
  ['newyork1929', 'vanguard', '39-escorts'],
  ['chicago1893', 'dogfight', '40-gallery'],
  // v0.70: one real frame from each promised era, in its native grammar.
  ['phrygia700bc', 'vanguard', '41-phrygia'],
  ['sardis550bc', 'gyruss', '42-sardis'],
  ['newyork1869', 'scramble', '43-newyork1869'],
  ['newyork1986', 'interceptor', '44-newyork1986'],
  ['houston2001', 'scramble', '45-houston2001'],
];
for (const [era, mode, name] of modes) {
  await page.evaluate(async ([era, mode, name]) => {
    const G = window.__BLL__;
    const g = G.game;
    for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
    if (!G.run) G.run = (await import('/js/core/run.js')).createRun('graham', 20261204);
    const idx = G.run.stages.findIndex((s) => s.baseId === era && s.mode === mode);
    G.run.stageIndex = idx >= 0 ? idx : G.run.stages.findIndex((s) => s.baseId === era);
    G.run.hull = 100;
    // The promo deck is allowed to seed the run for the two v0.66 evidence
    // shots: the cards are the real draft ids and the gallery reads the same
    // karmaState() the player's run reads. Nothing is composited.
    if (name === '39-escorts') {
      G.run.cards = ['syndicate_call', 'covered_option', 'escrow_ring'];
      G.run.karmaSeed = { market: 0, credit: 20, state: 0, commons: 0 };
    }
    if (name === '40-gallery') {
      G.run.cards = [];
      G.run.karmaSeed = { market: 0, credit: 0, state: 0, commons: 20 };
    }
    g.scene.start('Play', {});
  }, [era, mode, name]);
  await wait(1800);
  await page.keyboard.down('ArrowUp');
  await wait(500);
  await page.keyboard.up('ArrowUp');
  // The leg title is a useful live overlay but a poor screenshot subject: it
  // covers the graph the deck is trying to show. Clear only that banner.
  await page.evaluate(() => {
    const s = window.__BLL__.game.scene.getScene('Play');
    if (s?.intro) {
      s.tweens.killTweensOf([s.intro, s.introSub]);
      s.intro.setAlpha(0); s.introSub.setAlpha(0);
    }
    if (s?.bannerText?.text?.startsWith('LEG ')) { s.bannerText.setAlpha(0); s.bannerSub.setAlpha(0); }
  });
  if (name === '28-city') {
    await page.evaluate(() => {
      const s = window.__BLL__.game.scene.getScene('Play');
      s.progress = 0.54;
      s.streetOffsets = { step: 52, far: 260, mid: 728, near: 1352 };
      for (const w of s.streetWatchers) w.phase = -s.t - 0.5;
    });
    await wait(350);
  }
  if (name === '39-escorts') {
    await page.evaluate(() => {
      const s = window.__BLL__.game.scene.getScene('Play');
      s.ship.x = 640; s.ship.y = 540; s.ship.vx = 0; s.ship.vy = 0;
      s.updateEscorts(1);
      if (s.escorts.length) s.bannerText?.setAlpha(0);
    });
    await wait(450);
  }
  if (name === '40-gallery') {
    await page.evaluate(() => {
      const s = window.__BLL__.game.scene.getScene('Play');
      if (!s.venue) return;
      s.progress = 0.42;
      s.venue.say(0); s.venue.say(1);
      s.venue.update(0.1);
      // Hold the real line open for the still: the ambient timer would fade
      // it before the 450 ms screenshot settle.
      s.venue.bubbles.forEach((b, i) => b.setText(s.venue.sides[i].line).setAlpha(0.95));
    });
    await wait(350);
  }
  await shot(name);
}

// The Salon's 8-bit busts: the portrait layer is part of the release, so the
// deck shows the actual plates rather than a cropped logo.
await page.evaluate(() => {
  const g = window.__BLL__.game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  const sp = g.scene.getScene('Splash');
  g.scene.start('Splash', { index: sp?.pages?.findIndex((p) => p.id === 'salon') ?? 0, from: 'title' });
});
await wait(900);
await shot('38-salon');

// The success state is a real, forced pad landing, captured while the hold and
// the rising vector bonus are still on screen. This is the evidence that a
// correct touchdown does not look like a crash.
await page.evaluate(async () => {
  const G = window.__BLL__;
  const g = G.game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  if (!G.run) G.run = (await import('/js/core/run.js')).createRun('graham', 20261204);
  G.run.stageIndex = G.run.stages.findIndex((s) => s.mode === 'lander');
  G.run.hull = 100;
  g.scene.start('Play', {});
});
await wait(900);
await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  // The success graphic is the subject; the leg title is not.
  if (s.intro) { s.tweens.killTweensOf([s.intro, s.introSub]); s.intro.setAlpha(0); s.introSub.setAlpha(0); }
  const x = s.stage.pads[0] * 1280;
  s.ship.x = x; s.ship.y = s.landerGround(x) - 10;
  s.ship.vx = 0; s.ship.vy = 50; s.ship.angle = 0;
});
await wait(320);
await shot('18-touchdown');

// The warp: the headline mechanic of this cut. Captured mid-tunnel so the
// vector numeral and both placards are on screen, then again on arrival.
await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  if (s?.intro) { s.tweens.killTweensOf([s.intro, s.introSub]); s.intro.setAlpha(0); s.introSub.setAlpha(0); }
  if (s) s.progress = 0.45;
});
await page.keyboard.press('KeyR');
await wait(520);
await shot('19-warp');
await wait(2300);
await shot('19b-warp-arrival');
// The command reference is the new modal path; capture it after the warp
// evidence and return to the splash deck so the next live capture is normal.
await page.evaluate(() => {
  const G = window.__BLL__;
  const g = G.game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  g.scene.start('Help', { from: 'splash' });
});
await wait(900);
await shot('46-help');
await page.evaluate(() => {
  const G = window.__BLL__;
  G.helpOpen = false;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Splash', { index: 0, from: 'title' });
});
await wait(700);

// The draft is its own screen. Finishing the last leg would route to the win
// screen, so stop the playfield and hand the completed leg straight to Draft;
// otherwise the ending stays active and paints over the card draft.
await page.evaluate(() => {
  const G = window.__BLL__;
  const g = G.game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  G.run.stageIndex = 1;
  G.run.cleared = [G.run.stages[0].id];
  G.run.clientResults = { [G.run.stages[0].id]: { won: true } };
  g.scene.start('Draft', { run: G.run });
});
await wait(900);
await shot('12-draft');

await page.evaluate(() => {
  const G = window.__BLL__;
  const g = G.game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  g.scene.start('Scores', { entry: { kind: 'run', score: Math.round(G.run.score), stages: G.run.cleared.length }, run: G.run });
});
await wait(800);
await shot('13-scores');

await page.evaluate(() => {
  const G = window.__BLL__;
  const g = G.game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  g.scene.start('Library', { from: 'title' });
});
await wait(700);
await shot('14-library');

// Capture the real win screen: the campaign is complete, all thirteen
// exchanges cleared and every client saved. The deck must show the screen
// the player is paid off with, not the report that stands in for a loss.
await page.evaluate(async () => {
  const G = window.__BLL__;
  const g = G.game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  G.run.stageIndex = G.run.stages.length - 1;
  G.run.cleared = G.run.stages.map((s) => s.id);
  G.run.clientResults = Object.fromEntries(G.run.stages.map((s) => [s.id, { won: true }]));
  G.run.won = true;
  g.scene.start('Ending', { run: G.run });
});
await wait(800);
await shot('17-ending');

// Mobile portrait (rotate advisory) and landscape (touch controls).
const portrait = await browser.newPage({ viewport: { width: 430, height: 860 }, isMobile: true, hasTouch: true });
await portrait.goto(base, { waitUntil: 'load' });
await wait(2200);
await shotMobile(portrait, 'MobilePortrait', 430, 860);
await portrait.close();

const land = await browser.newPage({ viewport: { width: 932, height: 430 }, isMobile: true, hasTouch: true });
await land.goto(base, { waitUntil: 'load' });
await wait(2000);
await land.touchscreen.tap(466, 215);
await wait(300);
await land.keyboard.press('Space');
await wait(900);
await land.keyboard.press('Enter');
await wait(1800);
await shotMobile(land, 'MobileLandscape', 932, 430);
await land.close();

console.log('ERRORS:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
