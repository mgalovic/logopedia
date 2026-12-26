// Audio: Web Audio context, sound effects, synthetic model sounds, Slovak TTS, recordings.
import { state } from './state.js';
import { getRec, hasRec } from './db.js';

let _ac = null;
export function ac() {
  if (!_ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    _ac = new AC();
  }
  return _ac;
}
// Must be called from a user gesture (iOS)
export function unlockAudio() {
  const a = ac();
  if (a.state !== 'running') a.resume();
  // tiny silent buffer kicks iOS
  const b = a.createBuffer(1, 1, 22050);
  const s = a.createBufferSource();
  s.buffer = b; s.connect(a.destination); s.start(0);
  // warm up speech synthesis inside the gesture
  try {
    if (window.speechSynthesis && !unlockAudio.tts) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0; speechSynthesis.speak(u); unlockAudio.tts = true;
    }
  } catch { /* ignore */ }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let master = null;
function out() {
  if (!master) { master = ac().createGain(); master.gain.value = 0.9; master.connect(ac().destination); }
  return master;
}

// ---------- sound effects ----------
function tone(freq, { type = 'sine', dur = 0.3, gain = 0.25, attack = 0.005, at = 0, slideTo = null } = {}) {
  const a = ac(); const t0 = a.currentTime + at;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(out()); o.start(t0); o.stop(t0 + dur + 0.05);
}

let _noise = null;
function noiseBuf() {
  if (_noise) return _noise;
  const a = ac(); const len = a.sampleRate * 2;
  _noise = a.createBuffer(1, len, a.sampleRate);
  const d = _noise.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return _noise;
}
function noise({ dur = 0.5, filters = [], gain = 0.5, attack = 0.02, release = 0.08, at = 0, voicing = 0, sweep = null }) {
  const a = ac(); const t0 = a.currentTime + at;
  const src = a.createBufferSource(); src.buffer = noiseBuf(); src.loop = true;
  let node = src;
  const fs = filters.map((f) => {
    const b = a.createBiquadFilter(); b.type = f.type; b.frequency.value = f.freq; if (f.Q) b.Q.value = f.Q;
    node.connect(b); node = b; return b;
  });
  if (sweep && fs[0]) fs[0].frequency.exponentialRampToValueAtTime(sweep, t0 + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + attack);
  g.gain.setValueAtTime(gain, t0 + Math.max(attack, dur - release));
  g.gain.linearRampToValueAtTime(0, t0 + dur);
  node.connect(g).connect(out());
  src.start(t0); src.stop(t0 + dur + 0.05);
  if (voicing) {
    const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 190;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    const vg = a.createGain();
    vg.gain.setValueAtTime(0, t0); vg.gain.linearRampToValueAtTime(voicing, t0 + attack);
    vg.gain.setValueAtTime(voicing, t0 + Math.max(attack, dur - release)); vg.gain.linearRampToValueAtTime(0, t0 + dur);
    o.connect(lp).connect(vg).connect(out()); o.start(t0); o.stop(t0 + dur + 0.05);
  }
}

export const sfx = {
  chime(f = 1320) { tone(f, { dur: 0.9, gain: 0.18 }); tone(f * 2, { dur: 0.6, gain: 0.06 }); },
  sparkle() { [0, 0.07, 0.14, 0.21].forEach((t, i) => tone(1600 + i * 260 + Math.random() * 200, { at: t, dur: 0.5, gain: 0.1 })); },
  pop() { tone(500, { dur: 0.12, gain: 0.25, slideTo: 1100 }); },
  tap() { tone(880, { dur: 0.08, gain: 0.12 }); },
  whoosh() { noise({ dur: 0.5, filters: [{ type: 'bandpass', freq: 600, Q: 1 }], sweep: 3000, gain: 0.25, attack: 0.15, release: 0.3 }); },
  klop() { tone(820, { dur: 0.09, gain: 0.35, type: 'triangle' }); noise({ dur: 0.03, filters: [{ type: 'bandpass', freq: 2500, Q: 2 }], gain: 0.25, attack: 0.001, release: 0.02 }); },
  knock() { tone(140, { dur: 0.14, gain: 0.5, type: 'triangle' }); noise({ dur: 0.04, filters: [{ type: 'lowpass', freq: 900 }], gain: 0.4, attack: 0.001, release: 0.03 }); },
  tick() { tone(2400, { dur: 0.04, gain: 0.15, type: 'square' }); },
  crack() { noise({ dur: 0.35, filters: [{ type: 'bandpass', freq: 3000, Q: 0.7 }], sweep: 800, gain: 0.45, attack: 0.002, release: 0.25 }); tone(260, { dur: 0.2, gain: 0.15, type: 'triangle' }); },
  bell(i = 0) { const scale = [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637]; const f = scale[i % scale.length]; tone(f, { dur: 1.2, gain: 0.2 }); tone(f * 3, { dur: 0.4, gain: 0.04 }); },
  magic() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.7, gain: 0.12, type: 'triangle' })); setTimeout(() => sfx.sparkle(), 420); },
  fanfare() { [[523, 0], [659, 0.15], [784, 0.3], [1047, 0.45], [784, 0.7], [1047, 0.85]].forEach(([f, t]) => { tone(f, { at: t, dur: 0.45, gain: 0.16, type: 'triangle' }); tone(f / 2, { at: t, dur: 0.45, gain: 0.08 }); }); },
  soft() { tone(660, { dur: 0.25, gain: 0.12 }); tone(587, { at: 0.18, dur: 0.35, gain: 0.12 }); },
  flake() { tone(2000 + Math.random() * 600, { dur: 0.35, gain: 0.08 }); },
};

// ---------- synthetic model sounds (placeholders until mum records) ----------
// ok = target-like; lisp = duller, flatter, weaker (interdental-like)
const RECIPES = {
  s:  { ok: { filters: [{ type: 'highpass', freq: 4200 }, { type: 'bandpass', freq: 7000, Q: 1.2 }], gain: 0.9 },
        lisp: { filters: [{ type: 'bandpass', freq: 2600, Q: 0.35 }, { type: 'lowpass', freq: 5200 }], gain: 0.35 } },
  š:  { ok: { filters: [{ type: 'bandpass', freq: 2900, Q: 1.3 }, { type: 'lowpass', freq: 5500 }], gain: 0.9 },
        lisp: { filters: [{ type: 'bandpass', freq: 1900, Q: 0.35 }, { type: 'lowpass', freq: 4200 }], gain: 0.35 } },
};
RECIPES.z = { ok: { ...RECIPES.s.ok, voicing: 0.22 }, lisp: { ...RECIPES.s.lisp, voicing: 0.22 } };
RECIPES.ž = { ok: { ...RECIPES.š.ok, voicing: 0.22 }, lisp: { ...RECIPES.š.lisp, voicing: 0.22 } };
RECIPES.c = RECIPES.s; RECIPES.č = RECIPES.š;

// Tongue-tip trill: a voiced tone through vowel-like formants, interrupted about 25 times a second by the tongue
function trill({ at = 0, dur = 1, start = true } = {}) {
  const a = ac(); const t0 = a.currentTime + at;
  const o = a.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(215, t0); o.frequency.linearRampToValueAtTime(190, t0 + dur);
  const am = a.createGain(); am.gain.setValueAtTime(0, t0);
  const T = 1 / 25;
  for (let t = 0; t < dur - 0.02; t += T) {
    am.gain.linearRampToValueAtTime(1, t0 + t + T * 0.35);
    am.gain.setValueAtTime(1, t0 + t + T * 0.6);
    am.gain.linearRampToValueAtTime(0.12, t0 + t + T * 0.95);
  }
  am.gain.linearRampToValueAtTime(0, t0 + dur);
  for (const [freq, Q, gain] of [[480, 5, 0.9], [1400, 7, 0.5], [2300, 8, 0.28]]) {
    const b = a.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = Q;
    const g = a.createGain(); g.gain.value = gain;
    o.connect(b).connect(g).connect(am);
  }
  am.connect(out()); o.start(t0); o.stop(t0 + dur + 0.05);
  if (start) burst('t', 'ok', at);
}
const dTap = (at) => { noise({ at, dur: 0.05, filters: [{ type: 'bandpass', freq: 3200, Q: 0.8 }], gain: 0.3, attack: 0.002, release: 0.04, voicing: 0.4 }); };

// Built-in models of the finger drills for r (used until a recording exists)
async function playDrill(kind) {
  if (kind === 'blow') { noise({ dur: 1.3, filters: [{ type: 'bandpass', freq: 900, Q: 0.6 }], gain: 0.4, attack: 0.15, release: 0.5 }); await sleep(1400); }
  else if (kind === 't') await playSound('t', 'ok', { count: 3 });
  else if (kind === 'd') { for (let i = 0; i < 3; i++) dTap(i * 0.34); await sleep(1150); }
  else if (kind === 'drill') { dTap(0); dTap(0.2); dTap(0.38); trill({ at: 0.5, dur: 1, start: false }); await sleep(1650); }
  else { trill({ dur: 1.2 }); await sleep(1350); }
}
// Sounds that cannot be synthesised convincingly are modelled by the voice, with a vowel
const SPOKEN = { ď: 'ďo, ďo, ďo', ň: 'ňa, ňa, ňa', ľ: 'ľa, ľa, ľa', l: 'la, la, la' };

function burst(sound, variant, at) {
  const ok = variant !== 'lisp';
  if (sound === 't' || sound === 'ť') {
    const f = sound === 't' ? (ok ? 4200 : 1800) : (ok ? 3200 : 1600);
    noise({ at, dur: sound === 't' ? 0.05 : 0.08, filters: [{ type: 'bandpass', freq: f, Q: ok ? 0.9 : 0.4 }], gain: ok ? 0.8 : 0.45, attack: 0.002, release: 0.04 });
    return;
  }
  // affricates c / č: closure click + short frication
  noise({ at, dur: 0.012, filters: [{ type: 'bandpass', freq: 3500, Q: 0.7 }], gain: 0.5, attack: 0.001, release: 0.008 });
  const r = RECIPES[sound][ok ? 'ok' : 'lisp'];
  noise({ at: at + 0.012, dur: 0.16, ...r, attack: 0.004, release: 0.08 });
}

export async function playSound(sound, variant = 'ok', { dur = 1.1, count = 3 } = {}) {
  ac();
  if (sound === 'r') { trill({ dur }); await sleep(dur * 1000 + 150); return; }
  if (SPOKEN[sound]) { await speak(SPOKEN[sound], { rate: 0.75 }); return; }
  if (['t', 'ť', 'c', 'č'].includes(sound)) {
    for (let i = 0; i < count; i++) burst(sound, variant, i * 0.38);
    await sleep(count * 380 + 150);
  } else {
    noise({ dur, ...RECIPES[sound][variant === 'lisp' ? 'lisp' : 'ok'], attack: 0.06, release: 0.15 });
    await sleep(dur * 1000 + 100);
  }
}

// ---------- speech (TTS) ----------
let voice = null;
function pickVoice() {
  if (!window.speechSynthesis) return null;
  const vs = speechSynthesis.getVoices();
  if (!vs.length) return null;
  const want = state.settings.voiceURI;
  return (want && vs.find((v) => v.voiceURI === want))
    || vs.find((v) => /^sk/i.test(v.lang))
    || vs.find((v) => /^cs/i.test(v.lang))
    || null;
}
if (window.speechSynthesis) {
  voice = pickVoice();
  speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };
}
export function voices() {
  return window.speechSynthesis ? speechSynthesis.getVoices().filter((v) => /^(sk|cs)/i.test(v.lang)) : [];
}
export function refreshVoice() { voice = pickVoice(); }
export const hasSlovakVoice = () => !!(voice && /^sk/i.test(voice.lang));

const speakListeners = new Set();
export const onSpeak = (fn) => (speakListeners.add(fn), () => speakListeners.delete(fn));

let speakSeq = 0;
export function speak(text, { rate = 0.92, pitch = 1.12 } = {}) {
  const seq = ++speakSeq;
  speakListeners.forEach((f) => f(text));
  if (!window.speechSynthesis) return sleep(800 + text.length * 55);
  if (!voice) voice = pickVoice();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; if (seq === speakSeq) speakListeners.forEach((f) => f('')); resolve(); } };
    try {
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice?.lang || 'sk-SK';
      if (voice) u.voice = voice;
      u.rate = rate; u.pitch = pitch;
      u.onend = finish; u.onerror = finish;
      speechSynthesis.speak(u);
    } catch { finish(); }
    setTimeout(finish, 1800 + text.length * 110); // safety: iOS sometimes drops onend
  });
}
export function stopSpeaking() {
  speakSeq++;
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  speakListeners.forEach((f) => f(''));
}

// ---------- recordings ----------
// Phone/iPad microphones record very quietly. Every recording is therefore trimmed
// (silence before/after) and normalised to a common loudness when it is played.
export function analyseBuffer(buf) {
  const d = buf.getChannelData(0);
  const sr = buf.sampleRate;
  let peak = 0;
  for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
  if (peak < 1e-4) return { start: 0, dur: buf.duration, gain: 1 };
  const thr = peak * 0.06;
  let a = 0, b = d.length - 1;
  while (a < d.length && Math.abs(d[a]) < thr) a++;
  while (b > a && Math.abs(d[b]) < thr) b--;
  const pad = Math.round(sr * 0.08);
  a = Math.max(0, a - pad); b = Math.min(d.length, b + pad);
  let sum = 0;
  for (let i = a; i < b; i++) sum += d[i] * d[i];
  const rms = Math.sqrt(sum / Math.max(1, b - a));
  const gain = Math.max(1, Math.min(0.16 / rms, 0.97 / peak, 40));
  return { start: a / sr, dur: (b - a) / sr, gain };
}

async function playBuffer(buf, info, { echo = false } = {}) {
  const a = ac();
  const src = a.createBufferSource(); src.buffer = buf;
  const g = a.createGain(); g.gain.value = info.gain;
  src.connect(g).connect(out());
  let tail = 0;
  if (echo) {
    const d = a.createDelay(1); d.delayTime.value = 0.28;
    const fb = a.createGain(); fb.gain.value = 0.38;
    const wet = a.createGain(); wet.gain.value = 0.5;
    g.connect(d); d.connect(fb).connect(d); d.connect(wet).connect(out());
    tail = 1200;
  }
  src.start(0, info.start, info.dur);
  await sleep(info.dur * 1000 + tail + 50);
  return true;
}

const decode = (ab) => new Promise((resolve, reject) => {
  const p = ac().decodeAudioData(ab, resolve, reject);
  if (p && p.then) p.then(resolve, reject);
});

export async function playBlob(blob, { echo = false } = {}) {
  try {
    const buf = await decode(await blob.arrayBuffer());
    return playBuffer(buf, analyseBuffer(buf), { echo });
  } catch {
    // fallback: <audio> element (no normalisation possible above volume 1)
    return new Promise((resolve) => {
      const el = new Audio(URL.createObjectURL(blob));
      el.onended = () => resolve(true); el.onerror = () => resolve(false);
      el.play().catch(() => resolve(false));
    });
  }
}

// Published recordings: made once in the recording studio (tools/studio.mjs) and shipped
// with the website in audio/, so every device gets them. List: audio/manifest.json
let published = {};
export async function loadPublished() {
  try {
    const r = await fetch('audio/manifest.json', { cache: 'no-cache' });
    if (r.ok) published = (await r.json()).items || {};
  } catch { /* offline and never cached: synthetic sounds are used */ }
  return published;
}
export const hasPublished = (key) => !!published[key];
export const publishedUrl = (key) => (published[key] ? 'audio/' + published[key] : null);

const pubCache = new Map(); // url -> Promise<{ buf, info }>
function loadPublishedBuffer(url) {
  if (!pubCache.has(url)) {
    pubCache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(decode).then((buf) => ({ buf, info: analyseBuffer(buf) }))
      .catch((e) => { pubCache.delete(url); throw e; }));
  }
  return pubCache.get(url);
}
export async function playPublished(key, opts) {
  const url = publishedUrl(key);
  if (!url) return false;
  try { const { buf, info } = await loadPublishedBuffer(url); return playBuffer(buf, info, opts); } catch { return false; }
}
// Download all published recordings in the background so they also work offline (service worker caches them)
export async function prefetchPublished() {
  for (const f of Object.values(published)) {
    if (!navigator.onLine) return;
    try { await fetch('audio/' + f); } catch { return; }
    await sleep(60);
  }
}

// Play the model for an item: recording on this device > published recording > synthetic sound > TTS.
// variant 'lisp' only exists as recording or synthetic sound. Returns false if nothing could play.
export async function playModel(item, { variant = 'ok' } = {}) {
  const key = item.id + (variant === 'lisp' ? ':lisp' : '');
  if (hasRec(key)) {
    const b = await getRec(key);
    if (b && await playBlob(b)) return true;
  }
  if (hasPublished(key) && await playPublished(key)) return true;
  if (item.type === 'sound' && !(variant === 'lisp' && !SYNTH_LISP.has(item.sound))) { await playSound(item.sound, variant); return true; }
  if (variant === 'lisp') return false;
  if (item.synth) { await playDrill(item.synth); return true; }
  await speak(item.text, { rate: item.type === 'syll' ? 0.75 : 0.85 });
  return true;
}
const SYNTH_LISP = new Set(['t', 'ť', 'c', 'č', 's', 'z', 'š', 'ž']);
export const hasLispModel = (item) => (item.type === 'sound' && SYNTH_LISP.has(item.sound)) || hasRec(item.id + ':lisp') || hasPublished(item.id + ':lisp');

function recorderMime() {
  const types = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
  return types.find((t) => window.MediaRecorder?.isTypeSupported?.(t)) || '';
}
// Start recording on a live stream; returns { stop(): Promise<Blob> }
export function startRecorder(stream) {
  const mime = recorderMime();
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start();
  return {
    stop: () => new Promise((resolve) => {
      rec.onstop = () => resolve(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }));
      if (rec.state !== 'inactive') rec.stop(); else resolve(new Blob(chunks));
    }),
  };
}
export async function recordClip(stream, ms = 2500) {
  const r = startRecorder(stream);
  await sleep(ms);
  return r.stop();
}
