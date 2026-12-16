// 28 hand-drawn Canvas sprite kinds x 12 colour palettes = 336 object variants.
// Every painter draws a recognisable prop (stall, lantern, boat, teapot...)
// from layered parts — body, shading, highlight, small detail — never a bare
// geometric shape. `detail` toggles the small feature differences use:
// stripes, a lit window, a star, a ribbon. `flip` mirrors the prop.

export const PALETTES = [
  { name: 'vermilion', main: '#d64533', dark: '#9c2b1e', light: '#f28b6d', accent: '#ffd166' },
  { name: 'teal', main: '#1d7874', dark: '#12504d', light: '#4fb3ad', accent: '#f4e285' },
  { name: 'amber', main: '#e79b26', dark: '#b06f12', light: '#f7c873', accent: '#8a3324' },
  { name: 'plum', main: '#7b4b94', dark: '#553266', light: '#a97fc0', accent: '#ffd6e0' },
  { name: 'forest', main: '#3f7a4a', dark: '#2a5433', light: '#6fae7c', accent: '#f2e394' },
  { name: 'sky', main: '#3a86c8', dark: '#265c8c', light: '#7ab8e8', accent: '#ffffff' },
  { name: 'rose', main: '#e56b9a', dark: '#b54472', light: '#f5a3c0', accent: '#fff3d6' },
  { name: 'cocoa', main: '#8a5a3b', dark: '#5f3c24', light: '#b98a5e', accent: '#e4572e' },
  { name: 'slate', main: '#5b6b7a', dark: '#3d4a56', light: '#8fa3b3', accent: '#f2c14e' },
  { name: 'coral', main: '#ef6f53', dark: '#c24a30', light: '#f7a58c', accent: '#1d7874' },
  { name: 'olive', main: '#7a8450', dark: '#565e36', light: '#a3ad77', accent: '#e9c46a' },
  { name: 'indigo', main: '#3d4a9e', dark: '#28326e', light: '#6b78c4', accent: '#ffb347' },
];

export const SPRITE_KINDS = [
  'lantern', 'stall', 'signboard', 'jar', 'crate', 'umbrella', 'teapot', 'cake',
  'flag', 'bottle', 'hat', 'bell', 'balloon', 'chair', 'boat', 'anchor',
  'streetLamp', 'bird', 'kite', 'cat', 'bookStack', 'window', 'wallClock',
  'pottedPlant', 'door', 'tree', 'mushroom', 'bicycle',
];

export const VARIANT_COUNT = SPRITE_KINDS.length * PALETTES.length; // 336

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}

// Each painter: (c, s, p, detail) drawn around origin, object spans ~[-s, s].
const PAINTERS = {
  lantern(c, s, p, d) {
    line(c, 0, -s, 0, -s * 0.72, p.dark, s * 0.07);
    rr(c, -s * 0.34, -s * 0.78, s * 0.68, s * 0.16, s * 0.05); c.fillStyle = p.dark; c.fill();
    c.beginPath(); c.ellipse(0, 0, s * 0.62, s * 0.66, 0, 0, Math.PI * 2);
    c.fillStyle = p.main; c.fill();
    c.beginPath(); c.ellipse(-s * 0.18, -s * 0.1, s * 0.3, s * 0.5, 0, 0, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
    for (const fx of [-0.4, 0, 0.4]) {
      c.beginPath(); c.ellipse(fx * s, 0, s * 0.16, s * 0.64, 0, 0, Math.PI * 2);
      c.strokeStyle = p.dark; c.lineWidth = s * 0.045; c.stroke();
    }
    if (d) star(c, 0, 0, s * 0.3, p.accent);
    rr(c, -s * 0.34, s * 0.62, s * 0.68, s * 0.16, s * 0.05); c.fillStyle = p.dark; c.fill();
    line(c, 0, s * 0.78, 0, s, p.accent, s * 0.09);
  },
  stall(c, s, p, d) {
    rr(c, -s * 0.8, s * 0.05, s * 1.6, s * 0.85, s * 0.06); c.fillStyle = p.dark; c.fill();
    rr(c, -s * 0.8, s * 0.05, s * 1.6, s * 0.2, s * 0.06); c.fillStyle = p.light; c.fill();
    for (let i = 0; i < 4; i++) circ(c, -s * 0.55 + i * s * 0.37, -s * 0.02, s * 0.15, i % 2 ? p.accent : p.main);
    line(c, -s * 0.78, s * 0.1, -s * 0.78, -s * 0.55, p.dark, s * 0.09);
    line(c, s * 0.78, s * 0.1, s * 0.78, -s * 0.55, p.dark, s * 0.09);
    for (let i = 0; i < 5; i++) {
      const x = -s * 0.95 + i * s * 0.38;
      poly(c, [[x, -s * 0.52], [x + s * 0.38, -s * 0.52], [x + s * 0.3, -s * 0.95], [x + s * 0.08, -s * 0.95]], i % 2 ? '#f7ead2' : p.main);
    }
    if (d) { circ(c, 0, -s * 0.34, s * 0.17, p.accent); star(c, 0, -s * 0.34, s * 0.12, p.dark); }
  },
  signboard(c, s, p, d) {
    line(c, 0, s, 0, -s * 0.2, p.dark, s * 0.12);
    rr(c, -s * 0.85, -s * 0.95, s * 1.7, s * 0.85, s * 0.1); c.fillStyle = p.main; c.fill();
    rr(c, -s * 0.72, -s * 0.82, s * 1.44, s * 0.59, s * 0.07); c.fillStyle = '#f7ead2'; c.fill();
    line(c, -s * 0.5, -s * 0.62, s * 0.5, -s * 0.62, p.dark, s * 0.09);
    line(c, -s * 0.5, -s * 0.38, s * (d ? 0.1 : 0.5), -s * 0.38, p.dark, s * 0.09);
    if (d) star(c, s * 0.42, -s * 0.38, s * 0.16, p.accent);
    circ(c, -s * 0.72, -s * 0.82, s * 0.06, p.dark); circ(c, s * 0.72, -s * 0.82, s * 0.06, p.dark);
  },
  jar(c, s, p, d) {
    c.beginPath();
    c.moveTo(-s * 0.42, -s * 0.55); c.lineTo(s * 0.42, -s * 0.55);
    c.bezierCurveTo(s * 0.75, -s * 0.2, s * 0.7, s * 0.6, s * 0.45, s * 0.9);
    c.lineTo(-s * 0.45, s * 0.9);
    c.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.75, -s * 0.2, -s * 0.42, -s * 0.55);
    c.fillStyle = p.main; c.fill();
    rr(c, -s * 0.5, -s * 0.78, s, s * 0.26, s * 0.08); c.fillStyle = p.dark; c.fill();
    c.beginPath(); c.ellipse(-s * 0.3, s * 0.1, s * 0.14, s * 0.42, 0.15, 0, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
    if (d) { line(c, -s * 0.58, s * 0.28, s * 0.58, s * 0.28, p.accent, s * 0.12); line(c, -s * 0.55, s * 0.5, s * 0.55, s * 0.5, p.accent, s * 0.12); }
    else circ(c, 0, s * 0.35, s * 0.2, p.accent);
  },
  crate(c, s, p, d) {
    rr(c, -s * 0.85, -s * 0.6, s * 1.7, s * 1.45, s * 0.05); c.fillStyle = p.main; c.fill();
    for (let i = 0; i < 3; i++) {
      rr(c, -s * 0.85, -s * 0.6 + i * s * 0.5, s * 1.7, s * 0.1, 2); c.fillStyle = p.dark; c.fill();
    }
    line(c, -s * 0.85, -s * 0.6, s * 0.85, s * 0.85, p.dark, s * 0.09);
    line(c, s * 0.85, -s * 0.6, -s * 0.85, s * 0.85, p.dark, s * 0.09);
    for (let i = 0; i < 3; i++) circ(c, -s * 0.4 + i * s * 0.4, -s * 0.72, s * 0.2, i % 2 ? p.accent : p.light);
    if (d) star(c, 0, s * 0.12, s * 0.24, p.accent);
  },
  umbrella(c, s, p, d) {
    line(c, 0, -s * 0.2, 0, s * 0.85, p.dark, s * 0.09);
    c.beginPath(); c.arc(s * 0.16, s * 0.85, s * 0.16, 0, Math.PI); c.strokeStyle = p.dark; c.lineWidth = s * 0.09; c.stroke();
    for (let i = 0; i < 4; i++) {
      const a0 = Math.PI + (i * Math.PI) / 4, a1 = Math.PI + ((i + 1) * Math.PI) / 4;
      c.beginPath(); c.moveTo(0, -s * 0.25);
      c.arc(0, -s * 0.25, s * 0.95, a0, a1); c.closePath();
      c.fillStyle = i % 2 ? '#f7ead2' : p.main; c.fill();
    }
    circ(c, 0, -s * 0.98, s * 0.09, p.accent);
    if (d) for (let i = 0; i < 3; i++) circ(c, -s * 0.5 + i * s * 0.5, -s * 0.62, s * 0.11, p.accent);
  },
  teapot(c, s, p, d) {
    c.beginPath(); c.ellipse(0, s * 0.25, s * 0.68, s * 0.55, 0, 0, Math.PI * 2);
    c.fillStyle = p.main; c.fill();
    poly(c, [[-s * 0.6, s * 0.05], [-s * 1.0, -s * 0.35], [-s * 0.82, -s * 0.45], [-s * 0.42, -s * 0.12]], p.dark);
    c.beginPath(); c.arc(s * 0.72, s * 0.2, s * 0.3, -1.2, 1.2); c.strokeStyle = p.dark; c.lineWidth = s * 0.13; c.stroke();
    rr(c, -s * 0.34, -s * 0.42, s * 0.68, s * 0.18, s * 0.08); c.fillStyle = p.dark; c.fill();
    circ(c, 0, -s * 0.52, s * 0.13, p.accent);
    c.beginPath(); c.ellipse(-s * 0.3, s * 0.05, s * 0.2, s * 0.32, 0.3, 0, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
    if (d) { circ(c, s * 0.15, s * 0.35, s * 0.14, p.accent); circ(c, -s * 0.25, s * 0.5, s * 0.11, p.accent); circ(c, s * 0.42, s * 0.55, s * 0.1, p.accent); }
    line(c, -s * 0.5, s * 0.82, s * 0.5, s * 0.82, p.dark, s * 0.08);
  },
  cake(c, s, p, d) {
    rr(c, -s * 0.85, s * 0.72, s * 1.7, s * 0.14, s * 0.06); c.fillStyle = p.dark; c.fill();
    rr(c, -s * 0.72, s * 0.12, s * 1.44, s * 0.62, s * 0.08); c.fillStyle = p.main; c.fill();
    rr(c, -s * 0.55, -s * 0.38, s * 1.1, s * 0.52, s * 0.08); c.fillStyle = p.light; c.fill();
    for (let i = 0; i < 5; i++) circ(c, -s * 0.6 + i * s * 0.3, s * 0.16, s * 0.13, '#fff6e8');
    for (let i = 0; i < 3; i++) circ(c, -s * 0.34 + i * s * 0.34, -s * 0.46, s * 0.13, p.accent);
    if (d) {
      line(c, 0, -s * 0.5, 0, -s * 0.85, '#f7ead2', s * 0.11);
      c.beginPath(); c.ellipse(0, -s * 0.93, s * 0.08, s * 0.14, 0, 0, Math.PI * 2);
      c.fillStyle = '#ffb347'; c.fill();
    }
  },
  flag(c, s, p, d) {
    line(c, -s * 0.55, s, -s * 0.55, -s, p.dark, s * 0.09);
    circ(c, -s * 0.55, -s, s * 0.1, p.accent);
    c.beginPath();
    c.moveTo(-s * 0.5, -s * 0.92);
    c.bezierCurveTo(s * 0.1, -s * 1.05, s * 0.5, -s * 0.7, s * 0.95, -s * 0.82);
    c.bezierCurveTo(s * 0.5, -s * 0.42, s * 0.1, -s * 0.55, -s * 0.5, -s * 0.38);
    c.closePath(); c.fillStyle = p.main; c.fill();
    if (d) star(c, s * 0.18, -s * 0.68, s * 0.2, p.accent);
    else circ(c, s * 0.18, -s * 0.68, s * 0.16, '#f7ead2');
    line(c, -s * 0.8, s, -s * 0.3, s, p.dark, s * 0.1);
  },
  bottle(c, s, p, d) {
    rr(c, -s * 0.42, -s * 0.15, s * 0.84, s * 1.05, s * 0.14); c.fillStyle = p.main; c.fill();
    poly(c, [[-s * 0.42, -s * 0.1], [-s * 0.18, -s * 0.62], [s * 0.18, -s * 0.62], [s * 0.42, -s * 0.1]], p.main);
    rr(c, -s * 0.18, -s * 0.92, s * 0.36, s * 0.34, s * 0.05); c.fillStyle = p.dark; c.fill();
    rr(c, -s * 0.42, s * 0.18, s * 0.84, s * 0.42, s * 0.04); c.fillStyle = '#f7ead2'; c.fill();
    if (d) star(c, 0, s * 0.39, s * 0.17, p.accent);
    else { line(c, -s * 0.28, s * 0.32, s * 0.28, s * 0.32, p.dark, s * 0.07); line(c, -s * 0.28, s * 0.48, s * 0.28, s * 0.48, p.dark, s * 0.07); }
    line(c, -s * 0.28, -s * 0.05, -s * 0.28, s * 0.8, p.light, s * 0.1);
  },
  hat(c, s, p, d) {
    c.beginPath(); c.ellipse(0, s * 0.42, s * 0.95, s * 0.24, 0, 0, Math.PI * 2);
    c.fillStyle = p.main; c.fill();
    c.beginPath(); c.ellipse(0, s * 0.1, s * 0.55, s * 0.52, 0, Math.PI, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
    rr(c, -s * 0.55, s * 0.18, s * 1.1, s * 0.22, s * 0.05); c.fillStyle = p.dark; c.fill();
    if (d) { circ(c, s * 0.5, s * 0.05, s * 0.16, p.accent); circ(c, s * 0.68, s * 0.22, s * 0.12, p.accent); }
    else circ(c, 0, s * 0.29, s * 0.1, p.accent);
  },
  bell(c, s, p, d) {
    c.beginPath();
    c.moveTo(-s * 0.62, s * 0.55);
    c.bezierCurveTo(-s * 0.55, -s * 0.35, -s * 0.3, -s * 0.62, 0, -s * 0.62);
    c.bezierCurveTo(s * 0.3, -s * 0.62, s * 0.55, -s * 0.35, s * 0.62, s * 0.55);
    c.closePath(); c.fillStyle = p.main; c.fill();
    rr(c, -s * 0.72, s * 0.52, s * 1.44, s * 0.18, s * 0.08); c.fillStyle = p.dark; c.fill();
    circ(c, 0, s * 0.86, s * 0.16, p.accent);
    circ(c, 0, -s * 0.78, s * 0.14, p.dark);
    c.beginPath(); c.ellipse(-s * 0.28, -s * 0.1, s * 0.13, s * 0.36, 0.25, 0, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
    if (d) line(c, -s * 0.5, s * 0.3, s * 0.5, s * 0.3, p.accent, s * 0.11);
  },
  balloon(c, s, p, d) {
    c.beginPath();
    c.moveTo(0, s * 0.55);
    c.bezierCurveTo(-s * 0.75, s * 0.1, -s * 0.7, -s * 0.85, 0, -s * 0.95);
    c.bezierCurveTo(s * 0.7, -s * 0.85, s * 0.75, s * 0.1, 0, s * 0.55);
    c.fillStyle = p.main; c.fill();
    c.beginPath(); c.ellipse(-s * 0.28, -s * 0.45, s * 0.16, s * 0.3, 0.4, 0, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
    poly(c, [[-s * 0.12, s * 0.55], [s * 0.12, s * 0.55], [0, s * 0.72]], p.dark);
    c.beginPath(); c.moveTo(0, s * 0.72);
    c.bezierCurveTo(s * 0.25, s * 0.85, -s * 0.2, s * 0.92, 0, s);
    c.strokeStyle = p.dark; c.lineWidth = s * 0.05; c.stroke();
    if (d) star(c, s * 0.18, -s * 0.25, s * 0.24, p.accent);
  },
  chair(c, s, p, d) {
    rr(c, -s * 0.62, -s * 0.95, s * 0.16, s * 1.05, s * 0.05); c.fillStyle = p.dark; c.fill();
    rr(c, s * 0.46, -s * 0.95, s * 0.16, s * 1.05, s * 0.05); c.fillStyle = p.dark; c.fill();
    for (let i = 0; i < 3; i++) {
      rr(c, -s * 0.62, -s * 0.95 + i * s * 0.34, s * 1.24, s * 0.17, s * 0.05);
      c.fillStyle = p.main; c.fill();
    }
    rr(c, -s * 0.72, s * 0.08, s * 1.44, s * 0.18, s * 0.05); c.fillStyle = p.main; c.fill();
    if (d) { rr(c, -s * 0.55, -s * 0.12, s * 1.1, s * 0.2, s * 0.09); c.fillStyle = p.accent; c.fill(); }
    line(c, -s * 0.58, s * 0.26, -s * 0.66, s * 0.95, p.dark, s * 0.13);
    line(c, s * 0.58, s * 0.26, s * 0.66, s * 0.95, p.dark, s * 0.13);
  },
  boat(c, s, p, d) {
    line(c, 0, s * 0.25, 0, -s * 0.95, p.dark, s * 0.09);
    poly(c, [[s * 0.06, -s * 0.92], [s * 0.06, s * 0.1], [s * 0.72, s * 0.1]], '#f7ead2');
    poly(c, [[-s * 0.06, -s * 0.78], [-s * 0.06, s * 0.1], [-s * 0.58, s * 0.1]], p.light);
    if (d) star(c, s * 0.3, -s * 0.32, s * 0.18, p.accent);
    poly(c, [[-s * 0.95, s * 0.28], [s * 0.95, s * 0.28], [s * 0.62, s * 0.82], [-s * 0.62, s * 0.82]], p.main);
    line(c, -s * 0.82, s * 0.52, s * 0.82, s * 0.52, p.dark, s * 0.08);
    circ(c, -s * 0.35, s * 0.55, s * 0.09, '#f7ead2'); circ(c, 0, s * 0.55, s * 0.09, '#f7ead2'); circ(c, s * 0.35, s * 0.55, s * 0.09, '#f7ead2');
  },
  anchor(c, s, p, d) {
    circ(c, 0, -s * 0.72, s * 0.2, p.main);
    circ(c, 0, -s * 0.72, s * 0.1, '#f7ead2');
    line(c, 0, -s * 0.55, 0, s * 0.78, p.main, s * 0.16);
    line(c, -s * 0.45, -s * 0.3, s * 0.45, -s * 0.3, p.main, s * 0.14);
    c.beginPath(); c.arc(0, s * 0.1, s * 0.68, Math.PI * 0.15, Math.PI * 0.85);
    c.strokeStyle = p.main; c.lineWidth = s * 0.16; c.stroke();
    poly(c, [[-s * 0.72, s * 0.28], [-s * 0.42, s * 0.42], [-s * 0.78, s * 0.62]], p.dark);
    poly(c, [[s * 0.72, s * 0.28], [s * 0.42, s * 0.42], [s * 0.78, s * 0.62]], p.dark);
    if (d) circ(c, 0, s * 0.05, s * 0.14, p.accent);
  },
  streetLamp(c, s, p, d) {
    line(c, 0, s, 0, -s * 0.35, p.dark, s * 0.13);
    poly(c, [[-s * 0.3, s], [s * 0.3, s], [s * 0.16, s * 0.72], [-s * 0.16, s * 0.72]], p.dark);
    poly(c, [[-s * 0.42, -s * 0.68], [s * 0.42, -s * 0.68], [0, -s]], p.main);
    rr(c, -s * 0.32, -s * 0.68, s * 0.64, s * 0.52, s * 0.06);
    c.fillStyle = d ? '#ffe9a8' : p.light; c.fill();
    line(c, 0, -s * 0.68, 0, -s * 0.16, p.dark, s * 0.06);
    if (d) circ(c, 0, -s * 0.42, s * 0.14, '#ffb347');
    rr(c, -s * 0.38, -s * 0.18, s * 0.76, s * 0.1, s * 0.04); c.fillStyle = p.dark; c.fill();
  },
  bird(c, s, p, d) {
    c.beginPath(); c.ellipse(0, s * 0.15, s * 0.62, s * 0.48, -0.25, 0, Math.PI * 2);
    c.fillStyle = p.main; c.fill();
    circ(c, s * 0.48, -s * 0.32, s * 0.34, p.main);
    poly(c, [[s * 0.76, -s * 0.38], [s * 1.0, -s * 0.26], [s * 0.74, -s * 0.16]], p.accent);
    circ(c, s * 0.56, -s * 0.4, s * 0.07, '#26303a');
    c.beginPath(); c.ellipse(-s * 0.08, s * 0.1, s * 0.42, s * 0.26, -0.4, 0, Math.PI * 2);
    c.fillStyle = d ? p.accent : p.dark; c.fill();
    poly(c, [[-s * 0.55, s * 0.05], [-s * 0.98, -s * 0.28], [-s * 0.85, s * 0.3]], p.dark);
    c.beginPath(); c.ellipse(s * 0.12, s * 0.38, s * 0.36, s * 0.24, -0.2, 0, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
    line(c, -s * 0.05, s * 0.62, -s * 0.05, s * 0.9, p.dark, s * 0.06);
    line(c, s * 0.22, s * 0.6, s * 0.22, s * 0.9, p.dark, s * 0.06);
  },
  kite(c, s, p, d) {
    poly(c, [[0, -s], [s * 0.62, -s * 0.1], [0, s * 0.72], [-s * 0.62, -s * 0.1]], p.main);
    poly(c, [[0, -s], [s * 0.62, -s * 0.1], [0, -s * 0.1]], p.light);
    poly(c, [[0, s * 0.72], [-s * 0.62, -s * 0.1], [0, -s * 0.1]], p.dark);
    if (d) star(c, 0, -s * 0.18, s * 0.2, p.accent);
    c.beginPath(); c.moveTo(0, s * 0.72);
    c.bezierCurveTo(s * 0.4, s * 0.9, -s * 0.3, s * 0.95, -s * 0.1, s);
    c.strokeStyle = p.dark; c.lineWidth = s * 0.05; c.stroke();
    poly(c, [[s * 0.22, s * 0.8], [s * 0.42, s * 0.72], [s * 0.4, s * 0.95]], p.accent);
  },
  cat(c, s, p, d) {
    c.beginPath(); c.ellipse(0, s * 0.45, s * 0.55, s * 0.5, 0, 0, Math.PI * 2);
    c.fillStyle = p.main; c.fill();
    circ(c, 0, -s * 0.32, s * 0.46, p.main);
    poly(c, [[-s * 0.42, -s * 0.58], [-s * 0.4, -s * 0.98], [-s * 0.08, -s * 0.72]], p.main);
    poly(c, [[s * 0.42, -s * 0.58], [s * 0.4, -s * 0.98], [s * 0.08, -s * 0.72]], p.main);
    poly(c, [[-s * 0.34, -s * 0.66], [-s * 0.33, -s * 0.86], [-s * 0.16, -s * 0.7]], p.accent);
    poly(c, [[s * 0.34, -s * 0.66], [s * 0.33, -s * 0.86], [s * 0.16, -s * 0.7]], p.accent);
    circ(c, -s * 0.17, -s * 0.36, s * 0.07, '#26303a');
    circ(c, s * 0.17, -s * 0.36, s * 0.07, '#26303a');
    poly(c, [[-s * 0.06, -s * 0.18], [s * 0.06, -s * 0.18], [0, -s * 0.08]], p.accent);
    c.beginPath(); c.moveTo(s * 0.5, s * 0.8);
    c.bezierCurveTo(s * 0.95, s * 0.75, s * 0.9, s * 0.15, s * 0.68, s * 0.05);
    c.strokeStyle = p.main; c.lineWidth = s * 0.16; c.stroke();
    if (d) { line(c, -s * 0.3, s * 0.35, s * 0.3, s * 0.35, p.dark, s * 0.09); line(c, -s * 0.34, s * 0.58, s * 0.34, s * 0.58, p.dark, s * 0.09); }
    c.beginPath(); c.ellipse(0, s * 0.55, s * 0.3, s * 0.34, 0, 0, Math.PI * 2);
    c.fillStyle = p.light; c.fill();
  },
  bookStack(c, s, p, d) {
    const widths = [1.5, 1.3, 1.42];
    for (let i = 0; i < 3; i++) {
      const y = s * 0.55 - i * s * 0.44;
      rr(c, -s * widths[i] / 2, y, s * widths[i], s * 0.4, s * 0.05);
      c.fillStyle = [p.main, p.dark, p.light][i]; c.fill();
      rr(c, -s * widths[i] / 2 + s * 0.14, y + s * 0.07, s * (widths[i] - 0.28), s * 0.26, s * 0.03);
      c.fillStyle = '#f7ead2'; c.fill();
      line(c, -s * widths[i] / 2 + s * 0.24, y + s * 0.2, s * widths[i] / 2 - s * 0.24, y + s * 0.2, p.dark, s * 0.05);
    }
    if (d) star(c, s * 0.45, -s * 0.72, s * 0.18, p.accent);
    else circ(c, -s * 0.45, -s * 0.72, s * 0.12, p.accent);
  },
  window(c, s, p, d) {
    rr(c, -s * 0.68, -s * 0.92, s * 1.36, s * 1.7, s * 0.08); c.fillStyle = p.dark; c.fill();
    rr(c, -s * 0.54, -s * 0.78, s * 1.08, s * 1.42, s * 0.05);
    c.fillStyle = d ? '#ffe9a8' : p.light; c.fill();
    line(c, 0, -s * 0.78, 0, s * 0.64, p.dark, s * 0.09);
    line(c, -s * 0.54, -s * 0.07, s * 0.54, -s * 0.07, p.dark, s * 0.09);
    poly(c, [[-s * 0.54, s * 0.64], [-s * 0.1, -s * 0.78], [s * 0.2, -s * 0.78], [-s * 0.24, s * 0.64]], 'rgba(255,255,255,0.35)');
    rr(c, -s * 0.8, s * 0.78, s * 1.6, s * 0.16, s * 0.05); c.fillStyle = p.main; c.fill();
    circ(c, -s * 0.4, s * 0.72, s * 0.12, p.accent); circ(c, 0, s * 0.68, s * 0.13, p.accent); circ(c, s * 0.4, s * 0.72, s * 0.12, p.accent);
    if (d) circ(c, s * 0.27, -s * 0.42, s * 0.15, '#ffb347');
  },
  wallClock(c, s, p, d) {
    circ(c, 0, 0, s * 0.88, p.dark);
    circ(c, 0, 0, s * 0.74, '#f7ead2');
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(c, Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6, Math.cos(a) * s * 0.7, Math.sin(a) * s * 0.7, p.dark, s * 0.05);
    }
    const ha = d ? -0.6 : -2.2, ma = d ? 1.9 : 0.5;
    line(c, 0, 0, Math.cos(ha) * s * 0.42, Math.sin(ha) * s * 0.42, p.main, s * 0.1);
    line(c, 0, 0, Math.cos(ma) * s * 0.62, Math.sin(ma) * s * 0.62, p.dark, s * 0.07);
    circ(c, 0, 0, s * 0.09, p.accent);
    circ(c, 0, -s * 0.95, s * 0.1, p.main);
  },
  pottedPlant(c, s, p, d) {
    poly(c, [[-s * 0.5, s * 0.25], [s * 0.5, s * 0.25], [s * 0.38, s * 0.92], [-s * 0.38, s * 0.92]], p.main);
    rr(c, -s * 0.58, s * 0.08, s * 1.16, s * 0.22, s * 0.05); c.fillStyle = p.dark; c.fill();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      c.beginPath();
      c.ellipse(Math.cos(a) * s * 0.42, s * 0.05 + Math.sin(a) * s * 0.45, s * 0.34, s * 0.15, a, 0, Math.PI * 2);
      c.fillStyle = i % 2 ? p.light : '#3f7a4a'; c.fill();
    }
    if (d) { circ(c, -s * 0.3, -s * 0.55, s * 0.14, p.accent); circ(c, s * 0.32, -s * 0.62, s * 0.14, p.accent); circ(c, 0, -s * 0.85, s * 0.15, p.accent); }
  },
  door(c, s, p, d) {
    rr(c, -s * 0.58, -s * 0.95, s * 1.16, s * 1.9, s * 0.28); c.fillStyle = p.dark; c.fill();
    rr(c, -s * 0.46, -s * 0.83, s * 0.92, s * 1.78, s * 0.22); c.fillStyle = p.main; c.fill();
    rr(c, -s * 0.32, -s * 0.62, s * 0.64, s * 0.62, s * 0.16); c.fillStyle = d ? '#ffe9a8' : p.light; c.fill();
    line(c, 0, -s * 0.62, 0, 0, p.dark, s * 0.06);
    rr(c, -s * 0.32, s * 0.18, s * 0.64, s * 0.55, s * 0.06);
    c.strokeStyle = p.dark; c.lineWidth = s * 0.06; c.stroke();
    circ(c, s * 0.32, s * 0.05, s * 0.09, p.accent);
    if (d) { circ(c, 0, -s * 0.3, s * 0.16, '#3f7a4a'); circ(c, -s * 0.14, -s * 0.42, s * 0.1, p.accent); circ(c, s * 0.14, -s * 0.42, s * 0.1, p.accent); }
  },
  tree(c, s, p, d) {
    poly(c, [[-s * 0.14, s], [s * 0.14, s], [s * 0.08, s * 0.1], [-s * 0.08, s * 0.1]], '#6e4529');
    circ(c, 0, -s * 0.45, s * 0.62, p.main);
    circ(c, -s * 0.45, -s * 0.05, s * 0.42, p.dark);
    circ(c, s * 0.45, -s * 0.05, s * 0.42, p.light);
    circ(c, -s * 0.2, -s * 0.62, s * 0.3, p.light);
    if (d) {
      for (const [fx, fy] of [[-0.35, -0.5], [0.3, -0.7], [0.05, -0.25], [-0.5, -0.05], [0.5, -0.15]])
        circ(c, fx * s, fy * s, s * 0.11, p.accent);
    }
  },
  mushroom(c, s, p, d) {
    rr(c, -s * 0.28, -s * 0.05, s * 0.56, s * 0.85, s * 0.18); c.fillStyle = '#f3e2c2'; c.fill();
    c.beginPath(); c.ellipse(0, -s * 0.08, s * 0.85, s * 0.62, 0, Math.PI, Math.PI * 2);
    c.fillStyle = p.main; c.fill();
    circ(c, -s * 0.4, -s * 0.42, s * 0.15, '#fff6e8');
    circ(c, s * 0.28, -s * 0.58, s * 0.12, '#fff6e8');
    circ(c, s * 0.52, -s * 0.28, s * 0.1, '#fff6e8');
    if (d) circ(c, -s * 0.05, -s * 0.3, s * 0.13, p.accent);
    circ(c, -s * 0.62, s * 0.78, s * 0.2, p.light);
    circ(c, s * 0.62, s * 0.82, s * 0.16, p.light);
  },
  bicycle(c, s, p, d) {
    for (const wx of [-0.62, 0.62]) {
      c.beginPath(); c.arc(wx * s, s * 0.55, s * 0.34, 0, Math.PI * 2);
      c.strokeStyle = p.dark; c.lineWidth = s * 0.07; c.stroke();
      circ(c, wx * s, s * 0.55, s * 0.06, p.dark);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        line(c, wx * s - Math.cos(a) * s * 0.32, s * 0.55 - Math.sin(a) * s * 0.32,
          wx * s + Math.cos(a) * s * 0.32, s * 0.55 + Math.sin(a) * s * 0.32, p.light, s * 0.03);
      }
    }
    line(c, -s * 0.62, s * 0.55, -s * 0.18, -s * 0.28, p.main, s * 0.08);
    line(c, -s * 0.18, -s * 0.28, s * 0.42, -s * 0.32, p.main, s * 0.08);
    line(c, s * 0.42, -s * 0.32, s * 0.62, s * 0.55, p.main, s * 0.08);
    line(c, -s * 0.18, -s * 0.28, s * 0.05, s * 0.55, p.main, s * 0.08);
    line(c, s * 0.05, s * 0.55, s * 0.62, s * 0.55, p.main, s * 0.06);
    line(c, -s * 0.38, -s * 0.42, -s * 0.02, -s * 0.42, p.dark, s * 0.1);
    line(c, s * 0.42, -s * 0.32, s * 0.52, -s * 0.58, p.dark, s * 0.07);
    line(c, s * 0.36, -s * 0.62, s * 0.68, -s * 0.58, p.dark, s * 0.07);
    if (d) { rr(c, s * 0.55, -s * 0.45, s * 0.42, s * 0.34, s * 0.05); c.fillStyle = p.accent; c.fill(); circ(c, s * 0.76, -s * 0.5, s * 0.12, '#e56b9a'); }
  },
};

export function drawSprite(c, kind, x, y, s, palette, opts = {}) {
  const paint = PAINTERS[kind];
  if (!paint) return;
  c.save();
  c.translate(x, y);
  if (opts.flip) c.scale(-1, 1);
  if (opts.alpha !== undefined) c.globalAlpha = opts.alpha;
  // soft contact shadow grounds every prop in the scene
  c.beginPath(); c.ellipse(0, s * 0.98, s * 0.72, s * 0.13, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(38,28,18,0.20)'; c.fill();
  paint(c, s, palette, !!opts.detail);
  c.restore();
}
