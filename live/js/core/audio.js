/**
 * live/js/core/audio.js — SFX synthesis + the streaming-catalogue music player.
 *
 * TWO DIFFERENT THINGS, ON PURPOSE:
 *   · SFX are generated live with WebAudio. No files, no licensing, no load.
 *   · Music is Douglas P. Stoothoff's own catalogue, shipped as Ogg Vorbis
 *     (itch) and Opus (Electron). The player streams one local file at a time
 *     through an HTMLAudioElement so a 132-track set costs one decode.
 *
 * IF A FILE IS MISSING the player falls back to a procedural "exchange floor"
 * bed, so the game is never silent in a partial build. The HUD says which bed
 * is playing rather than pretending the file loaded.
 */
import { MUSIC_CATALOGUE, MUSIC_CONCEPTS, MUSIC_ROLES } from '../data/allmusic.js';
import { MidiSynth } from '../systems/midisynth.js';

const TAU = Math.PI * 2;

export class AudioSystem {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.el = null;
    this.track = null;
    this.index = 0;
    this.playing = false;
    this.procedural = null;
    this.lastConcept = null;
    this.fadeTimer = null;
    this.onChange = null;
    this.midi = null;
    this.midiTrack = null;
    this.listeners = new Set();
    this._boundVisibility = () => { if (document.hidden) this.duck(true); else this.duck(false); };
    document.addEventListener('visibilitychange', this._boundVisibility);
  }

  /** Must be called from a user gesture on iOS/Safari. Safe to call repeatedly. */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.settings.sfxVol ?? 0.7;
      this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.settings.musicVol ?? 0.55;
      this.musicGain.connect(this.master);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setSettings(s) {
    this.settings = s;
    if (this.sfxGain) this.sfxGain.gain.value = s.sfxVol;
    if (this.el) this.el.volume = Math.min(1, s.musicVol);
    if (this.midi) this.midi.setVolume(Math.min(1, s.musicVol) * 0.9);
    if (this.musicGain) this.musicGain.gain.value = s.musicVol * 0.35; // synth bed is hotter
    if (!s.music) this.stopMusic();
  }

  duck(hidden) {
    if (this.el) this.el.volume = hidden ? 0 : Math.min(1, this.settings.musicVol);
    if (this.midi) this.midi.setVolume(hidden ? 0 : Math.min(1, this.settings.musicVol) * 0.9);
  }

  // ── SFX ─────────────────────────────────────────────────────────────────
  noiseBuffer(seconds = 0.4) {
    const n = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    return buf;
  }

  tone(freq = 440, dur = 0.12, type = 'square', gain = 0.22, slideTo = null, when = 0) {
    if (!this.ctx || !this.settings.sfx) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.sfxGain);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  noise(dur = 0.25, gain = 0.18, filter = 900, when = 0) {
    if (!this.ctx || !this.settings.sfx) return;
    const t0 = this.ctx.currentTime + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(dur + 0.05);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = filter; bp.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(g); g.connect(this.sfxGain);
    src.start(t0);
  }

  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'shoot': this.tone(680, 0.07, 'square', 0.12, 320); break;
      case 'shootHeavy': this.tone(180, 0.12, 'sawtooth', 0.16, 70); break;
      case 'hit': this.noise(0.12, 0.16, 1800); break;
      case 'explode': this.noise(0.45, 0.3, 420); this.tone(90, 0.35, 'sine', 0.16, 35); break;
      case 'coin': this.tone(1180, 0.06, 'triangle', 0.14, 1560); this.tone(1560, 0.05, 'triangle', 0.1, 1900, 0.05); break;
      case 'land': this.tone(220, 0.2, 'sine', 0.18, 440); break;
      // A touchdown is a small victory, not a quiet crash: an ascending
      // five-note figure with a final held fifth. Deliberately distinct from
      // 'clear' (the four-note session-close fanfare).
      case 'landSuccess':
        [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.18, null, i * 0.075));
        this.tone(1046, 0.34, 'sine', 0.16, null, 0.30);
        this.tone(784, 0.34, 'sine', 0.10, null, 0.30);
        break;
      case 'crash': this.noise(0.8, 0.4, 220); this.tone(70, 0.7, 'sawtooth', 0.2, 30); break;
      case 'law': this.tone(300, 0.5, 'triangle', 0.2, 150); this.tone(600, 0.4, 'sine', 0.12, 300, 0.12); break;
      case 'alarm': this.tone(880, 0.18, 'square', 0.16, 660); this.tone(880, 0.18, 'square', 0.16, 660, 0.24); break;
      case 'ui': this.tone(520, 0.05, 'square', 0.09, 700); break;
      case 'card': this.tone(440, 0.1, 'triangle', 0.12, 880); this.tone(880, 0.16, 'triangle', 0.1, 1320, 0.08); break;
      case 'clear': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, null, i * 0.1)); break;
      case 'death': [440, 330, 247, 165].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.14, f * 0.75, i * 0.14)); break;
      case 'thrust': this.noise(0.06, 0.05, 320); break;
      case 'pause': this.tone(660, 0.08, 'sine', 0.1, 440); break;
      default: this.tone(440, 0.08, 'square', 0.1);
    }
  }

  // ── Music ────────────────────────────────────────────────────────────────
  ensureEl() {
    if (this.el) return this.el;
    this.el = new window.Audio();
    this.el.preload = 'none';
    this.el.volume = Math.min(1, this.settings.musicVol);
    this.el.addEventListener('ended', () => this.next(true));
    this.el.addEventListener('error', () => this.startProcedural());
    return this.el;
  }

  tracksForConcept(key) {
    return MUSIC_CATALOGUE.filter((t) => t.concept === key);
  }

  /** Choose the bed for a stage: concept-first, then a deterministic spread. */
  pickForConcept(key, seed = 0) {
    const pool = this.tracksForConcept(key);
    const list = pool.length ? pool : MUSIC_CATALOGUE;
    const t = list[Math.abs(seed) % list.length];
    this.index = MUSIC_CATALOGUE.indexOf(t);
    return t;
  }

  stopMidi() {
    if (this.midi) { try { this.midi.stop(); } catch { /* already silent */ } }
    this.midi = null;
    this.midiTrack = null;
  }

  /**
   * Public-domain MIDI scores run through the house Moog synth, not through
   * the streaming catalogue player. Same cue, same transport, same HUD.
   */
  async playMidi(track, { restart = false } = {}) {
    if (this.midi && this.midiTrack && this.midiTrack.id === track.id && this.playing && !restart) return;
    const seq = (this.midiSeq || 0) + 1;
    this.midiSeq = seq;
    this.stopMidi();
    this.stopProcedural();
    if (this.el) this.el.pause();
    this.track = track;
    this.index = MUSIC_CATALOGUE.indexOf(track);
    this.lastConcept = track.concept;
    if (!this.settings.music) { this.emit(); return; }
    this.unlock();
    if (!this.ctx) { this.playing = false; this.emit(); return; }
    // Web: the manifest path resolves over HTTP. Electron file://: the preload
    // hands back base64 from the main process, because fetch() refuses file:.
    let src = track.file;
    if (src && !/^data:/.test(src) && typeof window !== 'undefined' && window.econlander?.readMidi) {
      try {
        const b64 = await window.econlander.readMidi(src);
        if (b64) src = `data:audio/midi;base64,${b64}`;
      } catch { /* fall through to the ordinary fetch path */ }
    }
    if (seq !== this.midiSeq) return;
    const voiceVol = Math.min(1, this.settings.musicVol) * 0.9;
    this.midi = new MidiSynth(
      track.id, src, voiceVol, 1.0, 'merge', null, track.synthPreset || 'golden_record_keys',
      () => this.ctx,
    );
    this.midiTrack = track;
    this.midi.play();
    this.playing = true;
    this.emit();
  }

  playTrack(trackOrIndex, { restart = false } = {}) {
    const track = typeof trackOrIndex === 'number' ? MUSIC_CATALOGUE[trackOrIndex] : trackOrIndex;
    if (!track) return;
    if (track.midi) { this.playMidi(track, { restart }); return; }
    this.stopMidi();
    this.stopProcedural();
    if (this.track && this.track.id === track.id && this.playing && !restart) return;
    this.track = track;
    this.index = MUSIC_CATALOGUE.indexOf(track);
    this.lastConcept = track.concept;
    if (!this.settings.music) { this.emit(); return; }
    const el = this.ensureEl();
    // The desktop shell ships Opus twins unpacked from the asar; the browser
    // ships Ogg. Same track, same cue, one resolver.
    const desktop = typeof window !== 'undefined' && window.__DPS_DESKTOP__;
    el.src = desktop && track.opus ? track.opus : track.file;
    el.volume = Math.min(1, this.settings.musicVol);
    const p = el.play();
    if (p && p.catch) p.catch(() => this.startProcedural());
    this.playing = true;
    this.emit();
  }

  playRole(role, opts) {
    const id = MUSIC_ROLES[role];
    const track = MUSIC_CATALOGUE.find((t) => t.id === id) || MUSIC_CATALOGUE[0];
    this.playTrack(track, opts);
  }

  toggle() {
    if (this.midi) { this.stopMidi(); this.playing = false; this.stopProcedural(); }
    else if (this.playing) { this.el && this.el.pause(); this.playing = false; this.stopProcedural(); }
    else if (this.track) this.playTrack(this.track, { restart: true });
    else this.playRole('title');
    this.emit();
  }

  next(automatic = false) {
    if (!MUSIC_CATALOGUE.length) return;
    const n = (this.index + 1 + MUSIC_CATALOGUE.length) % MUSIC_CATALOGUE.length;
    this.playTrack(n, { restart: true });
    if (automatic) this.emit();
  }

  prev() {
    if (!MUSIC_CATALOGUE.length) return;
    const n = (this.index - 1 + MUSIC_CATALOGUE.length) % MUSIC_CATALOGUE.length;
    this.playTrack(n, { restart: true });
  }

  /** N — draw a fresh track, never the one already playing. */
  shuffle() {
    if (!MUSIC_CATALOGUE.length) return;
    let n = Math.floor(Math.random() * MUSIC_CATALOGUE.length);
    for (let tries = 0; tries < 12 && n === this.index; tries++) {
      n = Math.floor(Math.random() * MUSIC_CATALOGUE.length);
    }
    this.playTrack(n, { restart: true });
  }

  stopMusic() {
    this.stopMidi();
    if (this.el) { this.el.pause(); this.el.removeAttribute('src'); }
    this.playing = false;
    this.stopProcedural();
    this.emit();
  }

  /**
   * Procedural exchange-floor bed. A slow minor arpeggio with a filtered
   * noise "crowd" and a soft tick, all behind the music gain. It is not a
   * substitute for the catalogue; it is the honest fallback so a half-built
   * zip is never silent.
   */
  startProcedural() {
    if (!this.ctx || this.procedural || !this.settings.music) { this.playing = false; this.emit(); return; }
    const root = 110;
    const steps = [0, 3, 7, 10, 7, 3, 0, -2];
    let i = 0;
    const g = this.ctx.createGain();
    g.gain.value = 0.16;
    g.connect(this.musicGain);
    const tick = () => {
      if (!this.procedural) return;
      const f = root * Math.pow(2, steps[i % steps.length] / 12);
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      og.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      og.gain.exponentialRampToValueAtTime(0.18, this.ctx.currentTime + 0.02);
      og.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.9);
      o.connect(og); og.connect(g);
      o.start(); o.stop(this.ctx.currentTime + 1);
      i++;
    };
    tick();
    const timer = setInterval(tick, 700);
    this.procedural = { g, timer };
    this.playing = true;
    this.emit();
  }

  stopProcedural() {
    if (!this.procedural) return;
    clearInterval(this.procedural.timer);
    try { this.procedural.g.disconnect(); } catch { /* already gone */ }
    this.procedural = null;
  }

  addListener(fn) { this.listeners.add(fn); }
  removeListener(fn) { this.listeners.delete(fn); }

  emit() {
    if (this.onChange) this.onChange(this);
    for (const fn of this.listeners) { try { fn(this); } catch { /* a dead HUD must not stop the game */ } }
  }

  get conceptLabel() {
    const c = MUSIC_CONCEPTS[this.track?.concept];
    return c ? c.label : '—';
  }
}

export { MUSIC_CATALOGUE, MUSIC_CONCEPTS, MUSIC_ROLES };
