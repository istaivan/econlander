/**
 * run.js — the roguelike run: creation, modifier aggregation, purchases.
 *
 * A run is a list of facts (seed, advisor, cards) plus the live resources.
 * Keeping the aggregation here means the play engine never has to know which
 * card caused a number; it reads one merged modifier object.
 */
import { hashString, mulberry32 } from './state.js';
import { ADVISORS, advisorById, clientForStage } from '../data/npcs.js';
import { STAGES } from '../data/markets.js';
import { buildCampaign, campaignLength, nextStageIndex, stageFor, pickWarp } from '../data/campaign.js';
import { CARDS, cardById } from '../data/cards.js';
import { sessionBudget } from '../systems/budget.js';

export function createRun(advisorId, seed = Date.now()) {
  const advisor = advisorById(advisorId);
  const deckSeed = seed >>> 0;
  const run = {
    seed: deckSeed,
    advisor: advisor.id,
    // The deck: 912 sessions, 16 eras x 57, eras in a seeded order. The run owns
    // its own copy so two runs with different seeds do not share an order.
    stages: buildCampaign(deckSeed),
    stageIndex: 0,
    score: 0,
    legScore: 0,
    // Per-leg payout multiplier, moved by dated events and by tax. Reset at the
    // start of every leg; the HUD prints it whenever it is not 1.
    legScoreMult: 1,
    xdr: 0,
    cards: [],
    cleared: [],
    hull: 100,
    fuel: 100,
    shield: 60,
    // Three extra lives at the start, the 1980s arcade convention. Further
    // lives are awarded on a widening points ladder (2,000 then 5,000 then
    // 9,000 ...), so the first one is generous and the late ones are earned.
    lives: 3,
    nextLifeAt: 2000,
    lifeStep: 2000,
    lifeCapReached: false,
    stats: { kills: 0, pickups: 0, deaths: 0, laws: 0, landed: 0, curios: 0 },
    curios: [],
    // Portals earned by rare targets. Each one bypasses the leg's warp charge
    // and is spent when the player actually chooses a destination.
    warpTokens: 0,
    npc: null,
    clientResults: {},
    // Three shared weapon ladders. They persist across every grammar, so a
    // build is a run decision rather than a level's starting kit.
    weapons: { z: 1, x: 1, c: 1 },
    // Secret sigils found in this run, one id per find. The ending reads the
    // percentage; the run save keeps them so a Journey cannot launder them.
    secrets: [],
    // The metroidvania mosaic: one bit per (era, chamber). A hive leg paints
    // the four chambers of its own era; only a run that flies every era ever
    // sees all 16 x 4 cells at once. Persisted with the journey save.
    hiveSeen: {},
    startedAt: Date.now(),
    spent: 0,
    lawThisLeg: 0,
    // Permanent card consequences that outlive the card's own effect object:
    // Hysteresis scars, Creative Destruction's multiplier, Structural Break's
    // pending reroll. Kept on the run so a Journey save cannot forget them.
    hullPenalty: 0,
    hysteresisBonus: 0,
    destroyBonus: 0,
    rerollPending: 0,
  };
  syncClient(run);
  return run;
}

/** Legacy helper kept for the board copy: a run is complete when the whole
 *  912-session deck is cleared. */
export function runIsWon(run) {
  return !!run && (run.cleared?.length || 0) >= campaignLength(run);
}

/** Refresh the client envelope for the current session.
 *
 * The client belongs to the ERA, not the session: all fifty-seven sessions of a
 * block are the same person's separate mandates, so the name and calling never
 * change mid-block while the portfolio is re-staked for each session. */
export function syncClient(run) {
  const stage = stageFor(run);
  const client = clientForStage(stage.baseId || stage.id);
  // The goal belongs to the session, not the era: fifty-seven sessions cannot all
  // ask for the same end-of-era floor from a stake that is re-staked each
  // time. The budget scales the era's floor across its block.
  const budget = sessionBudget(stage);
  run.npc = {
    id: client.id,
    name: client.name,
    monogram: client.monogram,
    tint: client.tint,
    stake: client.stake,
    goal: budget.clientGoal,
    floor: client.goal,
    portfolio: client.stake,
    won: false,
    lost: false,
    era: stage.baseId || stage.id,
    session: stage.session || 1,
  };
}

/** Move to a specific session, or to the next unplayed one. */
export function goToStage(run, index) {
  if (!Number.isInteger(index) || index < 0 || index >= campaignLength(run)) return false;
  run.stageIndex = index;
  syncClient(run);
  return true;
}

/** Advance to the next unplayed session. Returns false when the deck is done. */
export function advanceStage(run) {
  const next = nextStageIndex(run);
  if (next < 0) return false;
  return goToStage(run, next);
}

/** Pick and enter a warp destination. Returns { index, stage } or null. */
export function enterWarp(run) {
  const target = pickWarp(run, run.cleared.length);
  if (target < 0) return null;
  const stage = run.stages[target];
  run.stageIndex = target;
  syncClient(run);
  return { index: target, stage };
}

/**
 * Merge every source of modifiers into one object. Card effects are additive
 * except the multipliers, which are multiplicative so two "20% cheaper" cards
 * do not become a free game by arithmetic accident.
 */
export function modifiers(run) {
  const m = {
    hullMax: 0, shieldMax: 0, shieldRegen: 0, fuelMax: 0, fuelBurn: 1, thrust: 1,
    gravity: 1, fireRate: 1, damage: 1, bulletSpeed: 1, spread: 0, magnet: 60,
    pickupMult: 1, scoreMult: 1, tax: 0, cardCost: 1, lives: 0, drones: 0,
    slowMo: 1, phase: 0.7, par: 0, parAtPar: false, interest: 0, volScore: 0, crit: 0.08,
    armor: 0, rear: false, stealthShots: false, enemyAim: 1, deathBlast: 0,
    rampage: 0, put: 0, lastResort: false, qe: false, guidance: false,
    splitCoins: false, arbitrage: false, tobin: false, carryRisk: 0,
    capture: false, commit: false, sdr: 0, multiplier: 0, overhang: false,
    covenant: false, moralHazard: false, forecast: false, npcShield: 0,
    edgePenalty: 0, deathPenalty: 0.5, hysteresis: false, convertScore: 0,
    reroll: 0, destroyFor: 0, contrarian: false, reflexivity: false,
    incentive: false, efficient: false, narrative: false, minsky: false,
    effectiveDemand: false, knowledge: false, commons: false, capability: false,
    momentum: false, volCap: 99, eventFuel: 1, cardDiscount: 0, sdrFlat: 0,
    // Syndicate options: side-ship escorts are a run-wide underwriting
    // commitment. The count and hull are read by Play when a leg is built; a
    // destroyed escort is gone for that leg and reconstituted at the next one.
    escort: 0, escortHp: 0, escortFire: 1, escortScreen: 0,
  };

  const apply = (effect = {}) => {
    for (const [k, v] of Object.entries(effect)) {
      if (k === 'cardCost' || k === 'fireRate' || k === 'fuelBurn' || k === 'thrust' ||
          k === 'gravity' || k === 'pickupMult' || k === 'damageTaken' || k === 'spawnSlow' ||
          k === 'escortFire') {
        // Multiplicative keys multiply; "damage taken" is inverted armour so a
        // card can say 1.2 and mean "you take 20% more".
        m[k] = (m[k] ?? 1) * v;
      } else if (k === 'scoreMult' || k === 'volScore' || k === 'multiplier') {
        m[k] += v;
      } else if (typeof v === 'number') {
        m[k] = (m[k] || 0) + v;
      } else {
        m[k] = v;
      }
    }
  };

  for (const id of run.cards) apply(cardById(id)?.effect);
  apply(advisorById(run.advisor).effect);

  // Derived resources. Hysteresis permanently costs max hull; Creative
  // Destruction and Hysteresis both add a permanent score multiplier. Both
  // live on the run because their card has already left the hand.
  m.hullMax = (100 + m.hullMax) * Math.max(0.4, 1 - (run.hullPenalty || 0));
  m.hullMax = Math.max(40, m.hullMax);
  m.shieldMax = 60 + m.shieldMax;
  m.fuelMax = 100 + m.fuelMax;
  m.damageTaken = m.damageTaken || 1;
  m.armor = Math.min(0.75, m.armor);
  m.cardCost = Math.max(0.35, m.cardCost * (1 - m.cardDiscount));
  m.scoreMult = Math.max(0.1, m.scoreMult + (run.destroyBonus || 0) + (run.hysteresisBonus || 0));
  return m;
}

export function cardPrice(run, card) {
  const m = modifiers(run);
  return Math.max(1, Math.round((card.cost || 2) * m.cardCost));
}

export function canBuy(run, card) {
  const price = cardPrice(run, card);
  return run.cards.length < 18 && run.xdr >= price && !run.cards.includes(card.id);
}

export function buyCard(run, card) {
  const price = cardPrice(run, card);
  if (run.xdr < price) return false;
  run.xdr -= price;
  run.spent += price;
  run.cards.push(card.id);
  return true;
}

/** Seeded draft: three cards the run has not taken yet, weighted by rarity.
 *  Shiller's narrative advisor does not add a fourth column to the screen; it
 *  makes the rare and epic ideas genuinely more likely to be offered. */
export function draftCards(run, n = 3) {
  const rng = mulberry32(hashString(run.seed + ':draft:' + run.stageIndex + ':' + run.cards.length));
  const pool = CARDS.filter((c) => !run.cards.includes(c.id));
  const narrative = modifiers(run).narrative;
  const weight = { common: 6, rare: narrative ? 4.6 : 3, epic: narrative ? 2.4 : 1.2 };
  const out = [];
  while (out.length < n && pool.length) {
    const total = pool.reduce((s, c) => s + (weight[c.rarity] || 1), 0);
    let r = rng() * total;
    let pick = pool[0];
    for (const c of pool) {
      r -= weight[c.rarity] || 1;
      if (r <= 0) { pick = c; break; }
    }
    out.push(pick);
    pool.splice(pool.indexOf(pick), 1);
  }
  return out;
}

/** The three advisors offered at the start, seeded off the clock so a new
 *  run can differ, but stable while the hangar is open. */
export function advisorChoices(seed) {
  const rng = mulberry32(seed >>> 0);
  const pool = [...ADVISORS];
  const out = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  }
  return out;
}

/** Score is banked in XDR at purchasing-power parity, per the currency weight.
 *  A pengő is not a dollar, and the game refuses to pretend otherwise. */
export function bankNominal(run, nominal, power, m) {
  // Indexation / dollarisation replace a worthless unit of account with a real
  // one. The pickup then pays a flat real amount instead of nominal × power,
  // which is the whole point of the card in Budapest and the whole waste of it
  // in Amsterdam.
  const real = m.parAtPar
    ? 2.5 * m.pickupMult * (1 + m.sdr)
    : nominal * Math.max(0, power) * m.pickupMult * (1 + m.sdr);
  run.xdr += real;
  run.score += real * (1 + m.scoreMult) * (run.legScoreMult ?? 1);
  if (run.npc) run.npc.portfolio += real * (1 + m.npcShield);
  return real;
}

export function totalScore(run) {
  return Math.round(run.score);
}
