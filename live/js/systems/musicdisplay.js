/**
 * musicdisplay.js — the DPS music display system, this game's edition.
 *
 * Elements (same set as Riders of the Nine Planes, restyled as an exchange
 * ticker): now-playing title, catalogue serial, album, year, release letter,
 * the economic concept cue, transport controls (prev / play-pause / next),
 * and one button per streaming service that actually has a verified URL.
 *
 * URL POLICY: only URLs carried in the shipped catalogue (built from
 * DPS_MUSIC_MASTER.txt) are offered. When a track has no verified per-service
 * link, the HUD offers the artist profile instead of inventing one.
 *
 * The buttons open a new tab and return immediately: gameplay is never blocked
 * by a link. PlayScene also auto-pauses on `visibilitychange`, so the player
 * can come back to the same wave.
 */
import { COL, textStyle, button, frame } from '../core/theme.js';
import { MUSIC_CONCEPTS, MUSIC_ROLES } from '../data/music.js';
import { openExternal, G } from '../core/game.js';

const SERVICE_ORDER = [
  ['spotify', 'SPOTIFY', '#60e0a0'],
  ['soundcloud', 'SOUNDCLOUD', '#ff9a5c'],
  ['bandcamp', 'BANDCAMP', '#8fe3d6'],
  ['youtube', 'YOUTUBE', '#ff5a4a'],
  ['tidal', 'TIDAL', '#c8a6ff'],
  ['amazon', 'AMAZON', '#ffd27a'],
  ['apple', 'APPLE', '#c8ccff'],
];
const COMPACT_SERVICES = ['spotify', 'bandcamp', 'soundcloud'];

export class MusicHUD {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.opts = { compact: false, x: 20, y: 620, w: 560, h: opts.compact ? 84 : 118, ...opts };
    this.root = scene.add.container(this.opts.x, this.opts.y).setDepth(opts.depth ?? 50);
    this._listener = () => this.refresh();
    this._dead = false;
    G.audio.addListener(this._listener);
    // A destroyed scene must not leave a live listener holding dead Text
    // objects: the next track change would repaint them and corrupt the
    // renderer (the Phaser 4 drawImage/updateUVs crash).
    scene.events.once('shutdown', () => this.destroy());
    scene.events.once('destroy', () => this.destroy());
    this.build();
    this.refresh();
  }

  build() {
    const { w, h, compact } = this.opts;
    const g = this.scene.add.graphics();
    g.fillStyle(0x05090c, 0.82);
    g.fillRect(0, 0, w, h);
    frame(g, 0, 0, w, h, COL.teal, 0.4, 10);
    this.bg = g;
    this.root.add(g);

    this.kicker = this.scene.add.text(12, 8, 'DPS CATALOGUE · NOW TAPING', textStyle(9, COL.dim, { mono: true }));
    this.root.add(this.kicker);

    this.title = this.scene.add.text(12, compact ? 20 : 22, '—', textStyle(compact ? 12 : 15, COL.paper, { mono: true }));
    this.root.add(this.title);

    this.meta = this.scene.add.text(12, compact ? 38 : 44, '', textStyle(9, COL.dim, { mono: true }));
    this.root.add(this.meta);

    this.cue = this.scene.add.text(12, compact ? 50 : 64, '', textStyle(compact ? 8 : 9, COL.amber, { mono: true }));
    this.root.add(this.cue);

    // Transport controls, right-aligned. The fourth button is the shuffle: a
    // chemical-equilibrium double arrow, the same gesture Riders of the Nine
    // Planes used, not a fourth triangle in a row of transport glyphs.
    const by = compact ? 12 : 14;
    const bw = compact ? 26 : 30, bh = 22, gap = 6;
    const bx = w - (bw * 4 + gap * 3) - 12;
    this.prevBtn = button(this.scene, bx, by, bw, bh, '◀', () => { G.audio.prev(); this.refresh(); }, { size: 10, color: COL.teal });
    this.playBtn = button(this.scene, bx + bw + gap, by, bw, bh, '▶', () => { G.audio.unlock(); G.audio.toggle(); this.refresh(); }, { size: 10, color: COL.amber });
    this.nextBtn = button(this.scene, bx + (bw + gap) * 2, by, bw, bh, '▶▶', () => { G.audio.next(); this.refresh(); }, { size: 10, color: COL.teal });
    this.shuffleBtn = button(this.scene, bx + (bw + gap) * 3, by, bw, bh, '⇌', () => {
      G.audio.unlock(); G.audio.shuffle(); this.refresh();
    }, { size: 13, color: COL.amber });
    this.root.add([this.prevBtn.root, this.playBtn.root, this.nextBtn.root, this.shuffleBtn.root]);

    // Service buttons, wrapping under the transport row.
    this.serviceRoot = this.scene.add.container(0, 0);
    this.root.add(this.serviceRoot);
    this.serviceButtons = [];

    if (!compact) {
      this.artist = this.scene.add.text(w - 12, h - 8, 'MUSIC: DOUGLAS P. STOOTHoff'.toUpperCase(), textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 1);
      this.root.add(this.artist);
    }
  }

  serviceList(track) {
    const urls = (track && track.urls) || {};
    const wanted = this.opts.compact ? COMPACT_SERVICES : SERVICE_ORDER.map(([k]) => k);
    const out = [];
    for (const key of wanted) {
      const def = SERVICE_ORDER.find(([k]) => k === key);
      if (!def) continue;
      if (urls[key]) out.push({ key, label: def[1], color: def[2], url: urls[key], verified: true });
    }
    if (!out.length) out.push({ key: 'soundcloud', label: 'ARTIST', color: COL.amber, url: MUSIC_ROLES.profile, verified: false });
    return out;
  }

  rebuildServices(track) {
    this.serviceButtons.forEach((b) => b.root.destroy());
    this.serviceButtons = [];
    if (G.settings.np) return;
    if (track && track.midi) {
      const y = this.opts.compact ? 66 : 88;
      const label = this.scene.add.text(12, y, 'PUBLIC DOMAIN SCORE · HOUSE MOOG', textStyle(this.opts.compact ? 7 : 8, COL.green, { mono: true }));
      this.serviceRoot.add(label);
      this.serviceButtons.push({ root: label });
      return;
    }
    const compact = this.opts.compact;
    const services = this.serviceList(track);
    const y = compact ? 66 : 88;
    let x = compact ? 12 : 12;
    const bh = 14;
    for (const s of services) {
      const label = compact ? s.label.slice(0, 6) : s.label;
      const w = compact ? 60 : 76;
      if (x + w > this.opts.w - 12) break;
      const b = button(this.scene, x, y, w, bh, label, () => {
        openExternal(s.url);
      }, { size: compact ? 7 : 8, color: s.color });
      this.serviceRoot.add(b.root);
      this.serviceButtons.push(b);
      x += w + 4;
    }
  }

  refresh() {
    if (this._dead) return;
    const track = G.audio.track;
    if (!track) {
      this.title.setText('NO TAPE QUEUED');
      this.meta.setText('press PLAY or start a run');
      this.cue.setText('');
      return;
    }
    const label = MUSIC_CONCEPTS[track.concept]?.label || track.concept;
    this.kicker.setText(track.midi ? 'PUBLIC DOMAIN · THE HOUSE MOOG' : 'DPS CATALOGUE · NOW TAPING');
    this.title.setText(track.title.length > 52 ? track.title.slice(0, 49) + '…' : track.title);
    this.meta.setText(track.midi
      ? `MIDI · ${track.composer} · ${track.year || '—'}`
      : `#${track.id}${track.release ? ' · ' + track.release : ''} · ${track.album} · ${track.year || '—'}`);
    const cue = `CUE: ${label.toUpperCase()} — ${MUSIC_CONCEPTS[track.concept]?.hint || ''}`;
    // v0.71 enlarged the HUD type; a 78-character cue at 11.6 px runs past the
    // compact frame. The full cue is still in the music screen and credits.
    this.cue.setText(cue.slice(0, this.opts.compact ? 66 : 108));
    if (this.artist) this.artist.setText((track.midi ? track.credit : 'MUSIC: DOUGLAS P. STOOTHoff').toUpperCase());
    this.playBtn.label.setText(G.audio.playing ? '❚❚' : '▶');
    this.rebuildServices(track);
  }

  setPosition(x, y) { this.root.setPosition(x, y); }
  setVisible(v) { this.root.setVisible(v); }
  destroy() {
    if (this._dead) return;
    this._dead = true;
    G.audio.removeListener(this._listener);
    // Do NOT destroy children here: this runs during scene shutdown, and
    // destroying a Text while the renderer is still closing its batch is the
    // source of the Phaser 4 updateUVs/drawImage crash. Phaser owns the scene
    // graph and destroys it after the shutdown event.
  }
}

/** The one-line in-game readout: track, cue, and transport without a panel. */
export class MusicTick {
  constructor(scene, x, y, width = 420) {
    this.scene = scene;
    this.root = scene.add.container(x, y).setDepth(40);
    const g = scene.add.graphics();
    g.lineStyle(1, COL.teal, 0.18);
    g.lineBetween(0, 0, width, 0);
    this.root.add(g);
    this.dot = scene.add.graphics();
    this.root.add(this.dot);
    this.t = scene.add.text(14, 5, '', textStyle(9, COL.dim, { mono: true }));
    this.root.add(this.t);
    this._listener = () => this.refresh();
    this._dead = false;
    G.audio.addListener(this._listener);
    scene.events.once('shutdown', () => this.destroy());
    scene.events.once('destroy', () => this.destroy());
    this.refresh();
  }
  refresh() {
    if (this._dead) return;
    const tr = G.audio.track;
    this.dot.clear();
    this.dot.fillStyle(G.audio.playing ? 0x60e0a0 : 0x7d8b96, 1);
    this.dot.fillRect(0, 8, 5, 5);
    if (!tr) { this.t.setText('NO MUSIC QUEUED — M'); return; }
    const label = MUSIC_CONCEPTS[tr.concept]?.label || tr.concept;
    const state = G.audio.playing ? '♪' : '❚❚';
    const line = `${state}  ${tr.title}  ·  ${tr.midi ? 'MIDI · PD' : '#' + tr.id}  ·  CUE: ${label}`;
    this.t.setText(line.slice(0, 72));
  }
  destroy() {
    if (this._dead) return;
    this._dead = true;
    G.audio.removeListener(this._listener);
    // Do NOT destroy children here: this runs during scene shutdown, and
    // destroying a Text while the renderer is still closing its batch is the
    // source of the Phaser 4 updateUVs/drawImage crash. Phaser owns the scene
    // graph and destroys it after the shutdown event.
  }
}
