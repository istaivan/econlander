/**
 * live/js/data/enemyvariants070.js — the enemy cube's stored dimensions.
 *
 * v0.70 does not ship 144 enemy objects. It ships eighteen body rigs (one per
 * branch of PlayScene.drawModeEnemy), eight house modifiers, and the 144
 * identity strings that name each cross. `systems/cube.js` resolves
 * `variant(kind, house)` on demand: the body keeps its existing draw switch and
 * physics, while the house supplies a crest, a scale and a palette shift.
 *
 * House order is fixed and is the order of every `VARIANT_NAMES` row:
 *   ash, salt, brass, quill, wire, cinder, tide, crown
 *
 * `basePalette` is an index into the era's four-colour palette (0..3).
 * `paletteShift` is a named rotation the resolver applies to that palette:
 *   grey | pale | gold | violet | teal | red | blue | amber
 * `tic` selects an existing motion family (see TICS). No new physics.
 */

export const ENEMY_KINDS = [
  { kind: 'particle', baseScale: 0.72, basePalette: 1, tic: 'sway', note: 'A struck mote of value: the smallest unit the tape can lose.' },
  { kind: 'fighter', baseScale: 1.0, basePalette: 2, tic: 'charge', note: 'A single-seat claim with a nose and a grudge.' },
  { kind: 'plane', baseScale: 1.0, basePalette: 2, tic: 'bob', note: 'Ground-attack paper: it flies low because the collateral is low.' },
  { kind: 'traffic', baseScale: 1.1, basePalette: 0, tic: 'drift', note: 'The street itself as a hazard: a cab with right of way.' },
  { kind: 'car', baseScale: 1.0, basePalette: 2, tic: 'drift', note: 'A private conveyance with a public liability.' },
  { kind: 'enforcer', baseScale: 1.0, basePalette: 2, tic: 'pursue', note: 'The collection agency: hat, coat, badge, sidearm.' },
  { kind: 'guard', baseScale: 1.0, basePalette: 2, tic: 'sway', note: 'A room guard: shoulders, visor, spear. The vault made flesh.' },
  { kind: 'quanta', baseScale: 0.9, basePalette: 3, tic: 'orbit', note: 'A discrete packet of the tape, indivisible and slightly angry.' },
  { kind: 'pursuer', baseScale: 1.0, basePalette: 2, tic: 'charge', note: 'A roadster that has decided you are the collateral.' },
  { kind: 'auditor', baseScale: 1.0, basePalette: 2, tic: 'jitter', note: 'A square of procedure with a stamp where its eye should be.' },
  { kind: 'crab', baseScale: 1.0, basePalette: 2, tic: 'side', note: 'A side-stepping crustacean of the tide line: hard to price.' },
  { kind: 'raider', baseScale: 1.0, basePalette: 2, tic: 'charge', note: 'A corsair of the order book: fast, thin, and always early.' },
  { kind: 'chopper', baseScale: 1.1, basePalette: 2, tic: 'bob', note: 'A rotor disc and a bad attitude: the only weather in Rotor Wing.' },
  { kind: 'crawler', baseScale: 1.0, basePalette: 2, tic: 'creep', note: 'Three segments, six legs, one claim: the hive floor.' },
  { kind: 'harpy', baseScale: 1.0, basePalette: 2, tic: 'swoop', note: 'A wing, a body, a claw: the old Icarus lineage, still collecting.' },
  { kind: 'tank', baseScale: 1.2, basePalette: 2, tic: 'steady', note: 'A hull and a turret that points at the nearest claim.' },
  { kind: 'air', baseScale: 1.0, basePalette: 2, tic: 'strafe', note: 'Dual Front ground attack: a straight wing and two struts.' },
  { kind: 'drone', baseScale: 1.0, basePalette: 3, tic: 'orbit', note: 'Four rotors, a hub and a hull: the shared field hazard.' },
];

export const ENEMY_HOUSES = [
  { house: 'ash', crest: 'square', paletteShift: 'grey', scale: 0.96, tic: 'drift', note: 'The burned ledger: old losses, patient capital.' },
  { house: 'salt', crest: 'hex', paletteShift: 'pale', scale: 1.02, tic: 'sway', note: 'The caravan house: preserves value by moving it.' },
  { house: 'brass', crest: 'ring', paletteShift: 'gold', scale: 1.04, tic: 'pulse', note: 'The mint house: every claim is stamped and clipped.' },
  { house: 'quill', crest: 'chevron', paletteShift: 'violet', scale: 0.94, tic: 'jitter', note: 'The scrivener house: the paperwork arrives before the money.' },
  { house: 'wire', crest: 'cross', paletteShift: 'teal', scale: 0.98, tic: 'charge', note: 'The telegraph house: the price is old before the ink dries.' },
  { house: 'cinder', crest: 'spark', paletteShift: 'red', scale: 1.06, tic: 'pulse', note: 'The furnace house: it buys what others have finished burning.' },
  { house: 'tide', crest: 'orbit', paletteShift: 'blue', scale: 1.0, tic: 'orbit', note: 'The harbour house: liquidity arrives and leaves on a schedule.' },
  { house: 'crown', crest: 'star', paletteShift: 'amber', scale: 1.08, tic: 'bob', note: 'The sovereign house: the last signature on the note.' },
];

export const HOUSE_ORDER = ['ash', 'salt', 'brass', 'quill', 'wire', 'cinder', 'tide', 'crown'];

/** 18 kinds x 8 houses = 144 identity strings, in HOUSE_ORDER. */
export const VARIANT_NAMES = {
  particle: ['Ash Mote', 'Salt Fleck', 'Brass Spark', 'Quill Dust', 'Wire Seed', 'Cinder Ember', 'Tide Bead', 'Crown Glint'],
  fighter: ['Ash Talon', 'Salt Dart', 'Brass Blade', 'Quill Arrow', 'Wire Bolt', 'Cinder Claw', 'Tide Hook', 'Crown Wing'],
  plane: ['Ash Kite', 'Salt Gull', 'Brass Skiff', 'Quill Courier', 'Wire Glider', 'Cinder Scout', 'Tide Stork', 'Crown Soarer'],
  traffic: ['Ash Cab', 'Salt Tram', 'Brass Dray', 'Quill Wagon', 'Wire Bus', 'Cinder Van', 'Tide Cart', 'Crown Coach'],
  car: ['Ash Roadster', 'Salt Coupe', 'Brass Sedan', 'Quill Hack', 'Wire Runabout', 'Cinder Cruiser', 'Tide Brougham', 'Crown Compact'],
  enforcer: ['Ash Agent', 'Salt Bailiff', 'Brass Deputy', 'Quill Marshal', 'Wire Collector', 'Cinder Inspector', 'Tide Warden', 'Crown Commissioner'],
  guard: ['Ash Sentry', 'Salt Watchman', 'Brass Keeper', 'Quill Guard', 'Wire Patrol', 'Cinder Vigil', 'Tide Custodian', 'Crown Steward'],
  quanta: ['Ash Quanta', 'Salt Packet', 'Brass Photon', 'Quill Quantum', 'Wire Unit', 'Cinder Grain', 'Tide Token', 'Crown Pulse'],
  pursuer: ['Ash Chaser', 'Salt Tracker', 'Brass Hound', 'Quill Shadow', 'Wire Seeker', 'Cinder Hunter', 'Tide Bloodhound', 'Crown Stalker'],
  auditor: ['Ash Auditor', 'Salt Examiner', 'Brass Inspector', 'Quill Reckoner', 'Wire Scrutineer', 'Cinder Reviewer', 'Tide Actuary', 'Crown Assessor'],
  crab: ['Ash Crab', 'Salt Scuttler', 'Brass Pincer', 'Quill Claw', 'Wire Crawdad', 'Cinder Nipper', 'Tide Sidewinder', 'Crown Crustacean'],
  raider: ['Ash Raider', 'Salt Corsair', 'Brass Marauder', 'Quill Privateer', 'Wire Freebooter', 'Cinder Buccaneer', 'Tide Plunderer', 'Crown Rover'],
  chopper: ['Ash Chopper', 'Salt Rotorwing', 'Brass Whirly', 'Quill Gyrocopter', 'Wire Eggbeater', 'Cinder Skycrane', 'Tide Autogiro', 'Crown Dragonfly'],
  crawler: ['Ash Crawler', 'Salt Creep', 'Brass Scuttle', 'Quill Larva', 'Wire Grub', 'Cinder Centipede', 'Tide Millipede', 'Crown Worm'],
  harpy: ['Ash Harpy', 'Salt Siren', 'Brass Fury', 'Quill Vulture', 'Wire Shrike', 'Cinder Banshee', 'Tide Wail', 'Crown Screamer'],
  tank: ['Ash Tank', 'Salt Ironclad', 'Brass Bulwark', 'Quill Bastion', 'Wire Ram', 'Cinder Behemoth', 'Tide Colossus', 'Crown Redoubt'],
  air: ['Ash Airframe', 'Salt Strafer', 'Brass Skyraider', 'Quill Divewing', 'Wire Groundhog', 'Cinder Strafebird', 'Tide Skybreaker', 'Crown Lowflyer'],
  drone: ['Ash Drone', 'Salt Quadrotor', 'Brass Hover', 'Quill Wisp', 'Wire Sentinel', 'Cinder Eye', 'Tide Mosquito', 'Crown Hummer'],
};

export const TICS = ['sway', 'drift', 'jitter', 'charge', 'retreat', 'bob', 'orbit', 'pulse', 'side', 'swoop', 'creep', 'steady', 'strafe', 'pursue'];

/** Name lookup that keeps the resolver honest about house order. */
export function variantName(kind, house) {
  const list = VARIANT_NAMES[kind];
  const i = HOUSE_ORDER.indexOf(house);
  if (!list || i < 0) return null;
  return list[i];
}

/**
 * Resolver contract for systems/cube.js: one logical enemy from 18 × 8.
 * Returns the base rig merged with the house modifier, plus the identity
 * string and a combined scale. `kindNote` keeps the body note readable after
 * the house note takes the `note` slot; no new physics, no new draw switch.
 */
export function variant(kind, house) {
  const base = ENEMY_KINDS.find((k) => k.kind === kind);
  const mod = ENEMY_HOUSES.find((h) => h.house === house);
  if (!base || !mod) return null;
  return {
    ...base,
    ...mod,
    id: `${kind}-${house}`,
    kind,
    house,
    name: VARIANT_NAMES[kind][HOUSE_ORDER.indexOf(house)],
    kindNote: base.note,
    scale: +(base.baseScale * mod.scale).toFixed(3),
  };
}
