/**
 * main.js — the shell.
 *
 * Phaser is vendored (no CDN, no network at runtime). The game is a 1280×720
 * fixed-resolution stage scaled with FIT; the mobile controls are DOM so they
 * remain crisp at any device pixel ratio.
 */
import { initGame, G, SCENES } from './core/game.js';
import { installColorCompat } from './core/theme.js';
import { installKeyGuard } from './core/input.js';
import { TouchControls } from './systems/touch.js';
import { loadTapeKernel, tapeKernel } from './systems/tapekernel.js';
import { BootScene } from './scenes/boot.js';
import { TitleScene } from './scenes/title.js';
import { SplashScene } from './scenes/splash.js';
import { HangarScene } from './scenes/hangar.js';
import { PlayScene } from './scenes/play.js';
import { WarpScene } from './scenes/warp.js';
import { DraftScene } from './scenes/draft.js';
import { PauseScene } from './scenes/pause.js';
import { ScoresScene } from './scenes/scores.js';
import { LibraryScene } from './scenes/library.js';
import { HelpScene } from './scenes/help.js';
import { LongTapeScene } from './scenes/longtape.js';
import { EndingScene } from './scenes/ending.js';
// The registry is explicit: a missing scene is a build error, not a mystery
// black screen.

installColorCompat();
initGame();
installKeyGuard();

// The kernel is an optimisation, never a dependency: load it after the shell
// is alive so a failed fetch cannot delay the title screen.
G.tapeKernel = tapeKernel;
loadTapeKernel('js/vendor/tape.wasm');

G.touch = new TouchControls(
  () => { if (G.playRef && G.playRef.pauseGame) G.playRef.pauseGame(); },
  () => { G.audio.unlock(); G.audio.toggle(); },
);

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 1280,
  height: 720,
  backgroundColor: '#05070a',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
  },
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false,
    powerPreference: 'high-performance',
  },
  input: { activePointers: 3 },
  scene: [BootScene, TitleScene, SplashScene, HangarScene, PlayScene, WarpScene, DraftScene, PauseScene, ScoresScene, LibraryScene, HelpScene, LongTapeScene, EndingScene],
};

const game = new Phaser.Game(config);
G.game = game;
window.__BLL__ = G;

// Prevent iOS double-tap zoom and long-press selection on the play surface.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => {
  if (e.target && e.target.tagName === 'CANVAS') e.preventDefault();
}, { passive: false });
