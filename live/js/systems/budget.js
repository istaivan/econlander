/**
 * budget.js — the session budget.
 *
 * A session is not only a date window and a grammar: it is an underwriting
 * decision. The client hands over a stake and a floor, the exchange sets a par
 * score and a fee, and the tape's volatility sets the pressure. The budget is
 * the one place those numbers are derived, so the hangar, the HUD, the client
 * verdict and the spawner cannot disagree about what "a good session" means.
 *
 * Everything here is a pure function of the stage. No clock, no Math.random:
 * the same deck seed prints the same 560 budgets, which is what makes a take
 * reproducible and a budget audit meaningful.
 */
import { clientForStage } from '../data/npcs.js';
import { conditionsForStage, conditionTotals, conditionLabel } from './cube.js';

/** Extra par for grammars that take longer to read or land. */
const PAR_BY_MODE = {
  lander: 40,
  moonpatrol: 95,
  scramble: 45,
  sectionz: 35,
  gyruss: 40,
  vanguard: 35,
  zaxxon: 30,
  viewpoint: 30,
  breach: 60,
  facility: 55,
  loop: 65,
  containment: 60,
  dogfight: 50,
  armor: 50,
  seapatrol: 55,
  circuit: 60,
  interceptor: 55,
  rally: 60,
  labyrinth: 60,
  orbitwatch: 55,
  gravitywell: 60,
  intruder: 65,
  aftermath: 70,
  hive: 75,
  vault: 65,
  tower: 70,
  island: 60,
  canalrun: 55,
  crossing: 60,
  tread: 65,
  relief: 60,
  clockwind: 55,
  century84: 60,
  escort: 65,
  dualfront: 60,
  deckbattle: 65,
  rotorwing: 60,
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * sessionBudget(stage) → the numbers for one session.
 *
 * `pressure` is the single difficulty dial: it rises with deck position,
 * volatility and a boss, and is used for spawn cadence and enemy caps. `par`
 * is the score a competent session should clear, used for the par bonus and
 * the HUD. `fee` is paid by the exchange when the session closes, and the
 * client target scales the era's floor across its forty-eight sessions: early
 * sessions ask for less, the last asks for the whole mandate.
 */
export function sessionBudget(stage) {
  const deck = Math.max(1, stage.deck || stage.n || 1);
  const total = Math.max(1, (stage.eraCount || 13) * (stage.sessions || 8));
  const ramp = clamp((deck - 1) / Math.max(1, total - 1), 0, 1);
  const vol = Math.max(0.5, stage.volatility || 1);
  const boss = stage.boss ? 1 : 0;
  const session = stage.session || 1;
  const sessions = stage.sessions || 8;

  const pressure = +(0.92 + ramp * 0.46 + (vol - 1) * 0.15 + boss * 0.12).toFixed(3);
  const par = Math.round((420
    + ramp * 980
    + vol * 150
    + boss * 480
    + (PAR_BY_MODE[stage.mode] || 40)) / 25) * 25;
  const fee = Math.max(4, Math.round(6 + ramp * 12 + vol * 2));

  const client = clientForStage(stage.baseId || stage.id);
  // The era's floor is the last session's target; the earlier sessions ask
  // for a growing share of the gap between the stake and that floor.
  const share = 0.55 + 0.45 * ((session - 1) / Math.max(1, sessions - 1));
  const clientGoal = Math.max(
    Math.round(client.stake + 4),
    Math.round(client.stake + (client.goal - client.stake) * share),
  );

  // Cadences are seconds. A session later in the deck is busier: coins arrive
  // a little faster, commerce a little more often, and the field holds more
  // hazards before the spawner stops.
  const coinEvery = +(1.05 - ramp * 0.22).toFixed(2);
  const commerceEvery = +(8.2 - ramp * 3.0).toFixed(2);
  const conditions = conditionsForStage(stage);
  const condition = conditionTotals(conditions);
  // Conditions own the cap; half-day can legitimately thin the field to ~13.
  // Keep a playable floor rather than clamping the weather back to neutral.
  const enemyCap = Math.max(10, Math.round((18 + ramp * 6) * condition.enemyCap));
  const hazardEvery = {
    lander: 3.2,
    moonpatrol: 1.55,
    containment: 1.35,
    seapatrol: 1.7,
    armor: 2.6,
    dogfight: 2.4,
    loop: 2.5,
    interceptor: 1.6,
    circuit: 2.2,
    rally: 1.9,
    labyrinth: 2.3,
    orbitwatch: 2.0,
    intruder: 2.4,
    aftermath: 2.1,
    hive: 2.5,
    tower: 2.2,
    island: 1.7,
    canalrun: 1.8,
    crossing: 2.0,
    tread: 2.3,
    relief: 2.0,
    clockwind: 1.7,
    century84: 1.6,
    escort: 2.1,
    dualfront: 1.8,
    deckbattle: 2.0,
    rotorwing: 1.7,
  }[stage.mode] || 1.9;

  return {
    deck,
    total,
    ramp: +ramp.toFixed(3),
    pressure,
    hazardEvery,
    enemyCap,
    coinEvery,
    commerceEvery,
    par,
    fee,
    conditions,
    condition,
    conditionLabel: conditionLabel(conditions),
    clientGoal,
    clientStake: client.stake,
    clientFloor: client.goal,
    boss,
    label: `TARGET ${par} · FEE ${fee} XDR · PRESSURE ×${pressure.toFixed(2)}`,
  };
}

/** One line for the hangar and the warp placard. */
export function budgetLine(stage) {
  const b = sessionBudget(stage);
  return `PAR ${b.par} · FEE ${b.fee} XDR · CLIENT FLOOR ${b.clientGoal} XDR · PRESSURE ×${b.pressure.toFixed(2)}`;
}
