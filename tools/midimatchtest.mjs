#!/usr/bin/env node
/**
 * tools/midimatchtest.mjs — the v0.71 music-cabinet contract.
 *
 * The generated house batch is gone. Every surviving MIDI must carry a real
 * source credit, an explicit market tie, and a plausible era pairing. The
 * checks below are the guard against the old loose-year behaviour coming back.
 */
import { MIDI_TRACKS } from '../live/js/data/midi.js';

const fails = [];
const check = (ok, name, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
  if (!ok) fails.push(name);
};

const ERAS = [
  'phrygia700bc', 'sardis550bc', 'amsterdam1602', 'genoa1622', 'london1720', 'paris1720',
  'boston1775', 'newyork1869', 'vienna1873', 'chicago1893', 'berlin1923', 'budapest1946',
  'newyork1929', 'moon1969', 'tokyo1989', 'mexico1994', 'moscow1998', 'houston2001',
  'newyork1986', 'newyork2008', 'bitcoin2026',
];

check(MIDI_TRACKS.length === 84, 'the cabinet is 84 real sequences', MIDI_TRACKS.length);
check(MIDI_TRACKS.every((t) => !/house070/i.test(t.file)), 'no generated house study survives');
check(new Set(MIDI_TRACKS.map((t) => t.id)).size === MIDI_TRACKS.length, 'every MIDI id is unique');
check(MIDI_TRACKS.every((t) => t.credit && t.credit !== 'House Algorithmic Sessions — CC0 1.0 Public Domain Dedication'), 'every row carries a real source credit');
check(MIDI_TRACKS.every((t) => (t.tie || []).length > 0), 'every row is tied to at least one market');
check(MIDI_TRACKS.every((t) => (t.tie || []).every((e) => ERAS.includes(e))), 'every tie names a real market id');

for (const era of ERAS) {
  check(MIDI_TRACKS.filter((t) => (t.tie || []).includes(era)).length >= 2, `cabinet has a real choice for ${era}`, MIDI_TRACKS.filter((t) => (t.tie || []).includes(era)).length);
}

const has = (era, id) => MIDI_TRACKS.some((t) => t.id === id && (t.tie || []).includes(era));
check(has('london1720', 'midi-watermusic') && has('london1720', 'midi-brandenburg2'), 'Baroque London is Handel and Bach');
check(has('paris1720', 'midi-lully-armide') && has('paris1720', 'midi-rameau-sauvages'), 'Baroque Paris is Lully and Rameau');
check(has('vienna1873', 'midi-danube') && has('vienna1873', 'midi-liszt-ballade2'), 'Vienna 1873 is Strauss and Liszt');
check(has('chicago1893', 'midi-sousa-liberty') && has('chicago1893', 'midi-maple'), 'Chicago 1893 is Sousa and the piano roll');
check(has('moscow1998', 'midi-tchaikovsky-jan') && has('moscow1998', 'midi-rimsky-impromptu'), 'Moscow 1998 is the Russian repertoire');
check(has('mexico1994', 'midi-tarrega-capricho') && has('mexico1994', 'midi-granados-oriental'), 'Mexico 1994 is Spanish guitar');
check(has('houston2001', 'midi-sousa-hands') && has('houston2001', 'midi-starsstripes'), 'Houston 2001 is the American archive');
check(!has('newyork2008', 'midi-blackkey') && !has('newyork1869', 'midi-joplin-magnetic'), 'no Chopin-in-2008 or 1917-rag-in-1869 regression');

console.log(fails.length ? `FAILURES: ${JSON.stringify(fails)}` : 'ALL MIDI MATCH CHECKS PASS');
process.exit(fails.length ? 1 : 0);
