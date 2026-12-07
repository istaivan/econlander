/**
 * EVENTS — the historical tape's headlines.
 *
 * Every entry is a real, dated event in the life of the market on screen.
 * `kind:'law'` events are legislative or central-bank acts: they flash the
 * whole screen, move the tape, and change the rules for the rest of the leg.
 * The rest are crises, panics and structural shocks.
 *
 * Effects are deliberately blunt and legible:
 *   vol      multiply the local clock/scroll rate (the market's own tempo)
 *   spawn    inject N extra hazard ships immediately
 *   flash    screen wash colour
 *   shield   delta to the ship's shield bank
 *   fuel     delta to fuel
 *   score    multiplier delta for this leg (additive)
 *   tax      one-off fractional take from the leg's banked score
 *   rate     one-off clock-rate multiplier for the rest of the leg
 *   repair   free hull repair
 */
import { EVENTS_070, HUMDRUM_070 } from './eras070.js';

export const EVENTS = [
  // ── AMSTERDAM 1602–1637 ───────────────────────────────────────────────────
  { id: 'voc1602', stage: 'amsterdam1602', date: '1602-03-20', kind: 'law', headline: 'VOC CHARTER GRANTED', concept: 'trade',
    body: 'The States-General grants the Vereenigde Oostindische Compagnie a 21-year monopoly on the Dutch spice trade. Its shares are the first to trade on a permanent secondary market.',
    effect: { vol: 0.85, score: 0.1, flash: '#8fe3d6' } },
  { id: 'wissel1609', stage: 'amsterdam1602', date: '1609-04-06', kind: 'law', headline: 'WISSELBANK OPENS', concept: 'banking',
    body: 'Amsterdam’s exchange bank begins accepting deposits and clearing bills. Bank money becomes the safe asset of Northern Europe; the city’s merchants stop moving coin in carts.',
    effect: { shield: 25, vol: 0.9, flash: '#8fe3d6' } },
  { id: 'short1610', stage: 'amsterdam1602', date: '1610-02-01', kind: 'law', headline: 'NAKED SHORTING BANNED', concept: 'speculation',
    body: 'The States of Holland forbid selling VOC shares you do not own. The practice moves next door, precisely as the statute’s drafters feared.',
    effect: { tax: 0.08, spawn: 3, flash: '#f2d27a' } },
  { id: 'windhandel1636', stage: 'amsterdam1602', date: '1636-11-01', kind: 'crisis', headline: 'THE WIND TRADE', concept: 'bubbles',
    body: 'Tulip futures change hands without bulbs ever leaving the ground. Prices are quoted in “wind” — paper claims on a crop that has not been dug.',
    effect: { vol: 1.5, spawn: 4, score: 0.2, flash: '#ffcf6b' } },
  { id: 'tulipcrash', stage: 'amsterdam1602', date: '1637-02-03', kind: 'crisis', headline: 'TULIP CONTRACTS COLLAPSE', concept: 'crashes',
    body: 'The first bulb auction of the season finds no bidders. Within days, contracts worth a canal house are worth nothing, and the Haarlem courts are asked to decide who pays.',
    effect: { vol: 2.2, spawn: 5, shield: -20, flash: '#ff5a4a' } },
  { id: 'tuliphalt', stage: 'amsterdam1602', date: '1637-04-27', kind: 'law', headline: 'TULIP TRADE SUSPENDED', concept: 'regulation',
    body: 'The States of Holland suspend enforcement of tulip futures contracts, effectively voiding the market rather than resolving it. The ruling is remembered as a template for regulators everywhere.',
    effect: { rate: 0.7, tax: 0.1, flash: '#f2d27a' } },

  // ── LONDON 1719–1721 ─────────────────────────────────────────────────────
  { id: 'ssc1711', stage: 'london1720', date: '1719-01-01', kind: 'law', headline: 'SOUTH SEA HOUSE OPENS ITS BOOKS', concept: 'debt',
    body: 'The South Sea Company proposes to take on the national debt in exchange for a monopoly on trade with South America. Parliament likes the arithmetic more than the geography.',
    effect: { score: 0.1, vol: 1.0, flash: '#d8e8a8' } },
  { id: 'king1720', stage: 'london1720', date: '1720-02-04', kind: 'law', headline: 'THE KING TAKES THE CHAIR', concept: 'institutions',
    body: 'George I accepts the governorship of the South Sea Company. The market reads a royal patron as a guarantee. It is not one.',
    effect: { vol: 1.2, spawn: 2, flash: '#f0b860' } },
  { id: 'bubbleact', stage: 'london1720', date: '1720-06-11', kind: 'law', headline: 'THE BUBBLE ACT', concept: 'regulation',
    body: 'Parliament requires a royal charter for joint-stock companies and restricts their issuance. The intent is to suppress “mischievous projects”; the effect is to chill every promoter but the one in the room.',
    effect: { vol: 1.35, spawn: 5, tax: 0.06, flash: '#f0b860' } },
  { id: 'sscpeak', stage: 'london1720', date: '1720-08-01', kind: 'crisis', headline: 'ONE THOUSAND POUNDS', concept: 'bubbles',
    body: 'The share touches £1,000. Subscriptions are paid in instalments, so the marginal buyer is leveraged against a stock that will not pay a dividend for a generation.',
    effect: { vol: 1.8, spawn: 4, score: 0.25, flash: '#d8e8a8' } },
  { id: 'sscbreak', stage: 'london1720', date: '1720-09-30', kind: 'crisis', headline: 'THE BOOK IS CLOSED', concept: 'crashes',
    body: 'Confidence breaks and the share falls through £300 in weeks. The company’s trade with a closed empire cannot service the debt it has promised to take on.',
    effect: { vol: 2.4, spawn: 6, shield: -25, flash: '#ff5a4a' } },
  { id: 'sscquake', stage: 'london1720', date: '1721-03-01', kind: 'law', headline: 'PARLIAMENT INQUIRES', concept: 'institutions',
    body: 'A parliamentary inquiry names the company’s directors and their accounts. The political cost of rescue becomes higher than the financial cost of the collapse.',
    effect: { rate: 0.75, tax: 0.08, flash: '#f0b860' } },

  // ── PARIS 1719–1721 ──────────────────────────────────────────────────────
  { id: 'law1716', stage: 'paris1720', date: '1719-01-01', kind: 'law', headline: 'BANQUE GÉNÉRALE', concept: 'centralbank',
    body: 'John Law’s bank issues notes redeemable in coin and lends to the state. The notes circulate at a premium because they are more convenient than the coin they replace.',
    effect: { shield: 20, vol: 1.0, flash: '#e0c2ff' } },
  { id: 'occident1719', stage: 'paris1720', date: '1719-05-01', kind: 'law', headline: 'COMPAGNIE DES INDES', concept: 'speculation',
    body: 'The Mississippi company is granted tobacco and trade privileges and the right to issue further shares. France’s debt is refitted as equity.',
    effect: { spawn: 3, score: 0.15, flash: '#ffcf6b' } },
  { id: 'royale', stage: 'paris1720', date: '1719-12-01', kind: 'law', headline: 'A PRIVATE BANK BECOMES ROYAL', concept: 'centralbank',
    body: 'The bank is renamed and taken under royal control. Its notes are now backed by a promise, and the promise is backed by the share price.',
    effect: { vol: 1.4, spawn: 4, flash: '#e0c2ff' } },
  { id: 'lawhalve', stage: 'paris1720', date: '1720-05-21', kind: 'law', headline: 'NOTES HALVED BY DECREE', concept: 'hyperinflation',
    body: 'A royal edict halves the value of banknotes and caps share values. What is designed as a technical measure is heard as a default.',
    effect: { tax: 0.15, vol: 2.0, shield: -15, flash: '#ff5a4a' } },
  { id: 'lawlegal', stage: 'paris1720', date: '1720-10-01', kind: 'law', headline: 'BANKNOTES CEASE TO BE LEGAL TENDER', concept: 'fiat',
    body: 'The notes lose their legal-tender status. The system does not unwind; it is simply disowned by its issuer.',
    effect: { vol: 2.2, spawn: 6, score: -0.15, flash: '#ff5a4a' } },
  { id: 'lawflee', stage: 'paris1720', date: '1720-12-15', kind: 'crisis', headline: 'LAW LEAVES PARIS', concept: 'crashes',
    body: 'The Controller-General goes into exile. The Compagnie is wound down; the note-holders are left with a lottery and a political lesson.',
    effect: { rate: 0.8, tax: 0.12, flash: '#e0c2ff' } },

  // ── VIENNA 1871–1875 ─────────────────────────────────────────────────────
  { id: 'gruender', stage: 'vienna1873', date: '1871-05-01', kind: 'crisis', headline: 'THE FOUNDERS’ BOOM', concept: 'leverage',
    body: 'A liberal constitution, railway concessions and easy credit produce a wave of new banks, breweries and building societies. Shares are bought on margin and pledged for more margin.',
    effect: { vol: 1.3, spawn: 3, score: 0.15, flash: '#e8d9a8' } },
  { id: 'crash1873', stage: 'vienna1873', date: '1873-05-09', kind: 'crisis', headline: 'BLACK FRIDAY ON THE BÖRSE', concept: 'crashes',
    body: 'The Vienna exchange breaks. Within three days the index has lost a third of its value, and the margin loans that funded the boom are called at once.',
    effect: { vol: 2.6, spawn: 7, shield: -30, flash: '#ff5a4a' } },
  { id: 'suspend1873', stage: 'vienna1873', date: '1873-06-01', kind: 'law', headline: 'TRADING SUSPENDED', concept: 'regulation',
    body: 'The exchange closes to stop the cascade. A closed market is not a calm one: it is a queue that cannot price itself.',
    effect: { rate: 0.65, tax: 0.1, flash: '#e8d9a8' } },
  { id: 'bankfail1873', stage: 'vienna1873', date: '1873-09-01', kind: 'crisis', headline: 'THE BANKS FOLLOW THE SHARES', concept: 'banking',
    body: 'Bank failures convert a market crash into a credit contraction. Railway shares held as collateral are marked at prices nobody will bid.',
    effect: { vol: 2.0, spawn: 5, shield: -20, flash: '#ff5a4a' } },
  { id: 'rail1874', stage: 'vienna1873', date: '1874-03-01', kind: 'crisis', headline: 'RAILWAY ORDERS CANCELLED', concept: 'deflation',
    body: 'Railway companies cancel orders and lay off workers. The industrial recession outlasts the financial panic by years.',
    effect: { rate: 0.8, spawn: 4, fuel: -20, flash: '#d09a4a' } },
  { id: 'recovery1875', stage: 'vienna1873', date: '1875-03-01', kind: 'law', headline: 'A NEW BANKING LAW', concept: 'institutions',
    body: 'Vienna tightens banking supervision and disclosure. The rulebook is written in the shadow of the collapse it is too late to prevent.',
    effect: { shield: 25, vol: 0.9, flash: '#e8d9a8' } },

  // ── BERLIN 1922–1923 ─────────────────────────────────────────────────────
  { id: 'rathenau', stage: 'berlin1923', date: '1922-06-24', kind: 'crisis', headline: 'RATHENAU ASSASSINATED', concept: 'institutions',
    body: 'Foreign Minister Walther Rathenau is murdered by right-wing extremists. The mark falls as reparations politics harden and capital flees.',
    effect: { vol: 1.5, spawn: 4, flash: '#b83232' } },
  { id: 'ruhr', stage: 'berlin1923', date: '1923-01-11', kind: 'crisis', headline: 'FRANCE OCCUPIES THE RUHR', concept: 'trade',
    body: 'French and Belgian troops occupy the Ruhr to extract reparations in kind. Berlin finances passive resistance by printing, which is the point of no return.',
    effect: { vol: 1.8, spawn: 5, score: 0.1, flash: '#b83232' } },
  { id: 'millionnote', stage: 'berlin1923', date: '1923-07-01', kind: 'law', headline: 'THE MILLION-MARK NOTE', concept: 'hyperinflation',
    body: 'The Reichsbank issues a million-mark note. Within weeks it will be worth less than the paper it is printed on, and larger denominations are already on the press.',
    effect: { tax: 0.18, vol: 2.2, spawn: 4, flash: '#f0c98a' } },
  { id: 'peakprint', stage: 'berlin1923', date: '1923-10-15', kind: 'crisis', headline: 'TWENTY-FIVE BILLION TO THE DOLLAR', concept: 'seigniorage',
    body: 'The printing presses run three shifts. Wages are paid daily and spent within the hour; shops reprice between the customer entering and leaving.',
    effect: { vol: 2.8, tax: 0.2, shield: -20, flash: '#ff5a4a' } },
  { id: 'rentenmark', stage: 'berlin1923', date: '1923-11-15', kind: 'law', headline: 'THE RENTENMARK', concept: 'centralbank',
    body: 'A new currency is issued at 1:1,000,000,000,000 paper marks, secured by a mortgage on German land and industry. The printing of paper marks stops.',
    effect: { rate: 0.65, shield: 30, score: 0.2, flash: '#f0c98a' } },
  { id: 'schacht', stage: 'berlin1923', date: '1923-11-20', kind: 'law', headline: 'SCHACHT TAKES THE CURRENCY', concept: 'time_inconsistency',
    body: 'Hjalmar Schacht becomes Reich Currency Commissioner and refuses further note issuance. Credibility arrives as a person with a veto.',
    effect: { shield: 20, vol: 0.85, flash: '#f0c98a' } },

  // ── NEW YORK 1929–1932 ───────────────────────────────────────────────────
  { id: 'peak1929', stage: 'newyork1929', date: '1929-09-03', kind: 'crisis', headline: 'DOW AT 381', concept: 'bubbles',
    body: 'The Dow closes at 381.17, a record. Broker loans finance a large share of the run-up, and the collateral is the same stock being bought.',
    effect: { vol: 1.6, spawn: 4, score: 0.2, flash: '#60e0a0' } },
  { id: 'thursday', stage: 'newyork1929', date: '1929-10-24', kind: 'crisis', headline: 'BLACK THURSDAY', concept: 'crashes',
    body: 'Volume reaches twelve million shares. The ticker falls hours behind the trading floor, so no one knows the price at which they have just traded.',
    effect: { vol: 2.6, spawn: 7, shield: -25, flash: '#ff5a4a' } },
  { id: 'tuesday', stage: 'newyork1929', date: '1929-10-29', kind: 'crisis', headline: 'BLACK TUESDAY', concept: 'debt_deflation',
    body: 'The Dow falls 11.7% on sixteen million shares. Margin calls force selling into a market with no bids, which forces further calls.',
    effect: { vol: 3.0, spawn: 8, shield: -30, score: -0.15, flash: '#ff5a4a' } },
  { id: 'smoot', stage: 'newyork1929', date: '1930-06-17', kind: 'law', headline: 'SMOOT–HAWLEY TARIFF SIGNED', concept: 'trade',
    body: 'The tariff raises duties on more than 20,000 imported goods. Twenty-five trading partners retaliate, and world trade contracts by two thirds.',
    effect: { tax: 0.12, vol: 1.8, spawn: 5, flash: '#ffcf6b' } },
  { id: 'bankus', stage: 'newyork1929', date: '1930-12-11', kind: 'crisis', headline: 'BANK OF UNITED STATES FAILS', concept: 'bank_run',
    body: 'The largest commercial bank failure in US history to that date. Depositors in every borough queue; the failure converts a market crash into a money-stock collapse.',
    effect: { vol: 2.2, shield: -25, tax: 0.1, flash: '#ff5a4a' } },
  { id: 'gold1931', stage: 'newyork1929', date: '1931-09-21', kind: 'crisis', headline: 'BRITAIN LEAVES GOLD', concept: 'gold',
    body: 'Sterling comes off the gold standard. The international monetary system fragments into currency blocs, and every central bank’s gold ratio is suddenly a political question.',
    effect: { vol: 2.0, spawn: 6, flash: '#cfd8e0' } },
  { id: 'trough1932', stage: 'newyork1929', date: '1932-07-08', kind: 'law', headline: 'THE TROUGH', concept: 'deflation',
    body: 'The Dow closes at 41.22, down 89% from the peak. The recovery will take twenty-five years in nominal terms, which is why the chart is drawn to include it.',
    effect: { rate: 0.6, repair: 25, flash: '#cfd8e0' } },

  // ── BUDAPEST 1945–1946 ───────────────────────────────────────────────────
  { id: 'pengo1945', stage: 'budapest1946', date: '1945-07-01', kind: 'crisis', headline: 'WAGES INDEXED TO PRICES', concept: 'inflation',
    body: 'Budapest indexes wages to the cost of living. Indexation makes inflation self-propagating: every price rise is immediately a wage rise, which is a price rise.',
    effect: { vol: 1.6, spawn: 3, flash: '#ff8a5c' } },
  { id: 'note100k', stage: 'budapest1946', date: '1946-01-15', kind: 'law', headline: 'ONE HUNDRED THOUSAND PENGŐ', concept: 'hyperinflation',
    body: 'A new note is printed with more zeroes. The government’s own revenues are worth less than the ink and the labour of collecting them.',
    effect: { tax: 0.2, vol: 2.2, spawn: 4, flash: '#ff8a5c' } },
  { id: 'adopengo', stage: 'budapest1946', date: '1946-05-15', kind: 'law', headline: 'THE TAX PENGŐ', concept: 'seigniorage',
    body: 'Taxes are assessed in a gold-indexed unit, the adópengő, and paid in pengő at the day’s rate. The state protects itself from the tax it is imposing on everyone else.',
    effect: { tax: 0.15, vol: 1.8, spawn: 4, flash: '#ffcf6b' } },
  { id: 'note100q', stage: 'budapest1946', date: '1946-07-15', kind: 'crisis', headline: 'ONE HUNDRED QUINTILLION PENGŐ', concept: 'hyperinflation',
    body: 'The note is printed but never issued in circulation. By the time it is ready, a hundred quintillion pengő buys less than a postage stamp.',
    effect: { vol: 3.0, tax: 0.22, shield: -25, flash: '#ff5a4a' } },
  { id: 'forint', stage: 'budapest1946', date: '1946-08-01', kind: 'law', headline: 'THE FORINT', concept: 'centralbank',
    body: 'The forint replaces the pengő at 400 quadrillion to one. The stabilisation holds because the budget is balanced, the note issue is capped, and the politics finally permits it.',
    effect: { rate: 0.6, shield: 35, score: 0.25, flash: '#ffcf6b' } },

  // ── TOKYO 1989–1992 ──────────────────────────────────────────────────────
  { id: 'nikkei38915', stage: 'tokyo1989', date: '1989-12-29', kind: 'crisis', headline: 'NIKKEI AT 38,915.87', concept: 'bubbles',
    body: 'The index closes the year at its all-time high. Tokyo land is valued at four times the United States; the Imperial Palace grounds are said to be worth more than California.',
    effect: { vol: 1.7, spawn: 4, score: 0.3, flash: '#ff6b8a' } },
  { id: 'boj1990', stage: 'tokyo1989', date: '1990-01-15', kind: 'law', headline: 'THE BOJ TIGHTENS', concept: 'interest',
    body: 'The Bank of Japan has raised the discount rate repeatedly. The bubble was fuelled by cheap money and collateralised land; both are now repriced.',
    effect: { vol: 1.8, shield: -15, spawn: 4, flash: '#c8f0e8' } },
  { id: 'land1990', stage: 'tokyo1989', date: '1990-03-27', kind: 'law', headline: 'LAND LENDING RESTRICTED', concept: 'regulation',
    body: 'The Ministry of Finance imposes quantitative limits on real-estate lending. Loans against land stop, and the collateral chain that supported the equity market goes slack.',
    effect: { tax: 0.1, vol: 1.5, flash: '#ff6b8a' } },
  { id: 'oil1990', stage: 'tokyo1989', date: '1990-08-02', kind: 'crisis', headline: 'GULF CRISIS, OIL SPIKE', concept: 'trade',
    body: 'Iraq invades Kuwait. Japan imports nearly all its energy; a price spike is a terms-of-trade shock to the entire corporate sector whose shares are the index.',
    effect: { vol: 2.0, fuel: -20, spawn: 5, flash: '#ffcf6b' } },
  { id: 'bubbleburst1991', stage: 'tokyo1989', date: '1991-07-01', kind: 'crisis', headline: 'THE BUBBLE IS OFFICIAL', concept: 'debt_deflation',
    body: 'Land prices in the six largest cities fall for the first time in seventeen years. Bank balance sheets are full of loans collateralised at prices that no longer exist.',
    effect: { vol: 2.2, shield: -25, spawn: 6, flash: '#ff5a4a' } },
  { id: 'nikkei14309', stage: 'tokyo1989', date: '1992-08-18', kind: 'crisis', headline: '14,309', concept: 'deflation',
    body: 'The index is down 63% from the peak. The “lost decade” is not a decade; it is the beginning of a balance-sheet adjustment that outlasts several governments.',
    effect: { rate: 0.55, repair: 20, flash: '#c8f0e8' } },

  // ── MEXICO 1994–1995 ─────────────────────────────────────────────────────
  { id: 'nafta', stage: 'mexico1994', date: '1994-01-01', kind: 'law', headline: 'NAFTA IN FORCE', concept: 'trade',
    body: 'The North American Free Trade Agreement removes tariffs on most goods. Mexican exports rise, and so does the current-account deficit that must be financed.',
    effect: { score: 0.1, vol: 1.0, flash: '#e8f0c0' } },
  { id: 'colosio', stage: 'mexico1994', date: '1994-03-23', kind: 'crisis', headline: 'COLOSIO ASSASSINATED', concept: 'institutions',
    body: 'The ruling party’s presidential candidate is murdered in Tijuana. Country risk re-prices; the peso’s crawling band is tested for the first time.',
    effect: { vol: 1.9, spawn: 5, shield: -15, flash: '#ff5a4a' } },
  { id: 'tesobono', stage: 'mexico1994', date: '1994-04-15', kind: 'law', headline: 'THE TESOBONO PIVOT', concept: 'debt',
    body: 'The government shifts its borrowing into short-term dollar-indexed tesobonos. The debt is now a bet on the exchange rate the government itself manages.',
    effect: { tax: 0.12, vol: 1.5, spawn: 4, flash: '#e0a030' } },
  { id: 'deval', stage: 'mexico1994', date: '1994-12-20', kind: 'law', headline: 'THE BAND BREAKS', concept: 'sudden_stop',
    body: 'The peso is devalued and then allowed to float. Reserves are nearly exhausted; the short-term dollar debt has doubled in peso terms overnight.',
    effect: { vol: 2.6, spawn: 7, shield: -30, flash: '#ff5a4a' } },
  { id: 'rescue1995', stage: 'mexico1994', date: '1995-01-31', kind: 'law', headline: 'THE RESCUE PACKAGE', concept: 'moral_credit',
    body: 'A US-led package guarantees Mexican obligations. The immediate crisis eases; the precedent is priced into every emerging-market spread for the next decade.',
    effect: { shield: 30, rate: 0.75, score: -0.1, flash: '#e8f0c0' } },
  { id: 'tequila_effect', stage: 'mexico1994', date: '1995-03-01', kind: 'crisis', headline: 'THE TEQUILA EFFECT', concept: 'sudden_stop',
    body: 'Contagion reaches Argentina, Brazil and the Philippines. Investors do not distinguish between countries with different fundamentals until after they have sold.',
    effect: { vol: 2.2, spawn: 6, flash: '#ff5a4a' } },

  // ── MOSCOW 1997–1998 ────────────────────────────────────────────────────
  { id: 'inflow1997', stage: 'moscow1998', date: '1997-04-01', kind: 'crisis', headline: 'THE CARRY INTO RUSSIA', concept: 'forex',
    body: 'High rouble yields attract foreign capital. The trade works until the exchange rate moves, and the exchange rate is a policy choice.',
    effect: { vol: 1.4, score: 0.15, spawn: 3, flash: '#d0dce4' } },
  { id: 'gkopyramid', stage: 'moscow1998', date: '1998-05-27', kind: 'crisis', headline: 'THE GKO PYRAMID', concept: 'debt',
    body: 'Short-term rouble paper yields 60% and is refinanced with new paper. A pyramid is not a Ponzi scheme, but it requires an ever-larger buyer.',
    effect: { vol: 1.8, tax: 0.1, spawn: 4, flash: '#c03040' } },
  { id: 'imf1998', stage: 'moscow1998', date: '1998-07-13', kind: 'law', headline: 'THE IMF PACKAGE', concept: 'moral_credit',
    body: 'A $22.6bn package is agreed. The Duma refuses to pass the tax measures, and the money is disbursed into a budget that is still printing.',
    effect: { shield: 20, score: -0.12, vol: 1.6, flash: '#d0dce4' } },
  { id: 'default1998', stage: 'moscow1998', date: '1998-08-17', kind: 'law', headline: 'DEFAULT AND DEVALUATION', concept: 'sovereign',
    body: 'Russia defaults on domestic debt, devalues the rouble and imposes a 90-day moratorium on bank payments. The corridor shuts in a single announcement.',
    effect: { vol: 3.0, spawn: 8, shield: -35, score: -0.2, flash: '#ff5a4a' } },
  { id: 'ltcm1998', stage: 'moscow1998', date: '1998-09-23', kind: 'crisis', headline: 'LTCM IS RESCUED', concept: 'leverage',
    body: 'A consortium of banks recapitalises Long-Term Capital Management. Its positions were small; its leverage and its correlation were not.',
    effect: { shield: 15, vol: 2.0, spawn: 5, flash: '#c03040' } },
  { id: 'rtsbottom', stage: 'moscow1998', date: '1998-12-15', kind: 'law', headline: 'THE FLOOR', concept: 'deflation',
    body: 'The RTS finds a floor a third of its peak. The recovery belongs to the next oil cycle, not to the institutions that survived.',
    effect: { rate: 0.6, repair: 20, flash: '#d0dce4' } },

  // ── NEW YORK 2008 ───────────────────────────────────────────────────────
  { id: 'bear', stage: 'newyork2008', date: '2008-03-16', kind: 'crisis', headline: 'BEAR STEARNS IS SOLD', concept: 'liquidity',
    body: 'JPMorgan acquires Bear Stearns with a Federal Reserve backstop. The repo market learns that a broker-dealer can lose its funding in a weekend.',
    effect: { vol: 1.7, shield: -15, spawn: 4, flash: '#ff4d6a' } },
  { id: 'lehman', stage: 'newyork2008', date: '2008-09-15', kind: 'crisis', headline: 'LEHMAN BROTHERS FAILS', concept: 'shadowbank',
    body: 'The fourth-largest investment bank files for bankruptcy. Money market funds break the buck, repo haircuts spike, and the shadow banking system runs.',
    effect: { vol: 3.0, spawn: 9, shield: -35, score: -0.2, flash: '#ff4d6a' } },
  { id: 'aig', stage: 'newyork2008', date: '2008-09-16', kind: 'law', headline: 'AIG IS TAKEN OVER', concept: 'derivatives',
    body: 'The insurer is rescued because its credit-default-swap book would have failed every counterparty at once. The derivatives were the transmission channel.',
    effect: { shield: 20, vol: 2.3, spawn: 5, flash: '#c8ccff' } },
  { id: 'tarp', stage: 'newyork2008', date: '2008-10-03', kind: 'law', headline: 'TARP ENACTED', concept: 'bailout',
    body: 'A $700bn programme buys troubled assets and injects capital into banks. The bill passes on the second attempt, after the first rejection costs the market 8%.',
    effect: { shield: 35, score: -0.12, vol: 1.6, flash: '#c8ccff' } },
  { id: 'cuts2008', stage: 'newyork2008', date: '2008-10-08', kind: 'law', headline: 'COORDINATED RATE CUT', concept: 'centralbank',
    body: 'Six central banks cut rates together. The move is a signal about the scale of the problem as much as a stimulus.',
    effect: { rate: 0.8, vol: 1.5, shield: 15, flash: '#c8ccff' } },
  { id: 'stimulus2009', stage: 'newyork2008', date: '2009-02-17', kind: 'law', headline: 'THE AMERICAN RECOVERY ACT', concept: 'fiscal',
    body: 'A $787bn fiscal package passes with tax cuts and infrastructure spending. The policy debate is about multipliers; the market debate is about solvency.',
    effect: { shield: 25, score: 0.15, vol: 1.2, flash: '#c8ccff' } },
  { id: 'bottom2009', stage: 'newyork2008', date: '2009-03-09', kind: 'law', headline: '676.53', concept: 'sentiment',
    body: 'The S&P closes at its low. The recovery begins before the unemployment rate peaks, which is why the labour market is a lagging indicator and the market is not the economy.',
    effect: { rate: 0.55, repair: 25, flash: '#c8ccff' } },

  // ── BITCOIN 2010–2026 ───────────────────────────────────────────────────
  { id: 'pizza', stage: 'bitcoin2026', date: '2010-05-22', kind: 'crisis', headline: '10,000 BTC FOR TWO PIZZAS', concept: 'bitcoin',
    body: 'The first documented commercial transaction on the network. It is either the most expensive pizza in history or the cheapest customer-acquisition cost ever recorded.',
    effect: { score: 0.2, spawn: 2, flash: '#ffd27a' } },
  { id: 'parity', stage: 'bitcoin2026', date: '2011-02-09', kind: 'crisis', headline: 'PARITY WITH THE DOLLAR', concept: 'bitcoin',
    body: 'One bitcoin trades at one dollar. The first bubble takes it to $32 and back to $2 within a year; the pattern will be called a cycle and treated as a law.',
    effect: { vol: 1.6, spawn: 4, flash: '#7cf0c0' } },
  { id: 'mtgox', stage: 'bitcoin2026', date: '2014-02-24', kind: 'crisis', headline: 'MT. GOX COLLAPSES', concept: 'crypto_risk',
    body: 'The largest exchange stops withdrawals and files for bankruptcy. “Not your keys, not your coins” becomes a risk-management slogan rather than a preference.',
    effect: { shield: -25, tax: 0.12, spawn: 5, flash: '#ff5a4a' } },
  { id: 'etf', stage: 'bitcoin2026', date: '2024-01-10', kind: 'law', headline: 'SPOT ETF APPROVED', concept: 'regulation',
    body: 'US regulators approve spot bitcoin exchange-traded products. The asset is wrapped in the most regulated plumbing in finance, which is either adoption or capture.',
    effect: { shield: 25, score: 0.15, vol: 1.3, flash: '#7cf0c0' } },
  { id: 'ftx', stage: 'bitcoin2026', date: '2022-11-11', kind: 'crisis', headline: 'FTX FAILS', concept: 'crypto_risk',
    body: 'An exchange that was also a trading desk and a token issuer collapses into bankruptcy. The failure is a classic counterparty run, denominated in a new unit.',
    effect: { vol: 2.6, shield: -30, tax: 0.15, flash: '#ff5a4a' } },
  { id: 'halving', stage: 'bitcoin2026', date: '2024-04-20', kind: 'law', headline: 'THE FOURTH HALVING', concept: 'bitcoin',
    body: 'The block subsidy falls to 3.125 BTC. Supply growth is cut in code, on schedule, without a committee — the entire monetary policy in one line of software.',
    effect: { rate: 0.85, score: 0.2, shield: 15, flash: '#ffd27a' } },
  { id: 'now2026', stage: 'bitcoin2026', date: '2026-12-04', kind: 'law', headline: 'THE TAPE IS NOT OVER', concept: 'secular_debt',
    body: 'The last anchor is the present day, which is not a historical fact yet. Every chart in this game ends at a price that someone was willing to pay.',
    effect: { vol: 1.0, repair: 30, flash: '#7cf0c0' } },

  // ── The philosophy wing: four dated arguments the market had to price ────
  { id: 'justprice1610', stage: 'amsterdam1602', date: '1610-07-01', kind: 'law', headline: 'THE JUST PRICE', concept: 'moral_economy',
    body: 'The exchange elders debate whether a grain factor may charge what the winter asks. The contract is legal; the town calls it a racket. Legitimacy is priced alongside the bill.',
    effect: { tax: 0.03, score: 0.1, flash: '#c8a24a' } },
  { id: 'charity1720', stage: 'london1720', date: '1720-05-01', kind: 'law', headline: 'THE CHARITY SERMON', concept: 'care_ethics',
    body: 'A subscription is raised for the families ruined by the Bubble. The rescue is non-excludable, the donors are not reimbursed, and the room discovers that care is infrastructure.',
    effect: { shield: 15, tax: 0.02, flash: '#d8e8a8' } },
  { id: 'social1923', stage: 'berlin1923', date: '1923-09-01', kind: 'crisis', headline: 'THE SOCIAL QUESTION', concept: 'justice',
    body: 'The rentenmark stabilises the unit, but the distribution of the loss is still open. A currency reform is a claim about who bears the adjustment, not only about the price level.',
    effect: { tax: 0.06, spawn: 3, flash: '#c09050' } },
  { id: 'moral2008', stage: 'newyork2008', date: '2008-10-01', kind: 'law', headline: 'THE MORAL LIMITS', concept: 'moral_limits',
    body: 'The rescue is debated as a technical facility and heard as a question of desert. The market can be stabilised and still lose its legitimacy; the two prices are not the same.',
    effect: { tax: 0.05, score: 0.15, flash: '#8090a0' } },
];

/**
 * HUMDRUM — the small consequences. Not laws, not panics: the everyday
 * paperwork of a market moving a little. These have no mechanical effect and
 * stream on the chyron between the dated shocks, so the world keeps talking
 * when the tape is merely breathing.
 */
export const HUMDRUM = {
  amsterdam1602: [
    { headline: 'HAARLEM BUYS LATE', body: 'The almshouse settles its peat bill two stuivers cheaper and books the difference as prudence.' },
    { headline: 'HERRING AUCTION CLEARS', body: 'The morning catch goes for a duit less a pound; the buyers call it weather, not money.' },
    { headline: 'NOTARY ADDS A PAGE', body: 'Two more shareholders ask for their names kept off the register. The clerk charges by the line.' },
    { headline: 'CANAL HOUSE WAITS', body: 'A warehouse on the Herengracht is withdrawn from sale; the owner will try again after the next dividend.' },
  ],
  london1720: [
    { headline: 'CHANGE ALLEY SHRUGS', body: 'A jobber quotes a quarter-point wider and takes an early dinner. Nobody reads anything into it.' },
    { headline: 'COFFEE HOUSE FILLS', body: 'The Baltic men take the corner table and talk about nothing but the weather in Riga.' },
    { headline: 'CLERK MISADDS A COLUMN', body: 'A subscription book is ruled again; the error is six shillings and an apology.' },
    { headline: 'WIDOW SELLS A LITTLE', body: 'Fifty pounds of stock is offered to pay a surgeon. The broker absorbs it without a mark.' },
  ],
  paris1720: [
    { headline: 'RUE QUINCAMPOIX WAITS', body: 'A coachman refuses paper for a fare and is paid in coin by a man who has both.' },
    { headline: 'BREAD PRICE HOLDS', body: 'The baker does not re-price the loaf this week, which the street reads as good news.' },
    { headline: 'NOTARIES COMPARE NOTES', body: 'Two offices disagree over whether a note is payable at sight. They agree to ask again tomorrow.' },
    { headline: 'SILK ORDER POSTPONED', body: 'A Lyon merchant delays a shipment by a fortnight, blaming the roads rather than the discount.' },
  ],
  vienna1873: [
    { headline: 'CAFÉ TICKETS SOFTEN', body: 'A box at the Ringstrasse theatre goes unsold until the interval; the house blames the rain.' },
    { headline: 'COAL MERCHANT EXTENDS CREDIT', body: 'A cellar takes one more week to pay, and the merchant does not write it down.' },
    { headline: 'BANK CLERK WORKS LATE', body: 'The clearing book balances on the second attempt. The clerk walks home instead of taking the tram.' },
    { headline: 'MILLER BUYS QUIETLY', body: 'A Moravian miller takes delivery of a small parcel of flour and asks for the invoice in silver.' },
  ],
  berlin1923: [
    { headline: 'BAKERY RE-PRICES AT NOON', body: 'The loaf costs more after lunch than before it. The chalkboard is wiped twice a day now.' },
    { headline: 'WAGES PAID IN A BASKET', body: 'A factory pays the morning shift and sends a boy to the bank with the basket before the rate moves again.' },
    { headline: 'TRAM CONDUCTOR SHRUGS', body: 'Fares are rounded up to the nearest million. The conductor keeps no change because there is none.' },
    { headline: 'SAVINGS BOOK CLOSED', body: 'A branch stops stamping passbooks for the afternoon; the ink costs more than the interest.' },
  ],
  newyork1929: [
    { headline: 'BROKERS LUNCH RUNS LATE', body: 'The ticker falls two minutes behind and the dining room empties at the sound of it.' },
    { headline: 'DELI RAISES THE SANDWICH', body: 'The counter charges a nickel more and blames the egg man, who blames the railroad.' },
    { headline: 'LOAN DESK TIDIES', body: 'A broker calls in a small margin, not because he must, but because the day is slow.' },
    { headline: 'CABBAGE MARKET FIRM', body: 'Produce holds its price in Brooklyn while the board wobbles. Nobody in Manhattan notices.' },
  ],
  budapest1946: [
    { headline: 'MARKET SQUARE COUNTS ZEROES', body: 'The greengrocer re-prices cabbages twice before noon and gives up writing the zeros.' },
    { headline: 'TAILOR REQUIRES CASH', body: 'A suit is quoted in pengő but paid in cigarettes, which the shop accepts at a fixed rate.' },
    { headline: 'PRINTING SHIFT DOUBLES', body: 'The press runs another shift. The workers are paid in notes the press has not yet cut.' },
    { headline: 'SCHOOL FEES DEFERRED', body: 'The term fee is postponed by a week, then reconsidered daily, then quietly dropped.' },
  ],
  tokyo1989: [
    { headline: 'DEPARTMENT STORE MARKDOWNS', body: 'A Ginza counter cuts the price of summer linen. The discount is reported as a sign of the season.' },
    { headline: 'TAXI WAITS OUT THE PEAK', body: 'A driver idles near the bourse, certain the last men out will pay the meter without looking.' },
    { headline: 'SALARYMAN SWAPS LUNCH', body: 'A cheaper set meal is ordered and the difference is put into the week’s golf fund.' },
    { headline: 'BANK TELLER SMILES', body: 'A deposit is counted twice and the customer is thanked twice. The branch is measured on neither.' },
  ],
  mexico1994: [
    { headline: 'TORTILLA PRICE HOLDS', body: 'The stall keeps the price of a kilo through the afternoon, absorbing the difference.' },
    { headline: 'MONEY CHANGER PAUSES', body: 'The window closes for ten minutes to re-chalk the board. The queue waits without complaint.' },
    { headline: 'BUS FARE UNCHANGED', body: 'The driver collects the same coins as yesterday and does not comment on the rate.' },
    { headline: 'MARKET BUYS SMALLER', body: 'Households buy the half-kilo instead of the kilo. The vendor says it is the heat.' },
  ],
  moscow1998: [
    { headline: 'KIOSK ROUNDS DOWN', body: 'A packet of cigarettes is rounded to the nearest rouble. The kiosk keeps the difference in a jar.' },
    { headline: 'WAGES ARRIVE LATE', body: 'A factory pays a week behind and the workers accept it, because the alternative is not being paid.' },
    { headline: 'BANK QUEUE SHRUGS', body: 'The queue outside a branch is shorter than yesterday. The guard says it is the weather.' },
    { headline: 'BREAD VAN RE-ROUTES', body: 'A delivery skips one street to save fuel, and the shop on that street says nothing.' },
  ],
  newyork2008: [
    { headline: 'DELI DROPS THE QUARTER', body: 'A coffee is rounded down for a regular. The owner calls it a rounding error, not a forecast.' },
    { headline: 'CAB DRIVER HOLDS', body: 'A fare is quoted flat for a cross-town ride, paper money folded in the visor.' },
    { headline: 'LANDLORD PAINTS', body: 'An apartment is repainted between tenants rather than re-let at a lower number.' },
    { headline: 'SUPPLIER TAKES 30 DAYS', body: 'A small order is accepted on longer terms. The invoice is filed with the others.' },
  ],
  bitcoin2026: [
    { headline: 'MEMPOOL CLEARS', body: 'The queue of unconfirmed transactions empties. Fees fall to a number nobody argues about.' },
    { headline: 'NODE OPERATOR REBOOTS', body: 'A home node restarts after a power cut and re-syncs without asking anyone.' },
    { headline: 'MERCHANT ACCEPTS ONE', body: 'A coffee shop takes one payment in bitcoin and converts it before the cup cools.' },
    { headline: 'LIGHTNING BALANCE TOPS UP', body: 'A channel is topped up by a few thousand satoshi. The fee is unmeasurable.' },
  ],
};

/**
 * The four v0.65 grammars do not borrow an era's shock. Each brings its own
 * dated act, fired on leg progress because the grammar can appear in any era:
 * a margin call on the ascent, a collateral call on the wall, an armoured call
 * on the tank field, and a forced conversion in the Plus tranche. The effect
 * is mechanical and the text is the rule behind it.
 */
export const MODE_EVENTS = {
  icarus: [{
    id: 'mode-haircut', at: 0.52, kind: 'crisis', headline: 'THE HAIRCUT',
    body: 'The lender marks the collateral down while the borrower is still climbing. The call is due at the next ledge; the air above it is dearer.',
    concept: 'leverage', effect: { tax: 0.04, spawn: 2, flash: '#ff6b6b' },
  }],
  arkanoid: [{
    id: 'mode-collateral-call', at: 0.5, kind: 'law', headline: 'THE COLLATERAL CALL',
    body: 'A row of pledged assets is re-hypothecated and returned to the wall. The claim that cleared it is still in play.',
    concept: 'collateral', effect: { restore: 'wall', flash: '#f0b34a' },
  }],
  assault: [{
    id: 'mode-armoured-call', at: 0.5, kind: 'crisis', headline: 'THE ARMOURED CALL',
    body: 'The tranche is called early. Two more hulls roll onto the field, fully collateralised and looking for the same coupon.',
    concept: 'leverage', effect: { spawn: 2, repair: 8, flash: '#ff6b6b' },
  }],
  assaultplus: [{
    id: 'mode-forced-conversion', at: 0.5, kind: 'law', headline: 'THE FORCED CONVERSION',
    body: 'The Plus tranche converts at the issuer\u2019s option. Every position is marked to the turret; the holder pays the difference in cash.',
    concept: 'regulation', effect: { tax: 0.05, spawn: 3, flash: '#58d6d0' },
  }],
  rushn: [{
    id: 'mode-hostile-book', at: 0.55, kind: 'crisis', headline: 'THE HOSTILE BOOK',
    body: 'A raider squad bids for the beachhead while the landing is still open. The book is marked hostile; every rescue is now a contested asset.',
    concept: 'leverage', effect: { spawn: 3, tax: 0.03, flash: '#ff6b6b' },
  }],
  netrek: [{
    id: 'mode-clearing-pact', at: 0.55, kind: 'law', headline: 'THE CLEARING PACT',
    body: 'The planets agree to clear through one starbase. Two more hulls join the pact, and the central counterparty repairs what the fleet still holds.',
    concept: 'regulation', effect: { spawn: 2, repair: 10, flash: '#58d6d0' },
  }],
  blacktiger: [{
    id: 'mode-hoard-audit', at: 0.55, kind: 'crisis', headline: 'THE HOARD AUDIT',
    body: 'The cave\u2019s bearer instruments are called for audit. The dragon keeps the coupons; two more guards arrive to check the serials.',
    concept: 'collateral', effect: { spawn: 2, tax: 0.04, flash: '#f0b34a' },
  }],
  gauntlet: [{
    id: 'mode-guild-split', at: 0.5, kind: 'law', headline: 'THE GUILD SPLIT',
    body: 'The party splits the claim four ways before the vault is open. Every share is now a separate creditor, and the guards are paid from the same pot.',
    concept: 'commons', effect: { spawn: 3, tax: 0.03, flash: '#c8a6ff' },
  }],
  gauntlet2: [{
    id: 'mode-second-lien', at: 0.5, kind: 'crisis', headline: 'THE SECOND LIEN',
    body: 'A second lien is filed on the same hoard. Four more guards arrive to protect a claim that was already pledged twice.',
    concept: 'leverage', effect: { spawn: 4, tax: 0.04, flash: '#ff6b6b' },
  }],
  gyromite: [{
    id: 'mode-pension-lift', at: 0.5, kind: 'law', headline: 'THE PENSION LIFT',
    body: 'A contribution holiday moves both pillars at once. The charges are still in the room, but the two-column path has been re-cut around them.',
    concept: 'labor', effect: { spawn: 2, tax: 0.03, flash: '#58d6d0' },
  }],
  vsgumshoe: [{
    id: 'mode-collection-call', at: 0.52, kind: 'crisis', headline: 'THE COLLECTION CALL',
    body: 'The collection agency calls every bag in the room. Two more enforcers arrive to make sure the light gun misses nothing.',
    concept: 'credit', effect: { spawn: 2, tax: 0.04, flash: '#f0b34a' },
  }],
  munchkin: [{
    id: 'mode-liquidity-drain', at: 0.5, kind: 'crisis', headline: 'THE LIQUIDITY DRAIN',
    body: 'The maze is drained while the ghosts are still on the floor. Every dot now pays the spread; the remaining pellets are the only power left.',
    concept: 'liquidity', effect: { spawn: 2, tax: 0.03, flash: '#ff6b6b' },
  }],
  venture: [{
    id: 'mode-dungeon-call', at: 0.55, kind: 'law', headline: 'THE DUNGEON CALL',
    body: 'The warden calls the three treasure rooms at once. The dungeon is marked to the claim, and the guardian is paid before the exit opens.',
    concept: 'collateral', effect: { spawn: 2, repair: 8, flash: '#f0b34a' },
  }],
};

export function modeEventsFor(mode) {
  return MODE_EVENTS[mode] || [];
}

export function humdrumFor(stageId) {
  return HUMDRUM[stageId] || [];
}

export function eventsForStage(stageId) {
  return EVENTS.filter((e) => e.stage === stageId);
}

export function eventById(id) {
  return EVENTS.find((e) => e.id === id);
}

// v0.70 append-only merge: five new era event/humdrum sets.
EVENTS.push(...EVENTS_070);
Object.assign(HUMDRUM, HUMDRUM_070);
