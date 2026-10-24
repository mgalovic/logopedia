// Warm-up "mostík": the adult holds the button while the child holds the tongue bridge; the reindeer crosses.
import { h, css, sleep, burst, sfx, friendEl, root, adultNote } from './common.js';
import { hold } from '../ui.js';

css('game-bridgehold', `
.g-bridgehold .cliff{position:absolute;bottom:0;width:20%;height:44%;z-index:2;
  background:linear-gradient(180deg,#ffffff 0 10%,#cfe6fa 10% 14%,#8db7dd 14%,#5f8fc2 100%)}
.g-bridgehold .cliff.l{left:0;border-radius:0 30px 0 0}.g-bridgehold .cliff.r{right:0;border-radius:30px 0 0 0}
.g-bridgehold .gap{position:absolute;left:20%;right:20%;bottom:0;height:30%;z-index:1;
  background:linear-gradient(180deg,#2a4a86,#16285a)}
.g-bridgehold svg.bridge{position:absolute;left:18%;width:64%;bottom:40%;height:14%;z-index:3;overflow:visible}
.g-bridgehold .deer{position:absolute;width:min(22vmin,160px);height:min(22vmin,160px);z-index:6;transform:translate(-50%,0)}
.g-bridgehold .deer.walk .g-art,.g-bridgehold .deer.walk .g-emoji{animation:bh-walk .35s ease-in-out infinite}
@keyframes bh-walk{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6%) rotate(2deg)}}
.g-bridgehold .holdbtn{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);z-index:20}
.g-bridgehold .holdbtn.pressed{transform:translateX(-50%) scale(.93)}
.g-bridgehold .ring{position:absolute;inset:-10px;border-radius:50%;pointer-events:none;
  background:conic-gradient(#ffd75e var(--p,0%),transparent 0);-webkit-mask:radial-gradient(circle,transparent 62%,#000 63%);mask:radial-gradient(circle,transparent 62%,#000 63%)}
`);

const CROSSINGS = [3000, 5000, 7000];

export default {
  id: 'bridgehold', kind: 'warmup', title: 'Ľadový mostík',
  async play(ctx) {
    const el = root(ctx, 'g-bridgehold', { floor: false });
    el.append(h('div', { class: 'gap' }), h('div', { class: 'cliff l' }), h('div', { class: 'cliff r' }));
    el.insertAdjacentHTML('beforeend', `<svg class="bridge" viewBox="0 0 100 20" preserveAspectRatio="none">
      <path d="M0 18 Q50 -6 100 18" fill="none" stroke="#e8f7ff" stroke-width="5" stroke-linecap="round"/>
      <path d="M0 18 Q50 -6 100 18" fill="none" stroke="#9fd3f5" stroke-width="1.5" stroke-dasharray="3 3"/></svg>`);
    const deer = h('div', { class: 'deer' }, friendEl('reindeer'));
    const ring = h('div', { class: 'ring' });
    const btn = h('button', { class: 'g-big holdbtn', 'aria-label': 'Drž mostík' }, '🌉', ring);
    el.append(deer, btn);
    adultNote(el, 'Dospelák drží tlačidlo, kým je mostík hore.');

    // progress p (0..1) -> position on cliffs and arch
    const place = (p) => {
      const x = 8 + p * 84;
      let b = 44;
      if (x > 20 && x < 80) b = 44 + Math.sin(((x - 20) / 60) * Math.PI) * 9;
      deer.style.left = x + '%';
      deer.style.bottom = `calc(${b}% - 2%)`;
    };
    place(0);

    let holding = false;
    hold(btn, { onStart: () => { holding = true; deer.classList.add('walk'); }, onRelease: () => { holding = false; deer.classList.remove('walk'); } });

    await ctx.say('Urob jazýčkom mostík. Stred jazýčka hore na podnebie. Kým držíš mostík, sob ide po moste.');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    for (let c = 0; c < CROSSINGS.length; c++) {
      const T = CROSSINGS[c];
      let p = 0, last = performance.now();
      place(0);
      if (c > 0) { sfx.whoosh(); await ctx.say('A ešte raz, dlhšie!'); }
      await new Promise((resolve) => {
        const tick = () => {
          if (ctx.signal.aborted) return resolve();
          const now = performance.now(), dt = now - last; last = now;
          if (holding) p = Math.min(1, p + dt / T);
          place(p);
          ring.style.setProperty('--p', p * 100 + '%');
          if (p >= 1) return resolve();
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      if (ctx.signal.aborted) return { n: c, ok: c };
      deer.classList.remove('walk');
      sfx.chime();
      burst(deer, { n: 12 });
      await sleep(900);
      if (ctx.signal.aborted) return { n: c + 1, ok: c + 1 };
    }
    sfx.fanfare();
    await ctx.reward(deer, 3);
    return { n: CROSSINGS.length, ok: CROSSINGS.length };
  },
};
