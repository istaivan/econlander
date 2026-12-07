/**
 * input.js — one keyboard system, owned by the game.
 *
 * Phaser's keyboard plugin proved unreliable under automation and under some
 * embedded browsers, and the game needs held-key state (thrust, fire) that is
 * identical on desktop and on touch. So the game listens on `window` itself:
 *
 *   · a capture-phase guard preventDefaults ONLY the keys the game binds, and
 *     only when no text field is focused — the page never scrolls or
 *     navigates, and a high-score field can still be typed in;
 *   · scenes subscribe by PHYSICAL CODE (layout-stable) and are unsubscribed
 *     automatically on shutdown;
 *   · held state is a Set, so flight input is one source of truth.
 *
 * This also means the whole game can be driven by a test harness, which is how
 * the ship actually got verified.
 */
export const GAME_KEYS = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Space', 'Enter', 'Backspace', 'Escape',
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'KeyP', 'KeyM', 'KeyX', 'KeyZ',
  'KeyB', 'KeyC', 'KeyL', 'KeyR', 'KeyT', 'KeyF', 'KeyG', 'KeyH', 'KeyN', 'KeyQ',
  'KeyO', 'KeyV', 'KeyU', 'KeyI', 'KeyE', 'KeyY',
  'PageUp', 'PageDown', 'Home', 'End',
  'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5',
]);

const subscriptions = new Set();
const held = new Set();
let installed = false;
// A scene transition is not an input event. When a leg closes, a queued burst
// of fire presses must not become four answers on the next multiple-choice
// screen, so the whole keyboard bus goes quiet for a short beat. Time is read
// from performance.now(), not Phaser's clock: the lock has to survive the
// shutdown of the scene that set it.
let lockUntil = 0;
export function lockInput(ms = 700) {
  lockUntil = Math.max(lockUntil, performance.now() + Math.max(0, ms));
  held.clear();
}
export function inputLocked() { return performance.now() < lockUntil; }

function isTextField(el) {
  if (!el) return false;
  const tag = (el.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
}

function keyAllowed(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (isTextField(document.activeElement)) return false;
  return GAME_KEYS.has(e.code);
}

export function installKeyGuard() {
  if (installed) return;
  installed = true;

  window.addEventListener('keydown', (e) => {
    if (!keyAllowed(e)) return;
    e.preventDefault();
    // ESC belongs to the game's own back stack. In an itch.io iframe the page
    // shell also listens for it, and without this the key can leave the game
    // for the macro-site instead of returning to the title. The guard is
    // capture-phase and immediate, so no later same-window listener sees it.
    if (e.code === 'Escape') {
      e.stopImmediatePropagation();
      e.stopPropagation();
    }
    if (performance.now() < lockUntil) return;
    if (!e.repeat) {
      held.add(e.code);
      for (const sub of [...subscriptions]) {
        const fn = sub.map[e.code];
        if (fn) { try { fn(e); } catch (err) { console.error('key handler', e.code, err); } }
      }
    }
  }, { capture: true });

  window.addEventListener('keyup', (e) => {
    if (!keyAllowed(e)) return;
    e.preventDefault();
    if (e.code === 'Escape') {
      e.stopImmediatePropagation();
      e.stopPropagation();
    }
    held.delete(e.code);
  }, { capture: true });

  window.addEventListener('blur', () => held.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) held.clear(); });

  // Right-click on the canvas is not a game input.
  document.addEventListener('contextmenu', (e) => {
    if (e.target && e.target.tagName === 'CANVAS') e.preventDefault();
  });
}

/**
 * Subscribe a scene to key codes. `map` is { KeyX: fn, Space: fn, ... }.
 * Returns an unsubscribe function. Auto-unsubscribes on scene shutdown so a
 * transition can never leave a ghost handler on the title screen.
 */
export function bindKeys(scene, map) {
  const sub = { map, scene };
  subscriptions.add(sub);
  const off = () => {
    // Stop every tween and timer on the way out. A tween that keeps updating
    // a Text whose texture the scene has already released is the other half
    // of the Phaser 4 drawImage/updateUVs crash during scene switches.
    try { scene.tweens && scene.tweens.killAll(); } catch { /* already shut down */ }
    try { scene.time && scene.time.removeAllEvents(); } catch { /* already shut down */ }
    subscriptions.delete(sub);
  };
  if (scene && scene.events && scene.events.once) scene.events.once('shutdown', off);
  return off;
}

export function isDown(code) { return held.has(code); }
export function anyDown(codes) { return codes.some((c) => held.has(c)); }
export function clearHeld() { held.clear(); }

/** Held-key adapter for the flight scenes. */
export function makeInput() {
  return {
    get x() {
      let v = 0;
      if (isDown('ArrowLeft') || isDown('KeyA')) v -= 1;
      if (isDown('ArrowRight') || isDown('KeyD')) v += 1;
      return v;
    },
    get y() {
      let v = 0;
      if (isDown('ArrowUp') || isDown('KeyW')) v -= 1;
      if (isDown('ArrowDown') || isDown('KeyS')) v += 1;
      return v;
    },
    get fire() { return isDown('Space'); },
    get thrust() { return isDown('ArrowUp') || isDown('KeyW'); },
    get bomb() { return isDown('KeyB'); },
  };
}
