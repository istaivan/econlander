/**
 * CARDS — the roguelike draft. Each card is a real finance or economics idea
 * with a mechanical consequence. Rarity is a function of how conditional the
 * idea is: common cards are always good, rares need a state, epics change the
 * rules of the leg.
 *
 * Effect vocabulary (read by play.js):
 *   hullMax, shieldMax, shieldRegen, fuelMax, fuelBurn, thrust, gravity,
 *   fireRate (multiplier; <1 is faster), damage, bulletSpeed, spread (extra
 *   shots), magnet (pickup radius), pickupMult, scoreMult, tax (fraction of
 *   each pickup), cardCost (multiplier), lives, drones, bombs, slowMo,
 *   phase (seconds of invulnerability after a hit), repair (one-off),
 *   par (currency at purchasing-power parity), interest (banked score per
 *   second), volScore (score per unit of volatility survived), crit,
 *   reflect (fraction of ramming damage returned), aim (extra aim directions),
 *   escort (side-ship options), escortHp, escortFire, escortScreen.
 */
export const CARDS = [
  // ── Liquidity & plumbing ─────────────────────────────────────────────────
  { id: 'deep_book', name: 'Deep Book', rarity: 'common', cost: 2, concept: 'liquidity',
    text: 'Pickup magnet radius +40%. The bid is where you are, not where you were.',
    effect: { magnet: 40 }, quote: '“Liquidity is a coward. It is there until you need it.”' },
  { id: 'repo_line', name: 'Standing Repo Line', rarity: 'common', cost: 2, concept: 'repo',
    text: 'Shield regenerates 2 points a second while you are not firing.',
    effect: { shieldRegen: 2 }, quote: '“Collateral is a promise with a haircut.”' },
  { id: 'haircut', name: 'A Modest Haircut', rarity: 'rare', cost: 4, concept: 'repo',
    text: 'All damage taken is reduced by 15%, but each pickup is worth 10% less. The margin is the product.',
    effect: { armor: 0.15, pickupMult: 0.9 }, quote: '“The market can stay solvent longer than your collateral can.”' },
  { id: 'market_depth', name: 'Market Depth', rarity: 'common', cost: 2, concept: 'liquidity',
    text: 'Fire rate +15%. You are quoting tighter because someone else is holding the inventory.',
    effect: { fireRate: 0.85 }, quote: '“Depth is the difference between a price and a trade.”' },
  { id: 'dark_pool', name: 'Dark Pool', rarity: 'rare', cost: 4, concept: 'arbitrage',
    text: 'Your shots are invisible until they hit, and enemies aim 30% worse. Transparency is a cost, not a virtue.',
    effect: { stealthShots: true, enemyAim: 0.7 }, quote: '“Price discovery, with the lights off.”' },
  { id: 'central_clearing', name: 'Central Clearing', rarity: 'rare', cost: 5, concept: 'counterparty',
    text: 'One free revive this run, at half fuel. A central counterparty stands between you and default.',
    effect: { lives: 1 }, quote: '“A CCP is a single point of failure that everyone has agreed to share.”' },

  // ── Leverage & credit ────────────────────────────────────────────────────
  { id: 'margin', name: 'Margin Account', rarity: 'rare', cost: 3, concept: 'leverage',
    text: '+30 max shield, but a hit costs 20% more. Leverage is a size, not a strategy.',
    effect: { shieldMax: 30, damageTaken: 1.2 }, quote: '“Borrowed capital does not care whether you were early or wrong.”' },
  { id: 'overcollateral', name: 'Overcollateralise', rarity: 'common', cost: 2, concept: 'credit',
    text: '+20 hull. Slower top speed (thrust −8%). Boring, and it survives.',
    effect: { hullMax: 20, thrust: 0.92 }, quote: '“Safety is a return you can spend.”' },
  { id: 'junk_bond', name: 'High-Yield Issue', rarity: 'rare', cost: 3, concept: 'credit',
    text: 'Pickups +45%, but every event costs double fuel. The coupon is a promise about the future.',
    effect: { pickupMult: 1.45, eventFuel: 2 }, quote: '“High yield is a rating, not an income.”' },
  { id: 'callable', name: 'Callable Debt', rarity: 'common', cost: 2, concept: 'convexity',
    text: 'Repair 25 hull now. Your next two upgrades cost 1 more XDR. The issuer keeps the upside.',
    effect: { repair: 25, cardCost: 1.12 }, quote: '“Negative convexity is the sound of an issuer exercising.”' },
  { id: 'covenant', name: 'Financial Covenant', rarity: 'rare', cost: 3, concept: 'debt_overhang',
    text: 'Score multiplier +0.2, but if your shield hits zero the multiplier resets for the leg. The covenant giveth and the covenant testeth.',
    effect: { scoreMult: 0.2, covenant: true }, quote: '“A covenant is a promise to be tested.”' },
  { id: 'restructure', name: 'Debt Restructuring', rarity: 'rare', cost: 4, concept: 'sovereign',
    text: 'Halve all outstanding card prices for the rest of the run. Your creditors accept a longer runway.',
    effect: { cardCost: 0.5 }, quote: '“Default is a negotiation, not an event.”' },

  // ── Derivatives & risk ───────────────────────────────────────────────────
  { id: 'long_vol', name: 'Long Volatility', rarity: 'epic', cost: 6, concept: 'volatility',
    text: 'Score from each pickup scales with the local scroll speed: +100% at double speed. You are paid to be uncomfortable.',
    effect: { volScore: 1 }, quote: '“Volatility is the price of admission, not the ride.”' },
  { id: 'straddle', name: 'The Straddle', rarity: 'rare', cost: 4, concept: 'derivatives',
    text: 'Fire in both directions (extra rear shot). Wings are expensive and this one pays when the tape turns.',
    effect: { rear: true }, quote: '“Pay twice for the right to be right about direction.”' },
  { id: 'put', name: 'Protective Put', rarity: 'common', cost: 3, concept: 'derivatives',
    text: 'One free hit per leg negated. Costs 25 hull to buy. The premium is real; the floor is too.',
    effect: { put: 1 }, quote: '“Insurance is a bet you hope to lose.”' },
  { id: 'cds', name: 'Credit Default Swap', rarity: 'epic', cost: 6, concept: 'derivatives',
    text: 'When an enemy dies, 30% chance it detonates for you. You do not own the risk; you own the reaction to it.',
    effect: { deathBlast: 0.3 }, quote: '“Selling protection is picking up pennies in front of a steamroller.”' },
  { id: 'gamma', name: 'Gamma Squeeze', rarity: 'rare', cost: 4, concept: 'convexity',
    text: 'Each consecutive kill raises fire rate by 4%, to a cap of +40%. Momentum is convex when you are short gamma.',
    effect: { rampage: 0.04 }, quote: '“The dealer’s hedge is your tailwind until it is your headwind.”' },
  { id: 'var_limit', name: 'VaR Limit', rarity: 'common', cost: 1, concept: 'var',
    text: 'The HUD shows the exact incoming damage for 3 seconds. The model is not a crystal ball; it is a warning label.',
    effect: { forecast: true }, quote: '“Risk models are useful until the correlation goes to one.”' },

  // ── Monetary & inflation ─────────────────────────────────────────────────
  { id: 'print', name: 'Print More Money', rarity: 'rare', cost: 3, concept: 'seigniorage',
    text: 'Score +50% for this leg. Fuel burns 25% faster. The inflation tax is a tax on the holder.',
    effect: { scoreMult: 0.5, fuelBurn: 1.25 }, quote: '“The printing press is the only tax that requires no legislation.”' },
  { id: 'indexation', name: 'Indexation', rarity: 'epic', cost: 5, concept: 'hyperinflation',
    text: 'Hyperinflation stages pay at purchasing-power parity. All nominal points become real.',
    effect: { parAtPar: true }, quote: '“Index or be indexed.”' },
  { id: 'dollarize', name: 'Dollarisation', rarity: 'epic', cost: 6, concept: 'dollarization',
    text: 'All pickups convert at par. In a weak-currency market this is a fortune; in 1929 it is a rounding error.',
    effect: { parAtPar: true, pickupMult: 1.5 }, quote: '“You can import a currency, but you cannot import its central bank.”' },
  { id: 'gold_peg', name: 'Gold Peg', rarity: 'rare', cost: 4, concept: 'gold',
    text: 'Volatility is capped at 1.2× for the rest of the run. Score multiplier locked at 1.0: no spikes, no crashes.',
    effect: { volCap: 1.2, scoreMult: -0.1 }, quote: '“A fixed anchor rules out the boom and the bailout.”' },
  { id: 'q_e', name: 'Quantitative Easing', rarity: 'epic', cost: 6, concept: 'centralbank',
    text: 'Shield +40 and a free repair every ten seconds, but each wave spawns one extra enemy. The facility is not free.',
    effect: { qe: true }, quote: '“Swap one asset for another until confidence returns.”' },
  { id: 'forward_guidance', name: 'Forward Guidance', rarity: 'common', cost: 2, concept: 'time_inconsistency',
    text: 'Enemy aim is worse for the first ten seconds of every wave. They believed the projection.',
    effect: { guidance: true }, quote: '“A promise about the future is a policy about the present.”' },

  // ── Trade & forex ────────────────────────────────────────────────────────
  { id: 'carry', name: 'Carry Trade', rarity: 'epic', cost: 5, concept: 'carry',
    text: 'Bank 4 XDR a second. At each event, lose 12 XDR. It works until it does not.',
    effect: { interest: 4, carryRisk: 12 }, quote: '“Collecting premium is a paid lesson in tail risk.”' },
  { id: 'comparative', name: 'Comparative Advantage', rarity: 'common', cost: 2, concept: 'comparative',
    text: 'Upgrade prices −15%. You specialise in what the exchange is bad at.',
    effect: { cardCost: 0.85 }, quote: '“Do what you are least bad at, and buy the rest.”' },
  { id: 'tariff', name: 'Tariff Wall', rarity: 'common', cost: 2, concept: 'trade',
    text: 'Take 20% less from projectile hits, but pickups in the outer third of the field are worth half. The wedge is where you live.',
    effect: { armor: 0.2, edgePenalty: 0.5 }, quote: '“A tariff is a tax on your own consumers, collected at the border.”' },
  { id: 'arb', name: 'Triangular Arbitrage', rarity: 'rare', cost: 3, concept: 'arbitrage',
    text: 'Coins left uncollected for 3 seconds gain 10% value, compounding up to +60%. The gap closes; you just have to be early.',
    effect: { arbitrage: true }, quote: '“Three prices, one good, and a very fast robot.”' },
  { id: 'tobin', name: 'Tobin Tax', rarity: 'common', cost: 1, concept: 'regulation',
    text: 'Firing costs 5% of a pickup’s value in tax; every fifth shot is a double-damage sovereign round. The tax pays for the stabiliser.',
    effect: { tobin: true }, quote: '“Put sand in the gears, not in the engine.”' },
  { id: 'embargo', name: 'Embargo', rarity: 'rare', cost: 4, concept: 'trade',
    text: 'Enemy spawns are 20% slower and worth 25% more. Isolation preserves the price and starves the market.',
    effect: { spawnSlow: 0.8, pickupMult: 1.25 }, quote: '“Autarky is a supply chain with one customer.”' },

  // ── Structure & institutions ─────────────────────────────────────────────
  { id: 'too_big', name: 'Too Big to Fail', rarity: 'epic', cost: 7, concept: 'moral',
    text: 'You revive once at 50% hull, and the exchange forgives the first 30% of each damage event. The downside is socialised.',
    effect: { lives: 1, armor: 0.3 }, quote: '“Privatise the gain; the loss has a press conference.”' },
  { id: 'deposit_insurance', name: 'Deposit Insurance', rarity: 'common', cost: 3, concept: 'bank_run',
    text: 'If you die, lose only half your banked score. The queue at the teller’s window is orderly.',
    effect: { deathPenalty: 0.5 }, quote: '“The cure for a bank run is a promise bigger than the bank.”' },
  { id: 'lender_last', name: 'Lender of Last Resort', rarity: 'rare', cost: 5, concept: 'centralbank',
    text: 'When hull falls below 25%, shields refill once. Lend freely, at a penalty rate: the next repair costs double.',
    effect: { lastResort: true }, quote: '“Bagehot: lend freely, at a high rate, against good collateral.”' },
  { id: 'glass_steagall', name: 'Glass–Steagall', rarity: 'rare', cost: 4, concept: 'regulation',
    text: 'Separate your banking and trading: +25 hull, −20% fire rate. The wall was a subsidy and a shield.',
    effect: { hullMax: 25, fireRate: 1.2 }, quote: '“A firewall is a capital rule with better branding.”' },
  { id: 'capture', name: 'Regulatory Capture', rarity: 'rare', cost: 4, concept: 'regulatory_capture',
    text: 'Events no longer tax you, but each law grants the enemies +5% speed. You wrote the exemption.',
    effect: { capture: true }, quote: '“The commission is staffed by the industry it commissions.”' },
  { id: 'credible', name: 'Credible Commitment', rarity: 'common', cost: 3, concept: 'institutions',
    text: 'Score multiplier does not decay between waves. The rule survives the ruler.',
    effect: { commit: true }, quote: '“Tie your own hands, and the market will untie your funding.”' },
  { id: 'sdr', name: 'Special Drawing Rights', rarity: 'rare', cost: 4, concept: 'triffin',
    text: 'Every currency’s purchasing power counts 20% more. A reserve asset that is nobody’s liability.',
    effect: { sdr: 0.2 }, quote: '“A global reserve needs a global issuer, which is a political problem.”' },

  // ── Real economy ─────────────────────────────────────────────────────────
  { id: 'multiplier', name: 'The Fiscal Multiplier', rarity: 'rare', cost: 4, concept: 'fiscal',
    text: 'Every XDR you bank adds 1% to your score multiplier, to +30%. Spending begets income until the capacity binds.',
    effect: { multiplier: 0.01 }, quote: '“One person’s spending is another person’s income, until the slack is gone.”' },
  { id: 'productivity', name: 'Total Factor Productivity', rarity: 'common', cost: 3, concept: 'solow',
    text: 'All upgrades 10% cheaper and all scores +10%. The residual is where the growth actually lives.',
    effect: { cardCost: 0.9, scoreMult: 0.1 }, quote: '“The Solow residual is the largest thing macroeconomists cannot explain.”' },
  { id: 'creative', name: 'Creative Destruction', rarity: 'rare', cost: 3, concept: 'schumpeter',
    text: 'Destroy one card in your hold for +8 permanent score multiplier. The old rent had to go.',
    effect: { destroyFor: 0.08 }, quote: '“Creative destruction is a process, not an excuse.”' },
  { id: 'hysteresis', name: 'Hysteresis', rarity: 'common', cost: 2, concept: 'okun',
    text: 'Each death permanently costs 10% max hull, but grants +0.15 score multiplier. The scar tissue is load-bearing.',
    effect: { hysteresis: true }, quote: '“The long-term unemployed are not a stock; they are a damaged flow.”' },
  { id: 'pigou', name: 'Pigouvian Tax', rarity: 'common', cost: 2, concept: 'externality',
    text: 'Every enemy you kill splits one coin into two. You internalise the cost and capture the benefit.',
    effect: { splitCoins: true }, quote: '“Tax the smoke, not the factory.”' },
  { id: 'public_good', name: 'Public Goods Provision', rarity: 'rare', cost: 4, concept: 'public_goods',
    text: 'NPC clients lose 50% less portfolio if you fail a side quest. The rescue is non-excludable; you paid for it anyway.',
    effect: { npcShield: 0.5 }, quote: '“Everyone wants the lighthouse and nobody wants the invoice.”' },
  { id: 'gini', name: 'The Lorenz Curve', rarity: 'common', cost: 1, concept: 'inequality',
    text: 'Convert 25% of your banked score into a permanent +15 hull. Equity for survival; the report will call it a transfer.',
    effect: { convertScore: 0.25, hullMax: 15 }, quote: '“The area between the curves is a political choice.”' },
  { id: 'too_much', name: 'Monetary Overhang', rarity: 'rare', cost: 3, concept: 'velocity',
    text: 'Unspent XDR earns 2% interest per wave, but enemies gain 1% speed per wave. Suppressed inflation is still inflation.',
    effect: { overhang: true }, quote: '“Price controls do not remove the pressure; they schedule its release.”' },
  { id: 'lucas_card', name: 'Structural Break', rarity: 'epic', cost: 6, concept: 'lucas',
    text: 'Replace your entire hand with three random cards at the next stop. The regime changed, so the old estimates are void.',
    effect: { reroll: 3 }, quote: '“The parameters you estimated were the policy you had.”' },

  // ── Philosophy of economics & adjacent disciplines ───────────────────────
  // The second wing of the deck. Each card is the playable form of a Ledger
  // entry: the effect is the consequence of the idea, not a label.
  { id: 'bounded_ration', name: 'Bounded Rationality', rarity: 'rare', cost: 3, concept: 'rationality',
    text: 'Cards cost 15% less, but every event costs 25% more fuel. The heuristic is cheap at the choice and expensive in the regime change.',
    effect: { cardCost: 0.85, eventFuel: 1.25 }, quote: '“Satisficing is not a failure to optimise; it is a choice of what to compute.”' },
  { id: 'knight_uncert', name: 'Knightian Uncertainty', rarity: 'rare', cost: 4, concept: 'uncertainty',
    text: '+35 shield; pickups scale with local volatility. You are paid for the tail you cannot price.',
    effect: { shieldMax: 35, volScore: 0.5 }, quote: '“Risk is a distribution. Uncertainty is the absence of one.”' },
  { id: 'rawls_veil', name: 'The Veil of Ignorance', rarity: 'epic', cost: 5, concept: 'justice',
    text: '+18 hull; NPC clients lose 35% less when you fail. The rule is tested from behind the veil.',
    effect: { hullMax: 18, npcShield: 0.35 }, quote: '“Choose the rules before you know which side of them you will occupy.”' },
  { id: 'care_work', name: 'Care Work', rarity: 'rare', cost: 3, concept: 'care_ethics',
    text: 'Shield regenerates 2 points a second while not firing; repair 15 hull now. The base of the economy is maintained, not bought.',
    effect: { shieldRegen: 2, repair: 15 }, quote: '“The hand that rocks the cradle is not in the national accounts.”' },
  { id: 'commodify', name: 'Commodification', rarity: 'rare', cost: 3, concept: 'commodification',
    text: 'Pickups +30%, but all damage taken +12%. Everything is priced, including the things that used to be commitments.',
    effect: { pickupMult: 1.3, damageTaken: 1.12 }, quote: '“Some goods are corrupted by the sale, not merely allocated by it.”' },
  { id: 'gift_obligation', name: 'The Gift', rarity: 'common', cost: 2, concept: 'gift',
    text: 'Every kill splits one coin into two; pickups are worth 10% less. The return is social before it is priced.',
    effect: { splitCoins: true, pickupMult: 0.9 }, quote: '“Give, receive, reciprocate: the gift is a relation with a thing attached.”' },
  { id: 'embedded', name: 'Embeddedness', rarity: 'common', cost: 2, concept: 'economic_sociology',
    text: 'Pickup magnet +35%; NPC clients lose 20% less. The network is the infrastructure the market runs on.',
    effect: { magnet: 35, npcShield: 0.2 }, quote: '“Markets are not atomised auctions; they are networks with rules.”' },
  { id: 'performative', name: 'Performativity', rarity: 'rare', cost: 4, concept: 'performativity',
    text: 'Score multiplier +0.25, but enemies aim 15% better. The model changes the field it measures.',
    effect: { scoreMult: 0.25, enemyAim: 1.15 }, quote: '“An engine, not a camera.”' },
  { id: 'prospect', name: 'Prospect Theory', rarity: 'rare', cost: 3, concept: 'prospect_theory',
    text: 'Critical hit chance +18%; damage taken +10%. The reference point moves, and the loss hurts more than the gain.',
    effect: { crit: 0.18, damageTaken: 1.1 }, quote: '“Losses loom larger than gains, and the reference point is the whole game.”' },
  { id: 'present_bias', name: 'Present Bias', rarity: 'common', cost: 2, concept: 'behavioral_bias',
    text: 'Fire rate +20%, but every event costs 50% more fuel. The immediate decision is easy; the later bill is not.',
    effect: { fireRate: 0.8, eventFuel: 1.5 }, quote: '“The future self is a stranger who will receive the invoice.”' },
  { id: 'law_econ', name: 'Property Rule', rarity: 'rare', cost: 4, concept: 'law_econ',
    text: 'All damage taken −12%, but card prices +20%. The entitlement is protected, and protection is not free.',
    effect: { armor: 0.12, cardCost: 1.2 }, quote: '“A property rule requires consent; a liability rule requires compensation.”' },
  { id: 'cliometric', name: 'Counterfactual', rarity: 'common', cost: 2, concept: 'cliometrics',
    text: 'Volatility score +0.75; pickups +10%. The historical path is priced against the path not taken.',
    effect: { volScore: 0.75, pickupMult: 1.1 }, quote: '“What happened is only half the evidence; the other half is what almost happened.”' },
  { id: 'first_ledger', name: 'The First Ledger', rarity: 'common', cost: 2, concept: 'archaeology_debt',
    text: 'Repair 20 hull now; each pickup pays a 4% record tax. The obligation outlives the object owed.',
    effect: { repair: 20, tax: 0.04 }, quote: '“Before coins, there were accounts.”' },
  { id: 'boundary', name: 'Planetary Boundary', rarity: 'rare', cost: 4, concept: 'ecological_econ',
    text: '+15 max hull; fuel burn −15%. The stock is protected, and the flow is made cheaper.',
    effect: { hullMax: 15, fuelBurn: 0.85 }, quote: '“The economy is a subsystem of a finite biosphere, not the other way round.”' },
  { id: 'long_now', name: 'The Long Now', rarity: 'rare', cost: 3, concept: 'time_discount',
    text: 'Banked score earns 2% interest per wave; fuel burn +10%. The future is valued, and the present pays for it.',
    effect: { interest: 2, fuelBurn: 1.1 }, quote: '“Discounting the future is a choice about who counts.”' },
  { id: 'complex_adapt', name: 'Complex Adaptive System', rarity: 'epic', cost: 6, concept: 'complexity',
    text: 'Replace your hand with two random cards at the next stop; score multiplier +0.15. The system is disturbed, and the disturbance is the strategy.',
    effect: { reroll: 2, scoreMult: 0.15 }, quote: '“The whole is not a scaled-up representative agent.”' },
  { id: 'alienated', name: 'Alienation', rarity: 'rare', cost: 4, concept: 'alienation',
    text: 'Damage +25%; pickups −15%. The work is more effective and less yours.',
    effect: { damage: 1.25, pickupMult: 0.85 }, quote: '“The product confronts the producer as an alien power.”' },
  { id: 'just_price', name: 'The Just Price', rarity: 'rare', cost: 4, concept: 'moral_economy',
    text: 'Score multiplier +0.3, but every event taxes the bank 3% more. Legitimacy has a cost, and the ledger records it.',
    effect: { scoreMult: 0.3, tax: 0.03 }, quote: '“A price can be legal and still be a racket.”' },

  // ── Syndicate options: escorts that carry a share of the claim ───────────
  { id: 'syndicate_call', name: 'Syndicate Call', rarity: 'common', cost: 3, concept: 'syndication',
    text: '+1 escort option. It flies beside you, fires with your guns, and can be shot down. The risk is shared, not removed.',
    effect: { escort: 1 }, quote: '“A syndicate does not abolish the loss; it divides the vote on who takes it.”' },
  { id: 'covered_option', name: 'Covered Option', rarity: 'rare', cost: 4, concept: 'risk_pooling',
    text: '+1 escort, +1 hit point for every escort, and escorts fire 20% harder. The pool is small; the correlation is yours.',
    effect: { escort: 1, escortHp: 1, escortFire: 1.2 }, quote: '“The premium is the price of a promise someone else may have to keep.”' },
  { id: 'escrow_ring', name: 'Escrow Ring', rarity: 'epic', cost: 6, concept: 'escrow',
    text: '+1 escort; each escort absorbs one enemy shot before it takes damage. Losing an escort pays 120 points. The collateral is held, then released.',
    effect: { escort: 1, escortHp: 1, escortScreen: 1 }, quote: '“Escrow is a promise with a custodian and a clock.”' },
];

export const RARITY_COLOR = { common: '#8fe3d6', rare: '#ffd27a', epic: '#ff7ab8' };
export const RARITY_WEIGHT = { common: 6, rare: 3, epic: 1.2 };

export function cardById(id) { return CARDS.find((c) => c.id === id); }

/** Weighted draw without replacement, seeded by the caller's RNG. */
export function drawCards(rng, n, owned = []) {
  const pool = CARDS.filter((c) => !owned.includes(c.id));
  const out = [];
  while (out.length < n && pool.length) {
    const total = pool.reduce((s, c) => s + (RARITY_WEIGHT[c.rarity] || 1), 0);
    let r = rng() * total;
    let pick = pool[0];
    for (const c of pool) {
      r -= RARITY_WEIGHT[c.rarity] || 1;
      if (r <= 0) { pick = c; break; }
    }
    out.push(pick);
    pool.splice(pool.indexOf(pick), 1);
  }
  return out;
}
