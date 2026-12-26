// Shared helpers for mini-games: scene roots, art with fallbacks, sound input, judging pattern.
import { h, css, frag, tap, sleep, burst } from '../ui.js';
import { sfx } from '../audio.js';
import { SOUNDS } from '../content.js';
import * as art from '../art.js';

export { art };

css('games-common', `
.g-root{position:absolute;inset:0;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;
  color:var(--text,#24305e);display:flex;align-items:center;justify-content:center}
.g-sky{position:absolute;inset:0;background:linear-gradient(180deg,#1f2d6b 0%,#3d5fb0 55%,#bfe3ff 100%);z-index:0}
.g-sky.day{background:linear-gradient(180deg,#8fd0ff 0%,#cfeeff 60%,#f4fbff 100%)}
.g-stars{position:absolute;inset:0 0 40% 0;z-index:0;background-image:
  radial-gradient(2px 2px at 12% 18%,#fff,transparent),radial-gradient(2px 2px at 32% 8%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 52% 22%,#fff,transparent),radial-gradient(2px 2px at 72% 12%,#fff,transparent),
  radial-gradient(1.5px 1.5px at 88% 26%,#fff,transparent),radial-gradient(1.5px 1.5px at 22% 34%,#fff,transparent),
  radial-gradient(2px 2px at 64% 38%,#fff,transparent);opacity:.8}
.g-floor{position:absolute;left:-10%;right:-10%;bottom:-8%;height:26%;z-index:1;
  background:radial-gradient(ellipse at 50% 0%,#ffffff 0%,#eaf6ff 55%,#cfe6fa 100%);border-radius:50% 50% 0 0/35% 35% 0 0}
.g-art{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.g-art>svg{width:100%;height:100%;display:block;overflow:visible}
.g-emoji{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:min(22vmin,160px);line-height:1}
.g-ear{position:absolute;left:14px;top:14px;z-index:30;width:76px;height:76px;border-radius:50%;
  border:3px solid #fff;background:rgba(255,255,255,.9);font-size:38px;box-shadow:0 4px 14px rgba(0,30,80,.25);
  display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .12s}
.g-ear.pressed{transform:scale(.9)}
.g-big{width:min(30vmin,140px);height:min(30vmin,140px);min-width:96px;min-height:96px;border-radius:50%;border:5px solid #fff;
  background:radial-gradient(circle at 35% 30%,#ffffff,#c9ecff 55%,#7cc4f2);box-shadow:0 10px 26px rgba(0,40,100,.35);
  font-size:min(14vmin,64px);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .12s;z-index:20}
.g-big.pressed{transform:scale(.92)}
.g-dots{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:8px;z-index:25}
.g-dots i{width:16px;height:16px;border-radius:50%;background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.7);display:block;transition:all .3s}
.g-dots i.on{background:#fff;box-shadow:0 0 10px #fff}
.g-adult{position:absolute;left:50%;transform:translateX(-50%);top:44px;z-index:25;font-size:15px;color:#24305e;
  background:rgba(255,255,255,.75);padding:4px 12px;border-radius:12px;max-width:60%;text-align:center;pointer-events:none}
.g-flyer{position:fixed;z-index:9000;pointer-events:none;font-size:64px;line-height:1}
@keyframes g-sparkle{0%,100%{filter:drop-shadow(0 0 0 #fff)}50%{filter:drop-shadow(0 0 18px #fff)}}
.g-glowing{animation:g-sparkle .8s ease-in-out infinite}
@keyframes g-wob{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
.g-wobble{animation:g-wob .4s ease-in-out 2}
`);

const FALLBACK = { clock: '🕰️', door: '🚪', icicle: '🧊', bee: '🐝', snowman: '⛄', aurora: '🌌', bullfinch: '🐦', reindeer: '🦌', frost: '❄️',
  dragon: '🐲', snake: '🐍', train: '🚂', bumblebee: '🐝', woodpecker: '🐦', kitten: '🐱', icebear: '🐻‍❄️', lantern: '🏮' };

// Art element filling its container; falls back to an emoji if art is missing or throws
export function pic(fn, fallback = '❄️', cls = '') {
  try {
    const s = typeof fn === 'function' ? fn() : fn;
    const el = s && frag(s);
    if (el) return h('div', { class: 'g-art ' + cls }, el);
  } catch { /* fall through */ }
  return h('div', { class: 'g-emoji ' + cls }, fallback);
}
export const friendId = (s) => (SOUNDS[s]?.friend === 'princess' ? 'frost' : SOUNDS[s]?.friend || 'frost');
export const friendEl = (id, opts) => pic(() => art.friend(id, opts), FALLBACK[id] || '❄️');

export function root(ctx, cls, { sky = true, floor = true, day = false } = {}) {
  const el = h('div', { class: 'g-root ' + cls });
  if (sky) el.append(h('div', { class: 'g-sky' + (day ? ' day' : '') }), h('div', { class: 'g-stars' }));
  if (floor) el.append(h('div', { class: 'g-floor' }));
  ctx.stage.append(el);
  return el;
}

export function earButton(parent, fn) {
  const b = h('button', { class: 'g-ear', 'aria-label': 'Prehrať vzor' }, '👂');
  tap(b, fn);
  parent.append(b);
  return b;
}

export function dots(parent, n) {
  const wrap = h('div', { class: 'g-dots' });
  const ds = Array.from({ length: n }, () => h('i'));
  wrap.append(...ds);
  parent.append(wrap);
  return { set(k) { ds.forEach((d, i) => d.classList.toggle('on', i < k)); }, el: wrap };
}

export function adultNote(parent, text) {
  const el = h('div', { class: 'g-adult' }, text);
  parent.append(el);
  return el;
}

// Spoken praise only on every 3rd success; otherwise sparkle sound
export function praiser(ctx) {
  let wins = 0;
  return async () => {
    wins++;
    if (wins % 3 === 0) await ctx.praise();
    else sfx.sparkle();
  };
}

// Microphone or hold-pad input. Listeners get { level, active, onset, heldMs }.
export async function soundInput(ctx) {
  const live = await ctx.mic.start();
  const fns = new Set();
  const emit = (ev) => fns.forEach((f) => f(ev));
  let unsub = null, pad = null, raf = 0, padOn = false, padStart = 0, pressed = false;
  if (live) {
    unsub = ctx.mic.subscribe(emit);
  } else {
    pad = ctx.holdPad((on) => { padOn = on; if (on) { padStart = performance.now(); pressed = true; } });
    const loop = () => {
      raf = requestAnimationFrame(loop);
      emit({ level: padOn ? 0.7 : 0, active: padOn, onset: pressed, heldMs: padOn ? performance.now() - padStart : 0 });
      pressed = false;
    };
    loop();
  }
  return {
    live,
    on(fn) { fns.add(fn); return () => fns.delete(fn); },
    stop() { unsub?.(); cancelAnimationFrame(raf); if (pad && pad.remove) pad.remove(); fns.clear(); },
  };
}

// Adult judges one item with one retry. Returns 'yes' | 'no' | 'cancel'
export async function judgeItem(ctx, item, { onYes, onAgain, replay } = {}) {
  for (let tries = 0; tries < 2; tries++) {
    const r = await ctx.judge();
    if (ctx.signal.aborted || r === 'cancel') return 'cancel';
    if (r === 'yes') {
      ctx.attempt(item, true);
      await onYes?.();
      return 'yes';
    }
    ctx.attempt(item, false);
    await onAgain?.();
    if (ctx.signal.aborted) return 'cancel';
    if (tries === 0) {
      await ctx.again();
      if (ctx.signal.aborted) return 'cancel';
      await replay?.();
      if (ctx.signal.aborted) return 'cancel';
    }
  }
  return 'no';
}

// Move a copy of an element's content to a target element (fixed-position flight)
export async function flyEl(fromEl, toEl, content, { size = 64, dur = 700 } = {}) {
  if (!fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const f = h('div', { class: 'g-flyer', style: { left: a.left + a.width / 2 + 'px', top: a.top + a.height / 2 + 'px', fontSize: size + 'px' } }, content);
  document.body.append(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  await f.animate([
    { transform: 'translate(-50%,-50%) scale(1)' },
    { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 80}px)) scale(1.2)`, offset: 0.5 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.35)` },
  ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
  f.remove();
}

// Wait for a child's tap (setup receives a resolver); resolves null if the session is aborted
export function waitTap(ctx, setup) {
  return new Promise((resolve) => {
    const iv = setInterval(() => { if (ctx.signal.aborted) { clearInterval(iv); resolve(null); } }, 300);
    setup((v) => { clearInterval(iv); resolve(v); });
  });
}

export { h, css, tap, sleep, burst, sfx };
