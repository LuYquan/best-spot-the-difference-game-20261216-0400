// Scene generator: builds one dense photo panel (~60 props) from a seed, then
// plants the level's differences into the right-hand copy. Five difference
// kinds cycle through the level so no two neighbouring differences read alike:
// a prop vanishes, changes colour, changes size, flips, or gains/loses detail.

import { mulberry32, shuffled } from './campaign.js';
import { LOCATIONS } from './locations.js';
import { PALETTES } from './objects.js';

export const PANEL_W = 604;
export const PANEL_H = 560;
export const OBJECTS_PER_SCENE = 60;

export const DIFFERENCE_KINDS = ['missing', 'color', 'size', 'flip', 'detail'];

// Props sit on a jittered 10x6 lattice: dense enough to hide differences,
// regular enough that the eye can scan row by row. Back rows are smaller.
export function generateScene(level, locationIndex, differenceCount, seedOverride) {
  const loc = LOCATIONS[locationIndex];
  const rng = mulberry32(seedOverride ?? (1000 + level * 7919));
  const cols = 10, rows = 6;
  const objects = [];
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const kind = loc.kinds[Math.floor(rng() * loc.kinds.length)];
      const palette = Math.floor(rng() * PALETTES.length);
      const cellW = PANEL_W / cols, cellH = PANEL_H / rows;
      objects.push({
        id: r * cols + col,
        kind,
        palette,
        x: cellW * (col + 0.5) + (rng() - 0.5) * cellW * 0.34,
        y: cellH * (r + 0.56) + (rng() - 0.5) * cellH * 0.3,
        s: (19 + r * 3.4) * (0.88 + rng() * 0.3),
        flip: rng() < 0.3,
        detail: rng() < 0.45,
        row: r,
      });
    }
  }

  // Pick difference hosts spread across the panel: shuffled candidates are
  // accepted only if far enough from every host already chosen.
  const order = shuffled(rng, objects.map((o) => o.id));
  const hosts = [];
  for (const id of order) {
    if (hosts.length >= differenceCount) break;
    const o = objects[id];
    if (hosts.every((h) => Math.hypot(objects[h].x - o.x, objects[h].y - o.y) > 118)) hosts.push(id);
  }
  for (const id of order) { // relax spacing only if the panel is crowded
    if (hosts.length >= differenceCount) break;
    if (!hosts.includes(id)) hosts.push(id);
  }

  const kinds = shuffled(rng, DIFFERENCE_KINDS);
  const differences = hosts.map((hostId, i) => {
    const host = objects[hostId];
    const kind = kinds[i % kinds.length];
    const right = { ...host };
    if (kind === 'missing') right.missing = true;
    if (kind === 'color') right.palette = (host.palette + 5 + Math.floor(rng() * 4)) % PALETTES.length;
    if (kind === 'size') right.s = host.s * (rng() < 0.5 ? 0.58 : 1.5);
    if (kind === 'flip') right.flip = !host.flip;
    if (kind === 'detail') right.detail = !host.detail;
    return {
      index: i,
      hostId,
      kind,
      x: host.x,
      y: host.y,
      r: Math.max(34, host.s * 1.25),
      right,
      found: false,
      foundAt: null,
      fadeStage: 0,      // 0 full, 1 pale, 2 faint, 3 ghost
      ghosted: false,    // fully faded: still findable, bonus gone
      caughtFading: false,
    };
  });

  return { level, locationIndex, loc, objects, differences, seed: seedOverride ?? (1000 + level * 7919) };
}
