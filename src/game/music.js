// Lofi background music, made by the browser itself, so there are no sound
// files to download and it works offline. Each time it is turned on a new
// tune begins, and it drifts into another one every minute or so.
import { hz, makeTune } from './tune.js';

const LOOKAHEAD = 1.2; // seconds of music prepared ahead of the clock
const TICK = 200; // milliseconds between checks: a hidden tab checks less often
const STEPS = 64; // eighth notes in the 8-bar loop, after which the tune changes

let ctx = null; // the browser's sound engine, made on the first tap
let master = null;
let crackle = null;
let timer = null;
let tune = null;
let step = 0;
let next = 0;
let playing = false;
let noiseBuffer = null;
const watchers = new Set();

export const musicOn = () => playing;

// A hidden tab runs its timers slowly, so catch up when the app is shown again.
document.addEventListener('visibilitychange', () => { if (!document.hidden && playing) tick(); });

/** Calls fn whenever the music starts or stops. Returns a way to stop listening. */
export function watchMusic(fn) {
  watchers.add(fn);
  return () => { watchers.delete(fn); };
}

export function toggleMusic() {
  if (playing) stop();
  else start();
  watchers.forEach((fn) => fn());
}

function start() {
  if (playing) return;
  if (!ctx) {
    const Sound = window.AudioContext || window.webkitAudioContext;
    if (!Sound) return; // a browser without sound: the button still shows, quietly
    ctx = new Sound();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }
  ctx.resume?.();
  tune = makeTune();
  step = 0;
  playing = true;
  const t = ctx.currentTime;
  next = t + 0.12;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(1, t + 1.2);
  startCrackle(t);
  tick();
  timer = setInterval(tick, TICK);
}

function stop() {
  if (!playing) return;
  playing = false;
  clearInterval(timer);
  timer = null;
  stopCrackle();
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0, t + 0.5);
  // Once the last notes have faded, let the phone rest.
  setTimeout(() => { if (!playing) ctx.suspend?.(); }, 900);
}

// ---------- the clock ----------
// Notes are prepared a little before they are heard, which keeps the beat
// steady even when the phone is busy drawing the screen.
function tick() {
  if (!playing) return;
  const beat = 60 / tune.bpm;
  while (next < ctx.currentTime + LOOKAHEAD) {
    play(step, next);
    next += beat * (step % 2 === 0 ? 0.5 + tune.swing : 0.5 - tune.swing);
    step = (step + 1) % STEPS;
    if (step === 0) tune = makeTune(Math.random, tune); // same key, new chords and melody
  }
}

function play(s, t) {
  const beat = 60 / tune.bpm;
  const bar = tune.bars[Math.floor(s / 8) % tune.bars.length];
  const pos = s % 8;

  if (pos === 0) {
    bar.notes.forEach((note, i) => pad(note, t + i * 0.04, beat * 3.4, i === 0 ? 0.06 : 0.045));
    bass(bar.bass, t, beat * 1.7, 0.14);
    kick(t);
  }
  if (pos === 3) bass(bar.bass + 7, t, beat * 0.8, 0.08);
  if (pos === 4) {
    bass(bar.bass, t, beat * 1.4, 0.11);
    kick(t);
  }
  if (pos % 2 === 1) hat(t);
  if (bar.melody[pos] !== null) pluck(bar.melody[pos], t, beat * 0.9);
}

// ---------- the instruments ----------
function envelope(t, attack, dur, peak) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  gain.connect(master);
  return gain;
}

function tone(type, midi, t, dur, gain, cutoff) {
  const o = ctx.createOscillator();
  const f = ctx.createBiquadFilter();
  o.type = type;
  o.frequency.value = hz(midi);
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  f.Q.value = 0.5;
  o.connect(f);
  f.connect(gain);
  o.start(t);
  o.stop(t + dur + 0.06);
}

/** A soft held chord tone. */
function pad(midi, t, dur, peak) {
  tone('triangle', midi, t, dur, envelope(t, 0.14, dur, peak), 1100);
}

/** A round low note under the chords. */
function bass(midi, t, dur, peak) {
  tone('sine', midi, t, dur, envelope(t, 0.02, dur, peak), 520);
}

/** A single music box note. */
function pluck(midi, t, dur) {
  tone('sine', midi, t, dur, envelope(t, 0.01, dur, 0.05), 3000);
}

function kick(t) {
  const o = ctx.createOscillator();
  const gain = envelope(t, 0.005, 0.28, 0.2);
  o.type = 'sine';
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(46, t + 0.1);
  o.connect(gain);
  o.start(t);
  o.stop(t + 0.34);
}

function noise() {
  if (noiseBuffer) return noiseBuffer;
  const n = Math.floor(ctx.sampleRate);
  noiseBuffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

function hat(t) {
  const source = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const gain = envelope(t, 0.002, 0.05, 0.025);
  source.buffer = noise();
  f.type = 'highpass';
  f.frequency.value = 7000;
  source.connect(f);
  f.connect(gain);
  source.start(t, Math.random() * 0.8);
  source.stop(t + 0.08);
}

// ---------- the hiss and crackle of a record ----------
function vinyl() {
  const n = Math.floor(ctx.sampleRate * 2);
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * 0.02;
  for (let k = 0; k < 16; k++) {
    const at = Math.floor(Math.random() * n);
    const amp = 0.1 + Math.random() * 0.25;
    for (let j = 0; j < 70 && at + j < n; j++) data[at + j] += amp * (Math.random() * 2 - 1) * (1 - j / 70);
  }
  return buffer;
}

function startCrackle(t) {
  const source = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = vinyl();
  source.loop = true;
  f.type = 'lowpass';
  f.frequency.value = 4200;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.3, t + 1.2);
  source.connect(f);
  f.connect(gain);
  gain.connect(master);
  source.start(t);
  crackle = { source, gain };
}

function stopCrackle() {
  if (!crackle) return;
  const { source, gain } = crackle;
  const t = ctx.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value, t);
  gain.gain.linearRampToValueAtTime(0, t + 0.3);
  source.stop(t + 0.4);
  crackle = null;
}
