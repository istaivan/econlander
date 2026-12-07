/**
 * Draft — the roguelike beat between legs.
 *
 * Three seeded offers; take one. The shop beside it sells extra cards at the
 * purchasing-power price. Every card is a real idea; the text says what it
 * does to the ship, and the Ledger key opens the definition.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame, button, dashed, monogram } from '../core/theme.js';
import { stageFor, nextStageIndex, campaignLength, SESSIONS_PER_ERA } from '../data/campaign.js';
import { CONCEPTS } from '../data/concepts.js';
import { RARITY_COLOR, CARDS } from '../data/cards.js';
import { draftCards, cardPrice, buyCard, advanceStage, modifiers } from '../core/run.js';
import { sessionBudget } from '../systems/budget.js';
import { MusicHUD } from '../systems/musicdisplay.js';
import { bust, conceptSpec } from '../systems/portraits.js';
import { bindKeys } from '../core/input.js';

export class DraftScene extends Phaser.Scene {
  constructor() { super(SCENES.draft); }

  init(data) { this.data_ = data || {}; }

  create() {
    const run = this.data_.run || G.run;
    if (!run) { this.scene.start(SCENES.title); return; }
    G.run = run;
    this.run = run;
    this.stage = stageFor(run);
    this.budget = sessionBudget(this.stage);
    this.taken = false;
    this.leaving = false;
    // The stage-end beat is owned by PlayScene: it locks the whole bus before
    // this scene starts, so queued fire keys cannot pick a card.
    // A second lock here would also swallow the first deliberate click when
    // the Draft is reached by another route.
    // Warps re-order the deck, so the next leg is the next UNPLAYED session,
    // not stageIndex + 1. -1 means the whole 104-session deck is done.
    this.nextIndex = nextStageIndex(run);
    this.nextLeg = this.nextIndex;
    // Structural Break has already fired if the player took it: the hand is
    // replaced at the next stop, before the new offers are drawn. It is a real
    // regime change, not a line of card text.
    if (run.rerollPending) {
      const keep = run.cards.filter((id) => id === 'lucas_card');
      run.cards = keep;
      const fresh = draftCards(run, run.rerollPending);
      run.cards.push(...fresh.map((c) => c.id));
      run.rerollPending = 0;
    }
    this.offers = draftCards(run, 3);
    this.shop = CARDS.filter((c) => !run.cards.includes(c.id) && !this.offers.includes(c))
      .slice(0, 40)
      .sort((a, b) => a.cost - b.cost)
      .slice(0, 3);

    this.bg = this.add.graphics();
    this.bg.fillStyle(0x05070a, 1); this.bg.fillRect(0, 0, W, H);
    this.bg.lineStyle(1, COL.grid2, 0.8);
    for (let x = 0; x < W; x += 64) this.bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += 64) this.bg.lineBetween(0, y, W, y);
    frame(this.bg, 34, 26, W - 68, H - 52, COL.teal, 0.28, 16);

    this.add.text(58, 46, 'THE EXCHANGE CLOSES. THE BOOK OPENS.', textStyle(9, COL.dim, { mono: true }));
    this.add.text(58, 66, `AFTER ${this.stage.place} · ${String(this.stage.to).slice(0, 4)}`, textStyle(24, COL.paper, { mono: true, bold: true }));
    this.add.text(58, 100, `LEG ${this.stage.n} CLEARED · S${this.stage.session}/${SESSIONS_PER_ERA} · ${Math.round(run.score)} POINTS · ${run.xdr.toFixed(1)} XDR BANKED · ${run.cleared.length}/${campaignLength(run)}`, textStyle(10, COL.amber, { mono: true }));
    this.add.text(58, 116, `NEXT BUDGET · ${this.budget.label} · CLIENT FLOOR ${this.budget.clientGoal} XDR`, textStyle(8, COL.dim, { mono: true }));

    // The client's outcome.
    const cl = run.npc;
    if (cl) {
      const won = cl.won;
      monogram(this, 58, 138, cl.monogram, cl.tint, 40);
      this.add.text(110, 138, cl.name, textStyle(12, COL.paper, { mono: true }));
      this.add.text(110, 156, `${won ? 'SAVED' : 'MISSED THE FLOOR'} · ${cl.portfolio.toFixed(1)} / ${cl.goal} XDR`, textStyle(9, won ? COL.green : COL.red, { mono: true }));
      this.add.text(110, 170, won ? cl.win : cl.fail, textStyle(8, COL.dim, { mono: true, wrap: 420, lineSpacing: 2 }));
    }

    this.add.text(58, 202, 'TAKE ONE CARD', textStyle(11, COL.amber, { mono: true }));
    // A draft is a decision, not a toll gate. The next leg is one click away
    // even if the player wants to fly with the cards already in the book, and
    // it is the same control for the keyboard and for touch.
    this.flyBtn = button(this, W - 320, 186, 260, 30, this.nextIndex < 0 ? 'CLOSE THE VOYAGE  →' : `FLY LEG ${this.nextIndex + 1}  →`, () => this.leave(), { size: 12, color: COL.green });
    // A free era portal at every draft. The complaint was being stuck in one
    // country for fifty-seven legs; the warp already existed, but it was one
    // random destination behind R. Here it is a visible choice between three
    // portals, taken instead of the next scheduled leg.
    if (this.nextIndex >= 0) {
      this.portalBtn = button(this, W - 320, 152, 260, 26, 'PORTAL · CHANGE ERA  →', () => this.openPortal(), { size: 9, color: COL.teal });
    }
    this.cardObjs = this.offers.map((card, i) => this.makeCard(card, 58 + i * 390, 224, true));

    this.add.text(58, 430, 'OR BUY FROM THE COUNTER', textStyle(10, COL.dim, { mono: true }));
    this.shopObjs = this.shop.map((card, i) => this.makeCard(card, 58 + i * 390, 452, false));
    this.add.text(W - 58, 430, `BANK ${run.xdr.toFixed(1)} XDR`, textStyle(10, COL.amber, { mono: true })).setOrigin(1, 0);

    this.musicHud = new MusicHUD(this, { compact: true, x: W - 580, y: 26, w: 540, h: 84 });
    this.add.text(58, H - 34, 'CLICK A CARD · SPACE FLIES · P PORTAL · L LEDGER · ESC MAIN BOARD', textStyle(9, COL.dim, { mono: true }));

    bindKeys(this, {
      Escape: () => this.leave(),
      Enter: () => this.leave(),
      Space: () => this.leave(),
      KeyL: () => this.scene.start(SCENES.library, { from: 'draft' }),
      KeyP: () => this.openPortal(),
      KeyX: () => this.leave(),
    });
    this.cameras.main.fadeIn(240, 5, 7, 10);
  }

  makeCard(card, x, y, offer) {
    const w = 356, h = 170;
    const root = this.add.container(0, 0);
    const g = this.add.graphics();
    const tint = RARITY_COLOR[card.rarity];
    const draw = (hover) => {
      g.clear();
      g.fillStyle(hover ? 0x101d24 : 0x081016, 0.97);
      g.fillRect(x, y, w, h);
      frame(g, x, y, w, h, tint, hover ? 0.9 : 0.4, 12);
      g.lineStyle(2, tint, 0.9); g.lineBetween(x, y, x + 46, y);
      g.fillStyle(tint, 0.06); g.fillRect(x + 1, y + 1, w - 2, 28);
    };
    draw(false);
    root.add(g);
    const concept = CONCEPTS.find((c) => c.key === card.concept);
    root.add(this.add.text(x + 14, y + 10, card.name.toUpperCase(), textStyle(13, tint, { mono: true, bold: true })));
    root.add(this.add.text(x + w - 12, y + 10, `${card.rarity.toUpperCase()} · ${offer ? 'DRAFT' : cardPrice(this.run, card) + ' XDR'}`, textStyle(8, COL.dim, { mono: true })).setOrigin(1, 0));
    // The card's subject as a bust in the corner: a type, not a face. The body
    // wrap narrows so the text never runs under it.
    root.add(bust(this, x + w - 46, y + 30, conceptSpec(card.concept, tint), 1.8, `card_${card.id}`));
    root.add(this.add.text(x + 14, y + 38, card.text, textStyle(10, COL.paper, { mono: true, wrap: w - 72, lineSpacing: 3 })));
    root.add(this.add.text(x + 14, y + h - 48, card.quote, textStyle(8, COL.amber, { mono: true, wrap: w - 28, lineSpacing: 2 })));
    root.add(this.add.text(x + 14, y + h - 20, concept ? concept.field.toUpperCase() + ' · ' + concept.term.toUpperCase() : card.concept.toUpperCase(), textStyle(7, COL.dimmer, { mono: true })));
    const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(true));
    zone.on('pointerout', () => draw(false));
    zone.on('pointerup', () => {
      if (offer) this.take(card);
      else this.buy(card);
    });
    root.add(zone);
    return { card, root, draw };
  }

  take(card) {
    if (this.taken) return;
    this.taken = true;
    this.run.cards.push(card.id);
    // Cards whose effect is a one-time action on the hand, not a passive.
    // They are resolved here so the text on the card is true the moment it is
    // taken; nothing is left pending for a screen that does not exist.
    const fx = card.effect || {};
    if (fx.destroyFor) {
      const idx = this.run.cards.findIndex((id) => id !== card.id);
      if (idx >= 0) {
        const gone = this.run.cards.splice(idx, 1)[0];
        this.run.destroyBonus = (this.run.destroyBonus || 0) + fx.destroyFor;
        this.toast(`CREATIVE DESTRUCTION: ${gone.replace(/_/g, ' ').toUpperCase()} RETIRED · +${Math.round(fx.destroyFor * 100)}% SCORE`);
      }
    }
    if (fx.convertScore) {
      const take = Math.round(this.run.score * fx.convertScore);
      this.run.score -= take;
      const m = modifiers(this.run);
      this.run.hull = Math.min(m.hullMax, this.run.hull + 15);
      this.toast(`LORENZ TRANSFER: −${take} SCORE · +15 MAX HULL`);
    }
    if (fx.repair) {
      const m = modifiers(this.run);
      this.run.hull = Math.min(m.hullMax, this.run.hull + fx.repair);
      this.toast(`REPAIR: +${fx.repair} HULL`);
    }
    if (fx.reroll) this.run.rerollPending = fx.reroll;
    G.audio.play('card');
    this.toast(`DRAFTED: ${card.name.toUpperCase()} · FLYING LEG ${this.nextLeg + 1}`);
    this.time.delayedCall(700, () => this.leave());
  }

  buy(card) {
    // Once the draft is taken or the scene is leaving, the counter is shut:
    // a late purchase cannot restart a screen that has already moved on.
    if (this.taken || this.leaving) return;
    const price = cardPrice(this.run, card);
    if (this.run.xdr < price) {
      G.audio.play('alarm');
      this.toast('INSUFFICIENT XDR — THE COUNTER DOES NOT EXTEND CREDIT');
      return;
    }
    if (buyCard(this.run, card)) {
      G.audio.play('coin');
      this.toast(`BOUGHT: ${card.name.toUpperCase()} FOR ${price} XDR`);
      this.time.delayedCall(420, () => this.scene.restart({ run: this.run }));
    }
  }

  toast(msg) {
    if (this.toastText) this.toastText.destroy();
    this.toastText = this.add.text(W / 2, H - 76, msg, textStyle(10, COL.green, { mono: true })).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: this.toastText, alpha: 0, delay: 1200, duration: 500 });
  }

  openPortal() {
    if (this.leaving || this.taken) return;
    if (this.nextIndex < 0) { this.toast('NO UNPLAYED SESSION LEFT TO WARP TO'); return; }
    G.audio.play('alarm');
    this.scene.launch(SCENES.warp, { from: this.stage, run: this.run, fromDraft: true });
    this.scene.pause();
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    if (!advanceStage(this.run)) {
      this.scene.start(SCENES.ending, { run: this.run });
      return;
    }
    this.scene.start(SCENES.hangar);
  }
}
