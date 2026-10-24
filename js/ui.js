// DOM helpers, effects and shared widgets.
import { sfx } from './audio.js';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// h('div', {class:'x', style:{...}, onclick: fn, html:'<b>'}, ...children)
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}

// SVG/HTML string -> element
export function frag(str) {
  const t = document.createElement('template');
  t.innerHTML = String(str).trim();
  return t.content.firstElementChild;
}

// Reliable tap for touch + mouse (fires once per press)
export function tap(el, fn, { sound = true } = {}) {
  let down = false;
  el.addEventListener('pointerdown', (e) => { down = true; el.classList.add('pressed'); e.preventDefault(); });
  el.addEventListener('pointerleave', () => { down = false; el.classList.remove('pressed'); });
  el.addEventListener('pointercancel', () => { down = false; el.classList.remove('pressed'); });
  el.addEventListener('pointerup', (e) => {
    el.classList.remove('pressed');
    if (!down) return;
    down = false;
    if (sound) sfx.tap();
    fn(e);
  });
  return el;
}

// Press-and-hold. onProgress(0..1) while holding; onDone when ms reached (if ms set); onRelease(heldMs)
export function hold(el, { ms = 0, onStart, onProgress, onDone, onRelease } = {}) {
  let t0 = 0, raf = 0, fired = false;
  const step = () => {
    const held = performance.now() - t0;
    onProgress?.(ms ? Math.min(1, held / ms) : held);
    if (ms && held >= ms && !fired) { fired = true; onDone?.(); }
    raf = requestAnimationFrame(step);
  };
  const end = () => {
    if (!t0) return;
    cancelAnimationFrame(raf);
    const held = performance.now() - t0;
    t0 = 0; el.classList.remove('pressed');
    onRelease?.(held, fired);
  };
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault(); t0 = performance.now(); fired = false; el.classList.add('pressed');
    el.setPointerCapture?.(e.pointerId); onStart?.(); step();
  });
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  return el;
}

// ---------- effects layer ----------
function fxLayer() {
  let fx = document.getElementById('fx');
  if (!fx) { fx = h('div', { id: 'fx' }); document.body.append(fx); }
  return fx;
}
export function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
// Particle burst at viewport coordinates or element centre
export function burst(at, { n = 14, emoji = '❄️', spread = 140, size = 26 } = {}) {
  const { x, y } = at.nodeType ? centerOf(at) : at;
  const fx = fxLayer();
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const d = spread * (0.5 + Math.random() * 0.6);
    const p = h('div', { class: 'particle', style: { left: x + 'px', top: y + 'px', fontSize: size * (0.6 + Math.random() * 0.7) + 'px' } }, emoji);
    fx.append(p);
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
// Snowflakes fly from one element to another
export async function flyTo(fromEl, toEl, { n = 3, emoji = '❄️' } = {}) {
  if (!fromEl || !toEl) return;
  const a = centerOf(fromEl), b = centerOf(toEl);
  const fx = fxLayer();
  const runs = [];
  for (let i = 0; i < n; i++) {
    const p = h('div', { class: 'particle', style: { left: a.x + 'px', top: a.y + 'px', fontSize: '34px' } }, emoji);
    fx.append(p);
    const mx = (a.x + b.x) / 2 + (Math.random() - 0.5) * 200, my = Math.min(a.y, b.y) - 80 - Math.random() * 80;
    const anim = p.animate([
      { transform: 'translate(-50%,-50%) scale(.4)' },
      { transform: `translate(calc(-50% + ${mx - a.x}px), calc(-50% + ${my - a.y}px)) scale(1.2)`, offset: 0.45 },
      { transform: `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(.5)` },
    ], { duration: 850, delay: i * 120, easing: 'ease-in-out', fill: 'forwards' });
    runs.push(anim.finished.then(() => { p.remove(); sfx.flake(); toEl.classList.remove('bump'); void toEl.offsetWidth; toEl.classList.add('bump'); }));
  }
  await Promise.all(runs);
}

// ---------- adult judging bar ----------
// Two buttons for the adult: ✓ "Áno!" and ↺ "Ešte raz". Keyboard: Enter/→ = yes, Backspace/← = again.
export function judgeBar(parent) {
  let resolver = null;
  const yes = h('button', { class: 'judge-btn judge-yes', 'aria-label': 'Áno, správne' }, h('span', { class: 'ico' }, '✨'), h('span', {}, 'Áno!'));
  const again = h('button', { class: 'judge-btn judge-again', 'aria-label': 'Ešte raz' }, h('span', { class: 'ico' }, '↺'), h('span', {}, 'Ešte raz'));
  const bar = h('div', { class: 'judge-bar idle' }, again, yes);
  const answer = (v) => { if (!resolver) return; const r = resolver; resolver = null; bar.classList.add('idle'); r(v); };
  tap(yes, () => answer('yes'), { sound: false });
  tap(again, () => answer('again'), { sound: false });
  const key = (e) => {
    if (!resolver) return;
    if (e.key === 'Enter' || e.key === 'ArrowRight') answer('yes');
    if (e.key === 'Backspace' || e.key === 'ArrowLeft') answer('again');
  };
  window.addEventListener('keydown', key);
  parent.append(bar);
  return {
    el: bar,
    ask() { bar.classList.remove('idle'); return new Promise((r) => { resolver = r; }); },
    cancel() { if (resolver) answer('cancel'); },
    destroy() { window.removeEventListener('keydown', key); bar.remove(); },
  };
}

// Fallback for "sound is on" when there is no microphone: hold this pad while making the sound
export function holdPad(parent, onChange, label = 'Drž, kým čaruješ') {
  const pad = h('button', { class: 'hold-pad' }, h('span', { class: 'ico' }, '✋'), h('span', {}, label));
  hold(pad, { onStart: () => onChange(true), onRelease: () => onChange(false) });
  parent.append(pad);
  return pad;
}

// Camera mirror (nothing recorded)
export function createMirror() {
  const video = h('video', { playsinline: true, autoplay: true, muted: true });
  video.muted = true;
  const el = h('div', { class: 'mirror' }, video, h('div', { class: 'mirror-frame' }));
  let stream = null;
  return {
    el,
    async start() {
      if (stream) return true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 480 }, audio: false });
        video.srcObject = stream; await video.play().catch(() => {});
        return true;
      } catch { return false; }
    },
    stop() { stream?.getTracks().forEach((t) => t.stop()); stream = null; video.srcObject = null; },
  };
}

export function toast(text, ms = 2200) {
  const t = h('div', { class: 'toast' }, text);
  document.body.append(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 500);
}

// Inject a <style> block once (games keep their own CSS next to their code)
export function css(id, text) {
  if (document.getElementById('css-' + id)) return;
  document.head.append(h('style', { id: 'css-' + id }, text));
}
