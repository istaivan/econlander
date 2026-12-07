/**
 * Boot — one frame of housekeeping, then the attract.
 */
import { G, SCENES } from '../core/game.js';
import { Tape } from '../systems/terrain.js';
import { installKeyGuard } from '../core/input.js';

export class BootScene extends Phaser.Scene {
  constructor() { super(SCENES.boot); }

  create() {
    installKeyGuard();
    // Install the tape factory once; every scene reads G.getTape().
    G.tapeModule = { Tape };
    G.getTape = (stage) => {
      if (!G.tapeCache.has(stage.id)) G.tapeCache.set(stage.id, new Tape(stage));
      return G.tapeCache.get(stage.id);
    };
    // Unlock audio on the first gesture, then fetch the title track. The
    // listener is on window so it survives the first scene transition.
    const unlockOnce = () => {
      G.audio.unlock();
      if (G.settings.music && !G.audio.playing) G.audio.playRole('title');
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

    const boot = document.getElementById('boot');
    if (boot) boot.classList.add('gone');
    // The touch overlay is the flight's, not the shell's: PlayScene shows it on
    // entry and hides it on exit, so it cannot cover a menu button.
    this.scene.start(SCENES.title);
  }
}
