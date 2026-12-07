// midisynth.js — the house Moog MIDI engine, borrowed whole from The Machinist's Boots (v5.10,
// live/music/musicDb.js), where it was rebuilt to fix five root causes of thin, late or silent MIDI:
// SMF running status kept across meta/sysex, an exact multi-track tempo map, note pairing per
// (track, channel, note), a streaming 40 ms lookahead WebAudio scheduler, leading-silence trimming,
// and a compressor + synthesized plate reverb on a shared AudioContext.
// Up And To The Right adds four voicings for its own MIDIs (see resolveVoiceSpec): Holst's Planets
// orchestrated by General MIDI program, the Golden Record keyboard pieces, the Brandenburgs as a
// Moog consort, and the docking waltz.
/**
 * Wendy Carlos Moog Modular Voice Presets:
 * - wave: 'moogSaw' | 'moogPulse25' | 'moogPulse12' | 'moogHollow' | 'triangle' | 'sine'
 * - detune: cents spread for dual-oscillator analog warmth (0 = single osc)
 * - sub: sub-octave triangle blend (0..0.6)
 * - fcPeak / fcSus: resonant Moog 904A lowpass cutoff multipliers relative to fundamental freq
 * - q: filter resonance
 * - atk / dec / sus / rel: ADSR envelope in seconds & sustain ratio
 * - fDec: filter envelope decay time (s)
 * - vibHz / vibCents: subtle analog pitch vibrato after onset
 * - pan: default stereo field position (-1..+1)
 * - gain: relative orchestration gain
 */
const MOOG_PATCHES = {
  // Switched-On Bach — BWV 29 Organo Obbligato (8' brilliant Moog harpsichord-organ lead!)
  moog_organo: {
    wave: 'moogPulse25', wave2: 'moogSaw', detune: 3.5, sub: 0.14,
    fcPeak: 6.2, fcSus: 2.5, q: 2.4, fDec: 0.085,
    atk: 0.004, dec: 0.10, sus: 0.62, rel: 0.075, gain: 0.92,
  },
  // BWV 29 16' sub-octave registration (warm supportive pipe foundation)
  moog_organo_sub: {
    wave: 'triangle', wave2: 'moogSaw', detune: 2.0, sub: 0.0,
    fcPeak: 2.8, fcSus: 1.8, q: 1.3, fDec: 0.12,
    atk: 0.008, dec: 0.12, sus: 0.65, rel: 0.09, gain: 0.36,
  },
  // BWV 29 4' piccolo overtone shimmer (delicate crystal harmonic sheen, never piercing!)
  moog_organo_picc: {
    wave: 'sine', wave2: 'triangle', detune: 1.5, sub: 0.0,
    fcPeak: 3.0, fcSus: 2.2, q: 0.9, fDec: 0.10,
    atk: 0.006, dec: 0.09, sus: 0.45, rel: 0.07, gain: 0.16,
  },
  // Switched-On Bach — Iconic Moog Baroque Trumpet Fanfare (Tromba I/II/III!)
  moog_brass: {
    wave: 'moogSaw', wave2: 'moogSaw', detune: 5.0, sub: 0.12,
    fcPeak: 1.9, fcSwell: 7.0, fcSus: 4.1, q: 2.2, fAtk: 0.048, fDec: 0.14,
    atk: 0.018, dec: 0.12, sus: 0.80, rel: 0.11, vibHz: 5.0, vibCents: 4.5, gain: 0.88,
  },
  // Switched-On Bach — Nasal Expressive Moog Oboe Reed
  moog_oboe: {
    wave: 'moogPulse25', wave2: null, detune: 0, sub: 0.0,
    fcPeak: 4.8, fcSus: 3.0, q: 3.1, fDec: 0.14,
    atk: 0.022, dec: 0.12, sus: 0.74, rel: 0.10, vibHz: 5.4, vibCents: 6.0, gain: 0.68,
  },
  // Warm Analog Moog String Ensemble (Violino I/II, Viola, Purcell Rondeau)
  moog_strings: {
    wave: 'moogSaw', wave2: 'moogSaw', detune: 6.5, sub: 0.08,
    fcPeak: 4.0, fcSus: 2.8, q: 1.25, fDec: 0.22,
    atk: 0.036, dec: 0.16, sus: 0.76, rel: 0.16, vibHz: 4.8, vibCents: 5.0, gain: 0.56,
  },
  // Switched-On Bach — Crisp Plucked Moog Harpsichord (BWV 29 Clave, BWV 793, Scarlatti)
  moog_harpsichord: {
    wave: 'moogPulse12', wave2: 'moogSaw', detune: 2.5, sub: 0.0,
    fcPeak: 7.8, fcSus: 1.8, q: 2.0, fDec: 0.15,
    atk: 0.003, dec: 0.26, sus: 0.28, rel: 0.065, gain: 0.78,
  },
  // Rich Woody Moog Bassoon / Cello Continuo Foundation
  moog_continuo: {
    wave: 'moogSaw', wave2: 'moogHollow', detune: 3.0, sub: 0.30,
    fcPeak: 3.6, fcSus: 1.6, q: 2.1, fDec: 0.16,
    atk: 0.010, dec: 0.14, sus: 0.68, rel: 0.10, gain: 0.78,
  },
  // Analog Moog Kettledrum / Timpani (BWV 29)
  moog_timpani: {
    isTimpani: true,
    wave: 'sine', wave2: 'triangle',
    atk: 0.004, dec: 0.65, sus: 0.02, rel: 0.22, gain: 1.10,
  },
  // Well-Tempered Synthesizer — Soprano Singing Pulse-Flute / Vocal Formant (BWV 1087 V1)
  moog_wts_lead: {
    wave: 'moogPulse25', wave2: 'triangle', detune: 3.0, sub: 0.0,
    fcPeak: 4.6, fcSus: 2.9, q: 2.3, fDec: 0.16,
    atk: 0.018, dec: 0.14, sus: 0.78, rel: 0.12, vibHz: 5.2, vibCents: 5.5, gain: 0.88,
  },
  // Well-Tempered Synthesizer — Alto Moog Clavinet-Harpsichord (BWV 1087 V2)
  moog_wts_clav: {
    wave: 'moogPulse12', wave2: 'moogPulse25', detune: 3.0, sub: 0.0,
    fcPeak: 6.8, fcSus: 2.1, q: 2.4, fDec: 0.14,
    atk: 0.004, dec: 0.22, sus: 0.42, rel: 0.08, gain: 0.80,
  },
  // Well-Tempered Synthesizer — Velvety Moog French Horn / Cello Ground (BWV 1087 V3)
  moog_wts_horn: {
    wave: 'moogSaw', wave2: 'triangle', detune: 4.0, sub: 0.18,
    fcPeak: 3.4, fcSus: 2.1, q: 1.9, fDec: 0.18,
    atk: 0.022, dec: 0.16, sus: 0.76, rel: 0.14, gain: 0.86,
  },
  // Well-Tempered Synthesizer — Woody Hollow Moog Clarinet / Bassoon (BWV 1087 V4)
  moog_wts_clarinet: {
    wave: 'moogHollow', wave2: 'triangle', detune: 2.5, sub: 0.16,
    fcPeak: 3.2, fcSus: 1.9, q: 2.0, fDec: 0.15,
    atk: 0.016, dec: 0.14, sus: 0.72, rel: 0.12, gain: 0.84,
  },
  // Well-Tempered Synthesizer — Shimmering Moog Celesta / Lute-Harp (BWV 1087 V5 & BWV 1000)
  moog_wts_lute: {
    wave: 'moogPulse25', wave2: 'triangle', detune: 2.0, sub: 0.0,
    fcPeak: 6.0, fcSus: 1.7, q: 1.8, fDec: 0.20,
    atk: 0.004, dec: 0.34, sus: 0.24, rel: 0.12, gain: 0.82,
  },
  // Well-Tempered Synthesizer — Deep Resonant Moog Pedal Sub-Bass (BWV 1087 V6)
  moog_wts_bass: {
    wave: 'moogSaw', wave2: 'triangle', detune: 3.5, sub: 0.40,
    fcPeak: 2.8, fcSus: 1.4, q: 2.2, fDec: 0.18,
    atk: 0.014, dec: 0.16, sus: 0.74, rel: 0.14, gain: 0.90,
  },
};

const _waveBankCache = new WeakMap();
const _reverbIrCache = new WeakMap();

function getMoogWaves(ctx) {
  let bank = _waveBankCache.get(ctx);
  if (bank) return bank;
  const make = (fn, n = 28) => {
    const real = new Float32Array(n + 1);
    const imag = new Float32Array(n + 1);
    for (let k = 1; k <= n; k++) {
      const [r, im] = fn(k, n);
      // Gentle Gibbs-free analog roll-off (authentic Moog VCO warmth!)
      const roll = Math.cos((Math.PI * 0.46 * (k - 1)) / n);
      real[k] = r * roll;
      imag[k] = im * roll;
    }
    return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  };
  bank = {
    moogSaw:     make((k) => [0, 1 / k], 28),
    moogPulse25: make((k) => [0, (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25)], 28),
    moogPulse12: make((k) => [0, (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.13)], 32),
    moogHollow:  make((k) => [0, (k % 2 === 1) ? (1 / Math.pow(k, 1.08)) : (0.14 / (k * k))], 24),
  };
  _waveBankCache.set(ctx, bank);
  return bank;
}

function getAnalogReverbIR(ctx) {
  let ir = _reverbIrCache.get(ctx);
  if (ir) return ir;
  const sr = ctx.sampleRate || 44100;
  const dur = 1.45;
  const len = Math.floor(sr * dur);
  ir = ctx.createBuffer(2, len, sr);
  // Deterministic PRNG for warm studio EMT-140 plate/hall tail (Wendy Carlos 1968-69 studio reverb!)
  let seed = 0x517cc1b7;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      // Subtle 14ms pre-delay + smooth exponential decay + warm analog high-cut
      const env = t < 0.014 ? (t / 0.014) * 0.35 : Math.exp(-3.1 * (t - 0.014));
      const raw = rnd() * env;
      lp = lp * 0.72 + raw * 0.28;
      d[i] = lp * 0.45;
    }
  }
  _reverbIrCache.set(ctx, ir);
  return ir;
}

// ---- Up And To The Right: four more voicings ------------------------------------------------
// General MIDI program -> a Moog patch, so a 30-track orchestral sequence (Holst) still sounds
// orchestrated: strings, brass, reeds, flutes, harp, keys, organ, timpani, choir, bass.
function gmVoice(ev) {
  const p = ev.prog | 0;
  const spread = ((ev.track * 37) % 11 - 5) / 7;       // a stable stereo seat per track
  if (p === 47) return { patch: 'moog_timpani', pan: 0, scale: 0.95 };
  if (p >= 56 && p <= 63) return { patch: 'moog_brass', pan: spread * 0.6, scale: 0.78 };
  if (p >= 64 && p <= 71) return { patch: 'moog_oboe', pan: spread * 0.5, scale: 0.7 };
  if (p >= 72 && p <= 79) return { patch: 'moog_wts_lead', pan: spread * 0.5, scale: 0.62 };
  if (p === 46 || (p >= 24 && p <= 31)) return { patch: 'moog_wts_lute', pan: spread * 0.7, scale: 0.72 };
  if (p >= 16 && p <= 23) return { patch: 'moog_organo', pan: spread * 0.3, scale: 0.6 };
  if (p >= 52 && p <= 54) return { patch: 'moog_wts_horn', pan: spread * 0.4, scale: 0.55 };
  if (p >= 32 && p <= 39) return { patch: 'moog_wts_bass', pan: 0, scale: 0.8 };
  if (p >= 8 && p <= 15) return { patch: 'moog_wts_lute', pan: spread * 0.6, scale: 0.55 };   // celesta, glock
  if (p <= 7) return { patch: 'moog_harpsichord', pan: spread * 0.5, scale: 0.66 };
  if (p >= 40 && p <= 51) {
    if (ev.note < 48) return { patch: 'moog_continuo', pan: spread * 0.3, scale: 0.72 };
    return { patch: 'moog_strings', pan: spread * 0.7, scale: 0.5 };
  }
  return { patch: 'moog_strings', pan: spread * 0.6, scale: 0.5 };
}

function resolveVoiceSpec(synthPreset, ev) {
  const name = (ev.trackName || '').toLowerCase();
  const note = ev.note;
  const trk = ev.track;

  if (synthPreset === 'planets_moog') return gmVoice(ev);
  if (synthPreset === 'golden_record_keys') {
    // a piano/keyboard piece split by register into three stereo Moog voices
    if (note >= 72) return { patch: 'moog_wts_lute', pan: -0.36, scale: 0.92 };
    if (note >= 55) return { patch: 'moog_wts_clav', pan: 0.3, scale: 0.86 };
    return { patch: 'moog_continuo', pan: 0.0, scale: 0.9 };
  }
  if (synthPreset === 'brandenburg_moog') {
    // concertino and ripieno: recorders/flutes and the clarino lead, strings beneath, continuo under all
    if (name.includes('tromba') || name.includes('trumpet') || name.includes('clarino')) return { patch: 'moog_brass', pan: -0.3, scale: 0.8 };
    if (name.includes('flaut') || name.includes('recorder') || name.includes('flute')) return { patch: 'moog_wts_lead', pan: trk % 2 ? 0.42 : -0.42, scale: 0.84 };
    if (name.includes('oboe')) return { patch: 'moog_oboe', pan: 0.3, scale: 0.78 };
    if (name.includes('cembalo') || name.includes('harpsi') || name.includes('continuo') || name.includes('basso') || name.includes('cello') || note < 50) return { patch: 'moog_continuo', pan: 0.0, scale: 0.86 };
    if (name.includes('solo') || name.includes('violino princ')) return { patch: 'moog_organo', pan: 0.12, scale: 0.86 };
    const g = gmVoice(ev);
    if (g.patch === 'moog_strings') return { patch: 'moog_strings', pan: ((trk % 5) - 2) * 0.22, scale: 0.6 };
    return g;
  }
  if (synthPreset === 'waltz_moog') {
    if (note >= 67) return { patch: 'moog_wts_lead', pan: -0.2, scale: 0.92 };
    if (note >= 52) return { patch: 'moog_strings', pan: 0.3, scale: 0.7 };
    return { patch: 'moog_wts_bass', pan: 0, scale: 0.85 };
  }

  // 1. Switched-On Bach — J.S. Bach Sinfonia in D major, BWV 29 ("Wir danken dir, Gott")
  if (synthPreset === 'switched_on_bach_29') {
    if (trk === 12 || name.includes('timpani') || ev.prog === 47) {
      return { patch: 'moog_timpani', pan: 0.0, scale: 1.05 };
    }
    if (trk === 13 || name.includes('tromba')) return { patch: 'moog_brass', pan: -0.56, scale: 0.92 };
    if (trk === 14 || name === 'sinfonia')     return { patch: 'moog_brass', pan:  0.00, scale: 0.86 };
    if (trk === 15 || name.includes('bwv 29')) return { patch: 'moog_brass', pan:  0.56, scale: 0.88 };
    if (trk === 3  || name.includes('organo')) return { patch: 'moog_organo', pan: -0.10, scale: 1.02 };
    if (trk === 2  || name.includes('olaso'))  return { patch: 'moog_organo_sub', pan: 0.12, scale: 0.85 };
    if (trk === 1)                             return { patch: 'moog_organo_picc', pan: -0.22, scale: 0.80 };
    if (trk === 5  || name.includes('clave'))  return { patch: 'moog_harpsichord', pan: 0.26, scale: 0.62 };
    if (trk === 4  || name.includes('manual')) return { patch: 'moog_continuo', pan: -0.14, scale: 0.72 };
    if (trk === 11 || name.includes('continuo')) return { patch: 'moog_continuo', pan: 0.10, scale: 0.82 };
    if (trk === 6  || name.includes('oboe i')) return { patch: 'moog_oboe', pan: -0.46, scale: 0.74 };
    if (trk === 7  || name.includes('oboe'))   return { patch: 'moog_oboe', pan:  0.46, scale: 0.72 };
    if (trk === 8)                             return { patch: 'moog_strings', pan: -0.34, scale: 0.42 };
    if (trk === 9)                             return { patch: 'moog_strings', pan:  0.34, scale: 0.42 };
    if (trk === 10 || name.includes('viola'))  return { patch: 'moog_strings', pan:  0.04, scale: 0.62 };
    return { patch: 'moog_strings', pan: 0.0, scale: 0.65 };
  }

  // 2. The Well-Tempered Synthesizer — J.S. Bach 14 Canons on the Goldberg Ground, BWV 1087 (6-Voice Polyphony!)
  if (synthPreset === 'well_tempered_1087') {
    const voices = [
      { patch: 'moog_wts_lead',     pan: -0.42, scale: 0.96 }, // trk 1 (ch 0) Soprano Canon
      { patch: 'moog_wts_clav',     pan:  0.42, scale: 0.90 }, // trk 2 (ch 1) Alto Canon
      { patch: 'moog_wts_horn',     pan: -0.18, scale: 0.96 }, // trk 3 (ch 2) Goldberg Ground Tenor/Bass
      { patch: 'moog_wts_clarinet', pan:  0.18, scale: 0.94 }, // trk 4 (ch 3) Counter-Canon
      { patch: 'moog_wts_lute',     pan: -0.58, scale: 0.92 }, // trk 5 (ch 4) 5th Canon Voice
      { patch: 'moog_wts_bass',     pan:  0.58, scale: 0.95 }, // trk 6 (ch 5) 6th Pedal Bass Canon
    ];
    return voices[ev.ch % voices.length];
  }

  // 3. Switched-On Bach — BWV 793 Sinfonia No. 7 in E minor (3-Part Invention — Register-Split Counterpoint!)
  if (synthPreset === 'switched_on_bach_793') {
    if (note >= 67) return { patch: 'moog_organo',   pan: -0.34, scale: 0.96 };
    if (note >= 54) return { patch: 'moog_wts_clav', pan:  0.34, scale: 0.90 };
    return                 { patch: 'moog_continuo', pan:  0.00, scale: 0.95 };
  }

  // 4. Well-Tempered Lute Fugue — BWV 1000 (4-Voice Polyphonic Lute/Moog Counterpoint!)
  if (synthPreset === 'wts_lute') {
    const voices = [
      { patch: 'moog_wts_lute',     pan: -0.38, scale: 0.96 },
      { patch: 'moog_wts_clav',     pan:  0.38, scale: 0.88 },
      { patch: 'moog_continuo',     pan: -0.16, scale: 0.92 },
      { patch: 'moog_wts_lead',     pan:  0.22, scale: 0.88 },
    ];
    return voices[ev.ch % voices.length];
  }

  // 5. Well-Tempered Strings & Brass — Purcell Abdelazer Rondeau, Z.570/2 (5-Voice Ensemble)
  if (synthPreset === 'well_tempered_strings') {
    if (name.includes('cello') || ev.ch === 3)     return { patch: 'moog_continuo', pan:  0.00, scale: 0.98 };
    if (name.includes('viola') || ev.ch === 2)     return { patch: 'moog_wts_horn', pan:  0.14, scale: 0.84 };
    if (name.includes('violin i') && !name.includes('ii')) return { patch: 'moog_brass', pan: -0.38, scale: 0.84 };
    if (name.includes('violin iii') || ev.ch === 4) return { patch: 'moog_strings', pan: -0.18, scale: 0.82 };
    return { patch: 'moog_strings', pan: 0.38, scale: 0.84 };
  }

  // 6. Switched-On Scarlatti — Register-Split Stereo Moog Harpsichord & Lute-Stop
  if (note >= 68) return { patch: 'moog_harpsichord', pan: -0.32, scale: 0.94 };
  if (note >= 52) return { patch: 'moog_wts_clav',    pan:  0.32, scale: 0.88 };
  return                 { patch: 'moog_continuo',    pan:  0.00, scale: 0.92 };
}

export class MidiSynth {
  static parseVarLen(buf, pos) {
    let val = 0, b = 0;
    let guard = 0;
    do {
      if (pos >= buf.length || guard++ > 5) break;
      b = buf[pos++];
      val = (val << 7) | (b & 0x7f);
    } while (b & 0x80);
    return { val, pos };
  }

  /**
   * Standard MIDI File (SMF 0 & SMF 1) Parser:
   * - Strictly preserves Running Status across meta (0xFF) & sysex (0xF0/0xF7) events!
   * - Builds an exact piecewise-linear multi-track Tempo Map!
   * - Pre-pairs NoteOn/NoteOff per (track, channel, note) so overlapping channels NEVER kill each other!
   * - Trims leading silence down to 0.08s so every piece begins immediately!
   */
  static parseMidi(buf, tempoScale = 1.0, trackMode = 'merge', canonIdx = 0) {
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    if (u8.length < 14) return null;
    const u16 = (p) => (u8[p] << 8) | u8[p + 1];
    const u32 = (p) => ((u8[p] << 24) | (u8[p + 1] << 16) | (u8[p + 2] << 8) | u8[p + 3]) >>> 0;
    if (u32(0) !== 0x4d546864) return null;

    const format = u16(8);
    const numTracks = u16(10);
    const rawDiv = u16(12);
    const isSmpte = (rawDiv & 0x8000) !== 0;
    const division = isSmpte ? 480 : Math.max(1, rawDiv);
    const tempoEvents = [];
    const parsedTracks = [];

    let pos = 14;
    for (let t = 0; t < numTracks; t++) {
      if (pos + 8 > u8.length) break;
      if (u32(pos) !== 0x4d54726b) {
        // Skip unknown chunk safely
        const skipLen = u32(pos + 4);
        pos += 8 + skipLen;
        continue;
      }
      const len = u32(pos + 4);
      pos += 8;
      const end = Math.min(u8.length, pos + len);
      const events = [];
      let absTick = 0;
      let runStatus = 0;
      let trackName = '';
      const chProg = new Int16Array(16);

      while (pos < end) {
        const dt = MidiSynth.parseVarLen(u8, pos);
        pos = dt.pos;
        absTick += dt.val;
        if (pos >= end) break;

        let st = u8[pos];
        if (st & 0x80) {
          pos++;
          if (st < 0xf0) runStatus = st; // CRITICAL SMF SPEC: only channel voice messages set running status!
        } else {
          st = runStatus;
        }
        if (st === 0) { pos++; continue; }

        const hi = st & 0xf0;
        const ch = st & 0x0f;
        if (hi === 0x80 || hi === 0x90) {
          if (pos + 2 > end) break;
          const note = u8[pos++];
          const vel = u8[pos++];
          events.push({
            tick: absTick,
            type: (hi === 0x90 && vel > 0) ? 'noteOn' : 'noteOff',
            track: t,
            ch,
            note,
            vel,
            prog: chProg[ch],
          });
        } else if (hi === 0xa0 || hi === 0xb0 || hi === 0xe0) {
          pos += 2;
        } else if (hi === 0xc0) {
          if (pos < end) chProg[ch] = u8[pos++];
        } else if (hi === 0xd0) {
          pos += 1;
        } else if (st === 0xff) {
          if (pos >= end) break;
          const meta = u8[pos++];
          const ml = MidiSynth.parseVarLen(u8, pos);
          pos = ml.pos;
          if (meta === 0x51 && ml.val === 3 && pos + 3 <= end) {
            const uspb = (u8[pos] << 16) | (u8[pos + 1] << 8) | u8[pos + 2];
            if (uspb > 50000 && uspb < 5000000) tempoEvents.push({ tick: absTick, uspb });
          } else if (meta === 0x03 && ml.val > 0 && !trackName) {
            let s = '';
            const lim = Math.min(end, pos + ml.val);
            for (let k = pos; k < lim; k++) s += String.fromCharCode(u8[k]);
            trackName = s.trim();
          }
          pos += ml.val;
        } else if (st === 0xf0 || st === 0xf7) {
          const sl = MidiSynth.parseVarLen(u8, pos);
          pos = sl.pos + sl.val;
        } else {
          pos++;
        }
      }
      parsedTracks.push({ index: t, name: trackName, events });
      pos = end;
    }

    // Build exact piecewise-linear Tempo Map
    tempoEvents.sort((a, b) => a.tick - b.tick);
    const tMap = [];
    let accSec = 0;
    let prevTick = 0;
    let curUspb = (tempoEvents.length && tempoEvents[0].tick === 0) ? tempoEvents[0].uspb : 500000;
    const scale = Math.max(0.25, Number(tempoScale) || 1.0);
    tMap.push({ tick: 0, sec: 0, secPerTick: (curUspb / 1e6 / division) / scale });
    for (const te of tempoEvents) {
      if (te.tick > prevTick) {
        accSec += (te.tick - prevTick) * ((curUspb / 1e6 / division) / scale);
        prevTick = te.tick;
      }
      curUspb = te.uspb;
      const spt = (curUspb / 1e6 / division) / scale;
      if (tMap[tMap.length - 1].tick === te.tick) {
        tMap[tMap.length - 1].sec = accSec;
        tMap[tMap.length - 1].secPerTick = spt;
      } else {
        tMap.push({ tick: te.tick, sec: accSec, secPerTick: spt });
      }
    }

    const tickToSec = (tk) => {
      let lo = 0, hi = tMap.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (tMap[mid].tick <= tk) lo = mid; else hi = mid - 1;
      }
      const seg = tMap[lo];
      return seg.sec + (tk - seg.tick) * seg.secPerTick;
    };

    // Select tracks (default: 'merge' ALL tracks for full polyphony!)
    let selectedTracks = parsedTracks;
    if (trackMode === 'sequential') {
      const nt = parsedTracks.filter((tr) => tr.events.some((e) => e.type === 'noteOn'));
      if (nt.length) selectedTracks = [nt[canonIdx % nt.length]];
    }

    // Pair NoteOn / NoteOff strictly per (track, ch, note) to prevent channel collisions & hung notes
    const notes = [];
    for (const tr of selectedTracks) {
      const open = new Map();
      for (const ev of tr.events) {
        if (ev.ch === 9) continue; // skip GM percussion channel if unused
        const sec = tickToSec(ev.tick);
        const k = `${ev.ch}_${ev.note}`;
        if (ev.type === 'noteOn') {
          if (open.has(k)) {
            const prev = open.get(k);
            prev.dur = Math.max(0.045, Math.min(5.0, sec - prev.start));
            notes.push(prev);
          }
          open.set(k, {
            start: sec,
            dur: 0.45,
            track: tr.index,
            trackName: tr.name,
            ch: ev.ch,
            note: ev.note,
            vel: ev.vel,
            prog: ev.prog,
          });
        } else if (ev.type === 'noteOff') {
          if (open.has(k)) {
            const prev = open.get(k);
            prev.dur = Math.max(0.045, Math.min(5.5, sec - prev.start));
            notes.push(prev);
            open.delete(k);
          }
        }
      }
      for (const rem of open.values()) {
        rem.dur = Math.max(0.12, Math.min(1.8, rem.dur));
        notes.push(rem);
      }
    }

    notes.sort((a, b) => a.start - b.start || a.track - b.track || a.note - b.note);

    // Trim leading silence cleanly down to 0.08s so music begins immediately!
    let trimSec = 0;
    if (notes.length > 0 && notes[0].start > 0.12) {
      trimSec = notes[0].start - 0.08;
      for (const n of notes) n.start = Math.max(0.02, n.start - trimSec);
    }

    let duration = 0;
    for (const n of notes) {
      const endT = n.start + n.dur;
      if (endT > duration) duration = endT;
    }

    return {
      format,
      division,
      trackCount: parsedTracks.length,
      noteTrackCount: parsedTracks.filter((tr) => tr.events.some((e) => e.type === 'noteOn')).length,
      tempoCount: tMap.length,
      trimSec,
      duration,
      notes,
    };
  }

  static midiFreq(note) { return 440 * Math.pow(2, (note - 69) / 12); }
  static _canonCursors = {};
  static _parsedCache = new Map();

  constructor(key, url, volume = 0.34, tempoScale = 1.0, trackMode = 'merge', canonNames = null, synthPreset = 'switched_on_harpsichord', sharedCtxProvider = null) {
    this.key = key;
    this.url = url;
    this.volume = volume;
    this.tempoScale = tempoScale;
    this.trackMode = trackMode || 'merge';
    this.canonNames = canonNames;
    this.synthPreset = synthPreset || 'switched_on_harpsichord';
    this._sharedCtxProvider = sharedCtxProvider;
    this._canonIdx = MidiSynth._canonCursors[key] || 0;

    this._ctx = null;
    this._ownsCtx = false;
    this._masterGain = null;
    this._dryBus = null;
    this._wetBus = null;
    this._reverb = null;
    this._comp = null;
    this._active = false;
    this._schedTimer = null;
    this._parsed = null;
    this._cursor = 0;
    this._songStartCtxTime = 0;
    this._liveVoices = new Set();
    this._unlockHandler = null;
  }

  _buildAudioGraph(ctx, masterVol) {
    const master = ctx.createGain();
    master.gain.value = Math.max(0, Math.min(1.2, masterVol));

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 4.2;
    comp.attack.value = 0.004;
    comp.release.value = 0.14;

    const dry = ctx.createGain();
    dry.gain.value = 0.86;

    const wet = ctx.createGain();
    wet.gain.value = 0.24;

    const reverb = ctx.createConvolver();
    reverb.buffer = getAnalogReverbIR(ctx);

    dry.connect(comp);
    reverb.connect(wet);
    wet.connect(comp);
    comp.connect(master);
    master.connect(ctx.destination);

    return { master, comp, dry, wet, reverb };
  }

  _triggerMoogVoice(ctx, bus, ev, startTime, voicePool = null) {
    const spec = resolveVoiceSpec(this.synthPreset, ev);
    const patch = MOOG_PATCHES[spec.patch] || MOOG_PATCHES.moog_harpsichord;
    const freq = MidiSynth.midiFreq(ev.note);
    if (!Number.isFinite(freq) || freq < 20 || freq > 14000) return;

    const velNorm = Math.pow(Math.max(0.18, Math.min(1, (ev.vel || 96) / 127)), 0.72);
    // Gentle pitch-register loudness compensation (keeps high register sweet & bass warm)
    const regComp = ev.note > 84 ? Math.max(0.55, 1 - (ev.note - 84) * 0.032) : (ev.note < 46 ? 1.12 : 1.0);
    const amp = 0.155 * velNorm * regComp * (patch.gain || 0.8) * (spec.scale || 1.0);
    const dur = Math.max(0.045, Math.min(4.8, ev.dur));
    const t0 = Math.max(ctx.currentTime + 0.002, startTime);
    const tOff = t0 + dur;
    const rel = patch.rel || 0.09;
    const tEnd = tOff + rel + 0.04;

    const nodes = [];
    const env = ctx.createGain();
    nodes.push(env);

    // Stereo panning (Wendy Carlos classic wide multi-track stereo imaging!)
    let outNode = env;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, spec.pan || 0)), t0);
      env.connect(panner);
      outNode = panner;
      nodes.push(panner);
    }
    outNode.connect(bus.dry);
    outNode.connect(bus.reverb);

    // Special path: Analog Moog Kettledrum / Timpani!
    if (patch.isTimpani) {
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq * 1.15, t0);
      o1.frequency.exponentialRampToValueAtTime(freq, t0 + 0.032);
      o2.frequency.setValueAtTime(freq * 1.50, t0);
      o2.frequency.exponentialRampToValueAtTime(freq * 1.48, t0 + 0.06);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(freq * 5.2, t0);
      flt.frequency.exponentialRampToValueAtTime(Math.max(90, freq * 1.6), t0 + 0.28);
      flt.Q.value = 1.4;
      const g2 = ctx.createGain();
      g2.gain.value = 0.35;
      o1.connect(flt); o2.connect(g2); g2.connect(flt); flt.connect(env);

      const tStop = t0 + 0.85;
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(amp * 1.35, t0 + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, tStop);
      o1.start(t0); o2.start(t0);
      o1.stop(tStop + 0.02); o2.stop(tStop + 0.02);
      nodes.push(o1, o2, flt, g2);
      if (voicePool) {
        const entry = { tEnd: tStop + 0.02, stop: () => { try { o1.stop(); o2.stop(); env.disconnect(); } catch (_) {} } };
        voicePool.add(entry);
        o1.onended = () => { voicePool.delete(entry); try { nodes.forEach((n) => n.disconnect()); } catch (_) {} };
      }
      return;
    }

    const waves = getMoogWaves(ctx);
    const applyWave = (osc, wName) => {
      if (waves[wName]) osc.setPeriodicWave(waves[wName]);
      else osc.type = wName || 'sawtooth';
    };

    // Resonant Moog 904A-style 24dB/oct Lowpass Filter with Filter Envelope!
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.Q.value = patch.q || 1.8;
    const clampHz = (hz) => Math.max(95, Math.min(13500, hz));
    if (patch.fcSwell) {
      // Brass filter swell (classic Switched-On Bach trumpet attack!)
      flt.frequency.setValueAtTime(clampHz(freq * patch.fcPeak), t0);
      flt.frequency.exponentialRampToValueAtTime(clampHz(freq * patch.fcSwell), t0 + (patch.fAtk || 0.045));
      flt.frequency.exponentialRampToValueAtTime(clampHz(freq * patch.fcSus), t0 + (patch.fAtk || 0.045) + (patch.fDec || 0.14));
    } else {
      flt.frequency.setValueAtTime(clampHz(freq * (patch.fcPeak || 5.0)), t0);
      flt.frequency.exponentialRampToValueAtTime(clampHz(freq * (patch.fcSus || 2.0)), t0 + (patch.fDec || 0.14));
    }
    flt.connect(env);
    nodes.push(flt);

    const oscs = [];
    const o1 = ctx.createOscillator();
    applyWave(o1, patch.wave);
    o1.frequency.setValueAtTime(freq, t0);
    if (patch.detune) o1.detune.setValueAtTime(-patch.detune, t0);
    o1.connect(flt);
    oscs.push(o1);
    nodes.push(o1);

    if (patch.wave2) {
      const o2 = ctx.createOscillator();
      applyWave(o2, patch.wave2);
      o2.frequency.setValueAtTime(freq, t0);
      if (patch.detune) o2.detune.setValueAtTime(patch.detune, t0);
      const g2 = ctx.createGain();
      g2.gain.value = 0.62;
      o2.connect(g2);
      g2.connect(flt);
      oscs.push(o2);
      nodes.push(o2, g2);
    }

    if (patch.sub && patch.sub > 0 && freq > 75) {
      const oSub = ctx.createOscillator();
      oSub.type = 'triangle';
      oSub.frequency.setValueAtTime(freq * 0.5, t0);
      const gSub = ctx.createGain();
      gSub.gain.value = patch.sub;
      oSub.connect(gSub);
      gSub.connect(flt);
      oscs.push(oSub);
      nodes.push(oSub, gSub);
    }

    // Subtle analog pitch vibrato on sustained brass/oboe/string/lead notes
    if (patch.vibHz && patch.vibCents && dur >= 0.24) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(patch.vibHz, t0);
      lfoGain.gain.setValueAtTime(0.001, t0);
      lfoGain.gain.linearRampToValueAtTime(patch.vibCents, t0 + Math.min(0.18, dur * 0.45));
      lfo.connect(lfoGain);
      oscs.forEach((o) => lfoGain.connect(o.detune));
      lfo.start(t0);
      lfo.stop(tEnd);
      nodes.push(lfo, lfoGain);
    }

    // Crisp Analog ADSR Amplitude Envelope
    const atk = Math.min(patch.atk || 0.008, dur * 0.35);
    const dec = patch.dec || 0.12;
    const susAmp = Math.max(0.0002, amp * (patch.sus ?? 0.65));
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + atk);
    if (t0 + atk + dec < tOff) {
      env.gain.exponentialRampToValueAtTime(susAmp, t0 + atk + dec);
      env.gain.setValueAtTime(susAmp, tOff);
    } else {
      env.gain.exponentialRampToValueAtTime(Math.max(susAmp, amp * 0.5), tOff);
    }
    env.gain.exponentialRampToValueAtTime(0.0001, tOff + rel);

    oscs.forEach((o) => { o.start(t0); o.stop(tEnd); });

    if (voicePool) {
      const entry = {
        tEnd,
        stop: () => {
          try {
            const now = ctx.currentTime;
            env.gain.cancelScheduledValues(now);
            env.gain.setTargetAtTime(0.0001, now, 0.015);
            oscs.forEach((o) => { try { o.stop(now + 0.05); } catch (_) {} });
          } catch (_) {}
        },
      };
      voicePool.add(entry);
      o1.onended = () => {
        voicePool.delete(entry);
        try { nodes.forEach((n) => n.disconnect()); } catch (_) {}
      };
    }
  }

  /**
   * Offline WebAudio PCM Renderer (for live browser E2E verification & audio diagnostics):
   * Renders [offsetSec .. offsetSec + renderSec] into real float PCM and reports RMS, peak, and polyphony!
   */
  static async renderOfflineSegment(buf, opts = {}) {
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineCtx) throw new Error('OfflineAudioContext unavailable');
    const parsed = MidiSynth.parseMidi(buf, opts.tempoScale || 1.0, opts.trackMode || 'merge', 0);
    if (!parsed || !parsed.notes.length) throw new Error('MIDI parse yielded 0 notes');

    const offsetSec = opts.offsetSec || 0;
    const renderSec = opts.renderSec || 3.5;
    const sampleRate = opts.sampleRate || 22050;
    const octx = new OfflineCtx(2, Math.ceil(sampleRate * renderSec), sampleRate);
    const synth = new MidiSynth(opts.key || 'test', '', opts.volume ?? 0.42, opts.tempoScale || 1.0, opts.trackMode || 'merge', null, opts.synthPreset || 'switched_on_bach_29');
    const bus = synth._buildAudioGraph(octx, opts.volume ?? 0.42);

    const winNotes = parsed.notes.filter((n) => n.start + n.dur > offsetSec && n.start < offsetSec + renderSec);
    // Compute exact peak simultaneous polyphony across the rendered window
    const edges = [];
    for (const n of winNotes) {
      const s = Math.max(0, n.start - offsetSec);
      const e = Math.min(renderSec, (n.start + n.dur) - offsetSec);
      edges.push([s, 1], [e, -1]);
      if (n.start >= offsetSec - 0.02) {
        synth._triggerMoogVoice(octx, bus, n, Math.max(0.005, n.start - offsetSec), null);
      }
    }
    edges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let curPoly = 0, maxPoly = 0;
    for (const [, d] of edges) { curPoly += d; if (curPoly > maxPoly) maxPoly = curPoly; }

    const rendered = await octx.startRendering();
    const L = rendered.getChannelData(0);
    const R = rendered.getChannelData(1);
    let sumSq = 0, peak = 0;
    for (let i = 0; i < L.length; i++) {
      const vL = L[i], vR = R[i];
      sumSq += 0.5 * (vL * vL + vR * vR);
      const p = Math.max(Math.abs(vL), Math.abs(vR));
      if (p > peak) peak = p;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, L.length));
    return {
      totalNotes: parsed.notes.length,
      noteTrackCount: parsed.noteTrackCount,
      firstNoteSec: parsed.notes[0].start,
      durationSec: parsed.duration,
      windowNotes: winNotes.length,
      maxPolyphony: maxPoly,
      rms: Number(rms.toFixed(5)),
      peak: Number(peak.toFixed(5)),
    };
  }

  _scheduleAhead() {
    if (!this._active || !this._ctx || !this._parsed || !this._dryBus) return;
    if (this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
      // Keep songStart aligned while suspended so we start cleanly from beat 1 on unlock!
      if (this._cursor === 0) this._songStartCtxTime = this._ctx.currentTime + 0.06;
      return;
    }

    const now = this._ctx.currentTime;
    const lookahead = 0.32;
    const notes = this._parsed.notes;
    const bus = { dry: this._dryBus, reverb: this._reverb };

    // Clean stale voice references and cap active polyphony to 40 for smooth CPU headroom
    while (this._cursor < notes.length) {
      const ev = notes[this._cursor];
      const evTime = this._songStartCtxTime + ev.start;
      if (evTime > now + lookahead) break;
      this._cursor++;
      // Skip notes far in the past (e.g., if browser tab was backgrounded)
      if (evTime + ev.dur < now - 0.05) continue;

      if (this._liveVoices.size >= 40) {
        const oldest = this._liveVoices.values().next().value;
        if (oldest) { oldest.stop(); this._liveVoices.delete(oldest); }
      }
      this._triggerMoogVoice(this._ctx, bus, ev, Math.max(now + 0.005, evTime), this._liveVoices);
    }

    // Seamless loop after piece completes
    if (this._cursor >= notes.length && now > this._songStartCtxTime + this._parsed.duration + 1.4) {
      this._cursor = 0;
      this._songStartCtxTime = now + 0.15;
    }
  }

  play() {
    if (this._active) return;
    this._active = true;

    const loadBuf = MidiSynth._parsedCache.has(this.url)
      ? Promise.resolve(MidiSynth._parsedCache.get(this.url))
      : fetch(this.url).then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.arrayBuffer();
        }).then((buf) => {
          MidiSynth._parsedCache.set(this.url, buf);
          return buf;
        });

    loadBuf.then((buf) => {
      if (!this._active) return;
      const parsed = MidiSynth.parseMidi(buf, this.tempoScale, this.trackMode, this._canonIdx);
      if (!parsed || !parsed.notes.length) return;
      this._parsed = parsed;

      let ctx = this._sharedCtxProvider ? this._sharedCtxProvider() : null;
      if (ctx) {
        this._ownsCtx = false;
      } else {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        ctx = new Ctx();
        this._ownsCtx = true;
      }
      this._ctx = ctx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
        // Guarantee instant resume on next user interaction if autoplay was blocked
        if (typeof document !== 'undefined' && !this._unlockHandler) {
          this._unlockHandler = () => {
            if (this._ctx && this._ctx.state === 'suspended') this._ctx.resume().catch(() => {});
          };
          document.addEventListener('pointerdown', this._unlockHandler, { passive: true });
          document.addEventListener('keydown', this._unlockHandler, { passive: true });
        }
      }

      const graph = this._buildAudioGraph(ctx, this.volume);
      this._masterGain = graph.master;
      this._comp = graph.comp;
      this._dryBus = graph.dry;
      this._wetBus = graph.wet;
      this._reverb = graph.reverb;

      this._cursor = 0;
      this._songStartCtxTime = ctx.currentTime + 0.06;
      this._scheduleAhead();
      this._schedTimer = setInterval(() => this._scheduleAhead(), 40);
    }).catch(() => {});
  }

  stop() {
    this._active = false;
    if (this._schedTimer) { clearInterval(this._schedTimer); this._schedTimer = null; }
    if (this._unlockHandler && typeof document !== 'undefined') {
      document.removeEventListener('pointerdown', this._unlockHandler);
      document.removeEventListener('keydown', this._unlockHandler);
      this._unlockHandler = null;
    }
    for (const v of this._liveVoices) v.stop();
    this._liveVoices.clear();
    if (this._masterGain && this._ctx) {
      try {
        const now = this._ctx.currentTime;
        this._masterGain.gain.cancelScheduledValues(now);
        this._masterGain.gain.setTargetAtTime(0.0001, now, 0.02);
        const mg = this._masterGain, cp = this._comp, dr = this._dryBus, wt = this._wetBus, rv = this._reverb;
        setTimeout(() => {
          try { mg.disconnect(); cp.disconnect(); dr.disconnect(); wt.disconnect(); rv.disconnect(); } catch (_) {}
        }, 90);
      } catch (_) {}
    }
    this._masterGain = null; this._comp = null; this._dryBus = null; this._wetBus = null; this._reverb = null;
    if (this._ownsCtx && this._ctx) {
      try { this._ctx.close(); } catch (_) {}
    }
    this._ctx = null;
    this._ownsCtx = false;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1.2, v));
    if (this._masterGain && this._ctx) {
      this._masterGain.gain.setTargetAtTime(this.volume, this._ctx.currentTime, 0.04);
    }
  }
}
