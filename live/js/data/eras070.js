/**
 * eras070.js — the five promised v0.70 eras, in one append-only bundle.
 *
 * The existing data modules merge these rows at the bottom of their own tables.
 * No existing row is edited and no generated catalog is rewritten. The two
 * ancient markets are labelled semilegendary in the copy; the later three use
 * documented dates. Money plates for these eras are house engravings (generated
 * by tools/gen070plates.mjs), not scanned artifacts, and are marked as such.
 */

const era = (baseId, extra) => ({ id: baseId, baseId, ...extra });

export const CURRENCIES_070 = {
  PHY: { code: 'PHY', name: 'Phrygian silver', symbol: 'mn', power: 55, note: 'Silver by weight: sixty shekels to the mina, sealed at Gordion.' },
  LYD: { code: 'LYD', name: 'Lydian stater', symbol: 'st', power: 90, note: 'Electrum and later gold: the first token that carried its own audit.' },
  USDG: { code: 'USDG', name: 'Gold dollar', symbol: '$', power: 28, note: '1869: greenbacks float against gold; the premium is the price of resumption.' },
  USD86: { code: 'USD86', name: 'US dollar', symbol: '$', power: 2.7, note: '1986 dollars, after the Volcker disinflation and before the crash.' },
  USD01: { code: 'USD01', name: 'US dollar', symbol: '$', power: 1.8, note: '2001 dollars; energy trading and the credit event inside it.' },
};

export const STAGES_070 = [
  era('phrygia700bc', {
    n: 17, place: 'GORDION', exchange: 'The royal granary and seal house',
    instrument: 'Weighed silver and tribute grain', locale: 'Phrygia (semilegendary)',
    country: 'Anatolia', currency: 'PHY', mode: 'vanguard', modeName: 'VANGUARD',
    from: '-000699-01-01T00:00:00Z', to: '-000679-12-31T23:59:59Z',
    open: 6 * 60, close: 18 * 60, volatility: 1.25, concept: 'trade',
    terrainLabel: 'SILVER BY WEIGHT', unitNote: 'minae and shekels; the balance is the market',
    objective: 'Carry the tribute through the raid. The seal, not the coin, is the claim.',
    brief: 'Before coin, value moved by weight and seal. The palace granary is the bank, the caravan advance is the loan, and the Cimmerian road is the risk. The Midas stories are the era’s own account, not an audited balance sheet.',
    hazard: 'short', boss: null, yearLabel: '700 BC',
    anchors: [
      ['-000699-01-01', 100], ['-000697-06-01', 106], ['-000695-01-01', 98],
      ['-000693-06-01', 112], ['-000691-01-01', 120], ['-000689-06-01', 108],
      ['-000688-01-01', 92], ['-000686-06-01', 84], ['-000684-01-01', 96],
      ['-000682-06-01', 110], ['-000680-01-01', 104], ['-000679-12-31', 118],
    ],
    pads: [], palette: ['#1a140c', '#4a3520', '#d8b878', '#8a5a2a'],
  }),
  era('sardis550bc', {
    n: 18, place: 'SARDIS', exchange: 'The royal mint of Lydia',
    instrument: 'Electrum stater and the first coined value', locale: 'Kingdom of Lydia (semilegendary)',
    country: 'Anatolia', currency: 'LYD', mode: 'gyruss', modeName: 'GYRUSS',
    from: '-000549-01-01T00:00:00Z', to: '-000539-12-31T23:59:59Z',
    open: 6 * 60, close: 18 * 60, volatility: 1.5, concept: 'gold',
    terrainLabel: 'ELECTRUM STATER', unitNote: 'staters, trites and hektes; the lion’s seal is the issuer',
    objective: 'Cut three rings of the mint. The lion’s seal is the first credit rating.',
    brief: 'Lydia turns weight into a token: the state stamps the metal and stands behind the stamp. Croesus is the era’s name for the consequence, not a portrait. The oracle at Delphi is a forecast with a fee, and the fee is the lesson.',
    hazard: 'bubble', boss: null, yearLabel: '550 BC',
    anchors: [
      ['-000549-01-01', 100], ['-000547-04-01', 108], ['-000545-07-01', 118],
      ['-000544-01-01', 132], ['-000542-06-01', 124], ['-000541-01-01', 140],
      ['-000540-01-01', 148], ['-000540-06-01', 156], ['-000539-12-31', 162],
    ],
    pads: [], palette: ['#1a160c', '#4a401c', '#e0c060', '#b08030'],
  }),
  era('newyork1869', {
    n: 19, place: 'NEW YORK', exchange: 'New York Gold Exchange',
    instrument: 'Gold against the greenback', locale: 'United States of America',
    country: 'USA', currency: 'USDG', mode: 'scramble', modeName: 'SCRAMBLE',
    from: '1869-01-01T09:00:00Z', to: '1869-12-31T16:00:00Z',
    open: 9 * 60, close: 16 * 60, volatility: 1.9, concept: 'gold',
    terrainLabel: 'GOLD PREMIUM', unitNote: 'greenback dollars per gold dollar; the premium is the price of resumption',
    objective: 'Run the gold room. The corner breaks on Black Friday; the tape does not.',
    brief: 'A ring corners the gold room while the White House watches the premium. On 24 September 1869 the Treasury sells, the corner breaks, and the difference between paper and metal becomes a public lesson in settlement.',
    hazard: 'margin', boss: null, yearLabel: '1869',
    anchors: [
      ['1869-01-01', 132], ['1869-03-01', 138], ['1869-05-01', 142],
      ['1869-07-01', 146], ['1869-09-01', 150], ['1869-09-07', 162],
      ['1869-09-20', 158], ['1869-09-22', 168], ['1869-09-24', 188],
      ['1869-09-25', 142], ['1869-10-01', 136], ['1869-12-31', 140],
    ],
    pads: [], palette: ['#14120c', '#4a3a1c', '#d8c070', '#b04a2a'],
  }),
  era('newyork1986', {
    n: 20, place: 'NEW YORK', exchange: 'NYSE floor and the S&P basis',
    instrument: 'S&P 500 futures basis and program basket', locale: 'United States of America',
    country: 'USA', currency: 'USD86', mode: 'interceptor', modeName: 'INTERCEPTOR',
    from: '1986-01-01T09:30:00Z', to: '1987-12-31T16:00:00Z',
    open: 9 * 60 + 30, close: 16 * 60, volatility: 1.8, concept: 'arbitrage',
    terrainLabel: 'CASH / FUTURES BASIS', unitNote: 'index points; the basis is the road',
    objective: 'Hold the basis. The program is faster than the floor; the floor is the collateral.',
    brief: 'Big Bang, listed options, index futures and the first program baskets turn the basis into a tradeable road. On 19 October 1987 the road becomes a cliff; the lesson is that liquidity is a network, not a number.',
    hazard: 'margin', boss: null, yearLabel: '1986–87',
    anchors: [
      ['1986-01-01', 100], ['1986-04-01', 112], ['1986-07-01', 118],
      ['1986-10-27', 124], ['1987-01-01', 136], ['1987-04-01', 148],
      ['1987-08-25', 166], ['1987-10-16', 158], ['1987-10-19', 92],
      ['1987-10-20', 104], ['1987-12-04', 112], ['1987-12-31', 108],
    ],
    pads: [], palette: ['#0c1418', '#24343c', '#9fc0e0', '#ff6b6b'],
  }),
  era('houston2001', {
    n: 21, place: 'HOUSTON', exchange: 'NYMEX energy pit and the Enron share',
    instrument: 'Enron common stock and gas contract', locale: 'United States of America',
    country: 'USA', currency: 'USD01', mode: 'scramble', modeName: 'SCRAMBLE',
    from: '2001-01-01T09:30:00Z', to: '2001-12-31T16:00:00Z',
    open: 9 * 60 + 30, close: 16 * 60, volatility: 2.0, concept: 'securitization',
    terrainLabel: 'ENRON / GAS BASIS', unitNote: 'dollars per share; the contract is only as good as the mark',
    objective: 'Fly the mark. The counterparty is the balance sheet, and the balance sheet is the level.',
    brief: 'A pipeline company becomes a trading company, then a set of special-purpose entities. On 2 December 2001 the mark-to-market becomes a bankruptcy filing. The gas still flows; the claims do not.',
    hazard: 'tranche', boss: null, yearLabel: '2001',
    anchors: [
      ['2001-01-01', 100], ['2001-02-01', 96], ['2001-04-01', 88],
      ['2001-06-01', 82], ['2001-08-14', 64], ['2001-09-01', 54],
      ['2001-10-01', 42], ['2001-10-16', 34], ['2001-11-28', 12],
      ['2001-11-30', 8], ['2001-12-02', 4], ['2001-12-31', 1],
    ],
    pads: [], palette: ['#101418', '#243038', '#d8c890', '#5ac0a0'],
  }),
];

export const UNITS_070 = {
  phrygia700bc: {
    kind: 'decimal', lo: 20, hi: 120, sym: 'mn', sub: 'sh', per: 60, place: 'GORDION',
    minor: { name: 'shekel', per: 60 }, weird: 'shekel (1/60 mina)',
    chain: '1 mina = 60 shekels · weighed, not struck',
    denoms: ['royal mina', 'half mina', 'shekel', 'half shekel', 'quarter shekel', 'cut silver'],
  },
  sardis550bc: {
    kind: 'decimal', lo: 40, hi: 260, sym: 'st', sub: 'tr', per: 3, place: 'SARDIS',
    minor: { name: 'trite', per: 3 }, weird: 'trite (1/3 stater)',
    chain: '1 stater = 3 trites = 6 hektes · electrum',
    denoms: ['gold stater', 'electrum stater', 'trite', 'hekte', 'hemihekte', 'siglos'],
  },
  newyork1869: {
    kind: 'decimal', lo: 120, hi: 190, sym: '$', sub: '¢', per: 100, place: 'NEW YORK',
    minor: { name: 'cent', per: 100 }, weird: 'greenback cent',
    chain: '1 gold dollar = 100 cents · premium quoted in greenbacks',
    denoms: ['$20 gold', '$10 gold', '$5 gold', '$1 gold', 'greenback $1', 'gold certificate'],
  },
  newyork1986: {
    kind: 'decimal', lo: 80, hi: 170, sym: '', sub: 'pts', per: 100, place: 'NEW YORK',
    minor: { name: 'basis point', per: 100 }, weird: 'index point',
    chain: 'S&P index points · cash vs futures',
    denoms: ['S&P future', 'cash basket', 'T-bill', 'junk bond', 'program ticket', 'basis point'],
  },
  houston2001: {
    kind: 'decimal', lo: 1, hi: 100, sym: '$', sub: '¢', per: 100, place: 'HOUSTON',
    minor: { name: 'cent', per: 100 }, weird: 'mark-to-market cent',
    chain: '1 share = 100 cents · the mark is the claim',
    denoms: ['Enron share', 'gas contract', 'power megawatt', 'audit memo', 'SPE unit', 'counterparty mark'],
  },
};

export const CLIENTS_070 = [
  { id: 'granary_steward', stage: 'phrygia700bc', name: 'The Granary Steward', calling: 'Keeper of the royal store',
    monogram: 'GS', tint: '#d8b878', stake: 30, goal: 78,
    ask: 'The seal is old and the harvest is short. Bring the tribute through the raid and do not let the balance lie.',
    win: 'The seal holds. The granary opens, and the court calls the shortfall weather.',
    fail: 'The seal is broken and the balance is short. The steward takes the blame, which is the oldest form of collateral.' },
  { id: 'mint_warden', stage: 'sardis550bc', name: 'The Mint Warden', calling: 'Assayer of the royal electrum',
    monogram: 'MW', tint: '#e0c060', stake: 45, goal: 110,
    ask: 'The lion’s seal is a promise. Keep the weight true and the oracle’s fee honest.',
    win: 'The staters pass the touchstone. The warden stamps the next batch without a question.',
    fail: 'A clipped stater leaves the mint. The warden’s name is struck from the die.' },
  { id: 'gold_room_clerk', stage: 'newyork1869', name: 'The Gold Room Clerk', calling: 'Clerk of the Gold Exchange',
    monogram: 'GR', tint: '#d8c070', stake: 60, goal: 145,
    ask: 'The premium is a rumour with a price. Keep the book straight when the Treasury sells.',
    win: 'The clerk rules the last trade and goes home before the crowd finds the door.',
    fail: 'The corner breaks and the book does not balance. The clerk keeps the blotter as a warning.' },
  { id: 'basis_actuary', stage: 'newyork1986', name: 'The Basis Actuary', calling: 'Pension risk officer',
    monogram: 'BA', tint: '#9fc0e0', stake: 70, goal: 170,
    ask: 'The program is faster than the floor and the pension is slower than both. Hold the basis until the close.',
    win: 'The basis converges and the pension books a funding ratio instead of a story.',
    fail: 'The basis gaps through the stop. The actuary learns that correlation is a fair-weather promise.' },
  { id: 'pipeline_accountant', stage: 'houston2001', name: 'The Pipeline Accountant', calling: 'Revenue accountant, Houston',
    monogram: 'PA', tint: '#5ac0a0', stake: 55, goal: 135,
    ask: 'The gas flows and the mark does not. Tell me which one the counterparty is actually pricing.',
    win: 'The mark is written down before the filing. The accountant keeps the ledger and the job.',
    fail: 'The SPEs roll up and the mark disappears. The pipeline is still there; the claim is not.' },
];

export const EVENTS_070 = [
  // Phrygia — semilegendary court account, no audited chronicle.
  { id: 'phryg_seal', stage: 'phrygia700bc', date: '-000696-03-01', kind: 'law', headline: 'THE ROYAL SEAL IS CUT', concept: 'trade',
    body: 'A new seal is cut for the granary. The court says the old one was worn; the caravan says the old one was trusted. Either way, the balance must be re-struck.',
    effect: { score: 1.04 } },
  { id: 'phryg_raid', stage: 'phrygia700bc', date: '-000690-09-01', kind: 'crisis', headline: 'CIMMERIAN RIDERS ON THE ROAD', concept: 'crashes',
    body: 'The road east is closed by riders. The granary releases grain early and the price of carrying capacity rises before the price of grain.',
    effect: { vol: 0.1 } },
  { id: 'phryg_gordion', stage: 'phrygia700bc', date: '-000688-04-01', kind: 'crisis', headline: 'GORDION BURNS', concept: 'crashes',
    body: 'The palace quarter is destroyed. Fixed capital is gone in a season; portable silver and livestock are the only balance sheet that survives.',
    effect: { score: 0.94 } },
  { id: 'phryg_tribute', stage: 'phrygia700bc', date: '-000683-06-01', kind: 'law', headline: 'THE TRIBUTE IS RECKONED', concept: 'tax',
    body: 'The court counts grain, wool and silver in the same column. The column is a political claim, not a market price.',
    effect: { score: 1.03 } },

  // Sardis — the mint and the oracle, semilegendary.
  { id: 'sardis_stater', stage: 'sardis550bc', date: '-000548-03-01', kind: 'law', headline: 'THE LION’S STATER', concept: 'gold',
    body: 'The mint stamps electrum with the lion and the fox. The stamp is a promise about weight; the market begins to price the promise rather than the metal.',
    effect: { score: 1.05 } },
  { id: 'sardis_oracle', stage: 'sardis550bc', date: '-000546-05-01', kind: 'law', headline: 'THE ORACLE IS PAID', concept: 'speculation',
    body: 'A kingdom buys a forecast and receives a sentence with two readings. The fee is the only part of the transaction that is not ambiguous.',
    effect: { vol: 0.08 } },
  { id: 'sardis_croesus', stage: 'sardis550bc', date: '-000544-10-01', kind: 'crisis', headline: 'THE KING TESTS THE MINT', concept: 'gold',
    body: 'The king asks whether the coin can be debased without anyone noticing. The assayer’s answer is the first audit report, and it is not encouraging.',
    effect: { score: 0.96 } },
  { id: 'sardis_fall', stage: 'sardis550bc', date: '-000540-04-01', kind: 'crisis', headline: 'THE CAPITAL IS TAKEN', concept: 'crashes',
    body: 'The mint survives the kingdom. The seal is struck again under a new sovereign, which is what a brand is for.',
    effect: { vol: 0.12 } },

  // New York 1869 — documented.
  { id: 'ny1869_corner', stage: 'newyork1869', date: '1869-09-20', kind: 'crisis', headline: 'THE GOLD ROOM CORNERS THE PREMIUM', concept: 'speculation',
    body: 'A ring buys gold and lets the premium run. The greenback is legal tender, but settlement is in gold, and the difference is the trade.',
    effect: { score: 1.08 } },
  { id: 'ny1869_treasury', stage: 'newyork1869', date: '1869-09-24', kind: 'law', headline: 'THE TREASURY SELLS', concept: 'regulation',
    body: 'The government enters the gold room with metal and a message. The corner breaks; the premium falls faster than the bids can be withdrawn.',
    effect: { vol: 0.15 } },
  { id: 'ny1869_erie', stage: 'newyork1869', date: '1869-09-25', kind: 'crisis', headline: 'THE ERIE BOOKS CLOSE', concept: 'crashes',
    body: 'The same week, the Erie ring and the gold ring discover that a corner is a liquidity strategy until it is a solvency event.',
    effect: { score: 0.95 } },
  { id: 'ny1869_resumption', stage: 'newyork1869', date: '1869-12-01', kind: 'law', headline: 'RESUMPTION IS PROMISED AGAIN', concept: 'gold',
    body: 'The premium settles into a range. The promise of convertibility is still a date, not a fact, and the market prices the difference.',
    effect: { score: 1.02 } },

  // New York 1986–87 — documented.
  { id: 'ny1986_bigbang', stage: 'newyork1986', date: '1986-10-27', kind: 'law', headline: 'THE FLOOR REPRICES', concept: 'arbitrage',
    body: 'Commissions fall and the basis becomes a full-time trade. The floor’s information advantage is sold by the inch.',
    effect: { score: 1.06 } },
  { id: 'ny1986_boesky', stage: 'newyork1986', date: '1986-11-14', kind: 'law', headline: 'THE INSIDER PLEA', concept: 'regulation',
    body: 'A arbitrageur admits the edge was information. The market re-prices the difference between research and a phone call.',
    effect: { vol: 0.08 } },
  { id: 'ny1987_crash', stage: 'newyork1986', date: '1987-10-19', kind: 'crisis', headline: 'THE BASIS BECOMES A CLIFF', concept: 'crashes',
    body: 'The cash and futures markets gap apart. Portfolio insurance sells into the fall, and liquidity turns out to be a network with a fuse.',
    effect: { vol: 0.2 } },
  { id: 'ny1987_close', stage: 'newyork1986', date: '1987-12-04', kind: 'law', headline: 'THE FLOOR REOPENS SHORTER', concept: 'liquidity',
    body: 'The exchange shortens the session and calls it a circuit breaker. The tape resumes; the lesson does not settle.',
    effect: { score: 0.98 } },

  // Moon 1969 — the special non-economic Apollo level, closing three gaps.
  { id: 'moon_launch', stage: 'moon1969', date: '1969-07-16', kind: 'law', headline: 'SATURN V CLEARS THE TOWER', concept: 'institutions',
    body: 'Apollo 11 leaves the pad with a mission budget measured in fiscal years, not quarters. The tape is not a market; it is an appropriation with a launch window.',
    effect: { score: 1.04 } },
  { id: 'moon_landing', stage: 'moon1969', date: '1969-07-20', kind: 'crisis', headline: 'TRANQUILITY BASE', concept: 'public_goods',
    body: 'The Eagle lands with twenty seconds of fuel margin. The public good is the landing; the invoice arrives in a different decade.',
    effect: { vol: 0.1 } },
  { id: 'moon_splash', stage: 'moon1969', date: '1972-12-19', kind: 'law', headline: 'APOLLO 17 SPLASHDOWN', concept: 'institutions',
    body: 'The last Apollo crew returns. The program’s appropriations curve is already falling; the tape closes on the mission, not the market.',
    effect: { score: 0.98 } },

  // Genoa 1600–30 — the missing baseline events.
  { id: 'genoa_salt', stage: 'genoa1622', date: '1606-03-01', kind: 'law', headline: 'THE SALT FARM IS PLEDGED AGAIN', concept: 'debt',
    body: 'The republic rolls its debt through the Casa di San Giorgio. The salt tax is the collateral, and the collateral is a public promise.',
    effect: { score: 1.03 } },
  { id: 'genoa_war', stage: 'genoa1622', date: '1625-03-22', kind: 'crisis', headline: 'SAVOY MOVES ON THE CITY', concept: 'crashes',
    body: 'A war on the Ligurian coast raises the cost of everything the bank has pledged. The luoghi trade at a discount before the militia is paid.',
    effect: { vol: 0.12 } },

  // Boston 1775–81 — the missing baseline events.
  { id: 'boston_washington', stage: 'boston1775', date: '1775-06-15', kind: 'law', headline: 'WASHINGTON TAKES THE ARMY', concept: 'institutions',
    body: 'The Continental Congress names a commander. The army is a claim on a treasury that has not yet been created.',
    effect: { score: 1.02 } },
  { id: 'boston_evacuation', stage: 'boston1775', date: '1776-03-17', kind: 'law', headline: 'THE BRITISH LEAVE BOSTON', concept: 'trade',
    body: 'The siege ends and the port reopens. The notes in circulation do not become silver because the army has moved.',
    effect: { score: 1.05 } },

  // Chicago 1892–94 — the missing baseline events.
  { id: 'chicago_fair', stage: 'chicago1893', date: '1893-05-01', kind: 'law', headline: 'THE WHITE CITY OPENS', concept: 'bubbles',
    body: 'The World’s Columbian Exposition opens on the lake. The fair is a promise about the future; the silver clause is a promise about the past.',
    effect: { score: 1.03 } },
  { id: 'chicago_repeal', stage: 'chicago1893', date: '1893-08-28', kind: 'law', headline: 'SILVER PURCHASE IS REPEALED', concept: 'gold',
    body: 'Congress ends the Sherman Silver Purchase Act. The interior’s credit contracts; the wheat pit feels it before the fair closes.',
    effect: { vol: 0.14 } },

  // Houston 2001 — documented.
  { id: 'hou2001_mark', stage: 'houston2001', date: '2001-02-01', kind: 'law', headline: 'THE MARK IS THE BUSINESS', concept: 'securitization',
    body: 'A pipeline company reports a trading book larger than its pipes. The mark-to-market is the product; the gas is the excuse.',
    effect: { score: 1.05 } },
  { id: 'hou2001_skilling', stage: 'houston2001', date: '2001-08-14', kind: 'crisis', headline: 'THE CHIEF EXECUTIVE RESIGNS', concept: 'crashes',
    body: 'A resignation with no successor and no explanation. The market reads the silence before the filing.',
    effect: { vol: 0.12 } },
  { id: 'hou2001_spe', stage: 'houston2001', date: '2001-10-16', kind: 'crisis', headline: 'THE PARTNERSHIPS RESTATE', concept: 'securitization',
    body: 'The special-purpose entities come back onto the balance sheet. The liabilities were always there; the disclosure was the only thing that moved.',
    effect: { score: 0.9 } },
  { id: 'hou2001_chapter', stage: 'houston2001', date: '2001-12-02', kind: 'law', headline: 'CHAPTER 11', concept: 'debt',
    body: 'The largest bankruptcy filing in US history to that date. The gas still flows; the equity claim is a number in a courtroom.',
    effect: { vol: 0.1 } },
];

export const HUMDRUM_070 = {
  phrygia700bc: [
    { headline: 'THE BALANCE IS TRUE', body: 'A caravan weighs the same silver twice and gets the same answer. The clerk charges for the second weighing.' },
    { headline: 'GRANARY DOOR STICKS', body: 'The hinge is repaired with a bronze pin. The store is opened late and the queue is shorter than the rumour.' },
    { headline: 'A SEAL IS COPIED', body: 'Two impressions differ by a scratch. The court calls it wear; the merchant calls it a discount.' },
    { headline: 'THE ROAD IS QUIET', body: 'No riders today. The caravan moves at the speed of the slowest ox and calls it a holiday.' },
  ],
  sardis550bc: [
    { headline: 'THE TOUCHSTONE WEARS', body: 'The assayer replaces the black stone. The first batch after the change is weighed twice.' },
    { headline: 'A TRITE IS CLIPPED', body: 'A corner is filed from a trite. The loss is small; the precedent is not.' },
    { headline: 'THE ORACLE CLOSES EARLY', body: 'The queue is long and the answer is short. The fee is refunded only to the priest’s cousin.' },
    { headline: 'THE LION IS RE-CUT', body: 'The old die cracks. The new lion has a thinner mane and the same promise.' },
  ],
  newyork1869: [
    { headline: 'THE PREMIUM TICKS', body: 'Gold rises a quarter and the room orders coffee. Nobody calls it a corner yet.' },
    { headline: 'A GREENBACK IS REFUSED', body: 'A broker asks for metal and is paid in paper with an apology. The apology is not legal tender.' },
    { headline: 'THE BLOTTER IS RULED', body: 'A clerk rules the page twice. The second ruling is the one that balances.' },
    { headline: 'THE CROWD THINS', body: 'The afternoon is quiet. The tape prints the same number until the closing bell.' },
  ],
  newyork1986: [
    { headline: 'THE BASIS IS TWO TICKS', body: 'A clerk calls it free money. The desk calls it a financing cost and takes the trade.' },
    { headline: 'A PHONE IS LEFT OFF THE HOOK', body: 'The floor hears a broker breathing. The breathing is the only information in the price.' },
    { headline: 'THE PENSION IS REBALANCED', body: 'A small sale is executed in three pieces. The market calls it program trading; the pension calls it Tuesday.' },
    { headline: 'THE TICKER RUNS LATE', body: 'The last sale prints after the close. The difference is a rounding error with a lawyer.' },
  ],
  moon1969: [
    { headline: 'THE PAD IS QUIET', body: 'A hold is called for weather. The mission clock does not move; the budget clock does.' },
    { headline: 'THE TRACKING STATION HUMS', body: 'A dish turns a degree and the signal improves. Nobody in the room calls it a forecast.' },
    { headline: 'THE LM BATTERY IS SWAPPED', body: 'A checklist item is signed twice. The second signature is the one that matters.' },
    { headline: 'THE SPLASHDOWN IS DELAYED', body: 'The recovery ship waits. The tape does not price the wait because the tape is not a market.' },
  ],
  genoa1622: [
    { headline: 'THE SALT LEDGER IS COPIED', body: 'A clerk copies the pledge into a second book. The duplicate is filed in a different vault.' },
    { headline: 'A GALLEY IS CHARTERED', body: 'The bank finances a voyage and calls it a service. The return is a claim on the republic, not the cargo.' },
    { headline: 'THE LUOGHI TRADE QUIETLY', body: 'A small block changes hands at a price the broker calls fair. Nobody writes down the spread.' },
  ],
  boston1775: [
    { headline: 'THE PRESS RUNS LATE', body: 'A broadside is set in two columns. The paper is cheaper than the ink and both are scarce.' },
    { headline: 'A HESSIAN DESERTS', body: 'The soldier is paid in coin and given a paper promise. He takes the coin and leaves the paper.' },
    { headline: 'THE PORT REOPENS', body: 'A ship is cleared for Lisbon. The cargo is salt fish and the invoice is in Spanish dollars.' },
  ],
  chicago1893: [
    { headline: 'THE PIT OPENS LATE', body: 'A bell is rung twice. The second ring is the one the traders obey.' },
    { headline: 'A WHEAT CAR IS DIVERTED', body: 'The car goes to a mill instead of the elevator. The basis moves a quarter-cent.' },
    { headline: 'THE FAIR CLOSES AT TEN', body: 'The lights on the White City go out row by row. The crowd walks home along the silver tracks.' },
  ],
  houston2001: [
    { headline: 'THE GAS STILL FLOWS', body: 'A pipeline nomination clears on time. The counterparty’s credit is a separate question.' },
    { headline: 'AN ANALYST ASKS ABOUT THE MARK', body: 'The answer is longer than the question. The stock moves before the answer ends.' },
    { headline: 'THE TRADING FLOOR IS QUIET', body: 'A clerk prices a contract and re-prices it when the mark moves. The mark is the only weather.' },
    { headline: 'THE AUDIT COMMITTEE MEETS', body: 'The agenda is three lines. The meeting is two hours. The minutes are one sentence.' },
  ],
};

export const CURIOS_070 = {
  phrygia700bc: {
    id: 'phryg_seal_ordinance', name: 'THE ROYAL SEAL ORDINANCE', glyph: 'ledger', bias: 'shield', value: 800, xdr: 5,
    law: { date: '-000696-03-01', jurisdiction: 'Court of Gordion', citation: 'Gordion seal impressions (semilegendary court account)',
      rule: 'Silver is weighed at the palace balance and sealed before it enters the caravan. A seal without a weight is a rumour.',
      corollary: 'The first audit is a seal on a sack. Trust scales only as far as the balance travels.' },
  },
  sardis550bc: {
    id: 'sardis_mint_ordinance', name: 'THE LION’S MINT ORDINANCE', glyph: 'column', bias: 'greed', value: 900, xdr: 6,
    law: { date: '-000548-03-01', jurisdiction: 'Royal mint of Lydia', citation: 'Lydian electrum coinage; Herodotus 1.94 (semilegendary)',
      rule: 'The lion’s seal attests the weight and fineness of the stater. The issuer stands behind the stamp, not the metal alone.',
      corollary: 'A coin is a credit instrument with a picture on it. The picture is the rating.' },
  },
  newyork1869: {
    id: 'gold_room_rule', name: 'THE GOLD ROOM RULE', glyph: 'scales', bias: 'greed', value: 1000, xdr: 7,
    law: { date: '1869-09-24', jurisdiction: 'New York Gold Exchange', citation: 'Gold Exchange rules, 1869; Treasury sales of 24 September 1869',
      rule: 'Gold is bought and sold for immediate delivery; the premium over greenbacks is quoted openly. The Treasury may sell without notice.',
      corollary: 'A corner is a liquidity strategy until the issuer of the money enters the room.' },
  },
  newyork1986: {
    id: 'sec_10b18', name: 'THE SAFE HARBOUR MEMO', glyph: 'ledger', bias: 'shield', value: 1100, xdr: 8,
    law: { date: '1986-11-14', jurisdiction: 'Securities and Exchange Commission', citation: 'SEC enforcement action, 14 November 1986; Rule 10b-18 (1982)',
      rule: 'An issuer may repurchase its shares under a safe harbour if it follows the time, price and volume conditions. The safe harbour is a schedule, not a licence.',
      corollary: 'The difference between research and a phone call is the whole of insider trading.' },
  },
  houston2001: {
    id: 'chapter11_2001', name: 'THE CHAPTER 11 FILING', glyph: 'column', bias: 'shield', value: 1200, xdr: 9,
    law: { date: '2001-12-02', jurisdiction: 'United States Bankruptcy Court, Southern District of New York', citation: 'Enron Corp., Chapter 11 petition, 2 December 2001',
      rule: 'A debtor in possession keeps operating while claims are stayed and reorganised. Equity is paid last; the mark is not a claim.',
      corollary: 'Mark-to-market is an opinion until the counterparty is the court.' },
  },
};

export const STREETS_070 = {
  phrygia700bc: { name: 'THE GRANARY ROAD', kind: 'agora', hat: 'wide', vehicle: 'cart', accent: '#d8b878' },
  sardis550bc: { name: 'THE MINT TERRACE', kind: 'mint', hat: 'tricorn', vehicle: 'cart', accent: '#e0c060' },
  newyork1869: { name: 'GOLD ROOM ALLEY', kind: 'gold', hat: 'top', vehicle: 'carriage', accent: '#d8c070' },
  newyork1986: { name: 'THE TICKER CANYON', kind: 'ticker', hat: 'fedora', vehicle: 'taxi', accent: '#9fc0e0' },
  houston2001: { name: 'THE ENERGY YARD', kind: 'energy', hat: 'cap', vehicle: 'truck', accent: '#5ac0a0' },
};

export const VENUES_070 = {
  phrygia700bc: { wall: '#241a10', floor: '#2c2216', accent: '#c8a060', cloth: ['#4a3a28', '#5a4a32', '#3a2f24'], skin: '#b88a62', sign: '#7a5a24' },
  sardis550bc: { wall: '#241e10', floor: '#2c2416', accent: '#d8b84a', cloth: ['#4a4028', '#5a4a2a', '#3a3424'], skin: '#b88a62', sign: '#8a6a20' },
  newyork1869: { wall: '#1c1a14', floor: '#2a2418', accent: '#b8a060', cloth: ['#2f2a22', '#4a3a28', '#33402e'], skin: '#c9a27a', sign: '#6a5424' },
  newyork1986: { wall: '#16242a', floor: '#202a2c', accent: '#60a0c0', cloth: ['#263640', '#3a4a52', '#202a30'], skin: '#c9a27a', sign: '#2a5a66' },
  houston2001: { wall: '#1c2420', floor: '#2a2a1c', accent: '#60b090', cloth: ['#2a3a32', '#4a4a2a', '#303a30'], skin: '#c9a27a', sign: '#2a5a44' },
};

export const COMMERCE_070 = {
  phrygia700bc: [
    { id: 'balance', name: 'THE ROYAL BALANCE', glyph: 'scales', effect: 'xdr', verb: 'the seal and the weight agree' },
    { id: 'granary', name: 'GRANARY TOKEN', glyph: 'warehouse', effect: 'fuel', verb: 'the store opens' },
    { id: 'caravan', name: 'CARAVAN ADVANCE', glyph: 'crate', effect: 'score', verb: 'the far market pays' },
  ],
  sardis550bc: [
    { id: 'touchstone', name: 'THE TOUCHSTONE', glyph: 'scales', effect: 'reveal', verb: 'the alloy confesses' },
    { id: 'stater', name: 'LION’S STATER', glyph: 'coin', effect: 'score', verb: 'the seal passes' },
    { id: 'oracle', name: 'ORACLE TOKEN', glyph: 'scroll', effect: 'shield', verb: 'the forecast hedges' },
  ],
  newyork1869: [
    { id: 'ticker', name: 'GOLD TICKER', glyph: 'ticker', effect: 'score', verb: 'the premium prints' },
    { id: 'greenback', name: 'GREENBACK PACKET', glyph: 'note', effect: 'xdr', verb: 'the paper circulates' },
    { id: 'blotter', name: 'GOLD ROOM BLOTTER', glyph: 'ledger', effect: 'reveal', verb: 'the corner shows' },
  ],
  newyork1986: [
    { id: 'basis', name: 'BASIS TICKET', glyph: 'ticker', effect: 'score', verb: 'the basis converges' },
    { id: 'phone', name: 'FLOOR PHONE', glyph: 'telegraph', effect: 'reveal', verb: 'the call is early' },
    { id: 'risk', name: 'RISK LIMIT', glyph: 'scales', effect: 'shield', verb: 'the desk stands down' },
  ],
  houston2001: [
    { id: 'mark', name: 'MARK-TO-MARKET', glyph: 'screen', effect: 'score', verb: 'the book reprices' },
    { id: 'gas', name: 'GAS CONTRACT', glyph: 'barrel', effect: 'fuel', verb: 'the flow is nominated' },
    { id: 'memo', name: 'AUDIT MEMO', glyph: 'ledger', effect: 'reveal', verb: 'the footnote surfaces' },
  ],
};

export const TICKERS_070 = {
  phrygia700bc: ['MINA', 'SEAL', 'GRAIN', 'ROAD', 'OX', 'TRIBUTE'],
  sardis550bc: ['STAT', 'LION', 'ELECTRUM', 'ORACLE', 'TRITE', 'SARDIS'],
  newyork1869: ['GOLD', 'GREENBACK', 'ERIE', 'PREMIUM', 'CORNER', 'TREASURY'],
  newyork1986: ['SPX', 'BASIS', 'PROGRAM', 'TICK', 'ARB', 'CLOSE'],
  houston2001: ['ENE', 'GAS', 'MARK', 'SPE', 'PIPE', 'CH11'],
};

const designRows = (eraId, medium, rows) => rows.map((r, i) => ({
  key: i === 0 ? `${medium}_${eraId}` : `${medium}_${eraId}_${i}`,
  medium, label: r[0], glyph: r[1], denom: r[2], device: r[3], year: r[4],
  plate: i < 2, note: i < 2 ? 'house engraving' : 'house engraving / vector fallback',
}));

export const MONEY_DESIGNS_070 = {
  phrygia700bc: designRows('phrygia700bc', 'coin', [
    ['Royal silver mina, Gordion', 'mn', '1 MINA', 'scales', '700 BC'],
    ['Cut silver shekel', 'sh', '1 SHEKEL', 'square', '700 BC'],
    ['Tribute grain token', 'GR', '1 SEA', 'wheat', '700 BC'],
    ['Palace seal impression', 'S', 'SEAL', 'star', '700 BC'],
    ['Caravan advance tally', 'CA', '1 LOT', 'ship', '700 BC'],
    ['Half-mina weight', '½', '½ MINA', 'scales', '700 BC'],
    ['Ox-hide unit', 'OX', '1 HIDE', 'bust', '700 BC'],
    ['Wool bale mark', 'W', '1 BALE', 'square', '700 BC'],
    ['Granary receipt', 'G', '1 RECEIPT', 'column', '700 BC'],
    ['Cimmerian ransom note', 'CR', '1 CLAIM', 'spark', '700 BC'],
    ['Royal seal, re-cut', 'S2', 'SEAL', 'star', '690 BC'],
    ['Mina of the road', 'mn', '1 MINA', 'ship', '680 BC'],
  ]),
  sardis550bc: designRows('sardis550bc', 'coin', [
    ['Lion’s electrum stater', 'st', '1 STATER', 'lion', '550 BC'],
    ['Lion’s trite', 'tr', '⅓ STATER', 'lion', '550 BC'],
    ['Hekte', 'hk', '⅙ STATER', 'star', '550 BC'],
    ['Hemihekte', 'hh', '1/12 STATER', 'star', '550 BC'],
    ['Croesus gold stater', 'st', '1 STATER', 'lion', '550 BC'],
    ['Persian daric', 'dr', '1 DARIC', 'bust', '545 BC'],
    ['Siglos', 'sg', '1 SIGLOS', 'bust', '545 BC'],
    ['Oracle fee token', 'OR', '1 FEE', 'column', '548 BC'],
    ['Assay touchstone mark', 'AT', '1 TEST', 'scales', '550 BC'],
    ['Mint die, lion', 'D', '1 DIE', 'gear', '550 BC'],
    ['Electrum blank', 'EB', '1 BLANK', 'square', '550 BC'],
    ['Royal seal, Lydia', 'LS', 'SEAL', 'star', '540 BC'],
  ]),
  newyork1869: designRows('newyork1869', 'note', [
    ['Gold certificate $20', '$20', '20 DOLLARS', 'bust', '1869'],
    ['Greenback $1', '$1', '1 DOLLAR', 'bust', '1869'],
    ['Gold dollar coin', '$1', '1 DOLLAR', 'bust', '1869'],
    ['Gold $5 half eagle', '$5', '5 DOLLARS', 'bust', '1869'],
    ['Gold $10 eagle', '$10', '10 DOLLARS', 'bust', '1869'],
    ['Gold $20 double eagle', '$20', '20 DOLLARS', 'bust', '1869'],
    ['Greenback $5', '$5', '5 DOLLARS', 'bust', '1869'],
    ['Greenback $10', '$10', '10 DOLLARS', 'bust', '1869'],
    ['Gold room ticket', 'GR', '1 LOT', 'ticker', '1869'],
    ['Erie share', 'ER', '1 SHARE', 'ship', '1869'],
    ['Treasury sale receipt', 'TS', '1 SALE', 'column', '1869'],
    ['Premium quotation', 'PR', '1 QUOTE', 'ticker', '1869'],
  ]),
  newyork1986: designRows('newyork1986', 'note', [
    ['S&P 500 future', 'SPX', '1 CONTRACT', 'ticker', '1986'],
    ['Cash basket ticket', 'SP', '1 BASKET', 'square', '1986'],
    ['T-bill', 'TB', '1 BILL', 'column', '1986'],
    ['Junk bond', 'JB', '1 BOND', 'bust', '1986'],
    ['Program ticket', 'PT', '1 PROGRAM', 'ticker', '1986'],
    ['Basis point', 'BP', '1 BP', 'scales', '1986'],
    ['Floor badge', 'FB', '1 SEAT', 'star', '1986'],
    ['Option premium', 'OP', '1 OPTION', 'orbit', '1986'],
    ['Pension unit', 'PU', '1 UNIT', 'bust', '1986'],
    ['Risk limit card', 'RL', '1 LIMIT', 'shield', '1986'],
    ['Crash tape', 'CT', '1 PRINT', 'ticker', '1987'],
    ['Circuit-breaker memo', 'CB', '1 RULE', 'column', '1987'],
  ]),
  moon1969: designRows('moon1969', 'coin', [
    ['Apollo program appropriation', 'FY', '1 BILLION', 'star', '1969'],
    ['Saturn V launch ticket', 'SV', '1 LAUNCH', 'bolt', '1969'],
    ['LM propellant unit', 'LM', '1 UNIT', 'ship', '1969'],
    ['Mission clock', 'MC', '1 HOUR', 'gear', '1969'],
    ['NASA budget line', 'N', '1 LINE', 'column', '1969'],
    ['Splashdown recovery token', 'SR', '1 RECOVERY', 'orbit', '1972'],
    ['Apollo 11 patch', 'A11', '1 MISSION', 'star', '1969'],
    ['Apollo 17 patch', 'A17', '1 MISSION', 'star', '1972'],
    ['Lunar sample box', 'LS', '1 BOX', 'square', '1969'],
    ['Mission control badge', 'MC', '1 SEAT', 'shield', '1969'],
    ['Fuel margin', 'FM', '20 SEC', 'scales', '1969'],
    ['Appropriation receipt', 'AR', '1 RECEIPT', 'ledger', '1970'],
  ]),
  houston2001: designRows('houston2001', 'note', [
    ['Enron common share', 'ENE', '1 SHARE', 'ticker', '2001'],
    ['Gas contract', 'GAS', '1 MMBTU', 'barrel', '2001'],
    ['Power megawatt', 'MW', '1 MWH', 'bolt', '2001'],
    ['Audit memo', 'AM', '1 MEMO', 'ledger', '2001'],
    ['SPE unit', 'SPE', '1 UNIT', 'orbit', '2001'],
    ['Counterparty mark', 'CM', '1 MARK', 'scales', '2001'],
    ['Pipeline nomination', 'PN', '1 NOM', 'ship', '2001'],
    ['Chapter 11 claim', 'CH', '1 CLAIM', 'column', '2001'],
    ['Trading floor badge', 'TF', '1 SEAT', 'star', '2001'],
    ['Gas basis swap', 'BS', '1 SWAP', 'orbit', '2001'],
    ['Restatement page', 'RP', '1 PAGE', 'ledger', '2001'],
    ['Equity stub', 'EQ', '1 STUB', 'square', '2001'],
  ]),
};

/** The five era ids, in the order this bundle appends them. */
export const EXTRA_ERA_IDS = STAGES_070.map((s) => s.baseId);

/** True for the two ancient eras whose dates are semilegendary. */
export const SEMILEGENDARY = new Set(['phrygia700bc', 'sardis550bc']);
