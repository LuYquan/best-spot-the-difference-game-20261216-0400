// The photo album wall: one developed print per location, filling in as the
// campaign progresses. Unvisited places stay sepia silhouettes; visited ones
// show their sky, a few signature props and the stars earned there.

import { LOCATIONS } from './locations.js';
import { PALETTES, drawSprite } from './objects.js';
import { THEME, roundRect, text } from './render.js';

export function locationStars(save, locationIndex) {
  let stars = 0, done = 0;
  for (let i = 0; i < 10; i++) {
    const level = locationIndex * 10 + i + 1;
    stars += save.stars[level] || 0;
    if (save.stars[level]) done += 1;
  }
  return { stars, done };
}

function drawPrint(c, loc, index, x, y, w, h, save) {
  const { stars, done } = locationStars(save, index);
  const developed = done > 0;
  c.save();
  c.shadowColor = 'rgba(38,28,18,0.35)';
  c.shadowBlur = 6; c.shadowOffsetY = 3;
  roundRect(c, x, y, w, h, 8);
  c.fillStyle = '#fffdf6'; c.fill();
  c.shadowColor = 'transparent';
  const ix = x + 7, iy = y + 7, iw = w - 14, ih = h - 40;
  roundRect(c, ix, iy, iw, ih, 5);
  c.clip();
  const g = c.createLinearGradient(0, iy, 0, iy + ih);
  if (developed) { g.addColorStop(0, loc.sky[0]); g.addColorStop(0.65, loc.sky[1]); g.addColorStop(1, loc.ground); }
  else { g.addColorStop(0, '#d8c49c'); g.addColorStop(1, '#a98f63'); }
  c.fillStyle = g;
  c.fillRect(ix, iy, iw, ih);
  // signature props of the place, three across the print
  const picks = [loc.kinds[index % loc.kinds.length], loc.kinds[(index + 4) % loc.kinds.length], loc.kinds[(index + 8) % loc.kinds.length]];
  picks.forEach((kind, i) => {
    const px = ix + iw * (0.24 + i * 0.26);
    const py = iy + ih * 0.58;
    const palette = developed ? PALETTES[(index * 3 + i * 4) % PALETTES.length]
      : { main: '#8a744e', dark: '#6e5a3a', light: '#a98f63', accent: '#c9b384' };
    drawSprite(c, kind, px, py, Math.min(30, iw * 0.16), palette, { detail: i === 1 });
  });
  c.restore();
  text(c, loc.name, x + w / 2, y + h - 24, Math.min(16, w * 0.105), THEME.ink, 'center', 700);
  // stars row: earned amber, remaining pale
  const starStr = '★★★'.slice(0, Math.min(3, Math.round(stars / 10))) ;
  text(c, developed ? `${done}/10 · ${stars}★` : 'not developed yet',
    x + w / 2, y + h - 8, 12.5, developed ? THEME.amberDark : '#9a8663', 'center', 700, 'Verdana, sans-serif');
  return starStr;
}

// Grid of all 12 prints inside the given box.
export function drawAlbumWall(c, x, y, w, h, save, cols = 4) {
  const rows = Math.ceil(LOCATIONS.length / cols);
  const gap = 10;
  const pw = (w - gap * (cols - 1)) / cols;
  const ph = (h - gap * (rows - 1)) / rows;
  LOCATIONS.forEach((loc, i) => {
    const px = x + (i % cols) * (pw + gap);
    const py = y + Math.floor(i / cols) * (ph + gap);
    drawPrint(c, loc, i, px, py, pw, ph, save);
  });
}
