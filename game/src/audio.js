// Gobble Dash sound: every effect is synthesised with WebAudio oscillators
// and noise buffers, so the game needs no audio files at all. The context is
// created lazily on the first user gesture, as browsers require.

let audioContext = null;
let muted = false;
let enabled = true; // turned off while the demo modes step the simulation

export function setAudioEnabled(value) {
  enabled = value;
}

export function ensureAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function playTone(freqFrom, freqTo, seconds, type, volume) {
  if (muted || !enabled) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function playNoiseBurst(seconds, volume, filterFreq) {
  if (muted || !enabled) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export function soundJump() { playTone(320, 640, 0.16, 'square', 0.08); }
export function soundDoubleJump() { playTone(480, 920, 0.18, 'square', 0.08); }
export function soundCorn() { playTone(880, 1320, 0.12, 'sine', 0.12); }
export function soundNearMiss() { playNoiseBurst(0.14, 0.16, 2600); }
export function soundHurt() { playTone(300, 70, 0.35, 'sawtooth', 0.16); playNoiseBurst(0.2, 0.12, 700); }
export function soundDash() { playNoiseBurst(0.22, 0.1, 1800); }
export function soundCaught() { playTone(220, 55, 0.8, 'sawtooth', 0.18); }
export function soundEscaped() {
  playTone(523, 523, 0.12, 'triangle', 0.12);
  setTimeout(() => playTone(659, 659, 0.12, 'triangle', 0.12), 110);
  setTimeout(() => playTone(784, 1046, 0.3, 'triangle', 0.14), 220);
}
export function soundClick() { playTone(660, 660, 0.06, 'sine', 0.08); }
