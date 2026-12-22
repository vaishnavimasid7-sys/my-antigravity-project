// Lightweight Web Audio API synthesizer for responsive UI & gameplay sound effects
let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.14, type = 'sine', volume = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind, enabled = true) {
  if (!enabled) return;
  if (kind === 'correct') {
    playTone(523.25, 0.12, 'triangle', 0.08, 0);
    playTone(659.25, 0.15, 'triangle', 0.09, 0.07);
    playTone(783.99, 0.22, 'sine', 0.08, 0.14);
  } else if (kind === 'wrong') {
    playTone(220, 0.14, 'sawtooth', 0.05, 0);
    playTone(175, 0.2, 'sawtooth', 0.05, 0.09);
  } else if (kind === 'levelup') {
    playTone(523.25, 0.12, 'sine', 0.08, 0);
    playTone(659.25, 0.12, 'sine', 0.08, 0.08);
    playTone(783.99, 0.14, 'sine', 0.09, 0.16);
    playTone(1046.5, 0.28, 'triangle', 0.1, 0.24);
  } else if (kind === 'click') {
    playTone(440, 0.06, 'sine', 0.04, 0);
  }
}
