#!/usr/bin/env node
/**
 * tools/levelcontract.mjs — the 8× level/data contract, derived from the tree.
 *
 * This gate exists because v0.70 spent a week proving that hardcoded counts
 * (16 eras, 912 sessions, 25 MIDI) outlive their release. Every number below
 * comes from the module that owns it; a stale constant fails here.
 *
 *   21 eras × 57 grammars = 1,197 sessions
 *   18 enemy rigs × 8 houses = 144 enemy identities
 *    9 cast roles × 8 looks = 72 people
 *    8 prop themes × 4 parts = 32 props
 *  128 street plans × 8 mutators = 1,024 logical plans per era
 *    8 conditions, three drawn per session
 *
 * No browser, no writes. Run after any data-table merge.
 */
import { STAGES } from '../live/js/data/markets.js';
import { MODES } from '../live/js/data/campaign.js';
import { CLIENTS } from '../live/js/data/npcs.js';
import { UNITS } from '../live/js/data/subunits.js';
import { CURIOS } from '../live/js/data/curios.js';
import { CUBE_COUNTS, CUBE } from '../live/js/systems/cube.js';
import { STREETS, streetPlanForVariant } from '../live/js/systems/diversity.js';

let pass = 0, fail = 0;
const check = (ok, name, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' ' + JSON.stringify(detail) : ''}`);
  if (ok) pass++; else fail++;
};

const eras = STAGES.map((s) => s.baseId || s.id);
check(STAGES.length === 21, '21 eras', STAGES.length);
check(new Set(eras).size === 21, 'era ids unique', eras.length);
check(MODES.length === 57, '57 grammars', MODES.length);
check(STAGES.length * MODES.length === 1197, 'deck is 21 × 57 = 1,197', STAGES.length * MODES.length);

check(CUBE_COUNTS.enemies === 144, '144 enemy identities', CUBE_COUNTS.enemies);
check(CUBE_COUNTS.cast === 72, '72 cast identities', CUBE_COUNTS.cast);
check(CUBE_COUNTS.props === 32, '32 props', CUBE_COUNTS.props);
check(CUBE_COUNTS.conditions === 8, '8 condition rows', CUBE_COUNTS.conditions);
check(CUBE.enemyKinds.length === 18 && CUBE.houses.length === 8, '18 rigs × 8 houses', [CUBE.enemyKinds.length, CUBE.houses.length]);
check(CUBE.castRoles.length === 9 && CUBE.castLooks.length === 8, '9 roles × 8 looks', [CUBE.castRoles.length, CUBE.castLooks.length]);
check(CUBE.propThemes.length === 8 && CUBE.propParts.length === 4, '8 themes × 4 parts', [CUBE.propThemes.length, CUBE.propParts.length]);
check(Object.keys(CUBE.themeByStreet).length === 18, '18 street kinds map to a prop theme', Object.keys(CUBE.themeByStreet).length);

for (const era of eras) {
  check(!!STREETS[era], `${era} has a street`, STREETS[era]?.kind);
  check(!!UNITS[era], `${era} has units`, Object.keys(UNITS[era] || {}).length);
  check(!!CURIOS[era], `${era} has a curio`, CURIOS[era]?.name);
  check(CLIENTS.some((c) => c.stage === era), `${era} has a client`);
  const sigs = new Set();
  for (let v = 0; v < 128; v++) for (let m = 0; m < 8; m++) sigs.add(streetPlanForVariant(v, era, m).signature);
  check(sigs.size === 1024, `${era} has 1,024 distinct plans`, sigs.size);
}

const sample = streetPlanForVariant(57, 'houston2001', 7);
check(sample.signature === 'L9P3D0M7', 'plan signature includes the mutator', sample.signature);
check(sample.seed !== streetPlanForVariant(57, 'houston2001', 0).seed, 'mutator reseeds the skyline', sample.seed);

console.log(`LEVELCONTRACT ${pass} passed / ${fail} failed · ${STAGES.length} eras · ${MODES.length} grammars · ${STAGES.length * MODES.length} sessions`);
process.exit(fail ? 1 : 0);
