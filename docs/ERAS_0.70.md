# Five eras — v0.70 research brief

**Scope:** Phrygia 700 BC, Sardis 550 BC, New York 1869, New York 1986,
Houston 2001. Each is a full era in the append-only `live/js/data/eras070.js`
bundle: a stage, a currency/unit row, a client, events, humdrum, a curio, a
street, a venue, commerce hardware, a ticker, a money design and a Ledger wing.

The rule is the same as every earlier era: a dated anchor must be documented,
the path between anchors is a reconstruction, and a semilegendary story is
labelled as the era's own account rather than audited fact. The audit that
proves the 13 hooks is `node tools/eraaudit.mjs --full`.

## 1. Phrygia — Gordion, 700 BC

**Why it is in the deck.** Before coinage, a sealed granary and a royal stamp
already do the work money will later do: they make a claim on grain legible to
a stranger. Gordion is the archaeological type-site for that pre-coin credit
world.

**Anchors.** The Gordion destruction layer is conventionally placed around
800 BC; the Midas mound is earlier. A 700 BC session is a house window inside
the Phrygian royal economy, not a claim that a particular market opened that
day. The Midas stories (the golden touch, the ass's ears) are presented as the
era's own account. No coin is depicted: Phrygia is pre-coinage.

**Mechanics.** The level is an **orbital watch** over a granary/seal house.
The player is not trading a price; they are keeping a seal-house ledger legible
while tribute, seed grain and royal claims move. The "currency" is a weighted
grain/silver claim with a house stamp; the unit row names mina, shekel and
grain. The failure mode is a broken seal, not a margin call.

**Hook table (13/13).**

| Hook | In the tree |
|---|---|
| Stage | `phrygia700bc`, Gordion, 700 BC, `-000699` internal date |
| Events | royal seal, tribute, grain account |
| Units | mina / shekel / grain, weighted |
| Client | the seal-house keeper |
| Curio | THE ROYAL SEAL ORDINANCE |
| Street | `agora`, Phrygian stone and stalls |
| Venue | the sealed granary |
| Cabinet | THE OPEN OUTCRY door (shared engine) |
| Concept | trade |
| Money design | house-engraved seal/grain plate |
| Music | house cabinet tie, institutions wing |
| Humdrum | seal wax, grain dust, caravan noise |
| Ledger | 8 entries, including the seal as collateral |

**Guardrail.** "Semilegendary" appears in the stage's own copy where the
record is thin. The golden-touch story is never used as a price anchor.

## 2. Sardis — Lydia, 550 BC

**Why it is in the deck.** Sardis is where the first bimetallic coinage is
associated with a named king, Croesus (r. c. 560–546 BC), and where the
Pactolus electrum gave the market a standard unit. It is the transition from
weighed metal to struck claim.

**Anchors.** Croesus' reign and the Persian conquest (c. 547–546 BC) are the
documented frame. The oracle's "great kingdom will fall" is presented as
Herodotus' account, not as a forecast the game endorses. The 550 BC session is
a house window in the last years of Lydian independence.

**Mechanics.** An **orbital watch / mint floor**: test the electrum, keep the
lion seal true, and settle a foreign claim before the Persian column arrives.
The level's hazard is debasement and a run on the mint, not a crash chart. The
coin face is a house engraving of the lion and the river, not a scan.

**Hook table (13/13).**

| Hook | In the tree |
|---|---|
| Stage | `sardis550bc`, Sardis, 550 BC |
| Events | Croesus' mint, Pactolus electrum, Persian approach |
| Units | stater / siglos / mina |
| Client | the mint warden |
| Curio | THE LION'S MINT ORDINANCE |
| Street | `mint`, furnaces and die stamps |
| Venue | the mint floor |
| Cabinet | THE TROGLODYTE LEDGER door (shared engine) |
| Concept | gold |
| Money design | house-engraved lion/electrum plate |
| Music | house cabinet tie, gold wing |
| Humdrum | hammer, charcoal, test-stone scratch |
| Ledger | 8 entries, including electrum and the oracle seam |

**Guardrail.** The oracle is a primary-source quotation with a named source;
it is not a mechanic that predicts the player's run.

## 3. New York — 1869

**Why it is in the deck.** The first modern attempt to corner a national
asset: Jay Gould and James Fisk tried to squeeze the gold market in September
1869, with President Grant's brother-in-law as the political hinge. When the
Treasury sold gold on **24 September 1869**, the premium collapsed and the
corner failed. It is the template for "the exchange is a political room".

**Anchors.** Gold Room quotations through September 1869; the Treasury sale on
24 September; the Black Friday name. The game does not invent a closing price
between documented anchors.

**Mechanics.** **THE COLLATERAL WALL**: the player clears a wall of gold
certificates while the premium spikes; the HUD carries the gold premium and the
greenback price. The boss is the corner itself, not a person. The era's street
is `gold`, with posted quotations and a period crowd.

**Hook table (13/13).**

| Hook | In the tree |
|---|---|
| Stage | `newyork1869`, New York Gold Exchange |
| Events | Black Friday, Treasury sale, gold premium |
| Units | gold dollar / greenback / cents |
| Client | the gold-room clerk |
| Curio | THE GOLD ROOM RULE |
| Street | `gold`, quotation boards |
| Venue | the Gold Exchange |
| Cabinet | THE CORNER door (shared engine) |
| Concept | gold |
| Money design | house-engraved gold certificate plate |
| Music | house cabinet tie, speculation wing |
| Humdrum | chalk, ticker, crowd roar |
| Ledger | 8 entries, including the corner and the political hinge |

**Guardrail.** Gould and Fisk appear as monogram plates and paraphrased
ideas, never portraits or invented quotations.

## 4. New York — 1986–87

**Why it is in the deck.** The Big Bang deregulation of **27 October 1986**
turned the London and New York desks into a single electronic queue; the
Boesky insider-trading plea on **14 November 1986** made the new information
asymmetry visible; the **October 1987** crash then showed how fast a
program-traded market can gap. A 1986–87 window holds all three without
pretending they were one day.

**Anchors.** Big Bang date; Boesky plea and the SEC case; the 19 October 1987
crash. The stage's year label is **1986–87** because the window crosses the
year; the calendar still prints the actual session date.

**Mechanics.** **THE ARBITRAGEUR** / ticker wall: the player reads two related
quotes and clears the spread before the desk re-prices. The condition pool can
add margin calls and stag flights. The street is `ticker`, with CRT terminals,
paper and a period taxi.

**Hook table (13/13).**

| Hook | In the tree |
|---|---|
| Stage | `newyork1986`, 1986–87 |
| Events | Big Bang, Boesky plea, 1987 crash |
| Units | dollar / cent / basis point |
| Client | the arbitrage desk |
| Curio | THE SAFE HARBOUR MEMO |
| Street | `ticker`, terminals and tape |
| Venue | the electronic desk |
| Cabinet | TOTAL RECOURSE door (shared engine) |
| Concept | arbitrage |
| Money design | house-engraved 1980s note plate |
| Music | house cabinet tie, arbitrage wing |
| Humdrum | CRT hum, phone banks, taxi horn |
| Ledger | 8 entries, including insider information and program trading |

**Guardrail.** No likeness of Boesky, Milken or any living person; the
characters are composite desks. The crash is a dated event, not a prediction.

## 5. Houston — 2001

**Why it is in the deck.** Enron's bankruptcy on **2 December 2001** is the
cleanest teaching case for mark-to-market accounting, special-purpose entities
and the shredder: a firm can report a profit on a model while its cash flow is
negative. Houston is the energy-trading room, not a generic dot-com.

**Anchors.** Enron's Chapter 11 filing date; the California electricity crisis
of 2000–01; the Dynegy merger collapse; the later convictions. The game uses
the public filing and the accounting mechanics, not private documents.

**Mechanics.** **THE SHREDDER** / energy-trading floor: the player marks a
portfolio to a model, keeps the client floor, and chooses when to disclose.
The hazard is a liquidity gap that the mark hides. The street is `energy`,
with pipelines, a trading floor and a document shredder as a prop.

**Hook table (13/13).**

| Hook | In the tree |
|---|---|
| Stage | `houston2001`, Houston |
| Events | Chapter 11, California crisis, merger collapse |
| Units | dollar / MWh / barrel |
| Client | the energy desk |
| Curio | THE CHAPTER 11 FILING |
| Street | `energy`, pipelines and glass |
| Venue | the trading floor |
| Cabinet | CRUSH ROLLER door (shared engine) |
| Concept | securitization |
| Money design | house-engraved energy note plate |
| Music | house cabinet tie, accounting wing |
| Humdrum | shredder, phone, pipeline hum |
| Ledger | 8 entries, including mark-to-market and the shredder |

**Guardrail.** No Enron logo, no likeness of Lay, Skilling or Fastow; the
counterparty is a composite desk. The accounting lesson is sourced and plain.

## Canonical-bundle note

`live/js/data/eras070_ancient.js` is OpenCode's parallel research bundle for
Phrygia and Sardis. It was captured, not merged: `eras070.js` already supplies
the same two era ids in the append-only schema, and merging both would duplicate
ids and hooks. The opencode file remains a second source for the audit; the
shipped rows and all 8+8 Ledger entries are in the canonical bundle and
`ledger070.js`.

## Gate output

```text
node tools/eraaudit.mjs --full
ERAS 21 · MODES 57 · SESSIONS_PER_ERA 57 · DECK 1197
FULL CONTRACT 21/21 eras · GAPS 0 · SEAMS 2 named antecedent(s)
FAILURES: none
```

The two named seams are the 1933 Securities Act epilogue in New York 1929 and
the 1528 salt pledge in Genoa 1622. They are explicit provenance instruments,
not a widened tolerance.
