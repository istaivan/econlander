/**
 * live/js/data/props070.js — the near-street prop cube.
 *
 * Eight theme rows and four drawable part rigs. The resolver combines them into
 * 32 logical props (a neon crate, a wharf lamp, a glass sign), so the street
 * gains density without a sprite sheet. Draw the part with the theme's palette:
 * geometry is shared, colour and context are not.
 *
 * Themes map onto existing STREETS `kind` values. `wharf` is the declared
 * fallback, but every 0.70 era must resolve a theme explicitly; the resolver
 * should not silently fall back for the five new eras.
 */

export const PROP_THEMES = [
  { theme: 'wharf', kind: 'wharf', palette: '#8a6f4a', accent: '#c8b090', fallback: true, note: 'Rope, salt, and a crate that has been rained on.' },
  { theme: 'canal', kind: 'canal', palette: '#6f5a3a', accent: '#c8b48a', note: 'Barge cargo and a lamp that doubles as a mooring post.' },
  { theme: 'coffee', kind: 'coffee', palette: '#5a4630', accent: '#c9a86a', note: 'Sacks, a chalkboard, and the price of a seat.' },
  { theme: 'ring', kind: 'ring', palette: '#7a6a4a', accent: '#d8c8a0', note: 'Tram crates and the public furniture of the new boulevard.' },
  { theme: 'neon', kind: 'neon', palette: '#3a1030', accent: '#ff9ac8', note: 'A vending crate, a sign that hums, a lamp with no shade.' },
  { theme: 'plaza', kind: 'plaza', palette: '#6a4a2a', accent: '#e0b070', note: 'Market crates, a bandstand sign, a lamp on a rope.' },
  { theme: 'glass', kind: 'glass', palette: '#203848', accent: '#9fc0e0', note: 'A lobby crate, a directory, a lamp that is mostly reflection.' },
  { theme: 'containers', kind: 'containers', palette: '#4a3a10', accent: '#f0c060', note: 'A container corner, a stencilled sign, a yard light.' },
];

export const PROP_PARTS = [
  { draw: 'crate', w: 14, h: 12, note: 'A box with a stencil: cargo before it is a unit of value.' },
  { draw: 'barrel', w: 10, h: 16, note: 'A coopered cylinder: the oldest liquid balance sheet.' },
  { draw: 'lamp', w: 6, h: 22, note: 'A public light: the smallest municipal good.' },
  { draw: 'sign', w: 18, h: 10, note: 'A board with a price on it: information as infrastructure.' },
];

/**
 * The explicit street-kind -> theme table. All sixteen current STREETS kinds
 * are listed, so the prop resolver never has to fall back for a shipped era.
 * The five v0.70 eras' new street kinds must be added to this table when
 * freebuff's STREETS rows land; the wharf fallback stays a safety net only.
 */
export const THEME_BY_STREET = {
  canal: 'canal',
  coffee: 'coffee',
  bourse: 'ring',
  ring: 'ring',
  tenement: 'containers',
  skyscraper: 'neon',
  bath: 'plaza',
  moon: 'containers',
  neon: 'neon',
  plaza: 'plaza',
  kiosk: 'containers',
  glass: 'glass',
  containers: 'containers',
  harbour: 'wharf',
  wharf: 'wharf',
  fair: 'plaza',
  // v0.70 ancient street kinds (bundles in eras070_ancient.js).
  agora: 'plaza',
  port: 'wharf',
};

/** Resolver contract for systems/cube.js: 8 themes x 4 parts = 32 props. */
export function prop(theme, part) {
  const t = PROP_THEMES.find((p) => p.theme === theme) || PROP_THEMES.find((p) => p.fallback);
  const p = PROP_PARTS.find((x) => x.draw === part);
  if (!t || !p) return null;
  return { ...t, ...p, id: `${t.theme}-${p.draw}` };
}

/** Back-compat alias for the first draft; cube.js uses `prop`. */
export const propFor = prop;
