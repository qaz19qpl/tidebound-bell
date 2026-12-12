// audio.js — tiny synthesized bells and splashes via WebAudio. No files,
// no network: every sound is an oscillator shaped on the spot.
let ctx = null;

function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, seconds, type = 'sine', gain = 0.12, slideTo = null) {
  const audio = ensureContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + seconds);
  amp.gain.setValueAtTime(gain, audio.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
  osc.connect(amp).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + seconds);
}

export const sfx = {
  bell() { tone(660, 0.9, 'sine', 0.16); tone(990, 0.6, 'sine', 0.07); tone(1320, 0.35, 'sine', 0.04); },
  card() { tone(520, 0.12, 'triangle', 0.08, 760); },
  hit() { tone(160, 0.18, 'sawtooth', 0.1, 70); },
  block() { tone(300, 0.15, 'square', 0.05, 240); },
  burn() { tone(900, 0.25, 'sawtooth', 0.04, 300); },
  coin() { tone(1180, 0.12, 'sine', 0.08); setTimeout(() => tone(1560, 0.2, 'sine', 0.08), 80); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.1, 110); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.1), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'sine', 0.1), i * 170)); },
};
