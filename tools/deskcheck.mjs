/**
 * tools/deskcheck.mjs — proof that the packaged desktop build is this version.
 *
 * Two independent checks:
 *   1. the asar contains VERSION = '<package version>' and 132 Opus twins are
 *      physically unpacked from it;
 *   2. the packaged win-unpacked executable is launched with BLL_PROBE=1 and a
 *      temporary profile, then inspected over the Chrome DevTools Protocol:
 *      the game boots, reports the right version, sees __DPS_DESKTOP__, and the
 *      audio element is pointed at an .opus file (not the web .ogg).
 *
 * It does not claim a human heard sound. It proves the desktop path starts and
 * chooses the desktop asset.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version.replace(/\.0$/, '');
const UNPACKED = path.join(ROOT, 'dist-desktop/win-unpacked');
const ASAR = path.join(UNPACKED, 'resources/app.asar');
const OPUS = path.join(UNPACKED, 'resources/app.asar.unpacked/live/assets/music/opus');
const EXE = path.join(UNPACKED, 'EconLander.exe');
const PORT = 9333;
const fails = [];
const check = (ok, label, detail) => {
  console.log(ok ? 'PASS' : 'FAIL', label, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(label);
};

const asar = fs.readFileSync(ASAR);
check(asar.includes(Buffer.from(`VERSION = '${VERSION}'`)), `asar carries VERSION = '${VERSION}'`);
const opus = fs.existsSync(OPUS) ? fs.readdirSync(OPUS).filter((f) => f.endsWith('.opus')) : [];
check(opus.length === 132, '132 Opus twins are unpacked', opus.length);
check(fs.existsSync(EXE), 'win-unpacked executable present');

const proc = spawn(EXE, [`--remote-debugging-port=${PORT}`], {
  env: { ...process.env, BLL_PROBE: '1' },
  stdio: 'ignore',
  windowsHide: true,
});
let browser = null;
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) { ready = true; break; }
    } catch { /* app still starting */ }
    await new Promise((res) => setTimeout(res, 500));
  }
  check(ready, 'packaged app opened a DevTools endpoint');
  if (ready) {
    browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
    const pages = browser.contexts().flatMap((c) => c.pages());
    check(pages.length > 0, 'packaged app opened a window', pages.length);
    const page = pages[0];
    await page.waitForTimeout(4500);
    // Start a catalogue role through the game's own audio resolver. A fresh
    // packaged profile has no gesture yet, so the title may be silent; the
    // point of this check is which file the resolver chooses, not autoplay.
    await page.evaluate(() => {
      const B = window.__BLL__;
      B?.audio?.unlock?.();
      B?.audio?.playRole?.('title');
    });
    await page.waitForTimeout(900);
    const state = await page.evaluate(() => ({
      version: window.__BLL__?.version,
      desktop: window.__DPS_DESKTOP__ === true,
      scenes: window.__BLL__?.game?.scene?.getScenes(true).map((s) => s.scene.key) || [],
      audio: window.__BLL__?.audio?.el?.src || null,
      track: window.__BLL__?.audio?.track?.title || null,
    }));
    check(state.version === VERSION, 'running game reports the package version', state.version);
    check(state.desktop === true, 'desktop preload is present');
    check(state.scenes.length > 0, 'game booted a scene', state.scenes);
    check(!!state.audio && /\.opus($|\?)/.test(state.audio), 'audio resolver chose the Opus twin', state.audio);
    check(!!state.track, 'title music role is active', state.track);
    await page.screenshot({ path: path.join(ROOT, `_smoke/desktop-${VERSION.replace('.', '_')}.png`) });
    await browser.close();
    browser = null;
  }
} catch (err) {
  console.log('DESKCHECK ERROR', err.message);
  fails.push('desktop launch');
} finally {
  try { proc.kill(); } catch { /* already gone */ }
  if (browser) { try { await browser.close(); } catch { /* already gone */ } }
}
console.log('FAILURES:', fails.length ? fails : 'none');
process.exit(fails.length ? 1 : 0);
