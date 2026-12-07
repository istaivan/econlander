/**
 * coinplates.js — stable facade over the generated catalog.
 *
 * `coinplates.base.js` is the generator's output (168 sourced plates + the
 * original-era designs). `coinplates070.js` holds the v0.70 house engravings
 * in a separate generated module. Keeping the merge here means rerunning
 * `tools/coinplates.mjs` cannot erase the 0.70 additions; the generator now
 * writes the base file, not this one.
 */
import { CURRENCY_PLATES as CORE_PLATES, MONEY_DESIGNS as CORE_DESIGNS } from './coinplates.base.js';
import { CURRENCY_PLATES_070 } from './coinplates070.js';
import { MONEY_DESIGNS_070 } from './eras070.js';

export const CURRENCY_PLATES = { ...CORE_PLATES, ...CURRENCY_PLATES_070 };
export const MONEY_DESIGNS = { ...CORE_DESIGNS, ...MONEY_DESIGNS_070 };
