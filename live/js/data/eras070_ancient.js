/**
 * live/js/data/eras070_ancient.js — the two ancient era bundles.
 *
 * Each bundle is the full record `systems/eras.js` merges: the 25-field STAGES
 * row, at least three dated EVENTS, the UNITS record, one CLIENT, one CURIO,
 * one STREETS row, a device glyph, and the eight Ledger rows from ledger070.js.
 *
 * Date convention: negative expanded ISO years are BC. `-000700` means 700 BC
 * (the house convention is `abs(year)` + " BC"; it does not add the astronomical
 * year-zero offset). `markets.js` already parses these with `new Date()`; the
 * placard formatter must render a negative `getUTCFullYear()` as BC. This is the
 * one display hook freebuff still owns.
 *
 * `n` is provisional (17, 18). freebuff renumbers the merged STAGES array; the
 * campaign order, not this file, decides the final ordinal.
 */
import { LEDGER_070_BY_ERA } from './ledger070.js';

export const ERAS = [
  {
    stage: {
      id: 'phrygia700bc',
      n: 17,
      place: 'GORDION',
      exchange: 'The Royal Granary',
      instrument: 'Silver by weight, Assyrian mina',
      locale: 'Phrygian highlands',
      country: 'Phrygia',
      currency: 'PHR',
      mode: 'lander',
      modeName: 'LUNAR LANDER',
      from: '-000740-01-01T00:00:00Z',
      to: '-000680-12-31T00:00:00Z',
      open: 6 * 60,
      close: 18 * 60,
      volatility: 1.1,
      concept: 'trade',
      terrainLabel: 'GRAIN & SILVER INDEX',
      unitNote: 'weight, 1 mina = 60 shekels',
      objective: 'Set down on the granary pads before the Cimmerian riders take the road. Weigh the silver honestly.',
      brief: 'Gordion is the road between Assyria and the Aegean. Midas weighs silver against the shekel and stores grain against the Cimmerian spring. The palace is rich in things that cannot move; the riders are coming.',
      hazard: 'short',
      boss: null,
      anchors: [
        ['-000740-01-01', 100], ['-000730-06-01', 106], ['-000720-01-01', 112],
        ['-000710-06-01', 120], ['-000700-01-01', 128], ['-000696-06-01', 86],
        ['-000690-01-01', 74], ['-000684-06-01', 80], ['-000680-12-31', 84],
      ],
      pads: [0.18, 0.41, 0.64, 0.88],
      palette: ['#1a1208', '#5a3f22', '#c8a060', '#e8d8b0'],
    },
    events: [
      {
        id: 'midas_accession', stage: 'phrygia700bc', date: '-000738-04-01', kind: 'dynasty',
        headline: 'MIDAS TAKES THE GORDION THRONE', concept: 'trade',
        body: 'The traditional accession of Midas. Phrygia sits astride the road between Assyrian caravans and the Aegean ports; the palace’s silver is weighed, not stamped, and the granary is the treasury.',
        effect: { vol: 1.05, score: 0.08, flash: '#c8a060' },
      },
      {
        id: 'mita_assyria', stage: 'phrygia700bc', date: '-000709-06-01', kind: 'diplomacy',
        headline: 'MITA OF MUSHKU TREATS WITH ASSYRIA', concept: 'trade',
        body: 'Assyrian letters name Mita, king of the Mushku. Phrygian horses, timber and wool move east against silver and tin. The caravan advance is a claim on a market three months away.',
        effect: { vol: 0.95, score: 0.1, flash: '#8fb8c0' },
      },
      {
        id: 'delphi_throne', stage: 'phrygia700bc', date: '-000700-01-01', kind: 'gift',
        headline: 'MIDAS DEDICATES HIS THRONE AT DELPHI', concept: 'wealth',
        body: 'Herodotus records the throne sent to Delphi, the earliest offering of a barbarian king. The gift buys reputation in a market that has no clearing house: the sanctuary remembers the donor.',
        effect: { vol: 1.0, score: 0.06, flash: '#e8d8b0' },
      },
      {
        id: 'gordion_sack', stage: 'phrygia700bc', date: '-000696-06-01', kind: 'war',
        headline: 'CIMMERIANS BREAK THE GORDION ROAD', concept: 'crashes',
        body: 'Mobile riders destroy the palace quarter and the granary. Fixed capital cannot flee; the silver, the livestock and the people can. The kingdom does not recover its old route.',
        effect: { vol: 1.6, score: -0.15, flash: '#ff5a4a' },
      },
    ],
    humdrum: [
      { headline: 'THE GRANARY SELLS LAST YEAR’S BARLEY', body: 'The steward releases a tenth of the store and books the silver against a bad spring.' },
      { headline: 'A CARAVAN ARRIVES LATE', body: 'Two drivers are missing and one bale of wool is wet; the price is renegotiated at the gate.' },
      { headline: 'THE SMITH BUYS IRON BY WEIGHT', body: 'The scale is checked twice, which is once more than the seller would like.' },
    ],
    units: {
      kind: 'mina',
      lo: 1,
      hi: 6,
      sym: 'mn',
      sub: 'shekel',
      per: 60,
      place: 'GORDION',
      minor: { name: 'shekel', per: 60 },
      weird: 'talent (60 mina, about a man’s load of silver)',
      chain: '1 talent = 60 mina = 3,600 shekels',
      denoms: ['talent 60 mina', 'mina 1', 'half-mina ½', 'shekel 1/60', 'half-shekel 1/120', 'quarter-shekel 1/240', 'grain measure (sūtu)'],
    },
    client: {
      id: 'gordion_carter', stage: 'phrygia700bc',
      name: 'Attis the Carter',
      calling: 'Carter on the Gordion road',
      monogram: 'AC',
      tint: '#c8a060',
      stake: 45,
      goal: 100,
      ask: 'I carry silver east and wool west. The riders are closer than the price says. Bring the advance home before the road closes.',
      win: 'He banks the silver, buys a second ox, and moves his family inside the walls before the harvest.',
      fail: 'The bale is lost and the advance is a debt. He signs on with the next caravan because there is nothing else to sell.',
    },
    curio: {
      id: 'gordion_seal', name: 'THE GORDION SEAL', glyph: 'seal', bias: 'greed', value: 800, xdr: 5,
      law: {
        date: '-000710-01-01',
        jurisdiction: 'The Gordion palace',
        citation: 'Palace seal and weight standard of Midas',
        rule: 'The seal attests the weight of silver in the wrapped bundle. A sealed bundle passes at the palace’s count; a broken seal is weighed again, at the holder’s cost.',
        corollary: 'A seal is a promise about quantity. It works only while the sealer is trusted, which is why the first monetary institution is the king’s scale.',
      },
    },
    street: { name: 'THE GORDION ROAD', kind: 'agora', hat: 'cap', vehicle: 'oxcart', accent: '#c8a060' },
    device: 'scales',
    ledger: LEDGER_070_BY_ERA.phrygia700bc,
  },
  {
    stage: {
      id: 'sardis550bc',
      n: 18,
      place: 'SARDIS',
      exchange: 'The Royal Mint',
      instrument: 'Croeseid gold stater and silver siglos',
      locale: 'Lydia',
      country: 'Lydia',
      currency: 'LYD',
      mode: 'lander',
      modeName: 'LUNAR LANDER',
      from: '-000570-01-01T00:00:00Z',
      to: '-000540-12-31T00:00:00Z',
      open: 6 * 60,
      close: 18 * 60,
      volatility: 0.95,
      concept: 'gold',
      terrainLabel: 'CROESEID INDEX',
      unitNote: '1 stater = 3 trites = 6 hektes; silver by siglos',
      objective: 'Land on the mint pads before the Persian treasurer arrives. The stamp is the state; the alloy is the argument.',
      brief: 'Croesus stamps gold and silver and calls the stamp good. The oracle sells him a forecast with two outcomes. When Cyrus crosses the Halys, the coin survives the king; the mint is the last institution standing.',
      hazard: 'margin',
      boss: null,
      anchors: [
        ['-000570-01-01', 100], ['-000560-06-01', 120], ['-000550-01-01', 140],
        ['-000547-01-01', 150], ['-000546-06-01', 70], ['-000540-12-31', 85],
      ],
      pads: [0.14, 0.37, 0.60, 0.84],
      palette: ['#1a0f08', '#5a3a10', '#d8b040', '#f0e0a0'],
    },
    events: [
      {
        id: 'croesus_mint', stage: 'sardis550bc', date: '-000561-01-01', kind: 'law',
        headline: 'CROESUS REFORMS THE MINT', concept: 'gold',
        body: 'Gold and silver are struck as separate staters with the state’s type. The stamp certifies weight and purity, so the coin circulates by tale. The mint’s fee is the first monetary revenue.',
        effect: { vol: 0.9, score: 0.12, flash: '#d8b040' },
      },
      {
        id: 'delphi_test', stage: 'sardis550bc', date: '-000547-01-01', kind: 'oracle',
        headline: 'DELPHI ANSWERS CROESUS', concept: 'speculation',
        body: 'The oracle says that if Croesus attacks Persia, a great empire will fall. The forecast is true under both outcomes. The buyer supplies the interpretation and the army.',
        effect: { vol: 1.15, score: 0.05, flash: '#f0e0a0' },
      },
      {
        id: 'sardis_falls', stage: 'sardis550bc', date: '-000546-06-01', kind: 'war',
        headline: 'CYRUS TAKES SARDIS', concept: 'crashes',
        body: 'The Lydian empire ends in a siege. The palace is taken, the king is taken, and the mint keeps working. Coinage is a technology that survives its issuer.',
        effect: { vol: 1.7, score: -0.2, flash: '#ff5a4a' },
      },
      {
        id: 'satrapy_mint', stage: 'sardis550bc', date: '-000545-06-01', kind: 'law',
        headline: 'SARDIS MINTS FOR THE GREAT KING', concept: 'fiscal',
        body: 'Persia keeps Sardis as a satrapal treasury and mint. The local stamp gives way to the imperial type; the alloy and the weight standard stay. Tribute is collected in coin and remitted in coin.',
        effect: { vol: 0.95, score: 0.08, flash: '#8fb8c0' },
      },
    ],
    humdrum: [
      { headline: 'THE ASSAYER REJECTS A STATER', body: 'The streak is pale by one grade; the holder pays for a re-melt and learns the price of a reputation.' },
      { headline: 'A CARAVAN BUYS SIGLOI FOR THE ROAD', body: 'The money changer takes a half-obol and promises the Persian frontier will accept the silver.' },
      { headline: 'THE MINT BUYS BULLION AT THE OFFICIAL RATE', body: 'A farmer pays his tax in grain, the granary sells it, and the silver ends up in the same melting pot.' },
    ],
    units: {
      kind: 'stater',
      lo: 1,
      hi: 4,
      sym: 'st',
      sub: 'siglos',
      per: 10,
      place: 'SARDIS',
      minor: { name: 'trite', per: 3 },
      weird: 'electrum stater (natural gold–silver alloy, older issue)',
      chain: '1 stater = 3 trites = 6 hektes = 12 hemihektes; 1 gold stater ≈ 10 silver sigloi (later convention)',
      denoms: ['gold stater 1', 'gold trite 1/3', 'gold hekte 1/6', 'gold hemihekte 1/12', 'silver siglos 1', 'silver half-siglos ½', 'silver quarter-siglos ¼', 'silver 1/12 siglos'],
    },
    client: {
      id: 'sardis_assayer', stage: 'sardis550bc',
      name: 'Manes the Assayer',
      calling: 'Assayer at the royal mint',
      monogram: 'MA',
      tint: '#d8b040',
      stake: 60,
      goal: 130,
      ask: 'I test the king’s gold with the Lydian stone. The new silver is one grade light and the treasurer has not noticed. Bring the assay home before the audit.',
      win: 'He presents the streak, the mint re-melts the light batch, and the stamp keeps its name.',
      fail: 'The batch is sealed and shipped. The stamp is questioned at the frontier, and the assayer is blamed for the alloy.',
    },
    curio: {
      id: 'croeseid_die', name: 'THE CROESEID DIE', glyph: 'stamp', bias: 'speed', value: 1100, xdr: 7,
      law: {
        date: '-000561-01-01',
        jurisdiction: 'Kingdom of Lydia',
        citation: 'Croesus’ mint reform at Sardis',
        rule: 'The die strikes the state’s type into gold and silver. The type attests weight and purity; the mint exchanges bullion for coin at a published fee.',
        corollary: 'The stamp is a promise the state can keep only while the alloy is honest. A coin is a bearer claim on the mint, not on the king.',
      },
    },
    street: { name: 'THE ROYAL ROAD', kind: 'agora', hat: 'wide', vehicle: 'chariot', accent: '#d8b040' },
    device: 'monogram',
    ledger: LEDGER_070_BY_ERA.sardis550bc,
  },
];

/** Currency rows freebuff merges into markets.js CURRENCIES. */
export const CURRENCIES_070 = {
  PHR: {
    code: 'PHR', name: 'Silver mina', symbol: 'mn', power: 38,
    note: 'Weighed silver before coin; a mina is 60 shekels, a talent 60 mina.',
  },
  LYD: {
    code: 'LYD', name: 'Lydian stater', symbol: 'st', power: 52,
    note: 'Croeseid gold stater and silver siglos; the first state-certified bimetallic coinage.',
  },
};

export const ERAS_070_ANCIENT = ERAS;
