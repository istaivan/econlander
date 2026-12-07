/**
 * live/js/data/cast070.js — the friendly cast cube's stored dimensions.
 *
 * Nine role rigs, eight look modifiers, and the 72 short lines that make each
 * cross a person rather than a palette swap. The street draws eight of these;
 * the gallery gets the curator and the speculator; the guide's eight looks are
 * the friendly creatures. `systems/cube.js` resolves a person on demand.
 *
 * Dialogue is a deterministic clause grammar, not an LLM and not per-person
 * prose: a voice card is (role, look), an intent is one of eight, and the era
 * lexicon supplies {noun}, {place}, {state}, {event}, {price}, {unit}. The same
 * person met twice says the same kind of thing.
 *
 * Hats are the existing pedestrian vocabulary:
 *   top | tricorn | wig | fedora | boater | flatcap | cap | scarf | ushanka |
 *   wide | hood | none
 */

export const CAST_ROLES = [
  { role: 'pedestrian', archetype: 'clerk', palette: '#c8b48a', hat: 'wide', prop: 'parcel', note: 'The honest walker: every era has one, and the street is theirs.' },
  { role: 'clerk', archetype: 'bookkeeper', palette: '#8fe3d6', hat: 'flatcap', prop: 'ledger', note: 'Keeps the day book; knows which column is a lie.' },
  { role: 'porter', archetype: 'docker', palette: '#d0a45a', hat: 'cap', prop: 'crate', note: 'Carries the collateral; never owns it.' },
  { role: 'hawker', archetype: 'street seller', palette: '#e0b070', hat: 'boater', prop: 'tray', note: 'Prices the weather, the news and the crowd.' },
  { role: 'urchin', archetype: 'messenger', palette: '#ffd27a', hat: 'cap', prop: 'telegram', note: 'Fast, cheap, and everywhere the grown-ups are not.' },
  { role: 'constable', archetype: 'watchman', palette: '#8fb8ff', hat: 'tricorn', prop: 'lantern', note: 'The first public good: someone to mind the street.' },
  { role: 'curator', archetype: 'gallery host', palette: '#c8a6ff', hat: 'top', prop: 'catalogue', note: 'Sells the collection without selling the art.' },
  { role: 'speculator', archetype: 'gallery buyer', palette: '#ff7ab8', hat: 'fedora', prop: 'ticket', note: 'Bids on the frame before the painting is hung.' },
  { role: 'guide', archetype: 'friendly creature', palette: '#60e0a0', hat: 'none', prop: 'signpost', note: 'The eight looks are eight creatures; all of them point the way.' },
];

export const CAST_LOOKS = [
  { look: 'rain', paletteShift: 'cool', hat: null, line: 'Wet, diluted, and in no hurry to clear.', note: 'Umbrellas, gutters, a shorter queue.' },
  { look: 'fog', paletteShift: 'pale', hat: null, line: 'The far side of the street is a rumour.', note: 'Low visibility; softer palettes.' },
  { look: 'festival', paletteShift: 'amber', hat: 'boater', line: 'Lanterns and small loans against the night.', note: 'Crowd, ribbons, a reason to spend.' },
  { look: 'mourning', paletteShift: 'grey', hat: 'top', line: 'Black cloth by the yard; the estate is settled.', note: 'A funeral, a closed shop, a quiet tape.' },
  { look: 'harvest', paletteShift: 'gold', hat: 'wide', line: 'Full carts and flat wages: the old ratio.', note: 'Abundance with a price on it.' },
  { look: 'strike', paletteShift: 'red', hat: 'cap', line: 'The works are stopped; the clock is not.', note: 'Closed gates, raised voices, no clearings.' },
  { look: 'blackout', paletteShift: 'blue', hat: 'hood', line: 'Keep to the wall and mind the last print.', note: 'Candlelight, memory, and a shorter leash.' },
  { look: 'boom', paletteShift: 'teal', hat: 'fedora', line: 'New scaffolding everywhere; the dust is the only shade.', note: 'Cranes, easy credit, a crowd in a hurry.' },
];

/**
 * The 72 voice cards: CAST_LINES[role][lookIndex], in CAST_LOOKS order.
 * Six to twelve words each; in-world, never explaining the joke.
 */
export const CAST_LINES = {
  pedestrian: [
    'The gutters are quoting a lower price than the kerb.',
    'Half the street is here; the other half is rumour.',
    'Every lantern is a small loan against the night.',
    'We walk quieter when the accounts are read.',
    'The carts are full, so the pavement is cheap.',
    'The works are stopped; the clock is not.',
    'Keep to the wall and mind the last print.',
    'New scaffolding everywhere; the dust is the only shade.',
  ],
  clerk: [
    'Rain on the ledger; the ink runs both ways.',
    'I cannot post what I cannot see.',
    'Half-day, but the books still balance at midnight.',
    'The estate owes nothing but the funeral.',
    'Bushels up, wages flat: the old ratio.',
    'No clerks, no clearings; the queue is the collateral.',
    'Candle rate: one page an hour.',
    'I am posting profits I have not seen yet.',
  ],
  porter: [
    'Wet crates, dry weight: the difference is mine.',
    'I carry by memory when the labels go.',
    'Everyone ships something home tonight.',
    'A coffin is a crate with better manners.',
    'Four trips before noon; the quay is a pump.',
    'The gangway is closed, so the goods sit.',
    'I know the steps by touch, not by sight.',
    'The dock is a treadmill and I am the belt.',
  ],
  hawker: [
    'Umbrellas, twice the price, half the honesty.',
    'Buy the smell; the eye is unreliable.',
    'Lanterns, ribbons, and a small commission.',
    'Black cloth by the yard; grief is a market.',
    'Fruit at the peak: buy before the flies.',
    'No papers today; I sell the news I heard.',
    'Candles! Candles! The dark is a customer.',
    'Everything sells when the street is building.',
  ],
  urchin: [
    'I know every dry doorway on this route.',
    'Follow me; I can see the cracks.',
    'I hold the horses and the coats, for a coin.',
    'They pay a boy to stand still and look sad.',
    'The orchard pays in apples and bruises.',
    'The big men shout; I run the messages.',
    'I am the eyes for three shops tonight.',
    'New boots on the scaffold; I get the old ones.',
  ],
  constable: [
    'Mind the flow; the drain is a hazard tonight.',
    'Move along; the fog is not a licence.',
    'Keep the lane clear and the lanterns lit.',
    'The procession has right of way.',
    'Carts to the left; disputes to the station.',
    'No assembly; the square is closed.',
    'Curfew on the unlit side.',
    'I count the crowd and the cranes.',
  ],
  curator: [
    'The collection is damp; the frames are nervous.',
    'Attendance is a rumour today.',
    'We open late and call it a preview.',
    'The gallery is closed for a private grief.',
    'A new wing, funded by a very good year.',
    'The guards are out; the art is not.',
    'We show one canvas by candlelight.',
    'Every wall is sold before it is hung.',
  ],
  speculator: [
    'I buy the gloom; it is always under-priced.',
    'The catalogue is thin; the bidding will be thin.',
    'A crowd is a bid with legs.',
    'I am a buyer of estates, not of stories.',
    'The harvest is priced in; I am buying next year.',
    'I sold the strike before it was announced.',
    'I bid by memory and settle by candle.',
    'I am long everything, including the scaffolding.',
  ],
  guide: [
    'This way; the puddles are shallower than they look.',
    'Hold the rail; I have walked this before.',
    'Mind the lanterns; they are hotter than they glow.',
    'Walk softly; the stones are still counting.',
    'The path is heavy with carts; we go by the wall.',
    'The gate is shut; there is a way around.',
    'Take my light; it is small but honest.',
    'The ground is new here; test each step.',
  ],
};

/** Eight intents; each template is filled from the era lexicon at runtime. */
export const CAST_INTENTS = [
  { intent: 'greet', cue: 'a nod, then a question', template: 'Morning. Have you seen the {noun} this side of the {place}?' },
  { intent: 'warn', cue: 'lowered voice', template: 'Mind the {noun}; it has been {state} since the {event}.' },
  { intent: 'boast', cue: 'chin up', template: 'I was in the {noun} before the {event}.' },
  { intent: 'doubt', cue: 'one eye narrowed', template: 'The {noun} is {state}. That is the whole story.' },
  { intent: 'price', cue: 'palms open', template: 'For the {noun}: {price}, and not a {unit} less.' },
  { intent: 'condolence', cue: 'hat in hand', template: 'The {noun} took more than it gave. I am sorry.' },
  { intent: 'rumour', cue: 'leans in', template: 'They say the {noun} is {state}. They said it before.' },
  { intent: 'farewell', cue: 'steps back', template: 'Keep the {noun} dry. The rest is weather.' },
];

/** The eight looks of one role, in look order. */
export function linesForRole(role) {
  return CAST_LINES[role] || null;
}

/**
 * Resolver contract for systems/cube.js: one person from 9 × 8.
 * The look supplies weather, palette and (when it has one) a hat; the role
 * supplies the archetype, base palette and prop. A null look hat keeps the
 * role hat, so `rain` does not undress the constable.
 */
export function person(role, look) {
  const r = CAST_ROLES.find((x) => x.role === role);
  const l = CAST_LOOKS.find((x) => x.look === look);
  if (!r || !l) return null;
  return {
    id: `${role}-${look}`,
    role,
    look,
    archetype: r.archetype,
    palette: r.palette,
    paletteShift: l.paletteShift,
    hat: l.hat || r.hat,
    prop: r.prop,
    line: l.line,
    note: r.note,
  };
}
