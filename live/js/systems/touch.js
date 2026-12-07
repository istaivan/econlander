/**
 * touch.js — mobile controls.
 *
 * A DOM stick and buttons, not canvas widgets: CSS sizes them in physical
 * pixels, they honour safe-area insets on notched phones, and they do not
 * depend on the game's internal resolution. The stick reports an analogue
 * vector; the flight model reads it exactly the way it reads WASD.
 *
 * `auto` shows them on touch-capable devices, `on` forces them (useful on a
 * laptop with a touchscreen), `off` hides them.
 */
import { isTouchDevice } from '../core/state.js';

export class TouchControls {
  constructor(onPause, onMusic) {
    this.enabled = false;
    this.vector = { x: 0, y: 0 };
    this.held = { fire: false, thrust: false, bomb: false };
    this.stick = document.getElementById('stick');
    this.nub = this.stick && this.stick.querySelector('.nub');
    this.wrap = document.getElementById('touch');
    this.topbar = document.getElementById('topbar');
    this.rotate = document.getElementById('rotate');
    this.active = null;
    this.center = { x: 0, y: 0 };
    this.radius = 46;
    this.onPause = onPause;
    this.onMusic = onMusic;
    this._bind();
  }

  wantsTouch(mode) {
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    return isTouchDevice();
  }

  setVisible(show) {
    this.enabled = show;
    if (this.wrap) this.wrap.classList.toggle('on', show);
    if (this.topbar) this.topbar.classList.toggle('on', show);
    if (this.rotate) this.rotate.classList.toggle('on', show);
    if (!show) this.releaseAll();
  }

  releaseAll() {
    this.vector.x = 0; this.vector.y = 0;
    this.held.fire = this.held.thrust = this.held.bomb = false;
    this.active = null;
    if (this.nub) this.nub.style.transform = '';
    document.querySelectorAll('#btns button').forEach((b) => b.classList.remove('held'));
  }

  _bind() {
    if (this.stick) {
      const rect = () => this.stick.getBoundingClientRect();
      const move = (e) => {
        const r = rect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const mag = Math.hypot(dx, dy);
        const cap = r.width * 0.38;
        const k = mag > cap ? cap / mag : 1;
        this.vector.x = (dx * k) / cap;
        this.vector.y = (dy * k) / cap;
        if (this.nub) this.nub.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      };
      const down = (e) => {
        this.active = e.pointerId;
        this.stick.setPointerCapture(e.pointerId);
        move(e);
        e.preventDefault();
      };
      const up = (e) => {
        if (this.active !== e.pointerId) return;
        this.active = null;
        this.vector.x = 0; this.vector.y = 0;
        if (this.nub) this.nub.style.transform = '';
        e.preventDefault();
      };
      this.stick.addEventListener('pointerdown', down, { passive: false });
      this.stick.addEventListener('pointermove', (e) => {
        if (this.active === e.pointerId) { move(e); e.preventDefault(); }
      }, { passive: false });
      this.stick.addEventListener('pointerup', up, { passive: false });
      this.stick.addEventListener('pointercancel', up, { passive: false });
    }

    document.querySelectorAll('#btns button').forEach((b) => {
      const name = b.dataset.btn;
      const set = (v) => {
        this.held[name] = v;
        b.classList.toggle('held', v);
      };
      b.addEventListener('pointerdown', (e) => { set(true); e.preventDefault(); }, { passive: false });
      b.addEventListener('pointerup', (e) => { set(false); e.preventDefault(); }, { passive: false });
      b.addEventListener('pointercancel', () => set(false));
      b.addEventListener('pointerleave', () => set(false));
    });

    const pause = document.getElementById('btnPause');
    const music = document.getElementById('btnMusic');
    if (pause) pause.addEventListener('click', () => this.onPause && this.onPause());
    if (music) music.addEventListener('click', () => this.onMusic && this.onMusic());
  }

  /** The stick's analogue vector, with a small dead zone. */
  axes() {
    const dz = 0.12;
    let x = this.vector.x, y = this.vector.y;
    if (Math.abs(x) < dz) x = 0;
    if (Math.abs(y) < dz) y = 0;
    return { x, y };
  }
}
