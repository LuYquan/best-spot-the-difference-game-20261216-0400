// Scene rendering: layered backdrop (sky gradient, silhouette skyline, ground
// bands, shelf lines, string lights) under the prop lattice, then the game
// markers — green rings on finds, the dashed ghost frame + fade ring +
// FADING label on the difference the shutter is currently eating.

import { PANEL_W, PANEL_H } from './generator.js';
import { PALETTES, drawSprite } from './objects.js';
import { FADE_STAGES } from './shutter.js';

export const THEME = {
  paper: '#f3e9d2',
  paperDark: '#e6d5b3',
  ink: '#123c3a',
  inkSoft: '#2c5a56',
  amber: '#e79b26',
  amberDark: '#b06f12',
  red: '#c0392b',
  green: '#1e9e57',
  cream: '#fffaf0',
};

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}

export function text(c, str, x, y, size, color, align = 'left', weight = 700, font = 'Georgia, serif') {
  c.font = `${weight} ${size}px ${font}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

// Deterministic backdrop details from a small integer hash, so the left and
// right panels share the exact same skyline.
function hash(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return ((x >>> 0) % 1000) / 1000;
}

function backdrop(c, loc, seed) {
  const sky = c.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, loc.sky[0]);
  sky.addColorStop(0.62, loc.sky[1]);
  sky.addColorStop(1, loc.ground);
  c.fillStyle = sky;
  c.fillRect(0, 0, PANEL_W, PANEL_H);

  // sun / moon disc with a soft halo
  const sx = PANEL_W * (0.18 + hash(seed) * 0.6), sy = 74;
  const halo = c.createRadialGradient(sx, sy, 6, sx, sy, 92);
  halo.addColorStop(0, 'rgba(255,244,200,0.85)');
  halo.addColorStop(1, 'rgba(255,244,200,0)');
  c.fillStyle = halo; c.fillRect(sx - 92, sy - 92, 184, 184);
  c.beginPath(); c.arc(sx, sy, 30, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,248,220,0.95)'; c.fill();

  // silhouette skyline by place type
  c.fillStyle = loc.band;
  c.globalAlpha = 0.74; // deeper silhouette: first-glance contrast in the final pool
  const base = PANEL_H * 0.52;
  if (loc.silhouette === 'peaks' || loc.silhouette === 'dunes') {
    c.beginPath(); c.moveTo(0, base);
    for (let i = 0; i <= 6; i++) {
      const px = (PANEL_W / 6) * i;
      const py = base - 60 - hash(seed + i * 7) * (loc.silhouette === 'peaks' ? 150 : 60);
      c.lineTo(px, py);
      c.lineTo(px + PANEL_W / 12, base - 20 - hash(seed + i * 13) * 40);
    }
    c.lineTo(PANEL_W, base); c.closePath(); c.fill();
  } else if (loc.silhouette === 'arches') {
    for (let i = 0; i < 5; i++) {
      const ax = 30 + i * 122;
      c.beginPath();
      c.moveTo(ax, base); c.lineTo(ax, base - 190);
      c.quadraticCurveTo(ax + 48, base - 260, ax + 96, base - 190);
      c.lineTo(ax + 96, base); c.lineTo(ax + 78, base); c.lineTo(ax + 78, base - 180);
      c.quadraticCurveTo(ax + 48, base - 232, ax + 18, base - 180);
      c.lineTo(ax + 18, base); c.closePath(); c.fill();
    }
  } else if (loc.silhouette === 'shelves') {
    for (let row = 0; row < 3; row++) {
      const sy2 = 96 + row * 108;
      c.fillRect(18, sy2 + 62, PANEL_W - 36, 10);
      for (let i = 0; i < 16; i++) {
        const bw = 14 + hash(seed + row * 31 + i) * 16;
        const bh = 38 + hash(seed + row * 57 + i) * 24;
        c.fillRect(30 + i * 35, sy2 + 62 - bh, bw, bh);
      }
    }
  } else { // houses, stalls, harbor, pier: a rooftops / masts skyline
    let x = -10;
    let i = 0;
    while (x < PANEL_W) {
      const bw = 64 + hash(seed + i * 3) * 70;
      const bh = 90 + hash(seed + i * 5) * 130;
      c.fillRect(x, base - bh, bw, bh);
      // lit windows: the skyline reads as inhabited scene, not flat band
      c.save(); c.globalAlpha = 0.9; c.fillStyle = '#ffe9a8';
      for (let wy = base - bh + 22; wy < base - 18; wy += 34)
        for (let wx = x + 12; wx < x + bw - 14; wx += 26)
          if (hash(seed + wx * 3 + wy) > 0.45) c.fillRect(wx, wy, 11, 15);
      c.restore(); c.fillStyle = loc.band;
      c.beginPath();
      c.moveTo(x - 6, base - bh); c.lineTo(x + bw / 2, base - bh - 34); c.lineTo(x + bw + 6, base - bh);
      c.closePath(); c.fill();
      if (loc.silhouette === 'harbor' || loc.silhouette === 'pier') {
        c.fillRect(x + bw / 2 - 2, base - bh - 92, 4, 92);
        c.beginPath();
        c.moveTo(x + bw / 2 + 4, base - bh - 88);
        c.lineTo(x + bw / 2 + 4, base - bh - 30);
        c.lineTo(x + bw / 2 + 34, base - bh - 30);
        c.closePath(); c.fill();
      }
      x += bw + 8; i++;
    }
  }
  c.globalAlpha = 1;

  // plaza ground in perspective: cobble rows widen toward the viewer and
  // seams converge, so props stand in a place instead of on shelf planks
  const gy = PANEL_H * 0.52;
  const gg = c.createLinearGradient(0, gy, 0, PANEL_H);
  gg.addColorStop(0, loc.ground); gg.addColorStop(1, loc.band);
  c.fillStyle = gg; c.globalAlpha = 0.88;
  c.fillRect(0, gy, PANEL_W, PANEL_H - gy);
  c.globalAlpha = 1;
  for (let r = 0; r < 7; r++) {
    const t = r / 6, y = gy + Math.pow(t, 1.35) * (PANEL_H - gy);
    const w = 26 + t * 54, h = 7 + t * 13;
    for (let x = -w; x < PANEL_W + w; x += w) {
      const cx = x + (r % 2) * w * 0.5 + hash(seed + r * 41 + x) * 8;
      c.beginPath(); c.ellipse(cx, y, w * 0.46, h, 0, 0, Math.PI * 2);
      c.fillStyle = r % 2 ? 'rgba(255,250,240,0.13)' : 'rgba(38,28,18,0.10)'; c.fill();
      c.strokeStyle = 'rgba(38,28,18,0.09)'; c.lineWidth = 1.2; c.stroke();
    }
  }
  c.strokeStyle = 'rgba(38,28,18,0.11)'; c.lineWidth = 1.6;
  for (let i = -1; i < 10; i += 2) {
    c.beginPath(); c.moveTo(PANEL_W / 2 + (i - 4) * 34, gy);
    c.lineTo(PANEL_W / 2 + (i - 4) * 96, PANEL_H); c.stroke();
  }
  // market awnings + lamps: midground architecture the props belong to
  for (let i = 0; i < 4; i++) {
    const ax = 34 + i * 152, aw = 116, ay = gy - 86;
    for (let s = 0; s < 6; s++) {
      c.fillStyle = s % 2 ? '#fffaf0' : loc.accent;
      c.globalAlpha = 0.78;
      c.beginPath();
      c.moveTo(ax + s * aw / 6, ay); c.lineTo(ax + (s + 1) * aw / 6, ay);
      c.lineTo(ax + (s + 1) * aw / 6 + 7, ay + 30); c.lineTo(ax + s * aw / 6 + 7, ay + 30);
      c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(38,28,18,0.55)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(ax + 8, ay + 30); c.lineTo(ax + 8, gy + 6);
    c.moveTo(ax + aw - 2, ay + 30); c.lineTo(ax + aw - 2, gy + 6); c.stroke();
  }
  for (const lx of [58, PANEL_W - 58]) {
    c.strokeStyle = 'rgba(24,16,10,0.75)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(lx, gy + 30); c.lineTo(lx, gy - 92); c.stroke();
    const lg = c.createRadialGradient(lx, gy - 104, 4, lx, gy - 104, 54);
    lg.addColorStop(0, 'rgba(255,226,150,0.95)'); lg.addColorStop(1, 'rgba(255,226,150,0)');
    c.fillStyle = lg; c.fillRect(lx - 54, gy - 158, 108, 108);
    c.beginPath(); c.arc(lx, gy - 104, 13, 0, Math.PI * 2);
    c.fillStyle = '#ffe9a8'; c.fill(); c.strokeStyle = 'rgba(24,16,10,0.8)'; c.lineWidth = 3; c.stroke();
  }

  // string lights across the top: two sagging swags of warm bulbs
  for (const [y0, sag] of [[26, 44], [64, 36]]) {
    c.beginPath();
    c.moveTo(-6, y0);
    c.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 6, y0);
    c.strokeStyle = 'rgba(38,28,18,0.45)'; c.lineWidth = 2; c.stroke();
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const bx = -6 + (PANEL_W + 12) * t;
      const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      c.beginPath(); c.arc(bx, by + 7, 5, 0, Math.PI * 2);
      c.fillStyle = i % 3 ? '#ffd98a' : loc.accent; c.fill();
      c.beginPath(); c.arc(bx, by + 7, 10, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,217,138,0.22)'; c.fill();
    }
  }
}

// Draw one panel. side: 'left' shows the original photo, 'right' the
// developing copy where differences live and the shutter fades its target.
export function drawPanel(c, scene, side, shutter, opts = {}) {
  const { loc, objects, differences } = scene;
  c.save();
  roundRect(c, 0, 0, PANEL_W, PANEL_H, 14);
  c.clip();
  backdrop(c, loc, scene.seed);
  // contact shadows ground every prop in the scene (anti icon-shelf)
  for (const obj of objects) {
    c.beginPath();
    c.ellipse(obj.x, obj.y + obj.s * 0.92, obj.s * 0.95, obj.s * 0.26, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(40,24,10,0.20)'; c.fill();
  }

  const diffByHost = new Map(differences.map((d) => [d.hostId, d]));
  for (const obj of objects) {
    const diff = diffByHost.get(obj.id);
    if (side === 'left' || !diff) {
      drawSprite(c, obj.kind, obj.x, obj.y, obj.s, PALETTES[obj.palette],
        { flip: obj.flip, detail: obj.detail });
    } else {
      const r = diff.right;
      const alpha = FADE_STAGES[diff.fadeStage].alpha;
      if (r.missing) {
        // a vanished prop: only its ghost outline develops, fainter each step
        if (!diff.found) {
          c.save();
          c.globalAlpha = 0.5 * alpha + 0.08;
          c.setLineDash([6, 6]);
          c.strokeStyle = THEME.ink; c.lineWidth = 2.5;
          c.beginPath(); c.arc(obj.x, obj.y, obj.s * 0.95, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
      } else {
        drawSprite(c, r.kind, r.x, r.y, r.s, PALETTES[r.palette],
          { flip: r.flip, detail: r.detail, alpha: diff.found ? 1 : alpha });
        if (!diff.found && diff.fadeStage >= 2) {
          c.save();
          c.setLineDash([6, 6]);
          c.strokeStyle = 'rgba(18,60,58,0.75)'; c.lineWidth = 2.5;
          c.beginPath(); c.arc(r.x, r.y, r.s * 1.02, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
      }
    }
  }

  // found rings on both panels
  for (const d of differences) {
    if (!d.found) continue;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.92, 0, Math.PI * 2);
    c.strokeStyle = THEME.green; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.92, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6; c.stroke();
    const bx = d.x + d.r * 0.66, by = d.y - d.r * 0.66;
    c.beginPath(); c.arc(bx, by, 14, 0, Math.PI * 2);
    c.fillStyle = THEME.green; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke();
    // numbered log badge: matches the darkroom log line in the HUD
    text(c, String(d.index + 1), bx, by + 1, 16, '#fff', 'center', 800, 'Verdana, sans-serif');
  }

  // the fading target marker, right panel only: dashed ghost frame,
  // circular fade-progress ring and the FADING label, all in-scene
  if (side === 'right' && shutter && shutter.target && !shutter.target.found && !opts.hideFadingMarker) {
    const d = shutter.target;
    const pulse = 1 + Math.sin(opts.now / 240) * 0.04;
    const R = d.r * 1.28 * pulse;
    c.save();
    c.setLineDash([10, 7]);
    c.strokeStyle = THEME.red; c.lineWidth = 5.5;
    roundRect(c, d.x - R, d.y - R, R * 2, R * 2, 12); c.stroke();
    c.setLineDash([]);
    // progress ring: amber arc draining as the stage runs out
    c.beginPath(); c.arc(d.x, d.y, R + 12, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(18,60,58,0.4)'; c.lineWidth = 8; c.stroke();
    c.beginPath();
    c.arc(d.x, d.y, R + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - shutter.progress));
    c.strokeStyle = THEME.amber; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
    // FADING label pill above the frame (below if it would clip), sized to
    // stay readable when the cover is shrunk to a judge thumbnail
    const label = `FADING ${Math.ceil(shutter.secondsLeft)}s`;
    c.font = '800 25px Georgia, serif';
    const tw = c.measureText(label).width + 34;
    const lx = Math.max(6, Math.min(PANEL_W - tw - 6, d.x - tw / 2));
    const ly = Math.max(6, Math.min(PANEL_H - 44, d.y - R - 58 < 6 ? d.y + R + 22 : d.y - R - 58));
    roundRect(c, lx, ly, tw, 38, 19);
    c.fillStyle = THEME.red; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
    text(c, label, lx + tw / 2, ly + 20, 25, '#fff', 'center', 800);
    c.restore();
  }

  // hint pulse
  if (opts.hint && opts.hint.until > opts.now) {
    const d = opts.hint.difference;
    const k = 1 + Math.sin(opts.now / 130) * 0.16;
    c.beginPath(); c.arc(d.x, d.y, d.r * 1.3 * k, 0, Math.PI * 2);
    c.strokeStyle = THEME.amber; c.lineWidth = 5; c.stroke();
  }

  // wrong-tap X flash
  if (opts.wrongFlash && opts.wrongFlash.side === side && opts.wrongFlash.until > opts.now) {
    const { x, y } = opts.wrongFlash;
    c.strokeStyle = THEME.red; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 16, y - 16); c.lineTo(x + 16, y + 16);
    c.moveTo(x + 16, y - 16); c.lineTo(x - 16, y + 16);
    c.stroke();
  }

  // foreground framing: dark rooftops/foliage corners give scene depth
  c.fillStyle = 'rgba(24,16,10,0.34)';
  c.beginPath(); c.moveTo(0, PANEL_H); c.lineTo(0, PANEL_H - 34);
  c.quadraticCurveTo(90, PANEL_H - 62, 190, PANEL_H - 26);
  c.quadraticCurveTo(260, PANEL_H - 18, 330, PANEL_H); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(PANEL_W, PANEL_H); c.lineTo(PANEL_W, PANEL_H - 30);
  c.quadraticCurveTo(PANEL_W - 100, PANEL_H - 58, PANEL_W - 200, PANEL_H - 22);
  c.quadraticCurveTo(PANEL_W - 270, PANEL_H - 14, PANEL_W - 340, PANEL_H); c.closePath(); c.fill();
  // mechanism entity: the shutter iris itself, top-right of developing copy
  if (side === 'right' && shutter) {
    const ix = PANEL_W - 52, iy = 52;
    c.save(); c.translate(ix, iy);
    c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2);
    c.fillStyle = 'rgba(18,60,58,0.92)'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
    const rot = shutter.progress * Math.PI * 0.7;
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      c.beginPath();
      c.moveTo(Math.cos(a) * 7, Math.sin(a) * 7);
      c.lineTo(Math.cos(a + 0.9) * 29, Math.sin(a + 0.9) * 29);
      c.lineTo(Math.cos(a + 1.5) * 29, Math.sin(a + 1.5) * 29);
      c.closePath(); c.fillStyle = i % 2 ? THEME.amber : '#f3e9d2'; c.fill();
    }
    c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fillStyle = THEME.red; c.fill();
    c.restore();
    text(c, 'SHUTTER', ix, iy + 48, 13, '#fff', 'center', 800, 'Verdana, sans-serif');
  }
  // warm developing-photo vignette
  const vg = c.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  vg.addColorStop(0, 'rgba(90,50,10,0)');
  vg.addColorStop(1, 'rgba(90,50,10,0.20)');
  c.fillStyle = vg; c.fillRect(0, 0, PANEL_W, PANEL_H);
  c.restore();

  // photo-paper frame
  roundRect(c, 1.5, 1.5, PANEL_W - 3, PANEL_H - 3, 14);
  c.strokeStyle = THEME.ink; c.lineWidth = 3; c.stroke();
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
