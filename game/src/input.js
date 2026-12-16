// Pointer and keyboard input. The canvas scales to fit the window, so
// pointer coordinates are mapped back into the fixed 1280x800 stage.
// Keyboard: H hint, P pause, R restart, M map, arrows move the focus ring,
// Enter/Space taps at the ring, Esc closes overlays.

import { STAGE_W, STAGE_H } from './layout.js';

export function attachInput(canvas, game) {
  function toStage(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * STAGE_W,
      y: ((ev.clientY - rect.top) / rect.height) * STAGE_H,
    };
  }

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const p = toStage(ev);
    game.focus = { x: p.x, y: p.y, visible: false };
    game.handleTap(p.x, p.y);
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 'h') game.useHint();
    else if (key === 'p') game.togglePause();
    else if (key === 'r') game.restart();
    else if (key === 'm') game.toggleMap();
    else if (key === 'escape') game.escape();
    else if (key.startsWith('arrow')) {
      ev.preventDefault();
      const step = ev.shiftKey ? 42 : 18;
      game.focus.visible = true;
      if (key === 'arrowleft') game.focus.x -= step;
      if (key === 'arrowright') game.focus.x += step;
      if (key === 'arrowup') game.focus.y -= step;
      if (key === 'arrowdown') game.focus.y += step;
      game.focus.x = Math.max(10, Math.min(STAGE_W - 10, game.focus.x));
      game.focus.y = Math.max(10, Math.min(STAGE_H - 10, game.focus.y));
    } else if (key === 'enter' || key === ' ') {
      ev.preventDefault();
      game.handleTap(game.focus.x, game.focus.y);
    }
  });
}
