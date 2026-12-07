/**
 * doctrine.js — THEORY KARMA.
 *
 * A run is not only a list of mechanical bonuses; it is an argument. Every
 * card cites a concept, and every concept belongs to one of four schools. The
 * aggregate of those choices, weighted so early picks keep a thumb on the
 * scale, is the run's Theory Karma: a continuous alignment that pays a score
 * dividend, colours the hazards that come looking for you, changes what the
 * tape does around you, and opens one hidden counter-thesis side quest.
 *
 * Crucially, karma never narrows the draft. `draftCards()` does not read it;
 * every card remains equally available. It tailors the *experience* — enemies,
 * weather, weapon matchups — not the offer.
 *
 * The four schools are deliberately broad traditions, not party politics:
 *
 *   MARKET   price discovery, liquidity, arbitrage, efficient markets
 *   CREDIT   leverage, collateral, convexity, the credit cycle
 *   STATE    rules, central banks, fiscal capacity, regulation
 *   COMMONS  real economy, public goods, capabilities, distribution
 *
  * The names are the game's; the ideas are cited in CONCEPTS and CARDS.
 */
import { DEEP_QUESTIONS } from './karma072.js';

export const SCHOOLS = {
  market: {
    id: 'market', name: 'THE MARKET', short: 'MARKET', color: '#8fb8ff',
    weapon: 'x', opposite: 'state',
    premise: 'Prices aggregate dispersed knowledge; the ledger clears if you let it.',
    corollary: 'Liquidity is a public good until the moment you need it.',
    quote: '“The market can stay irrational longer than you can stay solvent.”',
    weather: 'EFFICIENT TAPE', weatherNote: 'coin flow +15%, but hazards quote tighter',
  },
  credit: {
    id: 'credit', name: 'THE CREDIT CYCLE', short: 'CREDIT', color: '#ff7ab8',
    weapon: 'z', opposite: 'commons',
    premise: 'Credit is a claim on the future; leverage is how the future is brought forward.',
    corollary: 'Stability breeds fragility. The hedge is convexity, not courage.',
    quote: '“The boom is the bust, financed.”',
    weather: 'LEVERED TAPE', weatherNote: 'pickups pay more; pressure and volatility rise',
  },
  state: {
    id: 'state', name: 'THE STATE', short: 'STATE', color: '#ffd27a',
    weapon: 'space', opposite: 'market',
    premise: 'Rules, collateral and a lender of last resort are technologies, not decorations.',
    corollary: 'A credible rule is worth more than a discretionary rescue.',
    quote: '“The state is the only counterparty that can print its own answer.”',
    weather: 'CHARTERED TAPE', weatherNote: 'hazards arrive slower; law is in the air',
  },
  commons: {
    id: 'commons', name: 'THE COMMONS', short: 'COMMONS', color: '#60e0a0',
    weapon: 'c', opposite: 'credit',
    premise: 'Output, capability and distribution are real; finance is a claim on them.',
    corollary: 'An economy that cannot reproduce its people has no residual to securitise.',
    quote: '“The market is a means. The household is the end.”',
    weather: 'REPRODUCTIVE TAPE', weatherNote: 'shield recovers slowly; pickups feed the client',
  },
};

export const SCHOOL_IDS = Object.keys(SCHOOLS);

/** One primary school per concept the cards actually cite. */
export const CONCEPT_SCHOOL = {
  liquidity: 'market', arbitrage: 'market', counterparty: 'market', repo: 'market',
  var: 'market', volatility: 'market', gold: 'market', velocity: 'market',
  triffin: 'market', dollarization: 'market', derivatives: 'credit',
  leverage: 'credit', credit: 'credit', convexity: 'credit', carry: 'credit',
  debt_overhang: 'credit', bank_run: 'credit', moral: 'credit', centralbank: 'state',
  institutions: 'state', regulation: 'state', regulatory_capture: 'state',
  time_inconsistency: 'state', fiscal: 'state', sovereign: 'state',
  seigniorage: 'state', hyperinflation: 'state', trade: 'commons',
  comparative: 'commons', externality: 'commons', public_goods: 'commons',
  inequality: 'commons', schumpeter: 'commons', solow: 'commons', okun: 'commons',
  lucas: 'commons',
  // v0.65 philosophy & adjacent disciplines. The school is the card's
  // argumentative home, not a party label; the Ledger entry carries the
  // definition and the card carries the consequence.
  fact_value: 'state', positive_normative: 'market', rationality: 'market',
  uncertainty: 'credit', justice: 'commons', liberty: 'commons',
  exploitation: 'commons', alienation: 'commons', commodification: 'commons',
  utilitarianism: 'commons', virtue_ethics: 'commons', care_ethics: 'commons',
  money_ontology: 'state', time_discount: 'credit', moral_limits: 'commons',
  economic_sociology: 'commons', performativity: 'market', gift: 'commons',
  moral_economy: 'commons', prospect_theory: 'market', behavioral_bias: 'credit',
  law_econ: 'state', constitutional_pol: 'state', cliometrics: 'market',
  archaeology_debt: 'credit', complexity: 'market', ecological_econ: 'commons',
  degrowth: 'commons', feminist_econ: 'commons', neuroeconomics: 'market',
};

/** Per-school hazard quirk. These are mechanical, not cosmetic. */
export const QUIRKS = {
  market: {
    name: 'ARBITRAGEUR', mark: '◇',
    note: 'quotes a tighter spread: faster, worth more, drops an extra claim',
  },
  credit: {
    name: 'LEVERAGED POSITION', mark: '△',
    note: 'takes an extra hit and detonates when it breaks',
  },
  state: {
    name: 'AUDITOR', mark: '⌗',
    note: 'its shot taxes the bank, not the hull',
  },
  commons: {
    name: 'MUTUAL', mark: '○',
    note: 'shields nearby hazards; breaking it returns shield to you',
  },
};

/** The weapon that belongs to each school, for the matchup table. */
export const WEAPON_SCHOOL = { z: 'credit', x: 'market', c: 'commons', space: 'state' };

export const KARMA_RELIEF = 0.92;
// A late card never decays below this share of an early one. Without the floor
// a forty-card run made its last dozen decisions nearly weightless, so the deck
// could no longer argue with a doctrine it had settled in the opening block.
// The floor is a floor, not a reset: the first pick still weighs more than
// three late ones.
export const KARMA_LATE_FLOOR = 0.3;
export const KARMA_MIN_CARDS = 3;

/** The age weight of a card at pick index `i`. Exported so the gate can prove
 *  both the decay and the floor rather than restating them. */
export function karmaWeight(i) {
  return Math.max(Math.pow(KARMA_RELIEF, i), KARMA_LATE_FLOOR);
}

/**
 * THE INTAKE — the opening battery, in the lineage of Ultima's virtues and
 * Dragon Quest III's personality questions, with the finance department in
 * the room. Eight situations, two answers each. Every answer seeds one school;
 * the answers are weighted like early card picks, so the intake is sticky but
 * never deterministic: the draft can still argue with it.
 *
 * The replies are shown immediately, one line each, the way those games did.
 */
export const INTAKE = [
  { q: 'The exchange halts mid-session. Your first move?',
    a: { text: 'Let it reopen and find a price. A halted market is a rumour.', school: 'market', reply: 'You trust the clearing price before the committee.' },
    b: { text: 'Close it and audit the book. A price found in a panic is a lie.', school: 'state', reply: 'You would rather know the balance sheet than the quote.' } },
  { q: 'A new instrument promises to spread risk across the street.',
    a: { text: 'Buy the convexity. Someone has to hold the tail.', school: 'credit', reply: 'You take the other side and call it a service.' },
    b: { text: 'Ask who bears the real loss when the music stops.', school: 'commons', reply: 'You look through the claim to the household behind it.' } },
  { q: 'The mill closes. The town has one employer and no buyer.',
    a: { text: 'Retrain the town. Capital can move; people cannot, at zero cost.', school: 'commons', reply: 'You count the adjustment cost that the model left out.' },
    b: { text: 'Let capital reallocate. The next employer is already bidding.', school: 'market', reply: 'You trust the redeployment more than the rescue.' } },
  { q: 'Inflation prints 20% for a second year.',
    a: { text: 'Index wages and tax the gain. The unit is a public promise.', school: 'state', reply: 'You treat the currency as a charter, not a variable.' },
    b: { text: 'Hedge into real assets. The unit is a claim that can be repriced.', school: 'credit', reply: 'You protect the balance sheet first and ask about legitimacy later.' } },
  { q: 'A neighbour cannot repay a loan you both know is unpayable.',
    a: { text: 'Restructure the claim. Preserve the relationship and the collateral.', school: 'credit', reply: 'You price the workout, not the morality play.' },
    b: { text: 'Forgive it and rebuild their capacity to borrow again.', school: 'commons', reply: 'You treat solvency as a capability, not a verdict.' } },
  { q: 'A trust offers cheap prices and owns the only road.',
    a: { text: 'Accept the efficiency. The monopoly rent is the price of scale.', school: 'market', reply: 'You take the consumer surplus and ignore the queue behind it.' },
    b: { text: 'Regulate the rent. A private toll on a public road is a tax.', school: 'state', reply: 'You separate the scale from the licence to charge for it.' } },
  { q: 'Land in the capital is scarce and the rent is capitalised into prices.',
    a: { text: 'Tax the land value. The rent is social; the building is private.', school: 'commons', reply: 'You go after the unearned increment, not the builder.' },
    b: { text: 'Securitise the rent. A stable cash flow wants a holder.', school: 'credit', reply: 'You give the rent a ticker and a duration.' } },
  { q: 'The crisis crosses borders overnight.',
    a: { text: 'Coordinate a fiscal response. The balance sheet of last resort is public.', school: 'state', reply: 'You reach for the only counterparty that can print the answer.' },
    b: { text: 'Let exchange rates adjust. A fixed promise is the transmission channel.', school: 'market', reply: 'You let the price system do the negotiating.' } },
];

/**
 * THE BETWEEN-SESSION QUESTIONS — sixteen more situations, so the total pool
 * is twenty-four (three times the opening battery) while the opener itself
 * stays at eight. A Hangar visit after a cleared leg draws 0–3 of these, and
 * most visits draw none. They use the same two-answer grammar and seed the
 * same four schools at half an early card: enough to argue, not enough to
 * overwrite the opening interview.
 */
export const MIDRUN_QUESTIONS = [
  { id: 'mid-repo', q: 'A dealer needs overnight cash and has only bonds to pledge.',
    a: { text: 'Lend against the bonds at a haircut. Collateral is a price, not a promise.', school: 'credit', reply: 'You name the haircut before the loan.' },
    b: { text: 'Let the desk fail. The market should price its own liquidity.', school: 'market', reply: 'You let the repo desk find its own bid.' } },
  { id: 'mid-audit', q: 'A bank\u2019s auditor asks for the model behind the model.',
    a: { text: 'Publish the validation. A rule that cannot be read is not a rule.', school: 'state', reply: 'You make the model legible before it is believed.' },
    b: { text: 'Keep the model proprietary. The edge is the opacity.', school: 'market', reply: 'You sell the black box and the fee.' } },
  { id: 'mid-commons', q: 'A port\u2019s dredging is paid by the ships that use it.',
    a: { text: 'Charge the users. The channel is shared infrastructure.', school: 'commons', reply: 'You price the commons without privatising the water.' },
    b: { text: 'Let the largest carrier pay and own the berth.', school: 'credit', reply: 'You give the deepest pocket the claim.' } },
  { id: 'mid-rollover', q: 'A sovereign cannot roll its short paper.',
    a: { text: 'Restructure with the creditors. A default is a negotiation, not an event.', school: 'credit', reply: 'You stretch the maturity and call it a deal.' },
    b: { text: 'Guarantee the roll with the central bank.', school: 'state', reply: 'You put the public balance sheet behind the paper.' } },
  { id: 'mid-rent', q: 'A city\u2019s rents rise faster than its wages.',
    a: { text: 'Build public housing. Shelter is not a yield.', school: 'commons', reply: 'You take the rent out of the return.' },
    b: { text: 'Let supply respond. The price is the invitation.', school: 'market', reply: 'You trust the rent to call more rooms into being.' } },
  { id: 'mid-index', q: 'A fund promises to beat an index it also sells.',
    a: { text: 'Disclose the conflict. The client owns the comparison.', school: 'state', reply: 'You make the benchmark a public fact.' },
    b: { text: 'Sell the index and the alpha separately.', school: 'market', reply: 'You let the buyer choose which product to believe.' } },
  { id: 'mid-insurance', q: 'A coastal insurer cannot renew a town\u2019s policies.',
    a: { text: 'Pool the risk across the region.', school: 'commons', reply: 'You spread the water over more roofs.' },
    b: { text: 'Re-price the flood. The town is a short option.', school: 'market', reply: 'You mark the town to the tide.' } },
  { id: 'mid-bankrun', q: 'Depositors queue before the doors open.',
    a: { text: 'Guarantee the deposits. A run is a coordination failure.', school: 'state', reply: 'You stop the queue with a promise.' },
    b: { text: 'Let the first depositors be paid first.', school: 'credit', reply: 'You honour the claim in the order it arrived.' } },
  { id: 'mid-patent', q: 'A drug is priced beyond the patients who need it.',
    a: { text: 'License it compulsorily. The formula is not the disease.', school: 'commons', reply: 'You put the recipe above the rent.' },
    b: { text: 'Buy the patent and release it.', school: 'state', reply: 'You pay once for the public good.' } },
  { id: 'mid-tax', q: 'A multinational books its profit in an empty office.',
    a: { text: 'Tax where the work happens.', school: 'state', reply: 'You follow the payroll, not the postbox.' },
    b: { text: 'Let the jurisdictions compete for the rate.', school: 'market', reply: 'You let the tax base choose its address.' } },
  { id: 'mid-collateral', q: 'A margin call arrives on a position that cannot be sold today.',
    a: { text: 'Accept the illiquid asset at a discount.', school: 'credit', reply: 'You lend against the thing the market will not bid.' },
    b: { text: 'Force the sale into the close.', school: 'market', reply: 'You let the close discover the price.' } },
  { id: 'mid-utility', q: 'A private utility owns the only bridge into a town.',
    a: { text: 'Regulate the toll as a public road.', school: 'state', reply: 'You separate the bridge from the licence to charge.' },
    b: { text: 'Build a second bridge with the town\u2019s credit.', school: 'commons', reply: 'You make the crossing a common claim.' } },
  { id: 'mid-pension', q: 'A pension fund is short of its promised return.',
    a: { text: 'Raise contributions. The promise is the liability.', school: 'state', reply: 'You pay the promise forward.' },
    b: { text: 'Take more risk. The shortfall is a duration problem.', school: 'credit', reply: 'You reach for return with someone else\u2019s retirement.' } },
  { id: 'mid-currency', q: 'A small economy is dollarising its savings.',
    a: { text: 'Defend the local unit with reserves.', school: 'state', reply: 'You spend the reserve to keep the name.' },
    b: { text: 'Let the people choose the unit.', school: 'market', reply: 'You let the wallet vote.' } },
  { id: 'mid-commons2', q: 'A fishery is collapsing and the permits are tradeable.',
    a: { text: 'Cut the total catch. The stock is the principal.', school: 'commons', reply: 'You treat the fish as capital, not income.' },
    b: { text: 'Buy back the permits and retire them.', school: 'state', reply: 'You pay the fleet to stop.' } },
  { id: 'mid-ledger', q: 'A settlement ledger is private and the members cannot audit it.',
    a: { text: 'Open the ledger to members. Trust is a read permission.', school: 'commons', reply: 'You make the book a commons.' },
    b: { text: 'Keep it private and insure the counterparty.', school: 'credit', reply: 'You sell assurance instead of visibility.' } },

  // ── Philosophy & adjacent disciplines ──────────────────────────────────
  // Twelve more situations, so the mid-run pool is thirty-six. They ask the
  // questions the second wing of the Ledger asks: what counts, who decides,
  // and what a model does to the world it describes.
  { id: 'mid-factvalue', q: 'A bridge is safe enough on average but one district bears the risk.',
    a: { text: 'Report the distribution, not just the average.', school: 'commons', reply: 'You make the value premise visible in the table.' },
    b: { text: 'Build to the average and compensate the district.', school: 'market', reply: 'You price the harm and call the sum efficient.' } },
  { id: 'mid-justice', q: 'An inheritance tax would fund a school in the poorest district.',
    a: { text: 'Tax the transfer. The starting line is the policy.', school: 'commons', reply: 'You choose the rule from behind the veil.' },
    b: { text: 'Leave the estate. The family already paid tax on it.', school: 'market', reply: 'You honour the existing claim and the history behind it.' } },
  { id: 'mid-uncertainty', q: 'A new technology has no historical distribution of returns.',
    a: { text: 'Fund a portfolio of experiments. You cannot price the tail.', school: 'credit', reply: 'You buy optionality instead of a forecast.' },
    b: { text: 'Wait for a track record. Uncertainty is not a licence.', school: 'state', reply: 'You demand evidence before the public balance sheet moves.' } },
  { id: 'mid-gift', q: 'A merchant offers the town a festival with no contract attached.',
    a: { text: 'Accept it and record the obligation. The gift is a relation.', school: 'commons', reply: 'You keep the reciprocity visible.' },
    b: { text: 'Refuse it. An unpriced gift is a future claim.', school: 'market', reply: 'You prefer the clean price to the open favour.' } },
  { id: 'mid-care', q: 'A childcare subsidy is proposed as infrastructure.',
    a: { text: 'Fund the care. It is the base the wage economy stands on.', school: 'commons', reply: 'You count the work that the national accounts omit.' },
    b: { text: 'Means-test it. Target the transfer to the poorest households.', school: 'state', reply: 'You make the floor explicit and fiscal.' } },
  { id: 'mid-ecological', q: 'A river must serve a factory, a farm and a town.',
    a: { text: 'Set a catchment cap and allocate rights under it.', school: 'commons', reply: 'You treat the river as capital, not income.' },
    b: { text: 'Auction the water. The highest bidder reveals the value.', school: 'market', reply: 'You let the price discover what the river is worth.' } },
  { id: 'mid-future', q: 'A rail line pays back in eighty years.',
    a: { text: 'Use a near-zero social discount rate.', school: 'state', reply: 'You weight the future nearly as heavily as the present.' },
    b: { text: 'Use the market rate. Capital has an opportunity cost.', school: 'credit', reply: 'You make the future compete with the present for capital.' } },
  { id: 'mid-performative', q: 'A risk model is about to become the regulatory standard.',
    a: { text: 'Stress the model before it formats the market.', school: 'state', reply: 'You test the engine before it becomes the camera.' },
    b: { text: 'Let the market adopt it. The model will be priced.', school: 'market', reply: 'You let the model earn its authority in the book.' } },
  { id: 'mid-moral', q: 'A funeral home raises prices during a heat wave.',
    a: { text: 'Cap the price. Grief is not a demand curve.', school: 'commons', reply: 'You name a good that the market must not fully price.' },
    b: { text: 'Let it clear. The heat wave is a temporary scarcity.', school: 'market', reply: 'You trust the price to call more capacity into being.' } },
  { id: 'mid-liberty', q: 'A platform can suspend a seller without a hearing.',
    a: { text: 'Require due process. Non-domination is a rule, not a courtesy.', school: 'state', reply: 'You constrain the private power to exclude.' },
    b: { text: 'Let the seller move. Exit is the discipline.', school: 'market', reply: 'You trust competition to punish the arbitrary ban.' } },
  { id: 'mid-exploit', q: 'A garment factory pays the local wage and the workers organize.',
    a: { text: 'Recognise the union. Bargaining power is the missing asset.', school: 'commons', reply: 'You redistribute the voice, not just the wage.' },
    b: { text: 'Let the labour market clear. The wage is the local alternative.', school: 'credit', reply: 'You price the outside option and the risk.' } },
  { id: 'mid-complex', q: 'A congestion charge clears the roads and displaces traffic to poor streets.',
    a: { text: 'Model the network, not the average driver.', school: 'state', reply: 'You treat the city as a complex system with feedback.' },
    b: { text: 'Expand the charge until the displacement prices itself.', school: 'market', reply: 'You let the externality follow the traffic.' } },
];

/** The complete pool: 8 intake + 28 mid-run + 36 deep = 72 questions. */
export const KARMA_QUESTIONS = [...INTAKE, ...MIDRUN_QUESTIONS, ...DEEP_QUESTIONS];

/** Seed scores from the intake; each answer is worth 0.9 of an early card. */
export function intakeScores(answers = []) {
  const out = { market: 0, credit: 0, state: 0, commons: 0 };
  for (const school of answers) if (out[school] != null) out[school] += 1;
  return out;
}

/**
 * Derive the run's alignment from its cards.
 *
 * The weight of a pick decays with age, but only slowly (`KARMA_RELIEF`), so
 * a doctrine established early is sticky: five late cards against a settled
 * run move the shares, they do not erase the argument. The result is a pure
 * function of `run.cards`, so a Journey save carries it without a new field.
 */
export function karmaState(run) {
  const cards = run?.cards || [];
  const seed = run?.karmaSeed || {};
  const seedCount = Object.values(seed).reduce((a, b) => a + (b || 0), 0);
  const raw = { market: 0.05, credit: 0.05, state: 0.05, commons: 0.05 };
  for (const id of SCHOOL_IDS) raw[id] += (seed[id] || 0) * 0.9;
  const n = cards.length;
  const denom = n + Math.min(3, seedCount * 0.5);
  for (let i = 0; i < n; i++) {
    const id = cards[i];
    const concept = conceptOf(id);
    const school = CONCEPT_SCHOOL[concept] || 'market';
    // Early picks keep the larger weight: the school you chose when the run
    // had no history is the one that sticks. Later cards still move the
    // shares, which is what makes the alignment continuous rather than a
    // one-time character class.
    const weight = karmaWeight(i);
    raw[school] += weight * (1 + Math.min(0.6, i * 0.04));
  }
  const total = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
  const shares = {};
  for (const id of SCHOOL_IDS) shares[id] = raw[id] / total;
  const ranked = SCHOOL_IDS.slice().sort((a, b) => shares[b] - shares[a]);
  const school = ranked[0];
  const conviction = shares[school];
  const margin = conviction - shares[ranked[1]];
  let tier = 0;
  if (denom >= KARMA_MIN_CARDS) {
    if (conviction >= 0.58 && margin >= 0.18) tier = 3;
    else if (conviction >= 0.46 && margin >= 0.1) tier = 2;
    else if (conviction >= 0.36) tier = 1;
  }
  // Score dividend: a settled doctrine pays on every point the run earns.
  const bonus = +Math.min(0.18, tier * (0.04 + conviction * 0.08)).toFixed(3);
  return {
    cards: n, seedCount, denom, raw, shares, school, conviction, margin, tier, bonus,
    eclectic: tier === 0,
    label: tier === 0 ? 'ECLECTIC' : SCHOOLS[school].name,
    color: tier === 0 ? '#8fa6a8' : SCHOOLS[school].color,
    weapon: tier === 0 ? null : SCHOOLS[school].weapon,
    opposite: SCHOOLS[school].opposite,
  };
}

function conceptOf(cardId) {
  // Cards are the only source; a missing id is eclectic rather than a crash.
  // Kept local so this module has no dependency cycle with run.js.
  try {
    return CARD_CONCEPTS[cardId] || '';
  } catch { return ''; }
}

/**
 * A flat id→concept table, filled from cards.js at import time. A static map
 * would duplicate 35 concepts and drift the day a card is edited.
 */
import { CARDS } from './cards.js';
const CARD_CONCEPTS = Object.fromEntries(CARDS.map((c) => [c.id, c.concept]));

/** Damage multiplier when a school's weapon meets a hazard of a school. */
export function matchup(weaponSchool, hazardSchool) {
  if (!weaponSchool || !hazardSchool) return 1;
  // Accept either a school id or the keyboard instrument that carries it, so
  // the hit table cannot drift from the weapon table.
  const w = WEAPON_SCHOOL[weaponSchool] || weaponSchool;
  if (w === hazardSchool) return 1.2;
  if (SCHOOLS[w]?.opposite === hazardSchool) return 0.82;
  return 1;
}

/** The one hidden counter-thesis: the opposing school offers a pamphlet. */
export function counterThesis(state) {
  if (!state || state.tier < 2) return null;
  const school = state.opposite;
  const s = SCHOOLS[school];
  return {
    school, name: `THE OTHER HAND · ${s.name}`,
    rule: s.premise, corollary: s.corollary,
    color: s.color, weapon: s.weapon,
  };
}
