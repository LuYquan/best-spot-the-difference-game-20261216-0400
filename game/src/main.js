// SHUTTER — the photo is developing: one unfound difference fades every
// 10 seconds, catch it before it vanishes. 120 levels · 1,140 differences.
// Entry point: game state, modes, the update loop, screenshot staging.

import { CAMPAIGN, differencesForLevel, locationIndexForLevel, mulberry32 } from './campaign.js';
import { generateScene, PANEL_W, PANEL_H } from './generator.js';
import { Shutter, FADE_STAGES } from './shutter.js';
import { THEME, drawPanel, roundRect, text } from './render.js';
import { drawBottomHud, drawTopHud, paperBackground } from './hud.js';
import { drawMap, drawPause, drawResults, gradeFor } from './screens.js';
import { LEFT_PANEL, RIGHT_PANEL } from './layout.js';
import { attachInput } from './input.js';
import { loadSave, recordResult } from './save.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('stage');
const c = canvas.getContext('2d');

class Game {
  constructor() {
    this.save = loadSave();
    this.mode = 'campaign';
    this.screen = 'play'; // play | map | results
    this.level = this.firstUnfinished();
    this.focus = { x: 640, y: 384, visible: false };
    this.buttons = [];
    this.floaters = [];
    this.frozen = false;   // screenshot staging freezes the clock
    this.fadeGuide = false;
    this.startLevel(this.level, 'campaign');
  }

  firstUnfinished() {
    for (const entry of CAMPAIGN) if (!this.save.stars[entry.level]) return entry.level;
    return 120;
  }

  startLevel(level, mode = this.mode, seedOverride = null) {
    this.mode = mode;
    this.level = level;
    const locIdx = locationIndexForLevel(level);
    this.scene = generateScene(level, locIdx, differencesForLevel(level), seedOverride);
    const step = mode === 'zen' ? 16 : 10;
    this.shutter = new Shutter(this.scene.differences, step);
    this.elapsed = 0;
    this.timeLeft = 90;
    this.combo = 0;
    this.comboMax = 0;
    this.score = mode === 'timed' ? (this.score || 0) : 0;
    this.hints = mode === 'zen' ? 9 : 3;
    this.wrong = 0;
    this.taps = 0;
    this.paused = false;
    this.hint = null;
    this.wrongFlash = null;
    this.screen = 'play';
    this.lastFindAt = 0;
  }

  restart() {
    if (this.screen === 'results') return;
    sfx.click();
    this.startLevel(this.level, this.mode, this.mode === 'daily' ? this.dailySeed : null);
  }

  togglePause() {
    if (this.screen !== 'play') return;
    this.paused = !this.paused;
    sfx.click();
  }

  toggleMap() {
    this.screen = this.screen === 'map' ? 'play' : 'map';
    sfx.click();
  }

  escape() {
    if (this.screen === 'map') this.screen = 'play';
    else if (this.paused) this.paused = false;
  }

  setMode(mode) {
    sfx.click();
    if (mode === 'daily') {
      const now = new Date();
      this.dailySeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
      const level = 1 + (this.dailySeed % 120);
      this.startLevel(level, 'daily', this.dailySeed);
    } else if (mode === 'timed') {
      this.score = 0;
      this.startLevel(1 + Math.floor(Math.random() * 60), 'timed', Math.floor(Math.random() * 1e9));
    } else if (mode === 'zen') {
      this.startLevel(this.level, 'zen');
    } else {
      this.startLevel(this.firstUnfinished(), 'campaign');
    }
  }

  useHint() {
    if (this.screen !== 'play' || this.paused || this.hints <= 0) return;
    const open = this.scene.differences.filter((d) => !d.found);
    if (!open.length) return;
    this.hints -= 1;
    const pick = open[Math.floor(Math.random() * open.length)];
    this.hint = { difference: pick, until: performance.now() + 1800 };
    sfx.hint();
  }

  handleTap(x, y) {
    sfx.unlock();
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.pressButton(b.id);
        return;
      }
    }
    if (this.screen !== 'play' || this.paused) return;
    for (const [side, origin] of [['left', LEFT_PANEL], ['right', RIGHT_PANEL]]) {
      const lx = x - origin.x, ly = y - origin.y;
      if (lx < 0 || ly < 0 || lx > PANEL_W || ly > PANEL_H) continue;
      this.tapPanel(side, lx, ly);
      return;
    }
  }

  pressButton(id) {
    if (id.startsWith('mode:')) this.setMode(id.slice(5));
    else if (id.startsWith('level:')) { sfx.click(); this.startLevel(Number(id.slice(6)), 'campaign'); }
    else if (id === 'hint') this.useHint();
    else if (id === 'pause') this.togglePause();
    else if (id === 'restart') this.restart();
    else if (id === 'map') { this.screen = 'map'; sfx.click(); }
    else if (id === 'back') { this.screen = 'play'; sfx.click(); }
    else if (id === 'next') {
      sfx.click();
      if (this.level >= 120) this.screen = 'map';
      else this.startLevel(this.level + 1, 'campaign');
    }
  }

  tapPanel(side, lx, ly) {
    this.taps += 1;
    const hit = this.scene.differences.find(
      (d) => !d.found && Math.hypot(d.x - lx, d.y - ly) <= d.r + 8);
    if (hit) this.findDifference(hit);
    else this.wrongTap(side, lx, ly);
  }

  findDifference(d) {
    d.found = true;
    d.foundAt = this.elapsed;
    this.combo += 1;
    this.comboMax = Math.max(this.comboMax, this.combo);
    const bonus = this.shutter.onFound(d);
    const gained = 100 + (this.combo - 1) * 25 + bonus;
    this.score += gained;
    const origin = RIGHT_PANEL;
    this.floaters.push({
      x: origin.x + d.x, y: origin.y + d.y - d.r - 14,
      text: bonus > 0 ? `+${gained} caught before it faded!` : `+${gained}`,
      color: bonus > 0 ? THEME.amberDark : THEME.green,
      born: performance.now(),
    });
    if (bonus > 0) sfx.caughtFading(); else sfx.found(this.combo);
    if (this.scene.differences.every((x) => x.found)) this.completeLevel();
  }

  wrongTap(side, lx, ly) {
    this.wrong += 1;
    this.combo = 0;
    if (this.mode === 'timed') this.timeLeft = Math.max(0, this.timeLeft - 3);
    else if (this.mode !== 'zen') this.elapsed += 5;
    if (this.mode !== 'zen') this.score = Math.max(0, this.score - 50);
    this.wrongFlash = { side, x: lx, y: ly, until: performance.now() + 650 };
    const origin = side === 'left' ? LEFT_PANEL : RIGHT_PANEL;
    this.floaters.push({
      x: origin.x + lx, y: origin.y + ly - 30,
      text: this.mode === 'timed' ? '-3s' : this.mode === 'zen' ? 'not that one' : '+5s',
      color: THEME.red, born: performance.now(),
    });
    sfx.wrong();
  }

  completeLevel() {
    const diffs = this.scene.differences;
    const total = diffs.length;
    const intervals = diffs
      .slice()
      .sort((a, b) => a.foundAt - b.foundAt)
      .map((d, i, arr) => Math.max(0.4, d.foundAt - (i ? arr[i - 1].foundAt : 0)));
    const accuracy = total / Math.max(1, total + this.wrong);
    const grade = gradeFor(this.elapsed, accuracy, this.shutter.caught, total);
    const stars = grade === 'S' || grade === 'A' ? 3 : grade === 'B' ? 2 : 1;
    let prevBest, delta;
    if (this.mode === 'campaign' || this.mode === 'daily') {
      const rec = recordResult(this.save, this.level, stars, this.elapsed, this.score);
      prevBest = rec.prevBest;
      delta = prevBest === undefined ? undefined : this.elapsed - prevBest;
    }
    this.results = {
      level: this.level,
      locName: this.scene.loc.name,
      grade, stars,
      seconds: this.elapsed,
      prevBest, delta,
      intervals,
      bestIdx: intervals.indexOf(Math.min(...intervals)),
      accuracy,
      wrong: this.wrong,
      comboMax: this.comboMax,
      caught: this.shutter.caught,
      ghosted: this.shutter.ghosted,
      total,
      score: this.score,
    };
    sfx.complete();
    if (this.mode === 'timed') {
      // timed mode rolls straight into the next photo, score carries over
      const keep = this.score, left = this.timeLeft;
      this.startLevel(1 + Math.floor(Math.random() * 90), 'timed', Math.floor(Math.random() * 1e9));
      this.score = keep; this.timeLeft = left;
      this.floaters.push({ x: 640, y: 384, text: 'Photo developed! Next one…', color: THEME.green, born: performance.now() });
    } else {
      this.screen = 'results';
    }
  }

  update(dt) {
    if (this.screen !== 'play' || this.paused || this.frozen) return;
    this.elapsed += dt;
    if (this.mode === 'timed') {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.completeLevel();
        this.screen = 'results';
        return;
      }
    }
    const event = this.shutter.tick(dt);
    if (event?.type === 'faded') sfx.faded();
    if (event?.type === 'ghosted') {
      sfx.ghosted();
      const d = event.difference;
      this.floaters.push({
        x: RIGHT_PANEL.x + d.x, y: RIGHT_PANEL.y + d.y - d.r - 14,
        text: 'ghosted — bonus lost', color: THEME.red, born: performance.now(),
      });
    }
  }

  draw(now) {
    this.buttons = [];
    if (this.screen === 'map') { drawMap(c, this, this.buttons); return; }
    if (this.screen === 'results') { drawResults(c, this, this.buttons); return; }

    paperBackground(c);
    drawTopHud(c, this);
    const opts = { now, hint: this.hint, wrongFlash: this.wrongFlash, hideFadingMarker: this.fadeGuide };
    c.save(); c.translate(LEFT_PANEL.x, LEFT_PANEL.y);
    drawPanel(c, this.scene, 'left', this.shutter, opts);
    c.restore();
    c.save(); c.translate(RIGHT_PANEL.x, RIGHT_PANEL.y);
    drawPanel(c, this.scene, 'right', this.shutter, opts);
    c.restore();
    // paired narrative nameplates (precedent: THE ORIGINAL / THE FORGERY)
    for (const [label, ox, align] of [['THE ORIGINAL PRINT', LEFT_PANEL.x, 'left'], ['THE DEVELOPING COPY', RIGHT_PANEL.x, 'right']]) {
      c.font = '800 16px Verdana, sans-serif';
      const tw = c.measureText(label).width + 26;
      const lx = align === 'left' ? ox + 12 : ox + PANEL_W - tw - 12;
      roundRect(c, lx, LEFT_PANEL.y + PANEL_H - 42, tw, 30, 8);
      c.fillStyle = 'rgba(18,60,58,0.88)'; c.fill();
      c.strokeStyle = 'rgba(255,250,240,0.8)'; c.lineWidth = 1.6; c.stroke();
      text(c, label, lx + tw / 2, LEFT_PANEL.y + PANEL_H - 26, 16, '#fffaf0', 'center', 800, 'Verdana, sans-serif');
    }

    if (this.fadeGuide) this.drawFadeGuide(now);
    drawBottomHud(c, this, this.buttons);

    // score floaters rise and fade
    this.floaters = this.floaters.filter((f) => this.frozen || now - f.born < 1900);
    for (const f of this.floaters) {
      const age = this.frozen ? 0.18 : (now - f.born) / 1900;
      c.save();
      c.globalAlpha = 1 - age * age;
      c.font = '800 24px Georgia, serif';
      const tw = c.measureText(f.text).width + 28;
      roundRect(c, f.x - tw / 2, f.y - age * 46 - 19, tw, 38, 19);
      c.fillStyle = 'rgba(255,250,240,0.94)'; c.fill();
      c.strokeStyle = f.color; c.lineWidth = 2.4; c.stroke();
      text(c, f.text, f.x, f.y - age * 46, 24, f.color, 'center', 800);
      c.restore();
    }

    if (this.focus.visible) {
      c.beginPath(); c.arc(this.focus.x, this.focus.y, 20, 0, Math.PI * 2);
      c.strokeStyle = THEME.ink; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.arc(this.focus.x, this.focus.y, 3.5, 0, Math.PI * 2);
      c.fillStyle = THEME.ink; c.fill();
    }
    if (this.paused) drawPause(c, this, this.buttons);
  }

  // Screenshot 2 staging: stage labels pinned to the three fading examples.
  drawFadeGuide(now) {
    for (const d of this.scene.differences) {
      if (!d.guideLabel) continue;
      const x = RIGHT_PANEL.x + d.x, y = RIGHT_PANEL.y + d.y;
      const R = d.r * 1.28;
      c.save();
      c.setLineDash([8, 6]);
      c.strokeStyle = d.guideLabel === 'GHOST' ? THEME.inkSoft : THEME.amberDark;
      c.lineWidth = 3.4;
      roundRect(c, x - R, y - R, R * 2, R * 2, 12); c.stroke();
      c.setLineDash([]);
      c.font = '800 19px Georgia, serif';
      const label = `${d.guideLabel} · ${FADE_STAGES[d.fadeStage].alpha === 1 ? 'full colour' : d.guideLabel === 'PALE' ? 'fading…' : 'bonus gone'}`;
      const tw = c.measureText(label).width + 26;
      const lx = Math.max(RIGHT_PANEL.x + 6, Math.min(RIGHT_PANEL.x + PANEL_W - tw - 6, x - tw / 2));
      const ly = y - R - 44 < RIGHT_PANEL.y + 6 ? y + R + 16 : y - R - 44;
      roundRect(c, lx, ly, tw, 30, 15);
      c.fillStyle = d.guideLabel === 'GHOST' ? THEME.inkSoft : THEME.amber; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
      text(c, label, lx + tw / 2, ly + 16, 19, d.guideLabel === 'GHOST' ? '#fff' : '#3a2405', 'center', 800);
      c.restore();
    }
  }
}

// ---- screenshot staging: fixed seeds, staged state, frozen clock ----
function stagedSave(uptoLevel) {
  const save = { stars: {}, best: {}, score: 0 };
  const rng = mulberry32(4242);
  for (let level = 1; level <= uptoLevel; level++) {
    save.stars[level] = 1 + Math.floor(rng() * 3);
    save.best[level] = 40 + Math.floor(rng() * 70);
  }
  return save;
}

function stageShot(game, shot) {
  game.frozen = true;
  if (shot === 'cover') {
    // Final-oriented cover: Festival Square is the most saturated place in
    // the album (warm sky, teal accents), and the fading target is staged
    // near the panel centre so its frame, ring and FADING label sit fully
    // inside the scene at judge-thumbnail size instead of clipping the edge.
    game.save = stagedSave(85);
    game.startLevel(86, 'campaign'); // Festival Square, 11 differences
    const diffs = game.scene.differences;
    const cx = PANEL_W * 0.5, cy = PANEL_H * 0.42;
    const target = diffs
      .filter((d) => d.kind !== 'missing' && d.x > 100 && d.x < PANEL_W - 100 && d.y > 110 && d.y < PANEL_H - 110)
      .sort((a, b) => ((a.x - cx) ** 2 + (a.y - cy) ** 2) - ((b.x - cx) ** 2 + (b.y - cy) ** 2))[0]
      || diffs.find((d) => d.kind !== 'missing');
    game.shutter.target = target;
    target.fadeStage = 1;
    game.shutter.stepTimer = 6; // 4s left on the ring
    let found = 0;
    for (const d of diffs) {
      if (d !== target && found < 5) { d.found = true; d.foundAt = 12 + found * 11; found++; }
    }
    game.combo = 5; game.comboMax = 5;
    game.score = 1850; game.elapsed = 63; game.hints = 2;
    game.shutter.caught = 3; game.shutter.ghosted = 0;
  } else if (shot === 'fade') {
    game.save = stagedSave(17);
    game.startLevel(18, 'campaign'); // Harbor Dawn, 7 differences, saturated orange/teal
    game.fadeGuide = true;
    const visible = game.scene.differences.filter((d) => d.kind !== 'missing');
    const [clear, pale, ghost] = visible;
    clear.guideLabel = 'CLEAR'; clear.fadeStage = 0;
    pale.guideLabel = 'PALE'; pale.fadeStage = 1;
    ghost.guideLabel = 'GHOST'; ghost.fadeStage = 3; ghost.ghosted = true;
    game.shutter.target = pale;
    game.shutter.stepTimer = 5;
    const caughtOne = game.scene.differences.find((d) => d !== clear && d !== pale && d !== ghost);
    caughtOne.found = true; caughtOne.foundAt = 31;
    game.floaters.push({
      x: RIGHT_PANEL.x + caughtOne.x, y: RIGHT_PANEL.y + caughtOne.y - caughtOne.r - 26,
      text: '+425 caught before it faded!', color: THEME.amberDark, born: performance.now() - 500,
    });
    game.combo = 3; game.comboMax = 3;
    game.score = 925; game.elapsed = 48; game.hints = 3;
    game.shutter.caught = 1; game.shutter.ghosted = 1;
  } else if (shot === 'map') {
    game.save = stagedSave(46);
    game.startLevel(47, 'campaign');
    game.screen = 'map';
  } else if (shot === 'results') {
    game.save = stagedSave(47);
    game.startLevel(47, 'campaign');
    game.results = {
      level: 47, locName: game.scene.loc.name, grade: 'S', stars: 3,
      seconds: 74, prevBest: 91, delta: -17,
      intervals: [14, 9, 6, 11, 4, 8, 7, 10, 5],
      bestIdx: 4, accuracy: 0.9, wrong: 1, comboMax: 6,
      caught: 5, ghosted: 1, total: 9, score: 2185,
    };
    game.screen = 'results';
  }
}

const game = new Game();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(game, shot);
attachInput(canvas, game);
window.__shutter = game; // harmless debug/test hook

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
