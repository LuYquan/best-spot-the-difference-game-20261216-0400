// Full-stage screens: the 120-node campaign map with the album wall, the
// white results data card, the fading guide, and the pause overlay.

import { CAMPAIGN, DECLARATION, TOTAL_DIFFERENCES } from './campaign.js';
import { LOCATIONS } from './locations.js';
import { drawAlbumWall } from './album.js';
import { button, paperBackground } from './hud.js';
import { THEME, formatTime, roundRect, text } from './render.js';
import { completedCount, totalStars } from './save.js';

export function drawMap(c, game, buttons) {
  paperBackground(c);
  text(c, 'SHUTTER', 24, 40, 34, THEME.ink, 'left', 900);
  text(c, `Campaign map — ${DECLARATION} across 12 places`, 196, 42, 21, THEME.inkSoft, 'left', 700);
  const done = completedCount(game.save);
  text(c, `${done}/120 levels developed · ${totalStars(game.save)}/360 stars`,
    1256, 42, 19, THEME.amberDark, 'right', 800, 'Verdana, sans-serif');

  // 12 location rows x 10 level nodes = all 120 nodes, always expanded
  const x0 = 252, y0 = 84, nodeW = 72, nodeH = 40, gapX = 8, gapY = 7;
  LOCATIONS.forEach((loc, li) => {
    const ry = y0 + li * (nodeH + gapY);
    // location name plate with its colour
    roundRect(c, 24, ry, 214, nodeH, 9);
    c.fillStyle = loc.band; c.fill();
    text(c, loc.name, 38, ry + nodeH / 2 + 1, 16.5, '#fffaf0', 'left', 700);
    for (let i = 0; i < 10; i++) {
      const entry = CAMPAIGN[li * 10 + i];
      const nx = x0 + i * (nodeW + gapX);
      const stars = game.save.stars[entry.level] || 0;
      const isCurrent = entry.level === game.level && game.mode === 'campaign';
      roundRect(c, nx, ry, nodeW, nodeH, 9);
      c.fillStyle = stars ? '#fdf3d8' : THEME.cream; c.fill();
      c.strokeStyle = isCurrent ? THEME.red : stars ? THEME.amber : 'rgba(18,60,58,0.35)';
      c.lineWidth = isCurrent ? 3.4 : 1.8; c.stroke();
      text(c, String(entry.level), nx + nodeW / 2, ry + 15, 17, THEME.ink, 'center', 800, 'Verdana, sans-serif');
      text(c, stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : `${entry.differences} diffs`,
        nx + nodeW / 2, ry + 31, 11.5, stars ? THEME.amberDark : THEME.inkSoft, 'center', 700, 'Verdana, sans-serif');
      buttons.push({ id: `level:${entry.level}`, x: nx, y: ry, w: nodeW, h: nodeH });
    }
    // per-location difference total on the right edge
    const locDiffs = CAMPAIGN.slice(li * 10, li * 10 + 10).reduce((a, e) => a + e.differences, 0);
    text(c, `${locDiffs}`, 1246, ry + nodeH / 2 + 1, 17, THEME.inkSoft, 'right', 800, 'Verdana, sans-serif');
  });
  text(c, `= ${TOTAL_DIFFERENCES.toLocaleString('en-US')} differences`, 1246, y0 + 12 * (nodeH + gapY) + 4, 15, THEME.amberDark, 'right', 800, 'Verdana, sans-serif');

  // album wall strip along the bottom
  const ay = y0 + 12 * (nodeH + gapY) + 18;
  text(c, 'PHOTO ALBUM', 24, ay + 8, 13, THEME.inkSoft, 'left', 800, 'Verdana, sans-serif');
  drawAlbumWall(c, 24, ay + 20, 1030, 800 - ay - 32, game.save, 12);
  button(c, buttons, 'back', 1088, ay + 20, 168, 52, 'Back to photo', { primary: true, size: 16 });
}

export function gradeFor(seconds, accuracy, caught, total) {
  const pace = seconds / Math.max(1, total);
  let points = 0;
  if (pace < 9) points += 2; else if (pace < 16) points += 1;
  if (accuracy >= 0.9) points += 2; else if (accuracy >= 0.7) points += 1;
  if (caught >= Math.ceil(total / 2)) points += 2; else if (caught >= 2) points += 1;
  return ['C', 'C', 'B', 'B', 'A', 'A', 'S'][points];
}

// The white settlement data card: grade, delta vs best, this run's
// per-difference times as bars (best amber, rest grey), detail rows,
// one full-width button. Album wall fills the rest of the stage.
export function drawResults(c, game, buttons) {
  paperBackground(c);
  const r = game.results;
  const cardX = 36, cardY = 36, cardW = 742, cardH = 728;
  c.save();
  c.shadowColor = 'rgba(38,28,18,0.30)';
  c.shadowBlur = 18; c.shadowOffsetY = 6;
  roundRect(c, cardX, cardY, cardW, cardH, 18);
  c.fillStyle = '#ffffff'; c.fill();
  c.restore();
  roundRect(c, cardX, cardY, cardW, cardH, 18);
  c.strokeStyle = 'rgba(18,60,58,0.25)'; c.lineWidth = 1.6; c.stroke();

  text(c, `LEVEL ${r.level} DEVELOPED`, cardX + 40, cardY + 44, 15, THEME.inkSoft, 'left', 800, 'Verdana, sans-serif');
  text(c, r.locName, cardX + 40, cardY + 80, 32, THEME.ink, 'left', 900);

  // grade letter in an amber ring
  const gx = cardX + cardW - 118, gy = cardY + 96;
  c.beginPath(); c.arc(gx, gy, 62, 0, Math.PI * 2);
  c.fillStyle = '#fdf3d8'; c.fill();
  c.strokeStyle = THEME.amber; c.lineWidth = 5; c.stroke();
  text(c, r.grade, gx, gy + 4, 76, THEME.amberDark, 'center', 900);
  text(c, '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), gx, gy + 88, 26, THEME.amber, 'center', 800);

  // headline numbers with delta vs best
  text(c, formatTime(r.seconds), cardX + 40, cardY + 152, 58, THEME.ink, 'left', 900, 'Verdana, sans-serif');
  const deltaTxt = r.prevBest === undefined
    ? 'first development of this photo'
    : r.delta < 0
      ? `${Math.abs(r.delta).toFixed(1)}s faster than your best (${formatTime(r.prevBest)})`
      : r.delta > 0
        ? `${r.delta.toFixed(1)}s slower than your best (${formatTime(r.prevBest)})`
        : 'exactly your best time';
  text(c, deltaTxt, cardX + 40, cardY + 196, 19, r.delta !== undefined && r.delta < 0 ? THEME.green : THEME.inkSoft, 'left', 700);

  // bar chart: seconds taken for each difference, best highlighted amber
  const chartX = cardX + 40, chartY = cardY + 238, chartW = cardW - 80, chartH = 168;
  text(c, 'SECONDS PER DIFFERENCE', chartX, chartY - 14, 13, THEME.inkSoft, 'left', 800, 'Verdana, sans-serif');
  const maxV = Math.max(...r.intervals, 1);
  const bw = chartW / r.intervals.length;
  r.intervals.forEach((v, i) => {
    const bh = Math.max(10, (v / maxV) * (chartH - 44));
    const bx = chartX + i * bw + bw * 0.16;
    roundRect(c, bx, chartY + chartH - 30 - bh, bw * 0.68, bh, 5);
    c.fillStyle = i === r.bestIdx ? THEME.amber : '#c8cdd2'; c.fill();
    text(c, v.toFixed(0), bx + bw * 0.34, chartY + chartH - 42 - bh, 15,
      i === r.bestIdx ? THEME.amberDark : '#7a8288', 'center', 800, 'Verdana, sans-serif');
    text(c, `#${i + 1}`, bx + bw * 0.34, chartY + chartH - 12, 13, '#7a8288', 'center', 700, 'Verdana, sans-serif');
  });
  line(c, chartX, chartY + chartH - 30, chartX + chartW, chartY + chartH - 30);

  // detail rows
  const rows = [
    ['Differences found', `${r.total}/${r.total}`],
    ['Accuracy', `${Math.round(r.accuracy * 100)}% (${r.wrong} wrong taps)`],
    ['Best combo', `x${r.comboMax}`],
    ['Caught before fading', `${r.caught}/${r.total} · ${r.ghosted} ghosted`],
    ['Score', String(r.score)],
  ];
  let ry = chartY + chartH + 20;
  rows.forEach(([label, value], i) => {
    if (i % 2 === 0) {
      roundRect(c, cardX + 28, ry - 17, cardW - 56, 34, 8);
      c.fillStyle = '#f6f1e4'; c.fill();
    }
    text(c, label, cardX + 44, ry, 17.5, THEME.inkSoft, 'left', 600);
    text(c, value, cardX + cardW - 44, ry, 18.5, THEME.ink, 'right', 800, 'Verdana, sans-serif');
    ry += 34;
  });
  // darkroom log strip: narrative settlement (precedent forger's log),
  // not another data row — the print's own record of what faded
  roundRect(c, cardX + 28, ry - 6, cardW - 56, 36, 9);
  c.fillStyle = THEME.ink; c.fill();
  text(c, `Darkroom log — ${r.caught} caught before fading · ${r.ghosted} ghosted · best #${r.bestIdx + 1} in ${r.intervals[r.bestIdx].toFixed(0)}s`,
    cardX + cardW / 2, ry + 12, 16.5, '#fffaf0', 'center', 700);

  button(c, buttons, 'next', cardX + 40, cardY + cardH - 84, cardW - 80, 58,
    r.level >= 120 ? 'Album complete — back to the map' : `Develop level ${r.level + 1} →`,
    { primary: true, size: 21 });

  // album wall fills the right side
  text(c, 'PHOTO ALBUM', 812, 52, 14, THEME.inkSoft, 'left', 800, 'Verdana, sans-serif');
  text(c, `${completedCount(game.save)}/120 developed`, 1244, 52, 15, THEME.amberDark, 'right', 800, 'Verdana, sans-serif');
  drawAlbumWall(c, 812, 72, 432, 596, game.save, 3);
  button(c, buttons, 'map', 812, 688, 432, 52, 'Campaign map — 120 levels', { size: 17 });
}

function line(c, x1, y1, x2, y2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = 'rgba(18,60,58,0.3)'; c.lineWidth = 1.6; c.stroke();
}

export function drawPause(c, game, buttons) {
  c.fillStyle = 'rgba(18,40,38,0.55)';
  c.fillRect(0, 0, 1280, 800);
  roundRect(c, 440, 250, 400, 300, 18);
  c.fillStyle = THEME.cream; c.fill();
  text(c, 'Paused', 640, 316, 40, THEME.ink, 'center', 900);
  text(c, 'The photo waits in the tray.', 640, 358, 18, THEME.inkSoft, 'center', 400);
  button(c, buttons, 'pause', 520, 396, 240, 52, 'Resume (P)', { primary: true, size: 18 });
  button(c, buttons, 'map', 520, 462, 240, 52, 'Album map (M)', { size: 18 });
}
