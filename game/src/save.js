// Progress persistence: stars and best time per level, kept in localStorage.
// Shot staging never touches the real save; it builds its own in memory.

const KEY = 'shutter-save-v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        return { stars: data.stars || {}, best: data.best || {}, score: data.score || 0 };
      }
    }
  } catch { /* private mode: play without saving */ }
  return { stars: {}, best: {}, score: 0 };
}

export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* ignore */ }
}

export function recordResult(save, level, stars, seconds, score) {
  const prevBest = save.best[level];
  const isBest = prevBest === undefined || seconds < prevBest;
  if (isBest) save.best[level] = Math.round(seconds * 10) / 10;
  save.stars[level] = Math.max(save.stars[level] || 0, stars);
  save.score += score;
  storeSave(save);
  return { prevBest, isBest };
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}

export function completedCount(save) {
  return Object.keys(save.stars).length;
}
