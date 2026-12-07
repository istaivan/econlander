/**
 * figures.js — the people in the margins.
 *
 * A small plaque per leg, in the spirit of the founding-fathers assemblage:
 * one named figure of that market's moment, drawn as a generic Famicom-era
 * bit-raster bust rather than a likeness. The house rule still holds: the face
 * is a seeded type (ruff, wig, top hat, fur; brow, eyes, nose, mouth), not a
 * measured portrait. The person's *role* and year sit in type beside it, which
 * is what the assemblage actually communicates anyway: who was in the room.
 *
 * Pre-1930 figures are named, because their likeness and their record are
 * history. From 1946 on the plaque carries the office, not a person: "THE
 * CLERK", "THE DESK", "THE PROTOCOL". Recent actors are not turned into
 * cartoon faces by this game.
 */
export const FIGURES = {
  amsterdam1602: { name: 'JOHAN VAN OLDENBARNEVELT', short: 'OLDENBARNEVELT', role: 'ADVOCATE OF HOLLAND', year: 1602, style: 'ruff', depict: true },
  london1720: { name: 'ROBERT WALPOLE', short: 'WALPOLE', role: 'CHANCELLOR OF THE EXCHEQUER', year: 1720, style: 'wig', depict: true },
  paris1720: { name: 'JOHN LAW', short: 'LAW', role: 'CONTROLLER-GENERAL', year: 1720, style: 'longwig', depict: true },
  vienna1873: { name: 'THE RINGSTRASSE SYNDICATE', short: 'THE SYNDICATE', role: 'FOUNDERS’ CREDIT', year: 1873, style: 'top', depict: false },
  berlin1923: { name: 'RUDOLF HAVENSTEIN', short: 'HAVENSTEIN', role: 'PRESIDENT, REICHSBANK', year: 1923, style: 'bowler', depict: true },
  newyork1929: { name: 'CHARLES E. MITCHELL', short: 'MITCHELL', role: 'NATIONAL CITY BANK', year: 1929, style: 'cap', depict: true },
  budapest1946: { name: 'THE QUEUE', short: 'THE QUEUE', role: 'RATION AT THE PENGŐ', year: 1946, style: 'fur', depict: false },
  tokyo1989: { name: 'THE FLOOR', short: 'THE FLOOR', role: 'NIKKEI, LAST HOUR', year: 1989, style: 'cap', depict: false },
  mexico1994: { name: 'THE TELLER', short: 'THE TELLER', role: 'BANCO DE MÉXICO', year: 1994, style: 'cap', depict: false },
  moscow1998: { name: 'THE KIOSK', short: 'THE KIOSK', role: 'STREET EXCHANGE', year: 1998, style: 'fur', depict: false },
  newyork2008: { name: 'THE DESK', short: 'THE DESK', role: 'SENIOR TRANCHE', year: 2008, style: 'cap', depict: false },
  bitcoin2026: { name: 'THE PROTOCOL', short: 'THE PROTOCOL', role: 'NO ONE IN PARTICULAR', year: 2026, style: 'hood', depict: false },
};

export const figureFor = (stageId) => FIGURES[stageId] || FIGURES.newyork2008;
