let audioCtx = null;

export function initAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
}

function noise(duration, volume) {
  if (!audioCtx) return;
  const src = audioCtx.createBufferSource();
  const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * duration, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * volume;
  src.buffer = buf;
  const g = audioCtx.createGain();
  src.connect(g);
  g.connect(audioCtx.destination);
  g.gain.setValueAtTime(volume, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  src.start();
  src.stop(audioCtx.currentTime + duration);
}

function tone(type, freqStart, freqEnd, duration, volume) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freqEnd, audioCtx.currentTime + duration);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export function playShoot() {
  tone('sawtooth', 200, 50, 0.15, 0.4);
  noise(0.1, 0.3);
}

export function playHit() {
  tone('square', 120, 40, 0.2, 0.3);
}

export function playPickup() {
  tone('sine', 400, 800, 0.15, 0.2);
}

export function playEnemyDie() {
  tone('sawtooth', 300, 30, 0.5, 0.3);
}

export function playPlayerHurt() {
  tone('square', 200, 80, 0.3, 0.25);
}
