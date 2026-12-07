/**
 * tools/midi.mjs — generate live/js/data/midi.js as a lazy MIDI manifest.
 *
 * The house MidiSynth (live/js/systems/midisynth.js) renders these with a
 * WebAudio Moog. The catalogue no longer carries base64: each row names a file
 * under live/assets/midi, and the synth fetches the bytes when the track is
 * actually picked. The .mid sources and their licences ship beside them in
 * live/assets/midi/LICENSES.md, so a licence is never lost in a build.
 *
 *   node tools/midi.mjs            regenerate live/js/data/midi.js
 *   node tools/midi.mjs --check    verify every row's file parses; no write
 *
 * The manifest paths are relative to live/ (the folder itch hosts), so the
 * same rows resolve from live/index.html on a web server. A desktop shell that
 * loads index.html through file:// must resolve `file` itself (preload IPC or
 * a custom protocol): Chromium's fetch() does not read file: URLs. The audio
 * layer owns that resolver; the manifest stays one source of truth.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = path.join(ROOT, 'live/assets/midi');
const OUT = path.join(ROOT, 'live/js/data/midi.js');

const MUTOPIA = 'The Mutopia Project — Public Domain';
const MUTOPIA_CC = 'The Mutopia Project — CC BY-SA 3.0 (sequence; attribution required)';
const MUTOPIA_BY3 = 'The Mutopia Project — CC BY 3.0 (sequence; attribution required)';
const MUTOPIA_CC25 = 'The Mutopia Project — CC BY-SA 2.5 (sequence; attribution required)';
const MUTOPIA_CC4 = 'The Mutopia Project — CC BY 4.0 (sequence; attribution required)';
const HOLST = 'Sequence: aquarianage.org holst.zip (1997), via Wikimedia Commons — Attribution licence';
const HOUSE_BACH = "House Bach archive, as shipped in The Machinist's Boots — Public Domain";
const DANUBE = 'The Mutopia Project — CC BY-SA 4.0 (shipped unmodified)';

// file, id, title, composer, year, concept, programme note, credit, synth preset
const META = [
  ['joplin-wall-street-rag.mid', 'midi-wallstreet', 'Wall Street Rag', 'Scott Joplin (1868–1917)', '1909', 'crashes',
    'A rag about the Street itself: the 1907 panic and the market as public entertainment.', MUTOPIA, 'golden_record_keys'],
  ['joplin-maple-leaf-rag.mid', 'midi-maple', 'Maple Leaf Rag', 'Scott Joplin (1868–1917)', '1899', 'speculation',
    'The first rag to sell a million copies: a hit product in the age of the commodity.', MUTOPIA, 'golden_record_keys'],
  ['joplin-the-entertainer.mid', 'midi-entertainer', 'The Entertainer', 'Scott Joplin (1868–1917)', '1902', 'sentiment',
    'The soundtrack of the amusement economy: confidence as a commodity.', MUTOPIA, 'golden_record_keys'],
  ['joplin-elite-syncopations.mid', 'midi-elite', 'Elite Syncopations', 'Scott Joplin (1868–1917)', '1902', 'wealth',
    'Elite syncopation: the top of the distribution moving to a different rhythm.', MUTOPIA, 'golden_record_keys'],
  ['joplin-solace.mid', 'midi-solace', 'Solace', 'Scott Joplin (1868–1917)', '1909', 'deflation',
    'A slow, sad rag: the quiet after a liquidation.', MUTOPIA, 'golden_record_keys'],
  ['joplin-bethena.mid', 'midi-bethena', 'Bethena', 'Scott Joplin (1868–1917)', '1905', 'liquidity',
    'A concert waltz with many voices: depth, patience, and the price of exiting.', MUTOPIA, 'golden_record_keys'],
  ['bach-wtc870-prelude.mid', 'midi-wtc870p', 'Prelude in C major, BWV 870', 'J. S. Bach (1685–1750)', '1722', 'interest',
    'The prelude on the Voyager Golden Record: compound interest as a baroque figure.', HOUSE_BACH, 'golden_record_keys'],
  ['bach-wtc870-fugue.mid', 'midi-wtc870f', 'Fugue in C major, BWV 870', 'J. S. Bach (1685–1750)', '1722', 'institutions',
    'A subject answered by every voice: the rules outlive the ruler.', HOUSE_BACH, 'golden_record_keys'],
  ['bach-goldberg-aria.mid', 'midi-goldberg-aria', 'Goldberg Variations — Aria', 'J. S. Bach (1685–1750)', '1741', 'gold',
    'Thirty variations on a single ground: the gold standard as a promise repeated.', MUTOPIA_CC, 'golden_record_keys'],
  ['bach-goldberg-v03.mid', 'midi-goldberg-03', 'Goldberg Variations — Variation 3', 'J. S. Bach (1685–1750)', '1741', 'gold',
    'A canon at the unison: the same claim, one octave apart.', MUTOPIA_CC, 'golden_record_keys'],
  ['bach-brandenburg2-i.mid', 'midi-brandenburg2', 'Brandenburg Concerto No. 2 — I. Allegro', 'J. S. Bach (1685–1750)', '1721', 'trade',
    'A concertino of specialists trading phrases: comparative advantage, scored.', MUTOPIA_CC, 'brandenburg_moog'],
  ['bach-brandenburg2-ii.mid', 'midi-brandenburg2b', 'Brandenburg Concerto No. 2 — II. Andante', 'J. S. Bach (1685–1750)', '1721', 'arbitrage',
    'A slow exchange of intervals: the spread between two prices.', MUTOPIA_CC, 'brandenburg_moog'],
  ['bach-brandenburg2-iii.mid', 'midi-brandenburg2c', 'Brandenburg Concerto No. 2 — III. Allegro assai', 'J. S. Bach (1685–1750)', '1721', 'trade',
    'The close: every specialist gets a turn, and the books balance.', MUTOPIA_CC, 'brandenburg_moog'],
  ['beethoven-lost-penny.mid', 'midi-lost-penny', 'Rondo a capriccio “Rage Over a Lost Penny”', 'L. van Beethoven (1770–1827)', '1795', 'inflation',
    'A whole rondo about a lost penny: the nominal unit losing its meaning.', MUTOPIA, 'golden_record_keys'],
  ['handel-royal-fireworks.mid', 'midi-fireworks', 'La Réjouissance (Royal Fireworks)', 'G. F. Handel (1685–1759)', '1749', 'fiscal',
    'Sovereign spending as spectacle: the fireworks were the fiscal stimulus.', MUTOPIA, 'brandenburg_moog'],
  ['debussy-clair-de-lune.mid', 'midi-clair', 'Clair de lune', 'Claude Debussy (1862–1918)', '1905', 'sentiment',
    'Animal spirits at the end of the session: liquidity preference as moonlight.', MUTOPIA, 'golden_record_keys'],
  ['satie-gymnopedie-1.mid', 'midi-gymno1', 'Gymnopédie No. 1', 'Erik Satie (1866–1925)', '1888', 'deflation',
    'A slow deflation: prices falling, nominal claims fixed, nothing hurrying.', MUTOPIA, 'golden_record_keys'],
  ['strauss-danube.mid', 'midi-danube', 'An der schönen blauen Donau (excerpt)', 'Johann Strauss II (1825–1899)', '1867', 'forex',
    'Capital flowing down a river: the waltz of the nineteenth-century exchange.', DANUBE, 'waltz_moog'],
  ['holst-mars.mid', 'midi-mars', 'The Planets: Mars, the Bringer of War', 'Gustav Holst (1874–1934)', '1918', 'crashes',
    'The panic movement: the market as organised violence.', HOLST, 'planets_moog'],
  ['holst-venus.mid', 'midi-venus', 'The Planets: Venus, the Bringer of Peace', 'Gustav Holst (1874–1934)', '1918', 'sentiment',
    'A bid under everything: the peace that liquidity buys.', HOLST, 'planets_moog'],
  ['holst-mercury.mid', 'midi-mercury', 'The Planets: Mercury, the Winged Messenger', 'Gustav Holst (1874–1934)', '1918', 'trade',
    'The messenger who moves the price: arbitrage before the wire.', HOLST, 'planets_moog'],
  ['holst-jupiter.mid', 'midi-jupiter', 'The Planets: Jupiter, the Bringer of Jollity', 'Gustav Holst (1874–1934)', '1918', 'bubbles',
    'The jolly expansion: a bull market with a full orchestra.', HOLST, 'planets_moog'],
  ['holst-saturn.mid', 'midi-saturn', 'The Planets: Saturn, the Bringer of Old Age', 'Gustav Holst (1874–1934)', '1918', 'deflation',
    'The long, slow decline: a mature market with fixed nominal claims.', HOLST, 'planets_moog'],
  ['holst-uranus.mid', 'midi-uranus', 'The Planets: Uranus, the Magician', 'Gustav Holst (1874–1934)', '1918', 'volatility',
    'The magician changes the regime: variance without warning.', HOLST, 'planets_moog'],
  ['holst-neptune.mid', 'midi-neptune', 'The Planets: Neptune, the Mystic', 'Gustav Holst (1874–1934)', '1918', 'liquidity',
    'A distant, depthless liquidity: the market beyond the last quote.', HOLST, 'planets_moog'],

  // ── v0.70 batch 1: twenty-five more public-domain sequences ────────────────
  // Sources and licences: live/assets/midi/LICENSES.md. Each row is a period
  // score with a programme note; `tie` offers it to a leg as a chance, not a
  // claim that the piece was written on that day.
  ['arbeau-belle-qui-tiens.mid', 'midi-arbeau', 'Pavane: Belle qui tiens ma vie', 'Thoinot Arbeau (1519–1595)', '1588', 'institutions',
    'A dance everyone already knows the steps to: custom as collateral before a coin is struck.', MUTOPIA, 'golden_record_keys'],
  ['dowland-come-again.mid', 'midi-dowland', 'Come Again', 'John Dowland (1563–1626)', '1597', 'sentiment',
    'The same suit at a different court: a borrower returns for the third rollover.', MUTOPIA, 'golden_record_keys'],
  ['monteverdi-o-come-sei-gentile.mid', 'midi-monteverdi', 'O come sei gentile', 'Claudio Monteverdi (1567–1643)', '1619', 'liquidity',
    'Two voices trading the same phrase: a secondary market is a conversation that never settles.', MUTOPIA_CC, 'golden_record_keys'],
  ['purcell-what-power-art-thou.mid', 'midi-purcell', 'What Power Art Thou (King Arthur)', 'Henry Purcell (1658–1695)', '1691', 'centralbank',
    'The Cold Genius wakes and the frost obeys: the lender of last resort arrives late, and charges for the thaw.', MUTOPIA, 'golden_record_keys'],
  ['handel-water-music-overture.mid', 'midi-watermusic', 'Water Music: Overture', 'G. F. Handel (1685–1759)', '1717', 'fiscal',
    'A king on a paid river: sovereign spending as a public good with a private band.', MUTOPIA, 'brandenburg_moog'],
  ['mozart-symphony25-i.mid', 'midi-mozart25', 'Symphony No. 25, K.183 — I. Allegro con brio', 'W. A. Mozart (1756–1791)', '1773', 'volatility',
    'Storm and stress in the strings: a market that moves before the score is settled.', MUTOPIA, 'brandenburg_moog'],
  ['beethoven-pathetique-i.mid', 'midi-pathetique', 'Piano Sonata No. 8 “Pathétique” — I. Grave, Allegro', 'L. van Beethoven (1770–1827)', '1798', 'crashes',
    'A slow grave, then the floor gives way: the first bars are collateral, the allegro is the margin call.', MUTOPIA, 'golden_record_keys'],
  ['beethoven-romance-op50.mid', 'midi-romance50', 'Romance in F, Op. 50', 'L. van Beethoven (1770–1827)', '1798', 'sentiment',
    'A theme that keeps returning to its opening: the bid that will not admit the trend.', MUTOPIA, 'golden_record_keys'],
  ['haydn-sonata-hob16-27-i.mid', 'midi-haydn27', 'Piano Sonata in A-flat, Hob. XVI:27 — I. Allegro con brio', 'F. J. Haydn (1732–1809)', '1776', 'wealth',
    'A household sonata for a prosperous century: the quiet compounding of improvements.', MUTOPIA, 'golden_record_keys'],
  ['chopin-revolutionary.mid', 'midi-revolutionary', 'Étude in C minor, Op. 10 No. 12 “Revolutionary”', 'Frédéric Chopin (1810–1849)', '1831', 'crashes',
    'Written as the old order fell: the left hand runs like a bank on its last reserves.', MUTOPIA, 'golden_record_keys'],
  ['chopin-nocturne-op9-2.mid', 'midi-nocturne9', 'Nocturne in E-flat, Op. 9 No. 2', 'Frédéric Chopin (1810–1849)', '1832', 'sentiment',
    'A salon in the evening of a credit boom: the melody borrows against tomorrow’s calm.', MUTOPIA_CC, 'golden_record_keys'],
  ['chopin-black-key.mid', 'midi-blackkey', 'Étude in G-flat, Op. 10 No. 5 “Black Key”', 'Frédéric Chopin (1810–1849)', '1830', 'speculation',
    'All the black keys at once: a position that only works while the pattern holds.', MUTOPIA, 'golden_record_keys'],
  ['schumann-traumerei.mid', 'midi-traumerei', 'Kinderszenen: Träumerei', 'Robert Schumann (1810–1856)', '1838', 'sentiment',
    'A child’s dream of a solvent future: the collateral behind a long-dated promise.', MUTOPIA, 'golden_record_keys'],
  ['schumann-widmung.mid', 'midi-widmung', 'Widmung', 'Robert Schumann (1810–1856)', '1840', 'credit',
    'A dedication that pledges the whole self: credit as a gift with a claim attached.', MUTOPIA, 'golden_record_keys'],
  ['liszt-consolation-3.mid', 'midi-consolation3', 'Consolation No. 3, S.172', 'Franz Liszt (1811–1886)', '1850', 'deflation',
    'A slow falling line that keeps its dignity: deleveraging without a panic.', MUTOPIA_BY3, 'golden_record_keys'],
  ['brahms-waltz-op39-15.mid', 'midi-brahms-waltz', 'Waltz in A-flat, Op. 39 No. 15', 'Johannes Brahms (1833–1897)', '1865', 'wealth',
    'A small, perfect waltz for the parlour: the bourgeoisie counting its gains in three-four.', MUTOPIA, 'waltz_moog'],
  ['brahms-lullaby.mid', 'midi-lullaby', 'Wiegenlied, Op. 49 No. 4', 'Johannes Brahms (1833–1897)', '1868', 'sentiment',
    'The song every household owns: a standard so widely held it cannot fail.', MUTOPIA, 'waltz_moog'],
  ['grieg-mountain-king.mid', 'midi-mountainking', 'In the Hall of the Mountain King', 'Edvard Grieg (1843–1907)', '1875', 'bubbles',
    'A procession that accelerates until it is a run: the crowd entering the mountain.', MUTOPIA, 'planets_moog'],
  ['grieg-trolltog.mid', 'midi-trolltog', 'Troldtog (March of the Dwarfs)', 'Edvard Grieg (1843–1907)', '1891', 'volatility',
    'Dwarfs in the dark, each step a gap: the market’s hidden microstructure.', MUTOPIA, 'planets_moog'],
  ['mussorgsky-bald-mountain.mid', 'midi-baldmountain', 'Night on Bald Mountain', 'Modest Mussorgsky (1839–1881)', '1867', 'crashes',
    'The sabbath of the leveraged: a panic with a full brass section.', MUTOPIA_BY3, 'planets_moog'],
  ['tchaikovsky-napolitaine.mid', 'midi-napolitaine', 'Danse napolitaine (Swan Lake)', 'P. I. Tchaikovsky (1840–1893)', '1876', 'forex',
    'A brisk foreign dance in a court ballet: capital crossing a border and coming back changed.', MUTOPIA, 'brandenburg_moog'],
  ['bizet-carmen-prelude.mid', 'midi-carmen', 'Carmen: Prelude', 'Georges Bizet (1838–1875)', '1874', 'crashes',
    'The fate motif arrives before anyone has done anything: the market prices the ending first.', MUTOPIA_CC25, 'brandenburg_moog'],
  ['saint-saens-romance.mid', 'midi-saint-saens', 'Romance in D-flat, Op. 36', 'Camille Saint-Saëns (1835–1921)', '1874', 'deflation',
    'A horn singing over a quiet orchestra: a refinancing that is beautiful and slightly too slow.', MUTOPIA, 'golden_record_keys'],
  ['foster-old-folks.mid', 'midi-oldfolks', 'The Old Folks at Home (Swanee River)', 'Stephen Foster (1826–1864)', '1851', 'sentiment',
    'Nostalgia as an asset: the song that sold the past to a country in a hurry.', MUTOPIA_CC, 'golden_record_keys'],
  ['sousa-stars-and-stripes.mid', 'midi-starsstripes', 'The Stars and Stripes Forever', 'John Philip Sousa (1854–1932)', '1896', 'fiscal',
    'A march for a republic at full employment: the state as bandleader.', MUTOPIA, 'brandenburg_moog'],

  // ── v0.71: real sequences replace the 150 generated house sketches ───────
  // Every row is a Mutopia transcription with a stated sequence licence. The
  // ties are curated per era below; no track is matched by a loose year test.
  ['bach-sheep-safely-graze.mid', 'midi-bach-sheep', 'Sheep May Safely Graze (Cantata 208)', 'J. S. Bach (1685–1750)', '1731', 'institutions',
    'The flock is kept safe while the estate is administered: custody without ownership, scored for a hunt that never starts.', MUTOPIA, 'golden_record_keys'],
  ['bach-bminor-aria.mid', 'midi-bach-bminor', 'B Minor Mass — Aria', 'J. S. Bach (1685–1750)', '1749', 'public_goods',
    'A late, public setting of the ordinary: the most elaborate promise in the room is sung by everyone.', MUTOPIA_CC, 'brandenburg_moog'],
  ['handel-concerto.mid', 'midi-handel-concerto', 'Concerto (Aylesford collection)', 'G. F. Handel (1685–1759)', '1740', 'fiscal',
    'A concerto copied for a private collection: the same public ceremony, kept in a country house.', MUTOPIA, 'brandenburg_moog'],
  ['vivaldi-olimpiade.mid', 'midi-vivaldi-olimpiade', 'Siam navi all’onde algenti (L’Olimpiade)', 'Antonio Vivaldi (1678–1741)', '1734', 'speculation',
    'A ship on cold waves: the opera aria that treats a voyage as a wager with the weather.', MUTOPIA_CC, 'golden_record_keys'],
  ['rameau-sauvages.mid', 'midi-rameau-sauvages', 'Les Sauvages', 'J.-P. Rameau (1683–1764)', '1728', 'bubbles',
    'A court masque of the “savages”: the Mississippi bubble dressed as the New World.', MUTOPIA, 'golden_record_keys'],
  ['rameau-tambourin.mid', 'midi-rameau-tambourin', 'Tambourin', 'J.-P. Rameau (1683–1764)', '1724', 'wealth',
    'A bright, insistent dance for a prosperous household: the harpsichord as a statement of credit.', MUTOPIA, 'golden_record_keys'],
  ['lully-armide.mid', 'midi-lully-armide', 'Armide — Acte II, Scene III', 'J.-B. Lully (1632–1687)', '1686', 'fiscal',
    'The king’s composer stages an enchantment: sovereign spectacle is the oldest liquidity facility.', MUTOPIA, 'brandenburg_moog'],
  ['purcell-fairest-isle.mid', 'midi-purcell-fairest-isle', 'Fairest Isle (King Arthur)', 'Henry Purcell (1658–1695)', '1692', 'trade',
    'An island advertised as the fairest: national balance-sheet as a song.', MUTOPIA, 'golden_record_keys'],
  ['mozart-ave-verum.mid', 'midi-mozart-ave-verum', 'Ave verum corpus, K.618', 'W. A. Mozart (1756–1791)', '1791', 'credit',
    'A short motet on a long promise: the last thing Mozart finished for a friend was a pledge.', MUTOPIA_CC4, 'golden_record_keys'],
  ['haydn-austria.mid', 'midi-haydn-austria', 'Austria (Gott erhalte Franz den Kaiser)', 'F. J. Haydn (1732–1809)', '1797', 'fiscal',
    'A national anthem with a household tune: the fiscal state learns to ask for loyalty in four-four.', MUTOPIA, 'waltz_moog'],
  ['beethoven-sonata1-i.mid', 'midi-beethoven-sonata1', 'Piano Sonata No. 1 — I. Allegro', 'L. van Beethoven (1770–1827)', '1795', 'volatility',
    'A young composer opens with a phrase that refuses to settle: the first page of a volatile century.', MUTOPIA, 'golden_record_keys'],
  ['schubert-erlkonig.mid', 'midi-schubert-erlkonig', 'Erlkönig, D.328', 'Franz Schubert (1797–1828)', '1815', 'sentiment',
    'Four voices, one gallop, a child who does not reach the house: the ballad of a claim called too late.', MUTOPIA, 'golden_record_keys'],
  ['schumann-freisinn.mid', 'midi-schumann-freisinn', 'Freisinn, Op. 25 No. 2', 'Robert Schumann (1810–1856)', '1840', 'sentiment',
    'A free mind in a small room: the Romantic answer to a market that will not stop quoting.', MUTOPIA, 'golden_record_keys'],
  ['chopin-nocturne1.mid', 'midi-chopin-nocturne1', 'Nocturne in B-flat minor, Op. 9 No. 1', 'Frédéric Chopin (1810–1849)', '1832', 'liquidity',
    'A long, patient melody over a rocking bass: depth as the ability to wait.', MUTOPIA_CC25, 'golden_record_keys'],
  ['liszt-ballade2.mid', 'midi-liszt-ballade2', 'Ballade No. 2 in B minor, S.171', 'Franz Liszt (1811–1886)', '1853', 'crashes',
    'A heroic theme is broken into its own shadow: leverage, in sonata form.', MUTOPIA, 'golden_record_keys'],
  ['brahms-horn-trio.mid', 'midi-brahms-horn-trio', 'Horn Trio, Op. 40 — I. Andante', 'Johannes Brahms (1833–1897)', '1865', 'wealth',
    'A parlour trio with a horn in it: old money making room for a new instrument.', MUTOPIA, 'waltz_moog'],
  ['tchaikovsky-seasons-jan.mid', 'midi-tchaikovsky-jan', 'The Seasons: January (By the Hearth)', 'P. I. Tchaikovsky (1840–1893)', '1876', 'deflation',
    'A winter fireside with the shutters closed: the quiet month in a falling market.', MUTOPIA, 'golden_record_keys'],
  ['tchaikovsky-doumka.mid', 'midi-tchaikovsky-doumka', 'Doumka, Op. 59', 'P. I. Tchaikovsky (1840–1893)', '1886', 'sentiment',
    'A Ukrainian folk scene remembered at a distance: the past as collateral.', MUTOPIA, 'golden_record_keys'],
  ['rimsky-impromptu.mid', 'midi-rimsky-impromptu', 'Impromptu, Op. 11 No. 1', 'N. Rimsky-Korsakov (1844–1908)', '1878', 'arbitrage',
    'A small piece in a large key: the Russian school finding a spread between two moods.', MUTOPIA_CC, 'brandenburg_moog'],
  ['granados-oriental.mid', 'midi-granados-oriental', 'Danzas Españolas No. 2 — Oriental', 'Enrique Granados (1867–1916)', '1890', 'forex',
    'An oriental dance from Madrid: the foreign as a domestic fashion, and a yield.', MUTOPIA_CC4, 'golden_record_keys'],
  ['tarrega-capricho-arabe.mid', 'midi-tarrega-capricho', 'Capricho Árabe', 'Francisco Tárrega (1852–1909)', '1892', 'sentiment',
    'A guitar piece that remembers another century: the Alhambra as a long-dated asset.', MUTOPIA_CC4, 'golden_record_keys'],
  ['tarrega-recuerdos.mid', 'midi-tarrega-recuerdos', 'Recuerdos de la Alhambra', 'Francisco Tárrega (1852–1909)', '1896', 'liquidity',
    'A tremolo that never quite stops: memory held as a position you cannot exit.', MUTOPIA_CC, 'golden_record_keys'],
  ['gottschalk-dying-swan.mid', 'midi-gottschalk-swan', 'The Dying Swan', 'Louis Moreau Gottschalk (1829–1869)', '1867', 'bubbles',
    'A parlour swan-song from the American touring circuit: sentiment sold by the sheet.', MUTOPIA, 'golden_record_keys'],
  ['foster-slumber.mid', 'midi-foster-slumber', 'Slumber My Darling', 'Stephen Foster (1826–1864)', '1862', 'sentiment',
    'A lullaby written during the Civil War: the domestic promise against a broken balance sheet.', MUTOPIA, 'golden_record_keys'],
  ['joplin-pineapple.mid', 'midi-joplin-pineapple', 'Pineapple Rag', 'Scott Joplin (1868–1917)', '1908', 'speculation',
    'A rag with a tropical title: the piano roll as a speculative asset that costs a nickel.', MUTOPIA, 'golden_record_keys'],
  ['joplin-magnetic.mid', 'midi-joplin-magnetic', 'Magnetic Rag', 'Scott Joplin (1868–1917)', '1917', 'crashes',
    'Joplin’s last published rag: attraction and repulsion in the same four bars.', MUTOPIA, 'golden_record_keys'],
  ['sousa-liberty-bell.mid', 'midi-sousa-liberty', 'The Liberty Bell March', 'John Philip Sousa (1854–1932)', '1893', 'fiscal',
    'Written for the Columbian Exposition: the fairground as a public balance sheet.', MUTOPIA, 'brandenburg_moog'],
  ['sousa-el-capitan.mid', 'midi-sousa-elcapitan', 'El Capitan', 'John Philip Sousa (1854–1932)', '1895', 'trade',
    'A march from the operetta of the same name: the captain of industry as a stage hero.', MUTOPIA, 'brandenburg_moog'],
  ['sousa-hands-across-sea.mid', 'midi-sousa-hands', 'Hands Across the Sea', 'John Philip Sousa (1854–1932)', '1899', 'fiscal',
    'A naval march for a republic arriving on a world stage: the flag follows the bond.', MUTOPIA, 'brandenburg_moog'],
  ['strauss-thunder-lightning.mid', 'midi-strauss-thunder', 'Thunder and Lightning, Op. 324', 'Johann Strauss II (1825–1899)', '1868', 'volatility',
    'A polka with a weather report: the Viennese market’s sudden changes, danced.', MUTOPIA, 'waltz_moog'],
  ['grieg-ich-liebe-dich.mid', 'midi-grieg-liebe', 'Ich liebe dich, Op. 5 No. 3', 'Edvard Grieg (1843–1907)', '1864', 'sentiment',
    'A small declaration of preference: the romantic version of a bid that will not be withdrawn.', MUTOPIA, 'golden_record_keys'],
  ['grieg-wedding-troldhaugen.mid', 'midi-grieg-wedding', 'Wedding-day at Troldhaugen, Op. 65 No. 6', 'Edvard Grieg (1843–1907)', '1896', 'wealth',
    'A household celebration in the composer’s own garden: prosperity as a private occasion.', MUTOPIA, 'golden_record_keys'],
  ['tchaikovsky-seasons-aug.mid', 'midi-tchaikovsky-aug', 'The Seasons: August (Harvest)', 'P. I. Tchaikovsky (1840–1893)', '1876', 'deflation',
    'The harvest movement: output arrives just as the price begins to fall.', MUTOPIA, 'golden_record_keys'],
  ['tchaikovsky-old-french-song.mid', 'midi-tchaikovsky-oldfrench', 'Old French Song, Op. 39 No. 16', 'P. I. Tchaikovsky (1840–1893)', '1878', 'sentiment',
    'A children’s album remembering France: the old regime as a nursery tune.', MUTOPIA, 'golden_record_keys'],
];

const tracks = [];
// Curated period cabinet. Each list is a set of works the desk could actually
// have heard in that market, not a year-range search. The early Italian and
// Tudor airs are the oldest surviving notated music in the cabinet; there is no
// honest Phrygian or Lydian score to claim, and the manual says so. The later
// legs draw the inherited repertoire rather than pretending a 2008 PD score.
const ERA_TIES = {
  phrygia700bc: ['midi-arbeau', 'midi-dowland'],
  sardis550bc: ['midi-arbeau', 'midi-dowland'],
  amsterdam1602: ['midi-arbeau', 'midi-dowland', 'midi-monteverdi'],
  genoa1622: ['midi-arbeau', 'midi-dowland', 'midi-monteverdi'],
  london1720: ['midi-purcell', 'midi-purcell-fairest-isle', 'midi-watermusic', 'midi-fireworks',
    'midi-brandenburg2', 'midi-brandenburg2b', 'midi-brandenburg2c', 'midi-goldberg-aria',
    'midi-bach-sheep', 'midi-handel-concerto', 'midi-vivaldi-olimpiade'],
  paris1720: ['midi-lully-armide', 'midi-rameau-sauvages', 'midi-rameau-tambourin',
    'midi-brandenburg2', 'midi-goldberg-aria', 'midi-watermusic', 'midi-purcell-fairest-isle'],
  boston1775: ['midi-mozart25', 'midi-mozart-ave-verum', 'midi-haydn27', 'midi-haydn-austria',
    'midi-beethoven-sonata1', 'midi-lost-penny', 'midi-romance50'],
  newyork1869: ['midi-gottschalk-swan', 'midi-foster-slumber', 'midi-oldfolks'],
  vienna1873: ['midi-danube', 'midi-strauss-thunder', 'midi-romance50', 'midi-nocturne9',
    'midi-chopin-nocturne1', 'midi-traumerei', 'midi-widmung', 'midi-schumann-freisinn',
    'midi-consolation3', 'midi-liszt-ballade2', 'midi-brahms-waltz', 'midi-brahms-horn-trio',
    'midi-blackkey', 'midi-grieg-liebe',
    'midi-lullaby', 'midi-schubert-erlkonig'],
  chicago1893: ['midi-starsstripes', 'midi-sousa-liberty', 'midi-sousa-elcapitan', 'midi-sousa-hands',
    'midi-maple', 'midi-entertainer', 'midi-joplin-pineapple', 'midi-oldfolks',
    'midi-gottschalk-swan', 'midi-foster-slumber', 'midi-trolltog', 'midi-grieg-wedding'],
  berlin1923: ['midi-mars', 'midi-pathetique', 'midi-revolutionary', 'midi-clair', 'midi-gymno1',
    'midi-strauss-thunder', 'midi-bach-bminor'],
  budapest1946: ['midi-liszt-ballade2', 'midi-consolation3', 'midi-brahms-horn-trio',
    'midi-brahms-waltz', 'midi-schubert-erlkonig'],
  newyork1929: ['midi-wallstreet', 'midi-elite', 'midi-solace', 'midi-bethena', 'midi-entertainer',
    'midi-maple', 'midi-joplin-pineapple', 'midi-joplin-magnetic', 'midi-clair', 'midi-mars', 'midi-gymno1'],
  moon1969: ['midi-jupiter', 'midi-neptune', 'midi-saturn', 'midi-uranus', 'midi-mars',
    'midi-mercury', 'midi-venus', 'midi-clair', 'midi-gymno1'],
  tokyo1989: ['midi-clair', 'midi-gymno1', 'midi-neptune', 'midi-mountainking'],
  mexico1994: ['midi-granados-oriental', 'midi-tarrega-capricho', 'midi-tarrega-recuerdos',
    'midi-carmen', 'midi-saint-saens'],
  moscow1998: ['midi-baldmountain', 'midi-napolitaine', 'midi-tchaikovsky-jan', 'midi-tchaikovsky-doumka',
    'midi-tchaikovsky-aug', 'midi-tchaikovsky-oldfrench', 'midi-rimsky-impromptu', 'midi-pathetique',
    'midi-revolutionary'],
  houston2001: ['midi-starsstripes', 'midi-oldfolks', 'midi-sousa-liberty', 'midi-sousa-elcapitan',
    'midi-sousa-hands', 'midi-foster-slumber', 'midi-joplin-pineapple', 'midi-joplin-magnetic',
    'midi-entertainer', 'midi-maple'],
  newyork1986: ['midi-wallstreet', 'midi-elite', 'midi-solace', 'midi-bethena', 'midi-joplin-magnetic',
    'midi-entertainer', 'midi-maple'],
  newyork2008: ['midi-wallstreet', 'midi-solace', 'midi-mars', 'midi-pathetique', 'midi-revolutionary',
    'midi-clair'],
  bitcoin2026: ['midi-goldberg-aria', 'midi-goldberg-03', 'midi-wtc870p', 'midi-wtc870f',
    'midi-clair', 'midi-gymno1', 'midi-consolation3', 'midi-bach-sheep'],
};
const TIES = {};
for (const [era, ids] of Object.entries(ERA_TIES)) {
  for (const id of ids) (TIES[id] ||= []).push(era);
}

// Mutopia piece pages for the batch that has one; the rest are the house
// archive or Wikimedia sequences documented in LICENSES.md.
const SOURCE = {
  'midi-arbeau': 1, 'midi-dowland': 1691, 'midi-monteverdi': 1696, 'midi-purcell': 2243,
  'midi-watermusic': 149, 'midi-mozart25': 1380, 'midi-pathetique': 299, 'midi-romance50': 911,
  'midi-haydn27': 185, 'midi-revolutionary': 743, 'midi-nocturne9': 1590, 'midi-blackkey': 926,
  'midi-traumerei': 504, 'midi-widmung': 2210, 'midi-consolation3': 1647,
  'midi-brahms-waltz': 794, 'midi-lullaby': 481, 'midi-mountainking': 1888, 'midi-trolltog': 2014,
  'midi-baldmountain': 1892, 'midi-napolitaine': 896, 'midi-carmen': 635, 'midi-saint-saens': 1055,
  'midi-oldfolks': 1641, 'midi-starsstripes': 626,
  'midi-wallstreet': 1543, 'midi-maple': 23, 'midi-entertainer': 263, 'midi-elite': 1540,
  'midi-solace': 482, 'midi-bethena': 463, 'midi-lost-penny': 498, 'midi-fireworks': 1864,
  'midi-goldberg-aria': 979, 'midi-goldberg-03': 1384,
  'midi-bach-sheep': 1794, 'midi-bach-bminor': 1462, 'midi-handel-concerto': 155,
  'midi-vivaldi-olimpiade': 1178, 'midi-rameau-sauvages': 407, 'midi-rameau-tambourin': 487,
  'midi-lully-armide': 532, 'midi-purcell-fairest-isle': 268, 'midi-mozart-ave-verum': 1708,
  'midi-haydn-austria': 522, 'midi-beethoven-sonata1': 1211, 'midi-schubert-erlkonig': 1030,
  'midi-schumann-freisinn': 2046, 'midi-chopin-nocturne1': 582, 'midi-liszt-ballade2': 236,
  'midi-brahms-horn-trio': 833, 'midi-tchaikovsky-jan': 1171, 'midi-tchaikovsky-doumka': 341,
  'midi-rimsky-impromptu': 1382, 'midi-granados-oriental': 2200, 'midi-tarrega-capricho': 1951,
  'midi-tarrega-recuerdos': 810, 'midi-gottschalk-swan': 942, 'midi-foster-slumber': 370,
  'midi-joplin-pineapple': 1899, 'midi-joplin-magnetic': 441, 'midi-sousa-liberty': 625,
  'midi-sousa-elcapitan': 600, 'midi-sousa-hands': 609, 'midi-strauss-thunder': 610,
  'midi-grieg-liebe': 586, 'midi-grieg-wedding': 781, 'midi-tchaikovsky-aug': 803,
  'midi-tchaikovsky-oldfrench': 2080,
};

const sourceUrl = (id) => (SOURCE[id]
  ? `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${SOURCE[id]}`
  : '');

/** Parse enough of a Standard MIDI File to prove it is one and its chunks fit. */
function parseSmf(buf) {
  if (buf.length < 14 || buf.toString('latin1', 0, 4) !== 'MThd') return { ok: false, why: 'no MThd' };
  const headerLen = buf.readUInt32BE(4);
  const format = buf.readUInt16BE(8);
  const declared = buf.readUInt16BE(10);
  const division = buf.readUInt16BE(12);
  if (headerLen < 6 || 14 + headerLen > buf.length) return { ok: false, why: 'bad header length' };
  let pos = 8 + headerLen;
  let seen = 0;
  while (pos + 8 <= buf.length && seen < declared) {
    const id = buf.toString('latin1', pos, pos + 4);
    const len = buf.readUInt32BE(pos + 4);
    if (id !== 'MTrk') return { ok: false, why: `unknown chunk ${JSON.stringify(id)} at ${pos}` };
    if (pos + 8 + len > buf.length) return { ok: false, why: `track ${seen} overruns file` };
    seen++;
    pos += 8 + len;
  }
  if (!seen || seen !== declared) return { ok: false, why: `declared ${declared} tracks, read ${seen}` };
  return { ok: true, format, tracks: seen, division };
}

if (process.argv.includes('--check')) {
  const fails = [];
  const ids = new Set();
  for (const [file, id] of META) {
    const p = path.join(DIR, file);
    if (ids.has(id)) { fails.push(`${id}: duplicate id`); continue; }
    ids.add(id);
    if (!fs.existsSync(p)) { console.log(`FAIL ${file} missing`); fails.push(`${file}: missing`); continue; }
    const smf = parseSmf(fs.readFileSync(p));
    console.log(`${smf.ok ? 'PASS' : 'FAIL'} ${file} ${smf.ok ? `format=${smf.format} tracks=${smf.tracks} division=${smf.division}` : smf.why}`);
    if (!smf.ok) fails.push(`${file}: ${smf.why}`);
  }
  const untied = META.filter(([, id]) => !(TIES[id] || []).length);
  for (const [file, id] of untied) { console.log(`FAIL ${file} (${id}) has no era tie`); fails.push(`${file}: no era tie`); }
  console.log(`MIDI CHECK ${META.length - fails.length}/${META.length} rows parse and are era-tied`);
  process.exit(fails.length ? 1 : 0);
}

for (const [file, id, title, composer, year, concept, notes, credit, synthPreset] of META) {
  const p = path.join(DIR, file);
  if (!fs.existsSync(p)) { console.warn('missing MIDI', file); continue; }
  tracks.push({
    id, title, fullTitle: title, composer, album: 'Public Domain — the house Moog',
    year, release: '', concept, genre: 'Classical', tags: 'public domain midi classical baroque ragtime house moog',
    duration: '', file: `assets/midi/${file}`, opus: '', midi: true,
    synthPreset, credit, source: sourceUrl(id), notes, urls: {}, tie: TIES[id] || [],
  });
}

const js = `/**
 * live/js/data/midi.js — GENERATED by tools/midi.mjs. Do not hand-edit.
 *
 * ${tracks.length} public-domain MIDI scores, played by the house MidiSynth
 * (a WebAudio Moog). Each \`file\` is a path relative to live/; the synth fetches
 * the .mid bytes when the track is picked, so this catalogue stays a manifest.
 * The sources and their licences live in live/assets/midi/LICENSES.md.
 */
export const MIDI_TRACKS = ${JSON.stringify(tracks, null, 2)};
`;
fs.writeFileSync(OUT, js);
console.log(`wrote ${tracks.length} MIDI tracks -> ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1e6).toFixed(2)} MB)`);
