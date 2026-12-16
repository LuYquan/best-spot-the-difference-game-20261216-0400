// Fixed 1280x800 stage layout. HUD zones never overlap the panels:
// title strip on top, two photo panels in the middle, controls below.

export const STAGE_W = 1280;
export const STAGE_H = 800;

export const LEFT_PANEL = { x: 24, y: 104 };
export const RIGHT_PANEL = { x: 652, y: 104 };
export const PANEL_BOTTOM = 104 + 560; // 664

export const MODES = [
  { id: 'campaign', label: 'Campaign' },
  { id: 'timed', label: 'Timed 90s' },
  { id: 'daily', label: 'Daily' },
  { id: 'zen', label: 'Zen' },
];
