/**
 * game.js — the one mutable object every scene reads.
 *
 * Keeping the run state in one place is what makes (J)ourney possible: a
 * snapshot is a projection of G.run, not a second copy of the game.
 */
import { mergeSave, writeSave, saveSettings, VERSION, BUILD, COPYLINE, AUTHOR } from './state.js';
import { AudioSystem } from './audio.js';

export const G = {
  version: VERSION,
  build: BUILD,
  copyline: COPYLINE,
  author: AUTHOR,
  save: null,
  settings: null,
  audio: null,
  touch: null,
  run: null,
  tapeCache: new Map(),
  lastStageIndex: 0,
  bootScene: null,
  /** Set by PlayScene so the DOM top bar can pause the right scene. */
  playRef: null,
  /** True while the modal command reference owns the keyboard. */
  helpOpen: false,
  scene: null,
};

export function initGame() {
  G.save = mergeSave();
  G.settings = G.save.settings;
  G.audio = new AudioSystem(G.settings);
  return G;
}

export function persist() { writeSave(G.save); }
export function persistSettings() { saveSettings(G); }

export function getTape(stage) {
  if (!G.tapeCache.has(stage.id)) {
    // Lazy import avoids a cycle at module load: terrain only needs markets.
    const { Tape } = G.tapeModule || {};
    if (!Tape) throw new Error('tape module not installed');
    G.tapeCache.set(stage.id, new Tape(stage));
  }
  return G.tapeCache.get(stage.id);
}

/** The scene registry is installed by main.js after import, so scenes can
 *  start each other by key without hard-coding a circular import graph. */
export const SCENES = {
  boot: 'Boot',
  title: 'Title',
  splash: 'Splash',
  hangar: 'Hangar',
  play: 'Play',
  warp: 'Warp',
  draft: 'Draft',
  pause: 'Pause',
  scores: 'Scores',
  library: 'Library',
  help: 'Help',
  longtape: 'LongTape',
  ending: 'Ending',
};

export function go(scene, key, data) {
  if (!scene || !scene.scene) return;
  scene.scene.start(key, data);
}

export function openExternal(url) {
  if (!url) return false;
  try {
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) { window.location.href = url; }
    return true;
  } catch { return false; }
}
