# THE MALBOLGE SEAL

**What it is:** the final page of the Ledger is not printed by JavaScript. It is
printed by a real Malbolge program, compiled from the game's own coda and
executed at the win.

**Why Malbolge, honestly:** Malbolge is named for the eighth circle of Dante's
*Inferno* — the circle for fraud — and it is self-modifying by construction.
That is the game's subject. The Ledger's last seal is written in a language
whose instructions rewrite themselves after every step: a fitting artifact for
a book whose entries reprice each other. The seal is not security and is not
claimed as security; it is a **ceremonial instrument that actually runs**.

**The plot use:** the cow ending is no longer a percentage roll. It requires:

1. the full 912-session deck cleared;
2. all **64** sigils found;
3. a Malbolge artifact that prints the exact 4,572-byte Ledger coda.

`EndingScene` runs `live/js/systems/malbolge.js` over
`live/malbolge/cornered-market.mal`. If the output differs by one byte, the
cow epilogue is withheld and the run falls back to the Full Mosaic tier. The
seal is load-bearing, not a decorative screenshot.

**The line minimum:** the artifact is **31,742 Malbolge instructions**,
formatted one instruction per line, plus the trailing newline (the shared line
table counts **31,743** lines). Malbolge ignores whitespace, so the newlines do
not change execution; every line is a real source cell. That is comfortably
above the required **8,000**. There is no blank padding: `tools/malbolgetest.mjs`
executes the artifact and compares the output byte-for-byte.

**Polyitch, not bulk:** the artifact is generated from a 4,572-byte coda by a
linear Malbolge compiler, then stored as one 63 KB `.mal` file. The 31,742
instructions are the compressed form of the output text, the same trick as the
rest of the Polyasset Codec: store the generator and the small target, derive
the large artifact once at build time. `tools/polybudget.mjs` charges the file
and fails if the seal drops below 8,000 lines.

**Provenance:** the linear generator and VM are adapted from
[zb3/malbolge-tools](https://github.com/zb3/malbolge-tools), MIT, copyright
(c) 2015 zb3. The full licence is in `live/malbolge/LICENSE`. The game ships
the generated artifact and a small runtime interpreter; the compiler is a
build tool, not a browser dependency.

**Files:**

- `live/malbolge/cornered-market.mal` — the generated program, one instruction
  per line.
- `live/js/data/malbolgeseal.js` — generated coda, line count and embedded
  source for the browser.
- `live/js/systems/malbolge.js` — bounded runtime VM.
- `tools/malbolge-gen.mjs` — MIT-adapted compiler.
- `tools/malbolgetest.mjs` — line minimum, source parity, exact-output gate.
- `tools/endsealtest.mjs` — real EndingScene gate with 64 sigils.

**Seal text (opening):**

```
THE CORNERED MARKET
SIXTY-FOUR SIGILS. TWENTY-ONE CHAMBERS. ONE QUESTION.
EVERY ERA A CHAMBER. EVERY CHAMBER A CLAIM.
THE LEDGER REMEMBERS WHAT THE MARKET FORGETS.
THE COW IN THE CLOUDS LOOKS BACK.
```
