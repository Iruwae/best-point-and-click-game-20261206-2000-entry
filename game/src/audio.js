// audio.js — all sound is generated with WebAudio oscillators.
// No audio files anywhere. Everything is lazy (created on the first user
// gesture, so autoplay rules never bite) and wrapped in try/catch so a
// missing AudioContext can never break the game.

let actx = null;
let stormNode = null;

function ctx() {
  if (actx) return actx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
  } catch (e) {
    actx = null;
  }
  return actx;
}

function note(freq, at, dur, gain) {
  const ac = ctx();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, ac.currentTime + at);
    g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(ac.currentTime + at);
    o.stop(ac.currentTime + at + dur + 0.05);
  } catch (e) { /* sound is decoration, never fatal */ }
}

// The gulls' song: the music-box tune that wakes the lamp.
export function musicBox() {
  const tune = [659.25, 783.99, 987.77, 783.99, 880.0, 1046.5];
  tune.forEach((f, i) => {
    note(f, i * 0.28, 0.9, 0.12);
    note(f * 2, i * 0.28, 0.5, 0.03);
  });
}

export function footstep() {
  const ac = ctx();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(140, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(70, ac.currentTime + 0.08);
    g.gain.setValueAtTime(0.06, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.09);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.1);
  } catch (e) { /* ignore */ }
}

// A very quiet storm: filtered noise, started once, kept low.
export function startStorm() {
  const ac = ctx();
  if (!ac || stormNode) return;
  try {
    const len = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const g = ac.createGain();
    g.gain.value = 0.045;
    src.connect(filter);
    filter.connect(g);
    g.connect(ac.destination);
    src.start();
    stormNode = src;
  } catch (e) { /* ignore */ }
}

export function unlockAudio() {
  const ac = ctx();
  if (ac && ac.state === 'suspended') {
    ac.resume().catch(() => {});
  }
  startStorm();
}
