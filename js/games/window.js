// Warm-up: tongue circles round the teeth and clears the frosty window ring by ring.
import { h, css, sleep, burst, sfx, friendEl, root } from './common.js';
import { pick } from '../ui.js';
import { SOUNDS } from '../content.js';

css('game-window', `
.g-window .frame{position:relative;width:min(64vmin,460px);height:min(64vmin,460px);border-radius:50%;z-index:3;
  background:radial-gradient(circle,#dff3ff 0%,#9fd3f5 100%);box-shadow:0 0 0 14px #e9f6ff,0 0 0 22px #8fc4ea,0 14px 40px rgba(0,30,80,.45);overflow:hidden}
.g-window .friend{position:absolute;inset:12%;z-index:1;transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
.g-window .friend.reveal{transform:scale(1.12)}
.g-window svg.frost{position:absolute;inset:0;width:100%;height:100%;z-index:2}
.g-window svg.frost circle{transition:opacity .9s ease}
.g-window .spin{position:absolute;inset:-9%;z-index:4;pointer-events:none;font-size:min(12vmin,80px);color:#fff;
  text-shadow:0 2px 10px rgba(0,40,90,.6)}
.g-window .spin span{position:absolute;left:50%;top:0;transform:translateX(-50%)}
.g-window .spin.cw{animation:win-spin 2.4s linear infinite}
.g-window .spin.ccw{animation:win-spin 2.4s linear infinite reverse}
@keyframes win-spin{to{transform:rotate(360deg)}}
`);

const RINGS = 5;
const FRIENDS = ['bee', 'snowman', 'icicle', 'bullfinch', 'reindeer', 'aurora', 'clock'];
const NAMES = { reindeer: 'Sob Klopko' };
for (const s of Object.values(SOUNDS)) NAMES[s.friend] = s.friendName;

export default {
  id: 'window', kind: 'warmup', title: 'Ľadové okienko',
  async play(ctx) {
    const el = root(ctx, 'g-window');
    const who = pick(FRIENDS);
    const friend = h('div', { class: 'friend' }, friendEl(who));
    // frost: 5 concentric bands (outer first), drawn as thick circle strokes
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'frost');
    const defs = document.createElementNS(ns, 'defs');
    defs.innerHTML = `<radialGradient id="frostg"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3f2ff"/></radialGradient>
      <pattern id="frostp" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#f4faff"/><path d="M4 0v8M0 4h8M1 1l6 6M7 1L1 7" stroke="#cfe6fa" stroke-width=".6"/></pattern>`;
    svg.append(defs);
    const bands = [];
    const w = 50 / RINGS;
    for (let i = 0; i < RINGS; i++) {
      const c = document.createElementNS(ns, 'circle');
      const rOuter = 50 - i * w;
      if (i === RINGS - 1) { c.setAttribute('r', rOuter + 0.5); c.setAttribute('fill', 'url(#frostp)'); }
      else { c.setAttribute('r', rOuter - w / 2); c.setAttribute('fill', 'none'); c.setAttribute('stroke', 'url(#frostp)'); c.setAttribute('stroke-width', w + 1); }
      c.setAttribute('cx', 50); c.setAttribute('cy', 50);
      svg.append(c);
      bands.push(c);
    }
    const spin = h('div', { class: 'spin cw' }, h('span', {}, '❄️'));
    const frame = h('div', { class: 'frame' }, friend, svg);
    const wrap = h('div', { style: { position: 'relative', zIndex: 3 } }, frame, spin);
    el.append(wrap);

    await ctx.say('Za okienkom sa niekto skrýva! Jazýček krúži okolo zúbkov a čistí okienko.');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    for (let i = 0; i < RINGS; i++) {
      if (i === 3) {
        spin.className = 'spin ccw';
        await ctx.say('Teraz naopak!');
        if (ctx.signal.aborted) return { n: i, ok: i };
      }
      let r = 'yes';
      if (ctx.mode === 'alone') await sleep(3000);
      else r = await ctx.judge();
      if (ctx.signal.aborted || r === 'cancel') return { n: i, ok: i };
      if (r === 'again') { i--; continue; }
      bands[i].style.opacity = 0;
      sfx.sparkle();
      burst(frame, { n: 10, spread: 180, size: 20 });
      await sleep(500);
    }
    spin.remove();
    friend.classList.add('reveal');
    sfx.fanfare();
    await ctx.say(`Ahoj! To je ${NAMES[who] || 'kamarát'}!`);
    if (ctx.signal.aborted) return { n: RINGS, ok: RINGS };
    await ctx.reward(frame, 3);
    return { n: RINGS, ok: RINGS };
  },
};
