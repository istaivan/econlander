#!/usr/bin/env node
/**
 * tools/music.mjs — DPS music pipeline for EconLander.
 *
 * WHY THIS EXISTS
 *   The game needs 125+ of Douglas P. Stoothoff's tracks, keyed to the
 *   academic economic concepts the edutainment layer teaches. The masters on
 *   C: are 320 kbps MP3 (8.1 GB in `SoundCloud tracks`, 5.7 GB in `OST-JAM`),
 *   which is far too heavy for an itch HTML zip. This tool:
 *
 *     1. collects ONLY Doug's own masters (filename must carry his name, so
 *        the `320 for COBY` reference-song crib is never shipped);
 *     2. de-duplicates by catalogue serial, preferring the cleanest master;
 *     3. ranks by money/finance relevance, then spreads the set across the
 *        game's concept keys so every level has a topical bed;
 *     4. writes `live/js/data/music.js` (catalogue + verified streaming links
 *        from DPS_MUSIC_MASTER.txt; no invented URLs);
 *     5. with --encode, writes an Ogg Vorbis twin (itch zip) and a 64 kbps
 *        Opus twin (Electron exe) per track. Masters are never modified.
 *
 * USAGE
 *   node tools/music.mjs                 # select + write catalogue
 *   node tools/music.mjs --encode        # also encode (long; run background)
 *   node tools/music.mjs --encode --limit 12 --jobs 2   # smoke test
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const HOME = os.homedir();
const ROOT = path.resolve(import.meta.dirname, '..');
const MASTER = 'D:/DPS Phaser Projects/DPS_MUSIC_MASTER.txt';
const SOURCE_ROOTS = [
  path.join(HOME, 'OneDrive/Desktop/SoundCloud tracks'),
  path.join(HOME, 'OneDrive/Desktop/OST-JAM'),
];
const OGG_DIR = path.join(ROOT, 'live/assets/music/ogg');
const OPUS_DIR = path.join(ROOT, 'live/assets/music/opus');
const OUT_JS = path.join(ROOT, 'live/js/data/music.js');
const MANIFEST = path.join(ROOT, 'live/assets/music/manifest.json');

const TARGET = 132;          // >= 125 required by the premise
const OGG_QUALITY = '3';     // Vorbis q3 ~ 110 kbps: BGM-adequate, ~2 MB/track
const OPUS_BITRATE = '64k';  // Electron twin, per MUSIC_CONVERSION_PLAYBOOK

// ── The concept keys ───────────────────────────────────────────────────────
// Every track in the shipped set is filed under one of these, and the game
// selects by key (a hyperinflation level cues Seigniorage; a crash level cues
// Debt-Deflation). `hint` is the player-facing cue line in the music HUD.
const CONCEPTS = [
  ['liquidity',      'Liquidity & Market Depth',      'bid-ask spread, exit doors, and the price of getting out'],
  ['leverage',       'Leverage & Margin',             'borrowed capital and the arithmetic of being wrong'],
  ['credit',         'Credit & Counterparty Risk',    'a promise is an asset until it is not'],
  ['inflation',      'Inflation & the Price Level',   'the unit of account quietly changing size'],
  ['hyperinflation', 'Seigniorage & Hyperinflation',   'the printing press as a tax on holding money'],
  ['deflation',      'Debt-Deflation',                'falling prices meet fixed nominal claims'],
  ['bubbles',        'Reflexivity & Bubbles',         'prices that talk the fundamentals into existence'],
  ['crashes',        'Panic & Fire Sales',            'cash-in-the-market pricing under stress'],
  ['volatility',     'Volatility & Uncertainty',      'variance is a cost, not a decoration'],
  ['derivatives',    'Derivatives & Optionality',     'convexity bought with a premium'],
  ['arbitrage',      'Arbitrage & the Law of One Price', 'two prices, one good, no free lunch for long'],
  ['forex',          'Exchange Rates & the Carry Trade', 'interest differentials wearing a currency'],
  ['interest',       'Interest & Term Structure',     'the price of time and the shape of the curve'],
  ['centralbank',    'Central Banking & the Lender of Last Resort', 'elastic currency and Bagehot’s dictum'],
  ['fiscal',         'Fiscal Policy & Crowding Out',  'spending, borrowing, and who bears the bill'],
  ['tax',            'Taxation & Incidence',          'the statutory payer is rarely the economic payer'],
  ['trade',          'Trade & Comparative Advantage', 'specialise, exchange, and eat better'],
  ['speculation',    'Speculation & the Greater Fool', 'buying an asset you expect to resell dearer'],
  ['sentiment',      'Narrative & Animal Spirits',    'Keynes’s animal spirits, priced in real time'],
  ['inequality',     'Distribution & Inequality',     'the Lorenz curve does not lie'],
  ['wealth',         'Capital & Wealth',              'the stock that throws off a flow'],
  ['debt',           'Sovereign Debt & Default',      'a country’s balance sheet, marked to politics'],
  ['banking',        'Banking & Maturity Transformation', 'borrow short, lend long, hope'],
  ['regulation',     'Regulation & Regulatory Capture', 'rules written by the regulated'],
  ['gold',           'The Gold Standard & Nominal Anchors', 'a fixed peg, and the policy that it forbids'],
  ['bitcoin',        'Monetary Theory & Hard Money',  'scarcity, consensus, and the cost of trust'],
  ['gametheory',     'Game Theory & Strategic Interaction', 'equilibria nobody chose'],
  ['econometrics',   'Econometrics & Causal Inference', 'the counterfactual is the whole argument'],
  ['securitization', 'Securitisation & Shadow Banking', 'risk sliced, diced, and re-rated'],
  ['institutions',   'Institutions & Path Dependence', 'the rules outlive the rulers'],
];

// Money/finance relevance. Weighted title words, plus master tags.
const KEYWORDS = [
  [/\b(money|cash|dollar|coin|gold|silver|bank|debt|price|value|trade|market|rich|poor|buy|sell|cost|tax|wage|pay|profit|loss|ledger|account|balance|bond|stock|share|bull|bear|fortune|treasure|capital|interest|rent|econom|commerce|business|deal|bargain|credit|boom|bust|inflation|cheap|expensive|purchase|owner|own|owed|owe|bankrupt|deficit|surplus|audit|invoice|currency|exchange|speculat|invest|dividend|asset|liquid|margin|loan|mortgage|rentier|tithe|taxes|payday|struggle|bribe|worth|valuation|bubble|panic|crash|hedge|derivative|arbitrage|inflationary|stagflation|depression|recession|recovery|wealth|poverty|salary|employ|unemploy|labor|labour|work|job|guild|merchant|shop|vendor|till|teller|vault|mint|coinage|seignior|usury|interest|principal|coupon|yield|premium|discount|auction|bid|ask|pricey|sold|sale|deal|stake|equity|fund|trust|fiduciary|actuar|premium)\b/i, 14],
  [/\b(crisis|collapse|panic|crash|bubble|run|squeeze|default|debasement|hyperinflation|austerity|bailout|rescue|stimulus|liquidity|solvency|insolven|deflation)\b/i, 10],
  [/\b(think|theory|application|principle|law|rule|model|equilibrium|utility|rational|moral|hazard|adverse|selection|game|strategy|signal|incentive)\b/i, 5],
  [/\b(work|grind|struggle|labour|labor|shift|overtime|boss|company|office|factory|job)\b/i, 4],
];

// JAM RULES — instrumental only, no direct video-game covers, no political
// controversy. Douglas named three tracks to remove and two whole categories,
// so the gate is explicit and the reasons are recorded here rather than
// improvised per run.
const BLOCK = [
  // Named by Douglas.
  /d[ií]rhaval/i,
  /mt\.?\s*hobs/i,
  /they had to be shown/i,
  // Instrumental-only rule: lyrical versions and sung takes are out.
  /\b(vocal|vocals|lyrical|lyrics|vox|sung|singing|acapp?ella|a cappella|choir|karaoke)\b/i,
  // No direct video-game covers or arrangements.
  /\b(cover|covered|arrangement of|remix of)\b/i,
  /\b(final fantasy|zelda|mario|mega ?man|castlevania|sonic the|pokemon|undertale|chrono trigger|metroid|star fox|kirby|donkey kong|street fighter|tetris theme|duck tales|secret of mana|hobs)\b/i,
  // Cozy & safe: keep the set free of the catalogue's edgier corners.
  /\b(sex|sexual|penetration|cult|bitch|cruel\w*|murder|suicide|kill\w*|gun|guns|rocket launcher|six-shooter|shooter|blood|guts|gore|corpse|zombie\w*|hostage|crybully\w*|headless|horrible|nazi|hitler|allah|akbar|jihad|hypergamy|chungus|stuxnet|revolution|foul-mouthed|damn\w*|hell\w*|demon\w*|devil\w*|racist|hate|war|sodom|gomorrah|allistic|ultima)\b/i,
  // Named in review.
  /pause the rocks/i,
  /stuxnet/i,
  /as they say in england/i,
  /cat'?s out of the bag/i,
  /coyotaje/i,
  /warm butter/i,
  /big club.*(part\s*2|pt\.?\s*2|\bii\b)/i,
  /must be tuesday/i,
  /literary love mission/i,
  /shap(e|ing) reality/i,
  /diabolus ex ?machina/i,
  /freedom from the known/i,
  /milkman'?s theorem/i,
  /humble pie (a|à) la mode/i,
  /word salad/i,
  /sim[oó]n bol[ií]var/i,
  /film at eleven/i,
  /home sweet home/i,
  /pseudofeces/i,
  /pickle for the knowing ones/i,
  /ingsoc/i,
  /every given moment/i,
  /tenchi wo kur/i,
  /fintech devops/i,
  /speed of dark/i,
  /then hear it from the universe/i,
  /for whom the onion rings/i,
  /not my monkeys/i,
  /the thing with the box/i,
  /better to see the sea/i,
  /neutral moloch hotel/i,
  /mach rider/i,
  /energy corporation/i,
  /erudite rodent/i,
  /serious case of logobetes/i,
  /be attitude for gains/i,
  /to the full extent of the jam/i,
  /rain i want a divorce/i,
  /\b(famicom|super famicom|nintendo|sega|capcom|konami|square ?enix|dragon quest|field theme)\b/i,
  // Religion and politics stay off the tape entirely.
  /\b(politic\w*|election|president|senate|congress|parliament|party|regime|communis\w*|capitalis\w*|socialis\w*|fascis\w*|islam\w*|christ\w*|jesus|bible|quran|torah|holy|sacred)\b/i,
  // Entire albums that are art-song cycles with vocals: excluded by album.
  /\bsexdeka\b/i,
];
const isBlocked = (c) => BLOCK.some((re) => re.test(c.title) || re.test(c.base) || re.test(c.album || ''));

// Files that are alternate takes, sketches or jam chatter: de-prioritised.
const LOW_QUALITY = /(rough|sketch|demo|rehearsal|test|scratch|v1\b|v2\b|not yet|wip|aborted|incomplete|partial|fragment|backup|old version)/i;
const HIGH_QUALITY = /(final|master|album|alpha remaster|extended|remaster|complete)/i;

// Explicit inclusions: titles that are squarely about money, or are the
// game's intended set-pieces. Matched by substring against the title.
const MUST_HAVE = [
  'Welcome To The Struggle', 'Purchasing Power',
  'Theory Versus Application', 'Grinding Meets The Singularity',
  'Not A Flop Just Really Nichecore', 'The Mid-Levelers', 'Billionaires',
  'Whimsy', 'At Epoch', 'The Low-Down', 'Luck Will Turn', 'Incompetence',
  'Dissatisfaction Expands', 'I Believe You Promised Me Unpleasantness',
  'Throwing Spaghetti', 'Supremely Poised', 'Know You Don’t Trust Me',
];

const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();

// ── The instrumental gate ───────────────────────────────────────────────────
// Douglas's rule is absolute: no vocals. Filenames alone do not tell us, but
// the lyric sheets on the Desktop do: a song with a lyric text is a song with
// a vocal. A title that matches a lyric sheet is out.
const LYRIC_DIR = path.join(HOME, 'OneDrive/Desktop/MysticAdventure Texts');
function lyricKeys() {
  if (!fs.existsSync(LYRIC_DIR)) return [];
  const stop = new Set(['the', 'a', 'an', 'of', 'to', 'and', 'in', 'on', 'for', 'is', 'my', 'i', 'be', 'it', 'you', 'your', 'that', 'this', 'with']);
  return fs.readdirSync(LYRIC_DIR)
    .filter((f) => /\.txt$/i.test(f))
    .map((f) => f.replace(/\.txt$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim())
    .map((name) => ({ name, words: name.split(' ').filter((w) => w.length > 2 && !stop.has(w)) }))
    .filter((x) => x.words.length >= 2);
}
const LYRIC_KEYS = lyricKeys();
// The sheets are short text files. A song's own title almost always appears in
// its lyric sheet, so a distinctive title word appearing anywhere in the corpus
// is enough to disqualify the cut. This is deliberately over-broad: a missing
// track costs a slot; a vocal that slips through breaks the brief.
const LYRIC_BLOB = (() => {
  if (!fs.existsSync(LYRIC_DIR)) return '';
  let blob = '';
  for (const f of fs.readdirSync(LYRIC_DIR).filter((x) => /\.txt$/i.test(x))) {
    try { blob += '\n' + f.toLowerCase() + '\n' + fs.readFileSync(path.join(LYRIC_DIR, f), 'utf8').toLowerCase(); }
    catch { /* unreadable sheet: ignore */ }
  }
  return blob.replace(/[^a-z0-9]+/g, ' ');
})();
function hasLyricSheet(title) {
  const t = title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = t.split(' ').filter((w) => w.length > 2);
  if (words.length < 2) return false;
  // 1. A lyric sheet's filename IS the song title, usually. Match on the
  //    distinctive long words (>= 9 letters) rather than the whole phrase, so
  //    "Dissatisfaction Expands To The Available Space" meets
  //    "DISSATISFACTION VOCAL 03-30-2025".
  const rare = words.filter((w) => w.length >= 9);
  if (LYRIC_KEYS.some(({ name }) => rare.some((w) => name.includes(w)))) return true;
  // 2. A full title phrase appearing verbatim inside a sheet.
  if (t.length >= 12 && LYRIC_BLOB.includes(t)) return true;
  return false;
}
const isInstrumental = (c) => !hasLyricSheet(c.title) && !hasLyricSheet(c.base.replace(/\.mp3$/i, ''));
const slug = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48).toLowerCase();

function parseMaster() {
  const map = new Map();
  if (!fs.existsSync(MASTER)) return map;
  const rows = fs.readFileSync(MASTER, 'utf8').split(/\r?\n/);
  const head = rows.shift().split('\t');
  for (const row of rows) {
    if (!row.trim()) continue;
    const cols = row.split('\t');
    const get = (name) => cols[head.indexOf(name)] || '';
    const serial = (get('catalogue').match(/\d{4}/) || [])[0];
    if (!serial) continue;
    const urls = {
      spotify: get('spotify'), soundcloud: get('soundcloud'), tidal: get('tidal'),
      amazon: get('amazon'), apple: get('apple'), youtube: get('youtube'),
      bandcamp: get('bandcamp'), featurefm: get('featurefm'),
    };
    const prev = map.get(serial);
    const score = Object.values(urls).filter(Boolean).length;
    if (!prev || score > prev.score) {
      map.set(serial, {
        score, title: get('title').replace(/\\'/g, "'"), album: get('album') || '—',
        year: (get('release_date') || '').slice(0, 4), suffix: get('suffix'), urls,
        tags: get('sc_tags'), genre: get('sc_genre'),
      });
    }
  }
  return map;
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (/\.mp3$/i.test(entry.name)) out.push(p);
  }
  return out;
}

function collect() {
  const candidates = [];
  for (const root of SOURCE_ROOTS) {
    for (const file of walk(root)) {
      const base = path.basename(file);
      if (isBlocked({ title: base, base })) continue;
      // Only Doug's own masters. This is the copyright gate: the `320 for
      // COBY` folder also holds commercial reference songs, which are never
      // eligible.
      if (!/Doug Stoothoff/i.test(base)) continue;
      const m = base.match(/^(\d{3,4})(?:[-_][A-Z0-9]+)?[_\-\s]+Doug Stoothoff[_\-\s]*(.*?)\.mp3$/i);
      if (!m) continue;
      const serial = String(m[1]).padStart(4, '0');
      const rawTitle = m[2].replace(/\((?:mixed|mastered)[^)]*\)/ig, '').replace(/\s+/g, ' ').trim();
      if (!rawTitle) continue;
      const title = genericTitle(rawTitle, serial);
      let size = 0;
      try { size = fs.statSync(file).size; } catch { continue; }
      if (size < 600 * 1024) continue;           // < 30 s at 320 kbps
      const meta = master.get(serial);
      candidates.push({ file, base, serial, title, size, root, album: meta?.album || '' });
    }
  }
  return candidates;
}

// Tolkien-derived titles are genericised, per Douglas. The music remains; the
// name becomes a neutral exchange/observatory title, including the album and
// the file slug, so the asset directory carries no Tolkien reference either.
const TITLE_REMAP = [
  [/silmarillion end titles/i, 'Sovereign Close: End Titles'],
  [/anar rises flaming.*fingolfin arrives/i, 'First Light Over The Western Ridges'],
  [/meneldil bids isildur good riddance/i, "The Custodian's Good Riddance"],
  [/elros departs for n[uú]menor/i, 'The Founder Departs For The New Colony'],
];
function genericTitle(title, serial = '') {
  for (const [re, name] of TITLE_REMAP) if (re.test(title)) return name;
  const nole = title.match(/n[oóë]l[eë]\s+i\s+meneldilo/i);
  if (nole) {
    const num = (title.match(/\b(\d{1,2})\b(?!.*\b\d{1,2}\b)/) || [])[1];
    return `Observatory Nocturne${num ? ' ' + String(num).padStart(2, '0') : ''}`;
  }
  if (/tolkien|silmarillion|\blotr\b|isildur|meneldil|elros|n[uú]menor|valinor|mordor|galadriel|mithrandir|hobbit|f[eë]anor|melkor|dagor|valar|morgoth|thingol|l[uú]thien|beren|t[uú]rin|h[uú]rin|gondolin|doriath|noldor|sindar|silmaril/i.test(title)) {
    return `Exchange Nocturne ${serial || ''}`.trim();
  }
  return title;
}
function genericAlbum(album) {
  return String(album || '').replace(/n[oóë]l[eë]\s+i\s+meneldilo[^—–-]*[—–-]?\s*/ig, 'Observatory Nocturne — ').trim() || album;
}

function scoreOf(c) {
  let s = 0;
  for (const [re, w] of KEYWORDS) if (re.test(c.title)) s += w;
  if (MUST_HAVE.some((m) => norm(c.title).includes(norm(m)))) s += 45;
  if (HIGH_QUALITY.test(c.base)) s += 6;
  if (LOW_QUALITY.test(c.base)) s -= 18;
  // Douglas's rule: when two versions of one piece exist, the final/highest
  // version is the only one listed. An alpha, beta, rough, demo, sketch or
  // rehearsal is never preferred to a finished master, even if it is longer.
  if (/\b(final|finished|mastered|album version)\b/i.test(c.base)) s += 16;
  if (/\b(remaster(?:ed)?|extended)\b/i.test(c.base) && !/\b(alpha|beta|rough|demo|sketch|rehearsal|alternate|early)\b/i.test(c.base)) s += 8;
  if (/\b(alpha|beta|rough|demo|sketch|rehearsal|alternate|early)\b/i.test(c.base)) s -= 24;
  // Longer masters make better beds; log-ish preference with a cap.
  s += Math.min(14, (c.size / (1024 * 1024)) * 1.6);
  if (/320 for COBY/i.test(c.file)) s += 4;  // primary source, per playbook
  return s;
}

function conceptFor(title, index) {
  const t = norm(title);
  const map = [
    [/hyperinflat|peng|debas|print|mint|seignior|paper money/, 'hyperinflation'],
    [/inflate|purchasing power|price|debas|expensive|cheap|cost of living/, 'inflation'],
    [/deflat|depress|recession|austerity|shrink|contraction/, 'deflation'],
    [/bubble|mania|tulip|south sea|mississippi|hype|reflex|narrative|whimsy|dream/, 'bubbles'],
    [/crash|panic|crisis|collapse|ruin|bankrupt|bust|default|disaster/, 'crashes'],
    [/volatil|storm|quake|tremor|chaos|uncertain|random|noise|wobble/, 'volatility'],
    [/lever|margin|borrow|debt|owe|loan|mortgage|credit|bond|principal|coupon|yield|duration/, 'leverage'],
    [/bank|teller|vault|deposit|maturity|run on|reserve|lender|central|fiat|treasury/, 'banking'],
    [/tax|tithe|duty|levy|revenue|fiscal|audit|invoice|budget/, 'tax'],
    [/trade|merchant|market|shop|vendor|export|import|comparative|tariff|deal|bargain|auction|bid/, 'trade'],
    [/gold|silver|standard|anchor|mint|coin|hard money|metal/, 'gold'],
    [/bitcoin|crypto|satoshi|block|chain|consensus|hash|token|ledger/, 'bitcoin'],
    [/arbitrage|spread|parity|law of one|exchange rate|forex|currency|dollar|peso|yen|pound|franc|rouble|guilder/, 'forex'],
    [/interest|rate|term|curve|discount|premium|usury|rentier|yield/, 'interest'],
    [/deriv|option|hedge|future|swap|convex|gamma|vega|tail risk|insurance/, 'derivatives'],
    [/securit|shadow|sliced|tranche|off balance|spv|repack|mortgage backed/, 'securitization'],
    [/regulat|capture|license|charter|law|act|reform|rule|compliance|bureau|commission/, 'regulation'],
    [/game|strategy|equilibri|prisoner|auction|bluff|incentive|signal|screening/, 'gametheory'],
    [/model|regression|data|statistic|forecast|estimate|causal|counterfactual|measure/, 'econometrics'],
    [/inequal|distribution|gini|lorenz|poor|rich|class|underclass|wealth gap/, 'inequality'],
    [/wealth|capital|fortune|rich|golden|treasure|owned|owner|estate|portfolio|asset/, 'wealth'],
    [/speculat|gamble|bet|lottery|chance|luck|fortune|fool|greater fool|pump/, 'speculation'],
    [/sentiment|mood|animal|fear|greed|narrative|story|rumor|rumour|confidence|trust/, 'sentiment'],
    [/sovereign|nation|country|state|empire|default|restructur|imf|world bank/, 'debt'],
    [/think|theory|application|idea|school|keynes|hayek|smith|marx|scholar|philosoph/, 'institutions'],
    [/work|grind|struggle|labour|labor|shift|overtime|boss|company|office|factory|job|middle|mid-level/, 'liquidity'],
  ];
  for (const [re, key] of map) if (re.test(t)) return key;
  return CONCEPTS[index % CONCEPTS.length][0];
}

// Catalogue titles often carry their jam submission tail. The HUD wants the
// track, not the paperwork, so trim the annotation and keep a full title.
function cleanTitle(raw) {
  let s = String(raw || '')
    .replace(/\s*\((?:submission|jam|mixed|mastered)[^)]*\)/ig, '')
    .replace(/\s+(?:WNCJ|WNAJ|submission for|for Itch\.IO|hosted by)\b.*$/i, '')
    .replace(/\s+v\d+(?:\.\d+)?\b.*$/i, '')
    .replace(/\s{2,}/g, ' ').trim();
  if (s.length > 64) s = s.slice(0, 61).trim() + '…';
  return s || raw;
}

function humanDuration(bytes) {
  // Rough: 320 kbps constant => 40 KB/s.
  const secs = bytes / 40000;
  return `${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, '0')}`;
}

// Two files can be the same piece: a final and a rough, an alpha remaster and
// the album cut, "Whimsy #1" and "Whimsy Number 1". Douglas's rule is that a
// rough draft is never listed beside its finished version. Collapse every
// version of a piece to one base key and keep only the best-scoring master;
// the lower versions are dropped, not merely de-prioritised.
function versionBase(title) {
  return norm(title)
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/\b(rough|demo|sketch|rehearsal|early|alternate|alt|alpha|beta|remaster(?:ed)?|extended|final|master(?:ed)?|version|v\d+|part\s*\d+|pt\.?\s*\d+)\b/g, ' ')
    .replace(/\b(number|no\.?)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pick(candidates) {
  const bySerial = new Map();
  for (const c of candidates) {
    const prev = bySerial.get(c.serial);
    if (!prev || scoreOf(c) > scoreOf(prev)) bySerial.set(c.serial, c);
  }
  const filtered = [...bySerial.values()]
    .filter((c) => !isBlocked(c) && isInstrumental(c));
  // One master per piece, best score wins; every rough twin is dropped.
  const byPiece = new Map();
  for (const c of filtered) {
    const key = versionBase(c.title) || norm(c.title);
    const prev = byPiece.get(key);
    if (!prev || scoreOf(c) > scoreOf(prev)) byPiece.set(key, c);
  }
  const all = [...byPiece.values()].sort((a, b) => scoreOf(b) - scoreOf(a));
  const pieceKey = (c) => versionBase(c.title) || norm(c.title);
  const chosen = [];
  const usedTitles = new Set();
  // Round 1: must-haves, best master per title.
  for (const c of all) {
    if (chosen.length >= 22) break;
    if (MUST_HAVE.some((m) => norm(c.title).includes(norm(m))) && !usedTitles.has(pieceKey(c))) {
      chosen.push(c); usedTitles.add(pieceKey(c));
    }
  }
  // Round 2: relevance-ranked fill, keeping at most 6 per concept.
  const perConcept = new Map();
  for (const c of all) {
    if (chosen.length >= TARGET) break;
    if (chosen.includes(c) || usedTitles.has(pieceKey(c))) continue;
    const key = conceptFor(c.title, chosen.length);
    const n = perConcept.get(key) || 0;
    if (n >= 7) continue;
    perConcept.set(key, n + 1);
    chosen.push(c); usedTitles.add(pieceKey(c));
  }
  // Round 3: if still short, relax the cap.
  for (const c of all) {
    if (chosen.length >= TARGET) break;
    if (chosen.includes(c) || usedTitles.has(pieceKey(c))) continue;
    chosen.push(c); usedTitles.add(pieceKey(c));
  }
  return chosen.slice(0, TARGET).map((c, i) => ({
    ...c,
    concept: conceptFor(c.title, i),
    id: c.serial,
    slugTitle: slug(c.title),
  }));
}

function writeCatalogue(tracks, master) {
  const conceptMap = Object.fromEntries(CONCEPTS.map(([key, label, hint]) => [key, { label, hint }]));
  const entries = tracks.map((t) => {
    const meta = master.get(t.serial) || {};
    const urls = meta.urls || {};
    // Only verified links from the master sheet; no invented track URLs.
    const clean = {};
    for (const [k, v] of Object.entries(urls)) if (v) clean[k] = v.replace(/\\\//g, '/');
    return {
      id: t.serial,
      title: genericTitle(cleanTitle(meta.title && meta.title.length > 2 ? meta.title : t.title), t.serial),
      fullTitle: genericTitle(String(meta.title || t.title).replace(/\s+/g, ' ').trim(), t.serial),
      album: genericAlbum(meta.album || '—'),
      year: meta.year || '',
      release: meta.suffix || '',
      concept: t.concept,
      genre: meta.genre || '',
      tags: (meta.tags || '').slice(0, 160),
      duration: humanDuration(t.size),
      file: `assets/music/ogg/${t.serial}_${t.slugTitle}.ogg`,
      opus: `assets/music/opus/${t.serial}_${t.slugTitle}.opus`,
      urls: clean,
    };
  });
  // Highest-score theme: prefer the explicitly economic set-pieces. This is
  // the only track whose role is fixed; everything else is cue-selected.
  // Role cues are deliberately instrumental pieces: the title, the table and
  // the crisis bed must never be a lyrical cut.
  const highScore = entries.find((e) => /theory versus application iv/i.test(e.title))
    || entries.find((e) => /theory versus application iii/i.test(e.title))
    || entries.find((e) => /at epoch/i.test(e.title)) || entries[0];
  // The title and the table must not share a cue: the brief asks for a track
  // that belongs specifically to the high-score list.
  const titleTheme = entries.find((e) => e.id !== highScore.id && /^theory versus application$/i.test(e.title))
    || entries.find((e) => e.id !== highScore.id && /grinding meets the singularity/i.test(e.title))
    || entries.find((e) => /at epoch/i.test(e.title))
    || entries.find((e) => e.id !== highScore.id)
    || entries[0];
  const crisisTheme = entries.find((e) => e.id !== highScore.id && /well-adjusted|gloomtide|jade server|epoch/i.test(e.title)) || titleTheme;
  if (!titleTheme || !highScore) throw new Error('music selection produced no usable role track');

  const banner = `/**
 * live/js/data/music.js — GENERATED by tools/music.mjs. Do not hand-edit.
 *
 * ${entries.length} tracks by Douglas P. Stoothoff, each filed under an
 * academic economic concept key. Source masters: "320 for COBY" (primary) and
 * "OST-JAM" (secondary). Every shipped track is Doug's own work; commercial
 * reference recordings in the crib folder are excluded by the copyright gate
 * in the selector.
 *
 * Bytes shipped: Ogg Vorbis q3 (itch HTML zips) and 64 kbps Opus (Electron).
 * Masters are never modified and never shipped. Links are taken only from
 * DPS_MUSIC_MASTER.txt where verified; otherwise the HUD falls back to the
 * artist profile.
 */
`;
  const js = `${banner}
export const MUSIC_CONCEPTS = ${JSON.stringify(conceptMap, null, 2)};

export const MUSIC_CATALOGUE = ${JSON.stringify(entries, null, 2)};

export const MUSIC_ROLES = {
  title: ${JSON.stringify(titleTheme.id)},
  highScore: ${JSON.stringify(highScore.id)},
  crisis: ${JSON.stringify(crisisTheme.id)},
  artist: 'Douglas P. Stoothoff',
  profile: 'https://soundcloud.com/doug-stoothoff',
};
`;
  fs.writeFileSync(OUT_JS, js);
  fs.writeFileSync(MANIFEST, JSON.stringify({ generated: new Date().toISOString(), tracks: entries }, null, 2));

  const counts = {};
  for (const e of entries) counts[e.concept] = (counts[e.concept] || 0) + 1;
  fs.writeFileSync(path.join(ROOT, 'docs/music-audit.txt'),
    entries.map((e) => `${e.id}\t${e.concept}\t${e.title}\t${e.album}`).join('\n') + '\n');
  console.log(`catalogue: ${entries.length} tracks -> ${path.relative(ROOT, OUT_JS)}`);
  console.log('concepts:', Object.entries(counts).map(([k, v]) => `${k}:${v}`).join(' '));
  console.log(`title=${titleTheme.title} | highScore=${highScore.title} | crisis=${crisisTheme.title}`);
  return { entries, highScore, titleTheme };
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d.toString(); });
    p.on('close', (code) => code === 0 ? resolve() : reject(new Error(err.slice(-500))));
  });
}

async function encode(entries, limit) {
  fs.mkdirSync(OGG_DIR, { recursive: true });
  fs.mkdirSync(OPUS_DIR, { recursive: true });
  const byId = new Map(tracks.map((t) => [t.serial, t]));
  const jobs = Math.max(1, Math.min(4, os.cpus().length - 2));
  const queue = entries.slice(0, limit || entries.length).filter((e) => {
    const t = byId.get(e.id);
    return t && fs.existsSync(t.file);
  });
  console.log(`encoding ${queue.length} tracks with ${jobs} workers...`);
  let done = 0, failed = 0;
  const started = Date.now();
  async function worker() {
    while (queue.length) {
      const e = queue.shift();
      const src = byId.get(e.id).file;
      const ogg = path.join(ROOT, 'live', e.file);
      const opus = path.join(ROOT, 'live', e.opus);
      try {
        if (!fs.existsSync(ogg)) {
          await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', src,
            '-vn', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'libvorbis', '-q:a', OGG_QUALITY, ogg]);
        }
        if (!fs.existsSync(opus)) {
          await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', src,
            '-vn', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'libopus', '-b:a', OPUS_BITRATE, opus]);
        }
        done++;
      } catch (err) {
        failed++;
        console.error(`FAILED ${e.id} ${e.title}: ${err.message}`);
      }
      if (done % 8 === 0) {
        const mb = [...fs.readdirSync(OGG_DIR)].reduce((n, f) => n + fs.statSync(path.join(OGG_DIR, f)).size, 0) / 1e6;
        console.log(`  ${done}/${entries.length} ogg on disk ${mb.toFixed(0)} MB, ${((Date.now() - started) / 1000).toFixed(0)}s`);
      }
    }
  }
  await Promise.all(Array.from({ length: jobs }, worker));
  console.log(`encoded ${done}, failed ${failed}`);
}

const master = parseMaster();
const candidates = collect();
console.log(`masters found: ${candidates.length}; master-sheet rows: ${master.size}`);
const tracks = pick(candidates);
const { entries } = writeCatalogue(tracks, master);
if (process.argv.includes('--encode')) {
  const i = process.argv.indexOf('--limit');
  const limit = i > -1 ? Number(process.argv[i + 1]) : 0;
  await encode(entries, limit);
}
