// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// A camera-shutter click for a find, a soft thud for a wrong tap, a rising
// arpeggio when the photo finishes developing.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, when = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = gain;
  const filter = ac.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 1800;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  found(combo = 1) {
    noiseBurst(0.05, 0.16);                       // shutter click
    tone(660 + Math.min(combo, 8) * 60, 0.16, 'triangle', 0.14, 0.02);
    tone(990 + Math.min(combo, 8) * 60, 0.2, 'sine', 0.1, 0.07);
  },
  caughtFading() {
    noiseBurst(0.05, 0.18);
    tone(880, 0.14, 'triangle', 0.15, 0.02);
    tone(1174, 0.16, 'triangle', 0.15, 0.1);
    tone(1568, 0.26, 'sine', 0.13, 0.18);
  },
  wrong() { tone(180, 0.22, 'sawtooth', 0.07, 0, 110); },
  faded() { tone(520, 0.3, 'sine', 0.05, 0, 340); },
  ghosted() { tone(340, 0.5, 'sine', 0.07, 0, 170); },
  hint() { tone(1046, 0.18, 'sine', 0.1); tone(1318, 0.22, 'sine', 0.09, 0.09); },
  complete() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.11));
    noiseBurst(0.06, 0.12, 0.44);
  },
  click() { tone(740, 0.06, 'triangle', 0.07); },
};
