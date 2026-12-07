# Credits — EconLander v0.71

**Game, code, vector art, music, words:** Douglas P. Stoothoff
**Copyright:** © 2026 Douglas P. Stoothoff. All rights reserved.

**Music:** 132 original tracks from the Douglas P. Stoothoff catalogue, selected and keyed to academic economic concepts. Instrumental only. Ogg Vorbis q3 for the web build; 64 kbps Opus for the Electron build. Masters are never modified or shipped.

**Public-domain / free-licensed MIDI:** **84 real scores** played through the house MidiSynth. They include Scott Joplin's *Wall Street Rag*, *Maple Leaf Rag*, *The Entertainer*, *Elite Syncopations*, *Solace*, *Bethena*, *Pineapple Rag* and *Magnetic Rag*; Bach's WTC Prelude and Fugue in C, Goldberg Aria and Variation 3, three Brandenburg Concerto No. 2 movements, *Sheep May Safely Graze* and the B Minor Mass aria; Handel's *Water Music*, *La Réjouissance* and Aylesford concerto; Beethoven's *Rage Over a Lost Penny*, *Pathétique* and Sonata No. 1; Mozart, Haydn, Schubert, Schumann, Chopin, Liszt, Brahms, Grieg and Tchaikovsky chamber and piano works; Rameau, Lully, Purcell, Vivaldi and Granados; Tárrega's Spanish guitar pieces; Gottschalk and Foster; and Sousa's *Liberty Bell*, *El Capitan* and *Hands Across the Sea*. The **150 generated CC0 house studies were removed in v0.71** — they were not transcriptions and were too generic for a historical cabinet. Every surviving score is tied by hand to specific market ids in `tools/midi.mjs`; there is no loose year matching. Sources and sequence licences: `live/assets/midi/LICENSES.md`. Several Mutopia sequences are CC BY-SA or CC BY and carry attribution; the Holst sequence is used under its Wikimedia attribution licence.

**Engine:** Phaser 4.2.1, MIT licence, vendored at `live/vendor/phaser.min.js`. No CDN, no runtime network.

**AI co-pilot:** Freebuff (free tier) — code, data transcription, test harnesses, docs. No paid AI service was used. The jam's rule is $0 tools; that rule was treated as a constraint on the build, not a slogan.

**Free software used in the build:** Node.js, ffmpeg (libvorbis/libopus), Python 3 + Pillow (icon), Playwright + Chrome (verification), Electron 43.2.0 + electron-builder 26.15.3 (Windows wrap), Git Bash on Windows.

**Historical sources:** exchange histories, central-bank dates, and the documented closes named in `docs/DATA_METHOD.md`. The path between anchors is a reconstruction, labelled as such. The game is edutainment, not investment advice.

**Real people:** historical investors and economists appear as respectfully drawn monogram plates and paraphrased ideas, never as portraits or invented quotations. No likeness is used. No living person endorses this game.

**Numismatic and paper-money scans:** 168 public-domain or CC0 Wikimedia Commons plates, alpha-cut in Chrome canvas and embedded as WebP in `live/js/data/coinplates.base.js` (merged through the `coinplates.js` facade). The per-file Commons title, licence and credit for every plate are listed in `docs/COINAGE.md`; the remaining 45 designs are original procedural engravings.

**Holographic Bitcoin cameo:** one CC0 photograph, *Dark Bitcoin Coins* by Rawpixel (CC0 1.0, https://www.rawpixel.com/image/5914956/dark-bitcoin-coins), cropped to the front disc, lifted to platinum and shipped as `live/assets/holo/bitcoin-cc0.webp`. It is the deliberate photographic outlier in an otherwise vector game; the cyan/magenta/gold sheen, cast light and spin are generated in code, not part of the source image.

**No commercial third-party art or audio assets ship.** Apart from the credited public-domain/CC0 money scans and the one CC0 photographed Bitcoin, every visible mark is drawn in code; the DPS beds are Doug's music, and the MIDI layer is WebAudio synthesis of the credited public-domain/free-licensed sequences above. The promo screenshots and application icon are generated from the game's own frames.
