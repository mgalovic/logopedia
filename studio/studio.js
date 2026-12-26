// Recording studio (runs locally via tools/studio.mjs). Records model voices once for all devices.
import { SOUNDS, SOUND_ORDER, WORDS, SYLLABLES, SENTENCES, DRILLS, soundItem } from '../js/content.js';

const $ = (id) => document.getElementById(id);
const h = (tag, props = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v);
  }
  kids.flat().forEach((c) => c != null && el.append(c.nodeType ? c : document.createTextNode(c)));
  return el;
};

let sound = localStorage.getItem('studio-sound') || 't';
let sel = 0;
let manifest = { items: {} };
let slots = [];
let rec = null;            // { slot, recorder, chunks }
let stream = null, ac = null, analyser = null;
const buffers = new Map();  // key -> processed AudioBuffer (for waveform + playback)
const warnings = new Map();
let armedDelete = null;

// ---------- slots ----------
function slotsFor(k) {
  const s = SOUNDS[k];
  const sndHint = s.kind === 'sustain' ? `dlho a zreteľne: ${s.spell} (asi 2 sekundy)` : `trikrát s pauzou: ${s.label.toLowerCase()} – ${s.label.toLowerCase()} – ${s.label.toLowerCase()}`;
  const out = [];
  const add = (group, item, variant, hint) => out.push({ group, item, variant, key: item.id + (variant === 'lisp' ? ':lisp' : ''), hint });
  const snd = soundItem(k);
  add('Samotný zvuk', snd, 'ok', sndHint);
  add('Samotný zvuk', snd, 'lisp', k === 'r' ? 'to isté, ale ZÁMERNE nesprávne – vzduch bokom (nepovinné)' : 'to isté, ale ZÁMERNE šušlavo – jazyk medzi zubami');
  (DRILLS[k] || []).forEach((d) => add('Cvičenia s prstom', d, 'ok', d.say));
  SYLLABLES[k].forEach((y) => add('Slabiky', y, 'ok', 'pomaly a zreteľne'));
  WORDS[k].forEach((w) => add('Slová', w, 'ok', ''));
  SENTENCES[k].forEach((x) => add('Vety', x, 'ok', 'prirodzene, pomalšie tempo'));
  WORDS[k].forEach((w) => add('Slová šušlavo (nepovinné – pre počúvaciu hru)', w, 'lisp', 'zámerne šušlavo – jazyk medzi zubami'));
  return out;
}
const required = (k) => slotsFor(k).filter((s) => !(s.item.type === 'word' && s.variant === 'lisp'));
const doneCount = (list) => list.filter((s) => manifest.items[s.key]).length;

// ---------- rendering ----------
function renderTabs() {
  const nav = $('tabs'); nav.innerHTML = '';
  SOUND_ORDER.forEach((k) => {
    const r = required(k);
    const b = h('button', { class: k === sound ? 'on' : '' }, SOUNDS[k].label, h('small', {}, `${doneCount(r)}/${r.length}`));
    b.onclick = () => { if (rec) return; sound = k; localStorage.setItem('studio-sound', k); sel = 0; render(); };
    nav.append(b);
  });
  const all = SOUND_ORDER.flatMap(required);
  $('total').textContent = `nahraté ${doneCount(all)} z ${all.length} povinných`;
}

function render() {
  renderTabs();
  slots = slotsFor(sound);
  const list = $('list'); list.innerHTML = '';
  let group = '';
  slots.forEach((s, i) => {
    if (s.group !== group) { group = s.group; list.append(h('h2', {}, group)); }
    const done = !!manifest.items[s.key];
    const canvas = h('canvas', { width: 300, height: 72 });
    const label = s.item.type === 'sound' ? `${SOUNDS[sound].label} – „${SOUNDS[sound].spell}“` : s.item.text;
    const row = h('div', { class: `row${i === sel ? ' sel' : ''}${done ? ' done' : ''}${rec?.slot === s ? ' rec' : ''}`, 'data-i': i },
      h('span', { class: 'n' }, String(i + 1)),
      h('span', { class: 'emo' }, s.item.emoji || (s.item.type === 'sound' ? '✨' : s.item.type === 'syll' ? '🔤' : '')),
      h('div', { class: 'txt' }, label,
        h('small', {}, s.variant === 'lisp' ? h('span', { class: 'lisp' }, '⚠ šušlavo · ') : '', s.hint || ''),
        warnings.get(s.key) ? h('div', { class: 'warn' }, warnings.get(s.key)) : null),
      canvas,
      h('div', { class: 'btns' },
        h('span', { class: 'state' }, rec?.slot === s ? '● REC' : done ? '✓' : '—'),
        btn('●', 'Nahrať (medzerník)', () => { sel = i; toggleRecord(); }, 'recb'),
        btn('▶', 'Prehrať (P)', () => { sel = i; play(s); }),
        done ? btn('🗑', 'Zmazať', () => { sel = i; del(s, true); }) : null));
    row.onclick = (e) => { if (e.target.closest('button')) return; if (rec) return; sel = i; highlight(); };
    list.append(row);
    if (buffers.has(s.key)) drawWave(canvas, buffers.get(s.key));
  });
}
function btn(t, title, fn, cls) { const b = h('button', { title, class: cls || null }, t); b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; }
function highlight() {
  document.querySelectorAll('.row').forEach((r) => r.classList.toggle('sel', +r.dataset.i === sel));
  document.querySelector('.row.sel')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function drawWave(canvas, buf) {
  const c = canvas.getContext('2d'); const d = buf.getChannelData(0);
  c.clearRect(0, 0, canvas.width, canvas.height); c.fillStyle = '#5aa9e6';
  const step = Math.max(1, Math.floor(d.length / canvas.width));
  for (let x = 0; x < canvas.width; x++) {
    let m = 0; for (let j = 0; j < step; j++) m = Math.max(m, Math.abs(d[x * step + j] || 0));
    const hgt = Math.max(1, m * canvas.height); c.fillRect(x, (canvas.height - hgt) / 2, 1, hgt);
  }
}

// ---------- audio ----------
function audioCtx() { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac; }
async function ensureMic() {
  if (stream) return true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    const a = audioCtx();
    analyser = a.createAnalyser(); analyser.fftSize = 1024;
    a.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      let pk = 0; for (const v of buf) pk = Math.max(pk, Math.abs(v));
      $('level').style.width = Math.min(100, pk * 140) + '%';
      requestAnimationFrame(tick);
    };
    tick();
    return true;
  } catch (e) { log('Mikrofón nie je dostupný: ' + e.message); return false; }
}

function mime() {
  return ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
}

async function toggleRecord() {
  if (rec) return stopRecord();
  if (!(await ensureMic())) return;
  const slot = slots[sel];
  const m = mime();
  const recorder = new MediaRecorder(stream, m ? { mimeType: m } : undefined);
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  recorder.start();
  rec = { slot, recorder, chunks, t0: performance.now() };
  render(); highlight();
}

async function stopRecord() {
  const { slot, recorder, chunks } = rec;
  const blob = await new Promise((resolve) => { recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType })); recorder.stop(); });
  rec = null;
  render();
  try {
    const raw = await audioCtx().decodeAudioData(await blob.arrayBuffer());
    const { buffer, warn } = processBuffer(raw);
    if (warn) warnings.set(slot.key, warn); else warnings.delete(slot.key);
    const r = await fetch(`/api/rec?key=${encodeURIComponent(slot.key)}`, { method: 'PUT', headers: { 'Content-Type': 'audio/wav' }, body: encodeWav(buffer) });
    const res = await r.json();
    if (!r.ok) throw new Error(res.error || r.status);
    manifest.items[slot.key] = res.file;
    buffers.set(slot.key, buffer);
    if ($('autonext').checked && sel < slots.length - 1 && !warn) sel++;
    render(); highlight();
    await playBuffer(buffer);
    refreshStatus();
  } catch (e) { log('Chyba pri ukladaní: ' + e.message); render(); }
}

// Trim silence, normalise loudness, short fades. Same rule as in the app.
function processBuffer(raw) {
  const d = raw.getChannelData(0); const sr = raw.sampleRate;
  let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v));
  let warn = '';
  if (peak < 0.003) warn = 'Takmer ticho – je zapnutý správny mikrofón?';
  else if (peak > 0.99) warn = 'Príliš nahlas (skreslenie) – trochu ďalej od mikrofónu.';
  const thr = Math.max(peak * 0.06, 1e-4);
  let a = 0, b = d.length - 1;
  while (a < d.length && Math.abs(d[a]) < thr) a++;
  while (b > a && Math.abs(d[b]) < thr) b--;
  const pad = Math.round(sr * 0.08);
  a = Math.max(0, a - pad); b = Math.min(d.length, b + pad);
  let sum = 0; for (let i = a; i < b; i++) sum += d[i] * d[i];
  const rms = Math.sqrt(sum / Math.max(1, b - a));
  const gain = Math.max(0.2, Math.min(0.16 / Math.max(rms, 1e-6), 0.95 / Math.max(peak, 1e-6), 60));
  const len = Math.max(1, b - a);
  const out = audioCtx().createBuffer(1, len, sr);
  const o = out.getChannelData(0);
  const fade = Math.round(sr * 0.012);
  for (let i = 0; i < len; i++) {
    let g = gain;
    if (i < fade) g *= i / fade; else if (i > len - fade) g *= (len - i) / fade;
    o[i] = Math.max(-1, Math.min(1, d[a + i] * g));
  }
  if (!warn && (b - a) / sr < 0.15) warn = 'Veľmi krátke – nahrajte znova?';
  return { buffer: out, warn };
}

function encodeWav(buf) {
  const d = buf.getChannelData(0); const sr = buf.sampleRate;
  const ab = new ArrayBuffer(44 + d.length * 2); const v = new DataView(ab);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 0x7fff, true);
  return ab;
}

function playBuffer(buf) {
  return new Promise((resolve) => {
    const s = audioCtx().createBufferSource(); s.buffer = buf; s.connect(audioCtx().destination);
    s.onended = resolve; s.start();
  });
}

async function play(slot) {
  if (buffers.has(slot.key)) return playBuffer(buffers.get(slot.key));
  const f = manifest.items[slot.key];
  if (!f) { log('Ešte nenahraté.'); return; }
  try {
    const buf = await audioCtx().decodeAudioData(await (await fetch('../audio/' + f)).arrayBuffer());
    buffers.set(slot.key, buf); render(); highlight();
    await playBuffer(buf);
  } catch (e) { log('Nedá sa prehrať: ' + e.message); }
}

async function del(slot, confirmed) {
  if (!manifest.items[slot.key]) return;
  if (!confirmed && armedDelete !== slot.key) { armedDelete = slot.key; log('Stlačte Delete ešte raz na zmazanie.'); return; }
  armedDelete = null;
  await fetch(`/api/rec?key=${encodeURIComponent(slot.key)}`, { method: 'DELETE' });
  delete manifest.items[slot.key]; buffers.delete(slot.key); warnings.delete(slot.key);
  render(); highlight(); refreshStatus();
}

// ---------- publish ----------
async function refreshStatus() {
  try {
    const { pending } = await (await fetch('/api/status')).json();
    $('publish').textContent = pending > 0 ? `⬆ Zverejniť na web (zmeny: ${pending})` : '✓ Všetko zverejnené';
    $('publish').disabled = !(pending > 0);
  } catch { /* ignore */ }
}
$('publish').onclick = async () => {
  if (rec) return;
  $('publish').disabled = true; $('publish').textContent = 'Zverejňujem…';
  try {
    const r = await (await fetch('/api/publish', { method: 'POST' })).json();
    log((r.ok ? '✓ Zverejnené. Web sa aktualizuje o 1–2 minúty.\n\n' : '✗ Zverejnenie zlyhalo:\n\n') + r.out);
  } catch (e) { log('✗ ' + e.message); }
  refreshStatus();
};

let logTimer = 0;
function log(t) {
  const el = $('log'); el.hidden = false; el.textContent = t;
  clearTimeout(logTimer); logTimer = setTimeout(() => { el.hidden = true; }, 9000);
}

// ---------- keyboard ----------
window.addEventListener('keydown', (e) => {
  if (e.target instanceof Element && e.target.matches('input, textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); toggleRecord(); return; }
  if (rec) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(slots.length - 1, sel + 1); highlight(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); highlight(); }
  else if (e.key === 'p' || e.key === 'P' || e.key === 'Enter') { e.preventDefault(); play(slots[sel]); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); del(slots[sel], false); }
});

// ---------- start ----------
(async () => {
  try { manifest = await (await fetch('/api/manifest')).json(); } catch { log('Server štúdia nebeží – spustite tools/studio.command'); }
  manifest.items ||= {};
  render(); highlight(); refreshStatus();
})();
