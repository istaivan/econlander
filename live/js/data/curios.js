/**
 * curios.js — the rare layer: one dated financial-law artifact per era.
 *
 * These are deliberately not enemies. A curio is a legal instrument that was
 * real at the moment the tape is showing: a charter, a decree, a treaty, a
 * lending ceiling. Collecting it pays a large nominal and XDR reward and prints
 * the rule in its own words, plus the corollary the game is actually teaching.
 *
 * Spawn odds are biased by the build the player has drafted. `bias` names the
 * axis a curio rewards, and `buildBias()`/`curioWeight()` in play.js weigh it
 * against the card effects already taken and the weapon ladders already
 * climbed, so a firepower build meets the instruments that pay for firepower
 * and a defensive build meets the ones that pay for surviving. This is the
 * back-balance: the rarer the thing, the more it answers the choices that got
 * you there.
 *
 * The vector glyph ids are drawn in systems/curios.js. No raster art: every
 * artifact is a polygon frame and a line engraving, consistent with the tape.
 */

import { CURIOS_070 } from './eras070.js';

export const CURIOS = {
  amsterdam1602: {
    id: 'wisselbank1609', name: 'THE WISSELBANK TALLY', glyph: 'ledger', bias: 'greed',
    value: 900, xdr: 6,
    law: {
      date: '1609-04-06', jurisdiction: 'States of Holland', citation: 'Ordinance of the Amsterdam Wisselbank',
      rule: 'The Bank receives coin, credits a book entry, and transfers that entry to discharge a debt. No coin need move.',
      corollary: 'A payment system is a legal person. The ledger, not the metal, is the money.',
    },
  },
  london1720: {
    id: 'bubbleact1720', name: 'THE BUBBLE ACT', glyph: 'seal', bias: 'fire',
    value: 1000, xdr: 7,
    law: {
      date: '1720-06-11', jurisdiction: 'Parliament of Great Britain', citation: '6 Geo. I c. 18',
      rule: 'No joint-stock company may raise subscriptions without a royal charter; policies and transfers contrary to the Act are void.',
      corollary: 'The Act made the corporate form scarce, not speculation illegal. Scarcity is a price.',
    },
  },
  paris1720: {
    id: 'decreehalve1720', name: 'THE HALVING DECREE', glyph: 'stamp', bias: 'greed',
    value: 1100, xdr: 7,
    law: {
      date: '1720-05-21', jurisdiction: 'Conseil du Roi', citation: 'Arrêt du Conseil, 21 May 1720',
      rule: 'Banknotes and bank accounts are reduced by half; the other half is converted into annuities. In October the notes cease to be legal tender.',
      corollary: 'A sovereign that can define the unit can also redefine the claim. Legal tender is a privilege, not a property right.',
    },
  },
  vienna1873: {
    id: 'boersensperre1873', name: 'THE EXCHANGE SUSPENSION', glyph: 'bell', bias: 'shield',
    value: 1000, xdr: 6,
    law: {
      date: '1873-05-09', jurisdiction: 'Imperial-Royal Ministry of Finance', citation: 'Börsen-Sperre decree, 9 May 1873',
      rule: 'The Vienna exchange is closed and settlement suspended while the panic runs. The decree buys time, not solvency.',
      corollary: 'A trading halt is a legal fiction that converts a price into a negotiation.',
    },
  },
  berlin1923: {
    id: 'rentenmark1923', name: 'THE RENTENMARK', glyph: 'vault', bias: 'greed',
    value: 1200, xdr: 8,
    law: {
      date: '1923-11-15', jurisdiction: 'Reichsbank', citation: 'Rentenbank decree, 15 November 1923',
      rule: 'A new unit is issued at one rentenmark to one trillion old marks, secured by a mortgage on all German land and industry.',
      corollary: 'A currency can be willed into existence if the collateral is the whole economy. Confidence is a balance sheet.',
    },
  },
  newyork1929: {
    id: 'securitiesact1933', name: 'THE SECURITIES ACT', glyph: 'column', bias: 'shield',
    value: 1000, xdr: 6,
    law: {
      date: '1933-05-27', jurisdiction: 'Congress of the United States', citation: 'Securities Act of 1933, 48 Stat. 74',
      rule: 'An issuer offering securities to the public must register and disclose material facts; liability follows a false prospectus.',
      corollary: 'Caveat venditor: the seller now carries the cost of the buyer’s ignorance.',
    },
  },
  budapest1946: {
    id: 'forint1946', name: 'THE FORINT DECREE', glyph: 'wheat', bias: 'greed',
    value: 1300, xdr: 9,
    law: {
      date: '1946-08-01', jurisdiction: 'Republic of Hungary', citation: 'Law XV of 1946',
      rule: 'The forint replaces the pengő at 400 quadrillion pengő to one forint. The pengő had printed its way past the arithmetic.',
      corollary: 'Redenomination does not restore value; it rewrites the unit in which the loss is remembered.',
    },
  },
  moon1969: {
    id: 'spacetreaty1967', name: 'THE OUTER SPACE TREATY', glyph: 'orbit', bias: 'speed',
    value: 1400, xdr: 9,
    law: {
      date: '1967-01-27', jurisdiction: 'United Nations', citation: 'Treaty on Principles Governing the Activities of States in the Exploration and Use of Outer Space, Art. VI',
      rule: 'No state may claim sovereignty in space, but a state bears international responsibility for its national activities there, including those of private operators.',
      corollary: 'No property in space, yet liability follows the flag. The bill arrives before the deed.',
    },
  },
  tokyo1989: {
    id: 'soryo1990', name: 'THE LENDING CEILING', glyph: 'gate', bias: 'shield',
    value: 1200, xdr: 8,
    law: {
      date: '1990-03-27', jurisdiction: 'Ministry of Finance, Japan', citation: 'Real-estate lending restriction (sōryō kisei)',
      rule: 'Bank lending to real estate must grow no faster than total lending. The ceiling is administrative guidance, not statute.',
      corollary: 'A credit ceiling can end a bubble more reliably than a rate rise, because it removes the marginal buyer directly.',
    },
  },
  mexico1994: {
    id: 'bandbreak1994', name: 'THE BAND BREAKS', glyph: 'rope', bias: 'speed',
    value: 1100, xdr: 7,
    law: {
      date: '1994-12-20', jurisdiction: 'Banco de México', citation: 'Exchange-rate band widened, 20 December 1994',
      rule: 'The crawling band is abandoned and the peso floats. Dollar-indexed tesobonos now mature into a currency that has no promise about its level.',
      corollary: 'A peg is a promise with a run date. Reserves are the fine print.',
    },
  },
  moscow1998: {
    id: 'gko1998', name: 'THE GKO DEFAULT', glyph: 'lock', bias: 'shield',
    value: 1200, xdr: 8,
    law: {
      date: '1998-08-17', jurisdiction: 'Government of the Russian Federation and Bank of Russia', citation: 'Joint statement of 17 August 1998',
      rule: 'Domestic debt is restructured, the rouble band is widened, and a 90-day moratorium is imposed on payments by resident banks to foreign creditors.',
      corollary: 'Default can be selective. Residents and foreigners may be paid in different currencies of the same promise.',
    },
  },
  newyork2008: {
    id: 'tarp2008', name: 'THE TROUBLED ASSET RELIEF PROGRAM', glyph: 'lifeboat', bias: 'greed',
    value: 1400, xdr: 9,
    law: {
      date: '2008-10-03', jurisdiction: 'Congress of the United States', citation: 'Emergency Economic Stabilization Act of 2008',
      rule: 'The Treasury is authorised to buy up to $700 billion of troubled assets to restore liquidity and stabilise the financial system.',
      corollary: 'The lender of last resort can become the buyer of last resort. Price discovery is suspended for the assets that matter most.',
    },
  },
  bitcoin2026: {
    id: 'mica2024', name: 'THE MICA REGISTER', glyph: 'gear', bias: 'fire',
    value: 1600, xdr: 10,
    law: {
      date: '2024-12-30', jurisdiction: 'European Union', citation: 'Regulation (EU) 2023/1114 (MiCA), fully applicable',
      rule: 'Issuers of asset-referenced and e-money tokens must be authorised, hold reserves, and publish a white paper; CASPs need a licence to serve EU clients.',
      corollary: 'A token is regulated by the promise attached to it, not by the ledger it sits on.',
    },
  },
  genoa1622: {
    id: 'cabella1528', name: 'THE SALT PLEDGE', glyph: 'salt', bias: 'greed',
    value: 900, xdr: 6,
    law: {
      date: '1528-01-01', jurisdiction: 'Most Serene Republic of Genoa', citation: 'Cession of the cabella salis to the Casa di San Giorgio',
      rule: 'The republic pledges the salt tax to the Casa di San Giorgio as collateral for its debt; the bank collects the tax and services the luoghi.',
      corollary: 'A state can pledge a tax stream and turn it into a tradable claim. Securitisation is older than the word.',
    },
  },
  boston1775: {
    id: 'continental1775', name: 'THE CONTINENTAL RESOLVE', glyph: 'liberty', bias: 'greed',
    value: 950, xdr: 6,
    law: {
      date: '1775-06-22', jurisdiction: 'Continental Congress', citation: 'Resolve of 22 June 1775',
      rule: 'Congress issues two million dollars in bills of credit, receivable for taxes and redeemable in Spanish milled dollars at a fixed rate.',
      corollary: 'Tax receivability is what makes paper circulate. A note no one must accept is a petition.',
    },
  },
  chicago1893: {
    id: 'shermanrepeal1893', name: 'THE SILVER REPEAL', glyph: 'wheat', bias: 'speed',
    value: 1100, xdr: 7,
    law: {
      date: '1893-11-01', jurisdiction: 'Congress of the United States', citation: 'Repeal of the Sherman Silver Purchase Act',
      rule: 'The Treasury stops purchasing silver at the statutory monthly quantity. The gold standard is defended; the interior’s credit contracts with the mint’s bid.',
      corollary: 'A bimetallic promise is a contingent liability. Repeal is a default on the people who believed the second metal.',
    },
  },
};

Object.assign(CURIOS, CURIOS_070);

/** The era’s curio, or null. */
export function curioFor(era) {
  return CURIOS[era] || null;
}

/** Text for the manual and the ledger, one line per era. */
export const CURIO_ERAS = Object.keys(CURIOS);
