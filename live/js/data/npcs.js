/**
 * THE SALON — the people.
 *
 * Two kinds of NPC, both load-bearing:
 *
 *   ADVISORS  One per run. A real investor or economist, represented by a
 *             generic 8-bit bust type rather than a likeness. Each grants a
 *             passive that expresses the idea they are known for.
 *   CLIENTS   One per leg. You are not only flying for a score; you are flying
 *             someone's balance sheet. Their portfolio is marked by your hull
 *             and by the coins you bank. Fail the client and the run still
 *             continues, but the campaign report remembers.
 *
 * No likenesses of living people are drawn or fetched. The 8-bit faces are
 * seeded archetypes, never measured portraits: the game cites the idea, not
 * the person's face.
 */

export const ADVISORS = [
  {
    id: 'graham', name: 'Benjamin Graham', years: '1894–1976', role: 'Value investor',
    monogram: 'BG', tint: '#8fe3d6', field: 'Security analysis',
    note: 'Taught that price and value are different quantities, and that a margin of safety is the only free lunch in the discipline.',
    quote: '“In the short run, the market is a voting machine but in the long run, it is a weighing machine.”',
    effect: { cardDiscount: 0.15 }, effectText: 'The first card you draft each run is free, and every card costs 15% less.',
    concept: 'arbitrage',
  },
  {
    id: 'templeton', name: 'Sir John Templeton', years: '1912–2008', role: 'Contrarian investor',
    monogram: 'JT', tint: '#ffd27a', field: 'Global value',
    note: 'Bought where pessimism was deepest, including markets other investors would not open a newspaper about.',
    quote: '“The four most dangerous words in investing are: ‘this time it’s different.’”',
    effect: { contrarian: true }, effectText: 'Score multiplier +0.5 while your hull is below 30%. Maximum pessimism pays.',
    concept: 'sentiment',
  },
  {
    id: 'munger', name: 'Charlie Munger', years: '1924–2023', role: 'Investor, polymath',
    monogram: 'CM', tint: '#c8f0e8', field: 'Incentives',
    note: 'Argued that incentives explain most institutional behaviour, and that avoiding stupidity beats seeking brilliance.',
    quote: '“Show me the incentive and I will show you the outcome.”',
    effect: { incentive: true }, effectText: 'Every pickup is worth 20% more, and every event costs 20% less. The incentive is aligned.',
    concept: 'principal',
  },
  {
    id: 'soros', name: 'George Soros', years: 'b. 1930', role: 'Macro investor',
    monogram: 'GS', tint: '#e0c2ff', field: 'Reflexivity',
    note: 'Made reflexivity operational: the price is a signal that changes the fundamentals it is supposed to reflect.',
    quote: '“It’s not whether you’re right or wrong that’s important, but how much money you make when you’re right and how much you lose when you’re wrong.”',
    effect: { reflexivity: true }, effectText: 'Killing an enemy raises your fire rate for the rest of the wave, up to +50%.',
    concept: 'reflexivity',
  },
  {
    id: 'fama', name: 'Eugene Fama', years: 'b. 1939', role: 'Financial economist',
    monogram: 'EF', tint: '#cfd8e0', field: 'Asset pricing',
    note: 'Formalised market efficiency and, later, the multi-factor empirical record that keeps the debate alive.',
    quote: '"Prices reflect all available information."',
    effect: { efficient: true }, effectText: 'Events reveal 5 seconds earlier on the HUD. Information is priced before you can act on it.',
    concept: 'efficient_markets',
  },
  {
    id: 'shiller', name: 'Robert Shiller', years: 'b. 1946', role: 'Financial economist',
    monogram: 'RS', tint: '#ff7ab8', field: 'Behavioural finance',
    note: 'Documented excess volatility and the narratives that move markets, long before narrative economics had a name.',
    quote: '“Irrational exuberance is a real phenomenon.”',
    effect: { narrative: true }, effectText: 'Bubble stages pay 35% more, and the draft weights rare and epic ideas twice as heavily.',
    concept: 'bubbles',
  },
  {
    id: 'minsky', name: 'Hyman Minsky', years: '1919–1996', role: 'Economist',
    monogram: 'HM', tint: '#ff8a5c', field: 'Financial instability',
    note: 'Insisted that stability endogenously breeds fragility, against a profession that preferred exogenous shocks.',
    quote: '“Stability is destabilising.”',
    effect: { minsky: true }, effectText: 'Enemy spawn rate rises 4% per wave you survive untouched. The calm is the setup.',
    concept: 'minsky',
  },
  {
    id: 'keynes', name: 'John Maynard Keynes', years: '1883–1946', role: 'Economist',
    monogram: 'JMK', tint: '#e8d9a8', field: 'Macroeconomics',
    note: 'Built the case that effective demand, not Say’s law, determines short-run output — and that uncertainty is not risk.',
    quote: '“In the long run we are all dead.”',
    effect: { effectiveDemand: true }, effectText: 'Banked score earns 2% interest per wave. Demand creates its own supply of fuel.',
    concept: 'keynes',
  },
  {
    id: 'hayek', name: 'Friedrich Hayek', years: '1899–1992', role: 'Economist',
    monogram: 'FH', tint: '#d09a4a', field: 'Political economy',
    note: 'Argued that prices aggregate dispersed knowledge no planner can possess, and that the market is a discovery procedure.',
    quote: '“The curious task of economics is to demonstrate to men how little they really know about what they imagine they can design.”',
    effect: { knowledge: true }, effectText: 'You can see the next two anchors on the tape. Dispersed knowledge, partially priced.',
    concept: 'hayek',
  },
  {
    id: 'ostrom', name: 'Elinor Ostrom', years: '1933–2012', role: 'Political economist',
    monogram: 'EO', tint: '#7cf0c0', field: 'Commons',
    note: 'Showed with field evidence that communities can govern common-pool resources without privatisation or central command.',
    quote: '“No one is smart enough to design the rules for everyone else.”',
    effect: { commons: true }, effectText: 'Your NPC clients lose only half as much portfolio when you take damage.',
    concept: 'public_goods',
  },
  {
    id: 'sen', name: 'Amartya Sen', years: 'b. 1933', role: 'Economist and philosopher',
    monogram: 'AS', tint: '#c8ccff', field: 'Welfare',
    note: 'Reframed development as the expansion of capabilities, and showed that famines are often entitlement failures rather than food shortages.',
    quote: '“Development can be seen as a process of expanding the freedoms that people enjoy.”',
    effect: { capability: true }, effectText: 'If hull falls below 20%, shields refill once and the next repair is free.',
    concept: 'inequality',
  },
  {
    id: 'livermore', name: 'Jesse Livermore', years: '1877–1940', role: 'Speculator',
    monogram: 'JL', tint: '#f2d27a', field: 'Momentum',
    note: 'A speculator who treated price action as the only honest signal, and whose career is also a warning about leverage.',
    quote: '“There is nothing new in Wall Street. There can’t be, because speculation is as old as the hills.”',
    effect: { momentum: true }, effectText: 'Consecutive pickups raise your score multiplier by 0.05 each, to +1.0. It resets on a hit.',
    concept: 'speculation',
  },
];

/**
 * Clients. One per leg. `goal` is a floor on their portfolio (in XDR), `stake`
 * is what they hand you at the start, and `fail`/`win` are the two outcomes.
 * Portfolio is updated by the play engine from your performance, so a side
 * quest is never a dialog choice: it is how you fly.
 */
import { CLIENTS_070 } from './eras070.js';

export const CLIENTS = [
  { id: 'widow', stage: 'amsterdam1602', name: 'Geertruy the Widow', calling: 'Widow of a VOC cooper',
    monogram: 'GW', tint: '#8fe3d6', stake: 40, goal: 95,
    ask: 'My husband bought four shares and a tulip. Bring back the shares. Leave the tulip.',
    win: 'She banks the guilders, buys the house next door, and does not plant a single bulb.',
    fail: 'The tulip is worth more than the shares. She keeps the bulb, and the receipt.',
  },
  { id: 'printer', stage: 'london1720', name: 'Mr. Cadwallader', calling: 'Jobbing printer, Threadneedle Street',
    monogram: 'MC', tint: '#d8e8a8', stake: 60, goal: 140,
    ask: 'I print the subscriptions. I have never subscribed. Make the distinction pay.',
    win: 'He prints a broadsheet about your flight. It sells better than the South Sea prospectus.',
    fail: 'He prints the loss column instead. It sells even better.',
  },
  { id: 'maid', stage: 'paris1720', name: 'Sister Perrette', calling: 'Ursuline convent bursar',
    monogram: 'SP', tint: '#e0c2ff', stake: 50, goal: 120,
    ask: 'The convent holds notes, not coin. I am told the notes are as good as the shares. I am told many things.',
    win: 'The notes are redeemed before the decree. The convent repairs its roof and says nothing.',
    fail: 'She accepts the loss with a silence that lasts longer than the crash.',
  },
  { id: 'engineer', stage: 'vienna1873', name: 'Herr Walz', calling: 'Railway engineer',
    monogram: 'HW', tint: '#e8d9a8', stake: 70, goal: 160,
    ask: 'I have and shares and a tunnel contract. The shares are collateral for the tunnel. One of them is lying.',
    win: 'The tunnel is finished. The shares were sold before the ninth of May.',
    fail: 'The tunnel is unfinished, the shares are gone, and the contract is with a bank that no longer exists.',
  },
  { id: 'clerk', stage: 'berlin1923', name: 'Frau Vogel', calling: 'Bank clerk, Mitte',
    monogram: 'FV', tint: '#f0c98a', stake: 30, goal: 90,
    ask: 'Payday is at noon. By evening it buys a tram ticket. Give me something that survives the afternoon.',
    win: 'She converts the moment the session closes. The Rentenmark arrives while she still has something to convert.',
    fail: 'She buys the tram ticket. It is, economically, the best trade available.',
  },
  { id: 'cabbie', stage: 'newyork1929', name: 'Sal the Cabbie', calling: 'Hack licence, Lower East Side',
    monogram: 'SC', tint: '#cfd8e0', stake: 80, goal: 150,
    ask: 'A fare tipped me in a stock certificate. My brother-in-law says it is better than a car. My brother-in-law is a bartender.',
    win: 'He sells the certificate into the September bid and buys a second cab.',
    fail: 'The certificate is wallpaper. He keeps it on the wall of the garage, framed.',
  },
  { id: 'teacher', stage: 'budapest1946', name: 'Ilona, schoolmistress', calling: 'Eighth district school',
    monogram: 'IS', tint: '#f0d0b0', stake: 25, goal: 70,
    ask: 'My salary is re-priced at noon. The grocery is a block further. You will understand if I ask for the floor, not the ceiling.',
    win: 'She buys a year of coal and a book for the school. The forint is a rumour with a stamp.',
    fail: 'The salary is worthless by dinner. She teaches the arithmetic anyway.',
  },
  { id: 'comptroller', stage: 'moon1969', name: 'Miss Ellery', calling: 'Apollo budget comptroller, Houston',
    monogram: 'ME', tint: '#dfe8ff', stake: 75, goal: 170,
    ask: 'The program is a public good with a line item. Land the pads before the appropriations committee lands us.',
    win: 'The outlay curve holds. She books the landing as the one line item that paid for itself.',
    fail: 'The line item is cut. The Moon does not invoice, but the committee does.',
  },
  { id: 'sararyman', stage: 'tokyo1989', name: 'Kobayashi-san', calling: 'Salaryman, Marunouchi',
    monogram: 'KS', tint: '#c8f0e8', stake: 90, goal: 180,
    ask: 'My pension is in the index and my mortgage is in the land. I have been told both can only rise.',
    win: 'He sells the land before the Ministry closes the loans and holds the index all the way down. One of those is not luck.',
    fail: 'He does what everyone does. Everyone does it at the same time.',
  },
  { id: 'driver', stage: 'mexico1994', name: 'Doña María', calling: 'Taxi driver, DF',
    monogram: 'DM', tint: '#e8f0c0', stake: 55, goal: 130,
    ask: 'I get paid in pesos and I buy the car parts with dollars. Make the two numbers agree.',
    win: 'The pesos go to dollars on the nineteenth. The car runs through the new year.',
    fail: 'The repair bill doubles by Christmas. The car does not pass inspection.',
  },
  { id: 'physicist', stage: 'moscow1998', name: 'Dr. Zorina', calling: 'Physicist, Akademgorodok',
    monogram: 'DZ', tint: '#d0dce4', stake: 45, goal: 120,
    ask: 'They paid us in GKOs and told us they were maturity, not risk. I am a physicist; I measure.',
    win: 'She sells the paper before the seventeenth and buys a generator, which is the more reliable asset.',
    fail: 'The paper is defaulted. She keeps the envelope for warmth.',
  },
  { id: 'nurse', stage: 'newyork2008', name: 'Angela from Queens', calling: 'Registered nurse',
    monogram: 'AQ', tint: '#c8ccff', stake: 65, goal: 155,
    ask: 'My brother says the house is my asset. My mother says the house is where I live. The bank agrees with my brother.',
    win: 'The house is refinanced before the Lehman weekend. The paperwork is the only heroic act in the story.',
    fail: 'The adjustable rate resets. The house becomes the bank’s asset in the legal sense.',
  },
  { id: 'genovesebanker', stage: 'genoa1622', name: 'Signor Adorno', calling: 'Clerk of the Casa di San Giorgio',
    monogram: 'SA', tint: '#d8c890', stake: 55, goal: 130,
    ask: 'The republic pays its soldiers with claims on the bank. I hold the ledger; you hold the flight. Make the claim worth the paper.',
    win: 'The luoghi clear at par. The bank books the interest and the republic forgets the debt until the next war.',
    fail: 'The claim is marked to a market that has stopped answering. The ledger is closed, not forgiven.',
  },
  { id: 'continental', stage: 'boston1775', name: 'Mistress Reed', calling: 'Innkeeper, Cambridge',
    monogram: 'MR', tint: '#e8e0c0', stake: 35, goal: 95,
    ask: 'I take the Congress’s paper from soldiers and give them supper. Every week it buys less supper. Fly the difference.',
    win: 'She converts the paper before the next emission and fills the cellar with salt and flour.',
    fail: 'The paper is wallpaper by winter. She keeps the ledger of suppers anyway.',
  },
  { id: 'fairporter', stage: 'chicago1893', name: 'Owen the Fair Porter', calling: 'Columbian Exposition, Machinery Hall',
    monogram: 'OP', tint: '#d8c8a0', stake: 60, goal: 145,
    ask: 'The Fair is all futures and the pit is all fear. I move crates for both. Do not let the silver clause land on me.',
    win: 'He sells the wheat before the repeal and spends the fair week on the Midway, which is the only real asset.',
    fail: 'The crop is sold twice and the bank takes the difference. He goes back to moving crates.',
  },
  { id: 'miner', stage: 'bitcoin2026', name: 'Node Nine', calling: 'A volunteer node and a cold wallet',
    monogram: 'N9', tint: '#7cf0c0', stake: 100, goal: 220,
    ask: 'No institution is backing this account. There is only the rule that nobody may overdraw it. Land the proof-of-work pads.',
    win: 'The chain accepts the block. The balance is real because everyone who checked says it is.',
    fail: 'The wallet is intact. The exchange is not. Custody was the whole argument.',
  },
];

export function clientForStage(stageId) {
  return CLIENTS.find((c) => c.stage === stageId) || CLIENTS[0];
}

export function advisorById(id) {
  return ADVISORS.find((a) => a.id === id) || ADVISORS[0];
}

/**
 * Verified quotes only. Where a line is a paraphrase it is labelled as such
 * in the Ledger; the Salon page prints them under the thinker's name and the
 * concept, never as a fabricated witticism.
 */
export const QUOTE_NOTE = 'Quotes are attested in the sources named in the Ledger unless marked paraphrase.';

// v0.70 append-only client rows for the five new eras.
CLIENTS.push(...CLIENTS_070);
