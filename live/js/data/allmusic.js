/**
 * allmusic.js — the one catalogue the player and the HUD see.
 *
 * The generated DPS catalogue is the streaming side; the generated MIDI set is
 * the public-domain classical side. Both answer to the same concept keys, so a
 * stage can cue either without knowing which engine will play it.
 */
import { MUSIC_CATALOGUE as DPS, MUSIC_CONCEPTS, MUSIC_ROLES } from './music.js';
import { MIDI_TRACKS } from './midi.js';

export const MUSIC_CATALOGUE = [...DPS, ...MIDI_TRACKS];
export { MUSIC_CONCEPTS, MUSIC_ROLES };
