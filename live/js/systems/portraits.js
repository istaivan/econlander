/**
 * portraits.js — Famicom-era bit-raster busts, as a *type*, never a likeness.
 *
 * The renderer draws the Salon advisors, the card subjects and the venue
 * plaques. It began as a 20x24 field of rectangles with a four-rectangle face.
 * v0.65 raises it to a 24x30 raster with a real head: brow, sclera and pupil,
 * nose bridge, mouth, jaw shade, hair, ears, spectacles and period headwear,
 * plus a second family of non-human busts for concepts that are animals or
 * institutions rather than people.
 *
 * The house rule still holds. These are generic archetypes assembled from a
 * seeded palette and trait set. No living person's likeness is measured,
 * traced or implied; the name and the idea are set in type beside the plate.
 */
import { COL } from '../core/theme.js';

const HATS = ['ruff', 'wig', 'longwig', 'top', 'bowler', 'cap', 'fur', 'hood'];
const SPECIES = ['human', 'human', 'human', 'human', 'bull', 'bear', 'whale', 'owl', 'serpent', 'crab', 'ghost', 'llama'];
const SKINS = ['#c9a27a', '#b88a62', '#e0b890', '#8a6248', '#d8ae86', '#a87858'];
const HAIRS = ['#2a2018', '#4a3424', '#6a4a2e', '#181418', '#8a7a62', '#3a2a2a'];
const EYES = ['#2a3a4a', '#3a2a1a', '#1a2a24', '#3a2438'];
const COATS = ['#2a343c', '#26303a', '#34302a', '#2a2a34', '#303a32'];

const hash = (s) => {
  let h = 2166136261;
  for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

/** A stable "type" for an advisor: same person always draws the same bust. */
export function advisorSpec(a) {
  return {
    style: HATS[hash(a.id) % HATS.length],
    species: 'human',
    seed: hash(`advisor:${a.id}`),
    accent: a.tint || COL.teal,
    coat: COATS[hash(a.id) % COATS.length],
    skin: SKINS[hash(`${a.id}:skin`) % SKINS.length],
    hair: HAIRS[hash(`${a.id}:hair`) % HAIRS.length],
    eye: EYES[hash(`${a.id}:eye`) % EYES.length],
    glasses: hash(`${a.id}:glasses`) % 5 === 0,
    beard: hash(`${a.id}:beard`) % 4 === 0,
    depict: true,
  };
}

/** A card's bust is its subject, not a person: the concept picks the type.
 *  Human and non-human subjects share one raster grammar, so a bull, a whale
 *  and an economist are drawn to the same pixel standard. */
export function conceptSpec(concept, accent = COL.amber) {
  const h = hash(concept);
  return {
    style: HATS[h % HATS.length],
    species: SPECIES[h % SPECIES.length],
    seed: h,
    accent,
    coat: COATS[h % COATS.length],
    skin: SKINS[h % SKINS.length],
    hair: HAIRS[h % HAIRS.length],
    eye: EYES[h % EYES.length],
    glasses: false,
    beard: h % 7 === 0,
    depict: true,
  };
}

const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const darken = (hex, f = 0.72) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const gg = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `#${((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1)}`;
};
const lighten = (hex, f = 0.3) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * (1 + f)));
  const gg = Math.min(255, Math.round(((n >> 8) & 255) * (1 + f)));
  const b = Math.min(255, Math.round((n & 255) * (1 + f)));
  return `#${((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1)}`;
};

function frame(g, spec) {
  px(g, 0, 0, 24, 30, spec.accent);
  px(g, 1, 1, 22, 28, '#0c1014');
  px(g, 2, 2, 20, 26, '#141a20');
  // A faint vertical edge, so the plate reads as an object rather than a hole.
  px(g, 2, 2, 1, 26, 'rgba(255,255,255,0.06)');
  px(g, 21, 2, 1, 26, 'rgba(0,0,0,0.35)');
}

function hairAndHat(g, spec) {
  const hair = spec.hair;
  // Sideburns and a hairline under whichever hat follows.
  px(g, 7, 6, 2, 3, hair);
  px(g, 15, 6, 2, 3, hair);
  if (spec.glasses) {
    px(g, 8, 10, 3, 1, '#c8b060');
    px(g, 13, 10, 3, 1, '#c8b060');
    px(g, 11, 10, 2, 1, '#c8b060');
    px(g, 8, 9, 1, 1, '#c8b060'); px(g, 13, 9, 1, 1, '#c8b060');
  }
  switch (spec.style) {
    case 'ruff':
      px(g, 4, 2, 16, 4, '#3a3028');
      px(g, 6, 5, 12, 2, '#4a4034');
      px(g, 2, 17, 20, 3, '#d8d4c4');
      px(g, 4, 20, 16, 2, '#b8b4a4');
      break;
    case 'wig':
      px(g, 4, 3, 16, 4, '#e0dcc8');
      px(g, 2, 6, 3, 11, '#d8d4c4');
      px(g, 19, 6, 3, 11, '#d8d4c4');
      px(g, 3, 16, 2, 4, '#c8c4b2');
      break;
    case 'longwig':
      px(g, 4, 2, 16, 4, '#d8d4c4');
      px(g, 2, 5, 3, 14, '#d8d4c4');
      px(g, 19, 5, 3, 14, '#d8d4c4');
      px(g, 4, 6, 2, 6, '#b8b4a2');
      px(g, 18, 6, 2, 6, '#b8b4a2');
      break;
    case 'top':
      px(g, 7, -1, 10, 6, '#14161a');
      px(g, 6, 1, 12, 1, '#2a2e34');
      px(g, 4, 5, 16, 2, '#14161a');
      break;
    case 'bowler':
      px(g, 6, 2, 12, 4, '#14161a');
      px(g, 7, 3, 10, 1, '#2e3238');
      px(g, 4, 5, 16, 2, '#14161a');
      break;
    case 'cap':
      px(g, 5, 2, 14, 4, '#2a2e33');
      px(g, 6, 3, 12, 1, '#3c4248');
      px(g, 15, 5, 7, 2, '#202428');
      break;
    case 'fur':
      px(g, 3, 1, 18, 5, '#4a4238');
      px(g, 4, 2, 16, 2, '#5a5244');
      px(g, 2, 5, 20, 2, '#3a342c');
      break;
    case 'hood':
      px(g, 2, 1, 20, 14, '#22222c');
      px(g, 4, 4, 16, 10, '#181820');
      px(g, 7, 5, 10, 2, '#2e2e3a');
      break;
    default:
      break;
  }
}

function human(g, spec) {
  const skin = spec.skin, shade = darken(skin, 0.76), light = lighten(skin, 0.18);
  // Shoulders and collar.
  px(g, 3, 22, 18, 6, spec.coat);
  px(g, 5, 21, 14, 2, darken(spec.coat, 1.18));
  px(g, 9, 18, 6, 4, skin);
  px(g, 9, 21, 6, 2, shade);
  // Neck, head and ears.
  px(g, 7, 6, 10, 13, skin);
  px(g, 6, 8, 1, 5, shade);
  px(g, 17, 8, 1, 5, shade);
  px(g, 6, 10, 2, 3, skin);
  px(g, 16, 10, 2, 3, skin);
  px(g, 7, 16, 10, 2, shade);
  px(g, 8, 17, 8, 1, darken(skin, 0.62));
  // Hairline and face shading.
  px(g, 7, 6, 10, 2, spec.hair);
  px(g, 8, 8, 1, 1, light);
  px(g, 15, 8, 1, 2, shade);
  // Brows, sclera, pupils. Two pixels of eye is enough to read at 2x.
  px(g, 8, 9, 3, 1, spec.hair);
  px(g, 13, 9, 3, 1, spec.hair);
  px(g, 8, 10, 3, 2, '#e8e0d0');
  px(g, 13, 10, 3, 2, '#e8e0d0');
  px(g, 9, 10, 1, 2, spec.eye);
  px(g, 14, 10, 1, 2, spec.eye);
  px(g, 9, 10, 1, 1, '#f8f4e8');
  px(g, 14, 10, 1, 1, '#f8f4e8');
  // Nose and mouth.
  px(g, 11, 11, 2, 3, shade);
  px(g, 12, 12, 1, 2, darken(skin, 0.6));
  px(g, 10, 15, 4, 1, '#6a3a34');
  px(g, 11, 16, 2, 1, '#4a2a28');
  // A generic beard, never a likeness.
  if (spec.beard) {
    px(g, 8, 14, 8, 2, spec.hair);
    px(g, 9, 16, 6, 2, spec.hair);
    px(g, 10, 18, 4, 1, spec.hair);
  }
  // Collar detail.
  px(g, 9, 22, 6, 1, '#c8c0a8');
  px(g, 11, 23, 2, 4, darken(spec.coat, 0.65));
  hairAndHat(g, spec);
}

function creature(g, spec) {
  const skin = spec.skin, shade = darken(skin, 0.72), light = lighten(skin, 0.2);
  const eye = spec.eye;
  switch (spec.species) {
    case 'bull': {
      px(g, 4, 22, 16, 6, spec.coat);
      px(g, 6, 8, 12, 14, skin);
      px(g, 7, 19, 10, 4, light);
      px(g, 8, 21, 2, 2, shade); px(g, 14, 21, 2, 2, shade);
      px(g, 8, 12, 3, 2, '#e8e0d0'); px(g, 13, 12, 3, 2, '#e8e0d0');
      px(g, 9, 12, 1, 2, eye); px(g, 14, 12, 1, 2, eye);
      px(g, 5, 8, 2, 3, '#d8d0b8'); px(g, 17, 8, 2, 3, '#d8d0b8');
      px(g, 3, 7, 3, 2, '#e8e0c8'); px(g, 18, 7, 3, 2, '#e8e0c8');
      px(g, 7, 9, 1, 4, shade); px(g, 16, 9, 1, 4, shade);
      px(g, 10, 17, 4, 1, '#6a4a3a');
      break;
    }
    case 'bear': {
      px(g, 3, 22, 18, 6, spec.coat);
      px(g, 5, 7, 14, 15, skin);
      px(g, 4, 5, 5, 5, skin); px(g, 15, 5, 5, 5, skin);
      px(g, 5, 6, 3, 3, shade); px(g, 16, 6, 3, 3, shade);
      px(g, 8, 11, 3, 2, '#f0e8d8'); px(g, 13, 11, 3, 2, '#f0e8d8');
      px(g, 9, 11, 1, 2, eye); px(g, 14, 11, 1, 2, eye);
      px(g, 9, 15, 6, 4, light);
      px(g, 11, 15, 2, 2, '#2a2018');
      px(g, 10, 18, 4, 1, '#4a3428');
      break;
    }
    case 'whale': {
      px(g, 2, 20, 20, 8, spec.coat);
      px(g, 4, 9, 16, 12, skin);
      px(g, 6, 11, 12, 8, light);
      px(g, 7, 12, 3, 3, '#e8f0f0');
      px(g, 8, 13, 1, 2, eye);
      px(g, 16, 13, 2, 1, shade);
      px(g, 9, 18, 8, 1, darken(skin, 0.55));
      px(g, 8, 6, 2, 4, '#8fe3d6');
      px(g, 6, 4, 1, 2, '#bff0e8'); px(g, 10, 3, 1, 3, '#bff0e8');
      px(g, 3, 24, 5, 2, darken(spec.coat, 0.7));
      break;
    }
    case 'owl': {
      px(g, 5, 21, 14, 7, spec.coat);
      px(g, 6, 6, 12, 15, skin);
      px(g, 8, 4, 3, 3, skin); px(g, 13, 4, 3, 3, skin);
      px(g, 7, 10, 4, 4, '#f0e8d8'); px(g, 13, 10, 4, 4, '#f0e8d8');
      px(g, 8, 11, 2, 2, eye); px(g, 14, 11, 2, 2, eye);
      px(g, 11, 14, 2, 3, '#d8a24a');
      px(g, 8, 18, 8, 1, shade);
      px(g, 6, 9, 1, 3, light); px(g, 17, 9, 1, 3, light);
      break;
    }
    case 'serpent': {
      px(g, 3, 24, 18, 4, spec.coat);
      px(g, 8, 8, 9, 14, skin);
      px(g, 9, 6, 8, 5, skin);
      px(g, 10, 10, 2, 2, '#f0e8b0'); px(g, 14, 10, 2, 2, '#f0e8b0');
      px(g, 11, 10, 1, 2, '#2a2010'); px(g, 15, 10, 1, 2, '#2a2010');
      px(g, 12, 14, 1, 2, shade);
      px(g, 12, 16, 3, 1, '#8a2a2a');
      px(g, 15, 16, 2, 1, '#8a2a2a');
      px(g, 18, 17, 2, 1, '#8a2a2a'); px(g, 20, 18, 1, 2, '#8a2a2a');
      for (let y = 8; y < 21; y += 4) px(g, 7, y, 2, 1, shade);
      break;
    }
    case 'crab': {
      px(g, 2, 24, 20, 4, spec.coat);
      px(g, 5, 10, 14, 13, skin);
      px(g, 7, 8, 3, 5, skin); px(g, 14, 8, 3, 5, skin);
      px(g, 8, 9, 2, 2, '#f0e8d8'); px(g, 15, 9, 2, 2, '#f0e8d8');
      px(g, 8, 9, 1, 2, '#2a2018'); px(g, 15, 9, 1, 2, '#2a2018');
      px(g, 6, 14, 5, 4, light); px(g, 15, 14, 5, 4, light);
      px(g, 4, 16, 3, 4, skin); px(g, 19, 16, 3, 4, skin);
      px(g, 3, 15, 2, 2, darken(skin, 0.6)); px(g, 20, 15, 2, 2, darken(skin, 0.6));
      px(g, 10, 20, 4, 1, shade);
      break;
    }
    case 'ghost': {
      px(g, 3, 22, 18, 6, spec.coat);
      px(g, 6, 5, 12, 18, '#d8dce8');
      px(g, 7, 23, 2, 3, '#d8dce8'); px(g, 11, 23, 2, 3, '#d8dce8'); px(g, 15, 23, 2, 3, '#d8dce8');
      px(g, 8, 10, 3, 4, '#1a1a24'); px(g, 13, 10, 3, 4, '#1a1a24');
      px(g, 10, 17, 4, 2, '#1a1a24');
      px(g, 7, 7, 2, 2, '#f0f4ff'); px(g, 15, 7, 1, 2, '#b8c0d0');
      break;
    }
    case 'llama': {
      px(g, 4, 24, 16, 4, spec.coat);
      px(g, 7, 12, 8, 13, skin);
      px(g, 9, 6, 5, 8, skin);
      px(g, 8, 4, 2, 4, skin); px(g, 13, 4, 2, 4, skin);
      px(g, 10, 7, 3, 1, shade);
      px(g, 10, 9, 2, 2, '#f0e8d8'); px(g, 10, 9, 1, 2, eye);
      px(g, 12, 12, 2, 2, shade);
      px(g, 10, 14, 2, 1, '#6a4a3a');
      break;
    }
    default:
      human(g, spec);
  }
}

// The plate is authored on the old 24x30 grid, then rendered at 3x and given a
// sub-pixel detail layer. The silhouette stays a Famicom bust; the extra rows
// buy an iris, a nostril, a lip line, jaw shading, hair strands and a stitched
// collar that the 24x30 field physically could not hold.
const DETAIL = 3;

function humanDetail(g, spec) {
  const S = DETAIL;
  const skin = spec.skin, shade = darken(skin, 0.76), deep = darken(skin, 0.58);
  const light = lighten(skin, 0.26);
  const P = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x * S), Math.round(y * S), Math.max(1, Math.round(w * S)), Math.max(1, Math.round(h * S)));
  };
  // Forehead and cheek modelling: one highlight plane, one shadow plane.
  P(8.8, 7.4, 4.2, 0.7, light);
  P(7.4, 12.4, 0.9, 3.2, shade);
  P(15.7, 11.6, 0.8, 4.2, shade);
  P(8.1, 13.6, 0.5, 2.2, deep);
  // Eye sockets, sclera, iris, pupil, catchlight and two lash pixels.
  for (const ex of [8.2, 13.2]) {
    P(ex - 0.2, 9.5, 3.4, 2.4, darken(skin, 0.85));
    P(ex, 10.1, 3.0, 1.8, '#f0e8d8');
    P(ex + 0.9, 10.3, 1.0, 1.3, spec.eye);
    P(ex + 1.2, 10.5, 0.5, 0.8, '#120e0c');
    P(ex + 1.2, 10.4, 0.33, 0.33, '#fffdf4');
    P(ex - 0.1, 9.9, 1.0, 0.33, spec.hair);
    P(ex + 2.1, 10.0, 0.8, 0.33, spec.hair);
  }
  // Nose bridge and nostril; mouth with a lower-lip highlight.
  P(10.9, 11.1, 0.5, 2.0, light);
  P(11.7, 13.0, 0.6, 0.4, deep);
  P(10.0, 14.9, 4.0, 0.5, '#7a4038');
  P(10.2, 15.5, 3.7, 0.5, '#8f4c42');
  P(10.4, 15.4, 1.6, 0.33, '#b06a5a');
  P(8.6, 16.7, 6.8, 0.6, darken(skin, 0.66));
  // Ear interiors and a few hair strands under the hat.
  P(6.4, 11.0, 0.6, 1.4, shade);
  P(17.0, 11.0, 0.6, 1.4, shade);
  P(7.6, 6.4, 0.4, 2.0, spec.hair);
  P(9.4, 6.2, 0.33, 1.6, spec.hair);
  P(14.2, 6.3, 0.4, 1.8, spec.hair);
  // Collar lapels, a stitch line and a button.
  P(8.7, 21.6, 0.5, 4.2, darken(spec.coat, 0.55));
  P(14.8, 21.6, 0.5, 4.2, darken(spec.coat, 0.55));
  P(9.2, 22.1, 5.6, 0.4, lighten(spec.coat, 0.22));
  P(11.8, 23.0, 0.7, 0.7, '#c8b07a');
  if (spec.beard) {
    for (let i = 0; i < 10; i++) P(8.4 + i * 0.65, 16.9 + (i % 3) * 0.34, 0.3, 0.3, darken(spec.hair, 0.85));
  }
}

export function bustTexture(scene, spec, key) {
  if (scene.textures.exists(key)) return key;
  const cv = document.createElement('canvas');
  cv.width = 24 * DETAIL; cv.height = 30 * DETAIL;
  const g = cv.getContext('2d');
  g.save();
  g.scale(DETAIL, DETAIL);
  frame(g, spec);
  if (spec.species && spec.species !== 'human') creature(g, spec);
  else human(g, spec);
  g.restore();
  if (!spec.species || spec.species === 'human') humanDetail(g, spec);
  scene.textures.addCanvas(key, cv);
  return key;
}

/** Place a bust in a scene. The 72x90 plate is drawn at 24/72 of the requested
 *  scale, so existing layouts keep their size while the new detail survives. */
export function bust(scene, x, y, spec, scale = 2, keyHint = 'bust') {
  const key = bustTexture(scene, spec, `${keyHint}_${spec.style}_${spec.species || 'human'}_${spec.seed ?? 0}_d3`);
  const img = scene.add.image(x, y, key).setOrigin(0, 0).setScale(scale * 24 / (24 * DETAIL));
  if (img.texture?.setFilter) img.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return img;
}
