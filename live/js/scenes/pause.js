/**
 * Pause — the full flow: resume, Journey save/load, options, the Ledger, the
 * splash deck, and a direct route to the title screen. The playfield stays on
 * screen underneath, frozen, because a pause menu in an arcade game should
 * look like the machine stopped, not like the game changed location.
 */
import { G, SCENES, persistSettings } from '../core/game.js';
import { W, H, COL, textStyle, frame, button, dashed } from '../core/theme.js';
import { stageFor } from '../data/campaign.js';
import { journeyAgeText, writeSave } from '../core/state.js';
import { bindKeys } from '../core/input.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super(SCENES.pause); }

  init(data) { this.from = data?.from || 'play'; }
  create() {
    // The bottom music tick belongs to the flight HUD. Under the pause panel at
    // the readable scale it ran through the leg rail; hide it while the machine
    // is stopped, and restore it on resume.
    if (G.playRef?.musicTick?.root) G.playRef.musicTick.root.setVisible(false);
    const g = this.add.graphics();
    g.fillStyle(0x030508, 0.86); g.fillRect(0, 0, W, H);
    g.fillStyle(0x071016, 0.98); g.fillRect(340, 82, 620, 558);
    frame(g, 340, 82, 620, 558, COL.teal, 0.5, 18);
    g.lineStyle(2, COL.amber, 0.9); g.lineBetween(340, 82, 438, 82);
    this.add.text(370, 108, 'PAUSED', textStyle(32, COL.paper, { mono: true, bold: true }));
    this.add.text(940, 108, `v${G.version}`, textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 0);
    this.add.text(372, 152, 'THE TAPE IS HELD, NOT ENDED', textStyle(10, COL.dim, { mono: true }));

    const run = G.run;
    if (run) {
      const stage = stageFor(run);
      this.add.text(370, 178, `LEG ${stage.n} · S${stage.session}/${stage.sessions} · ${stage.place} · ${String(stage.to).slice(0, 4)}`, textStyle(11, COL.amber, { mono: true }));
      this.add.text(370, 198, `${Math.round(run.score)} POINTS · ${run.xdr.toFixed(1)} XDR · ${run.cards.length} CARDS`, textStyle(10, COL.dim, { mono: true }));
    }

    const items = [
      ['RESUME', 'P / ESC', () => this.resume()],
      ['SAVE JOURNEY', 'J', () => this.save()],
      ['LOAD JOURNEY', 'K', () => this.load()],
      ['MUSIC', 'M', () => { G.audio.unlock(); G.audio.toggle(); this.refreshNote(); }],
      ['OPTIONS', 'O', () => this.toggleOptions()],
      ['THE LEDGER', 'L', () => this.openLibrary()],
      ['COMMAND REFERENCE', 'H', () => this.openHelp()],
      ['SPLASH DECK', 'X', () => this.openSplash()],
      ['TITLE SCREEN', 'T', () => this.toTitle()],
    ];
    this.buttons = items.map(([label, key, fn], i) => {
      const b = button(this, 370, 220 + i * 40, 420, 32, `${label}   ${key}`, fn, { size: 11, color: i === 0 ? COL.green : i === 8 ? COL.red : i === 6 ? COL.amber : COL.teal });
      return b;
    });

    this.note = this.add.text(370, 584, '', textStyle(10, COL.amber, { mono: true, wrap: 540 }));
    const j = G.save.journey;
    this.add.text(820, 222, 'JOURNEY', textStyle(10, COL.dim, { mono: true }));
    this.add.text(820, 242, j ? `${j.stageIndex + 1} · ${Math.round(j.score)} PTS` : 'NONE ON FILE', textStyle(13, j ? COL.green : COL.dimmer, { mono: true }));
    this.add.text(820, 264, j ? journeyAgeText(j) : 'press J to write one', textStyle(9, COL.dim, { mono: true }));

    this.optionsOpen = false;
    this.opt = this.add.container(0, 0).setVisible(false);
    this.buildOptions();

    this.add.text(370, 604, G.audio.playing ? `♪ ${G.audio.track?.title || 'PROCEDURAL BED'}` : 'MUSIC OFF', textStyle(9, COL.dim, { mono: true, wrap: 540 }));

    bindKeys(this, {
      KeyP: () => this.resume(),
      Escape: () => this.resume(),
      KeyJ: () => this.save(),
      KeyK: () => this.load(),
      KeyM: () => { G.audio.unlock(); G.audio.toggle(); this.refreshNote(); },
      KeyN: () => { G.audio.unlock(); G.audio.shuffle(); this.refreshNote(); },
      KeyL: () => this.openLibrary(),
      KeyH: () => this.openHelp(),
      KeyX: () => this.openSplash(),
      KeyT: () => this.toTitle(),
      KeyO: () => this.toggleOptions(),
    });
    this.bgFade = this.add.graphics();
    this.cameras.main.fadeIn(160, 0, 0, 0);
  }

  buildOptions() {
    const g = this.add.graphics();
    g.fillStyle(0x081216, 0.98); g.fillRect(210, 150, 860, 420);
    frame(g, 210, 150, 860, 420, COL.amber, 0.5, 16);
    this.opt.add(g);
    this.opt.add(this.add.text(240, 168, 'OPTIONS', textStyle(18, COL.paper, { mono: true })));
    this.opt.add(this.add.text(240, 196, 'SETTINGS ARE SAVED LOCALLY. NOTHING LEAVES THE MACHINE.', textStyle(8, COL.dim, { mono: true })));
    const rows = [
      ['MUSIC VOLUME', () => G.settings.musicVol, (v) => { G.settings.musicVol = Math.max(0, Math.min(1, G.settings.musicVol + v)); G.audio.setSettings(G.settings); }, 0.1],
      ['SFX VOLUME', () => G.settings.sfxVol, (v) => { G.settings.sfxVol = Math.max(0, Math.min(1, G.settings.sfxVol + v)); G.audio.setSettings(G.settings); }, 0.1],
      ['FLASH INTENSITY', () => G.settings.flashIntensity ?? 1, (v) => { G.settings.flashIntensity = Math.max(0, Math.min(1, (G.settings.flashIntensity ?? 1) + v)); }, 0.2],
    ];
    rows.forEach(([label, get, set, step], i) => {
      const y = 230 + i * 44;
      this.opt.add(this.add.text(240, y, label, textStyle(10, COL.dim, { mono: true })));
      const val = this.add.text(560, y, '', textStyle(11, COL.paper, { mono: true }));
      this.opt.add(val);
      const refresh = () => val.setText(`${Math.round(get() * 100)}%`);
      refresh();
      const minus = button(this, 470, y - 6, 34, 26, '−', () => { set(-step); refresh(); persistSettings(); }, { size: 12 });
      const plus = button(this, 510, y - 6, 34, 26, '+', () => { set(step); refresh(); persistSettings(); }, { size: 12 });
      this.opt.add([minus.root, plus.root]);
    });

    const toggles = [
      ['MUSIC', () => G.settings.music, () => { G.settings.music = !G.settings.music; if (!G.settings.music) G.audio.stopMusic(); else G.audio.playRole('title'); }],
      ['TOUCH CONTROLS', () => G.settings.touch !== 'off', () => { G.settings.touch = G.settings.touch === 'off' ? 'auto' : 'off'; if (G.touch) G.touch.setVisible(G.touch.wantsTouch(G.settings.touch)); }],
      ['REDUCED MOTION', () => G.settings.reduceMotion, () => { G.settings.reduceMotion = !G.settings.reduceMotion; }],
      ['CRT SCANLINES', () => G.settings.crt, () => { G.settings.crt = !G.settings.crt; }],
    ];
    toggles.forEach(([label, get, flip], i) => {
      const y = 360 + i * 36;
      const t = this.add.text(700, y, label, textStyle(10, COL.dim, { mono: true }));
      const v = this.add.text(960, y, '', textStyle(11, COL.amber, { mono: true }));
      this.opt.add([t, v]);
      const refresh = () => v.setText(get() ? 'ON' : 'OFF');
      refresh();
      const b = button(this, 1010, y - 6, 34, 26, '↺', () => { flip(); refresh(); persistSettings(); }, { size: 11 });
      this.opt.add(b.root);
    });
    this.opt.add(this.add.text(240, 500, 'FLASH 0% LEAVES EVENT LIGHT AND THE LAW FRAME STILL; TOUCH AUTO SHOWS THE STICK ON TOUCH DEVICES.', textStyle(8, COL.dimmer, { mono: true })));
    const close = button(this, 240, 528, 140, 30, 'CLOSE', () => this.toggleOptions(), { size: 11, color: COL.green });
    this.opt.add(close.root);
  }

  toggleOptions() {
    this.optionsOpen = !this.optionsOpen;
    this.opt.setVisible(this.optionsOpen);
    this.buttons.forEach((b) => b.root.setVisible(!this.optionsOpen));
  }

  refreshNote() {
    this.note.setText(G.audio.playing ? `♪ ${G.audio.track?.title || 'PROCEDURAL BED'} · N SHUFFLE · M MUSIC` : 'MUSIC OFF — M');
  }

  resume() {
    if (G.helpOpen) return;
    if (this.optionsOpen) { this.toggleOptions(); return; }
    this.scene.stop();
    if (this.from === 'play') {
      this.scene.resume(SCENES.play);
      if (G.playRef) { G.playRef.musicTick?.root?.setVisible(true); G.playRef.resumeFromPause(); }
    } else {
      this.scene.start(SCENES.title);
    }
  }

  save() {
    if (!G.run) return;
    import('../core/state.js').then(({ makeJourney }) => {
      G.save.journey = makeJourney(G.run);
      writeSave(G.save);
      this.note.setText('JOURNEY SAVED. K WILL RESTORE IT.');
      G.audio.play('card');
    });
  }

  load() {
    if (!G.save.journey) { this.note.setText('NO JOURNEY ON FILE.'); return; }
    const j = G.save.journey;
    this.scene.stop();
    this.scene.stop(SCENES.play);
    this.scene.start(SCENES.play, { resume: j });
  }

  openLibrary() {
    this.scene.stop();
    this.scene.launch(SCENES.library, { from: 'pause' });
  }

  openSplash() {
    this.scene.stop();
    this.scene.launch(SCENES.splash, { from: 'pause', index: 0 });
  }

  openHelp() {
    if (G.helpOpen) return;
    this.scene.pause();
    this.scene.launch(SCENES.help, { from: 'pause' });
  }

  toTitle() {
    this.scene.stop(SCENES.play);
    this.scene.stop();
    G.playRef = null;
    this.scene.start(SCENES.title);
  }
}
