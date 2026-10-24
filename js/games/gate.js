// Warm-up: tongue stays glued up while the mouth opens slowly – the palace gate rises while the adult holds.
import { h, css, sleep, burst, sfx, art, pic, root, adultNote } from './common.js';
import { hold } from '../ui.js';

css('game-gate', `
.g-gate .arch{position:relative;width:min(56vmin,400px);height:min(66vmin,480px);z-index:3;margin-bottom:6%;
  border-radius:50% 50% 0 0/38% 38% 0 0;background:linear-gradient(180deg,#e9f7ff,#b7dcf6);padding:5%;
  box-shadow:0 14px 40px rgba(0,30,80,.45)}
.g-gate .door{position:relative;width:100%;height:100%;border-radius:50% 50% 0 0/38% 38% 0 0;overflow:hidden;
  background:radial-gradient(circle at 50% 60%,#fff6d8,#ffd98a 45%,#c48a3a)}
.g-gate .princess{position:absolute;left:15%;right:15%;bottom:0;height:88%}
.g-gate .panel{position:absolute;inset:0;z-index:2;will-change:transform;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.0) 0 14%,rgba(255,255,255,.85) 14% 18%),
    repeating-linear-gradient(180deg,rgba(255,255,255,.0) 0 14%,rgba(255,255,255,.85) 14% 17%),
    linear-gradient(180deg,#7fb6e6,#4f7fc0)}
.g-gate .panel::after{content:'❄';position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:min(16vmin,110px);color:#fff;opacity:.9}
.g-gate .holdbtn{position:absolute;left:4%;top:calc(50% - min(15vmin,70px));z-index:20}
.g-gate .ring{position:absolute;inset:-10px;border-radius:50%;pointer-events:none;
  background:conic-gradient(#ffd75e var(--p,0%),transparent 0);-webkit-mask:radial-gradient(circle,transparent 62%,#000 63%);mask:radial-gradient(circle,transparent 62%,#000 63%)}
`);

const ROUNDS = 3, OPEN_MS = 4000, CLOSE_MS = 6000;

export default {
  id: 'gate', kind: 'warmup', title: 'Brána sa otvára',
  async play(ctx) {
    const el = root(ctx, 'g-gate');
    const princess = h('div', { class: 'princess' }, pic(() => art.princess({ pose: 'stand' }), '👸'));
    const panel = h('div', { class: 'panel' });
    const door = h('div', { class: 'door' }, princess, panel);
    const arch = h('div', { class: 'arch' }, door);
    const ring = h('div', { class: 'ring' });
    const btn = h('button', { class: 'g-big holdbtn', 'aria-label': 'Drž bránu' }, '🗝️', ring);
    el.append(arch, btn);
    adultNote(el, 'Dospelák drží tlačidlo, kým je jazýček prilepený hore.');

    let holding = false;
    hold(btn, { onStart: () => { holding = true; }, onRelease: () => { holding = false; } });

    await ctx.say('Prilep jazýček hore na podnebie a pomaly otváraj ústa. Kým je jazýček hore, brána sa otvára.');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    for (let r = 0; r < ROUNDS; r++) {
      let p = 0, last = performance.now();
      await new Promise((resolve) => {
        const tick = () => {
          if (ctx.signal.aborted) return resolve();
          const now = performance.now(), dt = now - last; last = now;
          p = holding ? Math.min(1, p + dt / OPEN_MS) : Math.max(0, p - dt / CLOSE_MS);
          panel.style.transform = `translateY(${-p * 100}%)`;
          ring.style.setProperty('--p', p * 100 + '%');
          if (p >= 1) return resolve();
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      if (ctx.signal.aborted) return { n: r, ok: r };
      sfx.chime();
      burst(door, { n: 14 });
      await sleep(1000);
      if (r < ROUNDS - 1) {
        // close again for the next round
        sfx.whoosh();
        panel.animate([{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
        await sleep(750);
        panel.getAnimations().forEach((a) => a.cancel());
        panel.style.transform = 'translateY(0)';
        await ctx.say('Ešte raz!');
        if (ctx.signal.aborted) return { n: r + 1, ok: r + 1 };
      }
    }
    princess.replaceChildren(pic(() => art.princess({ pose: 'wave' }), '👸'));
    sfx.magic();
    await ctx.say('Ahoj! Ďakujem, že si mi otvorila bránu!');
    if (ctx.signal.aborted) return { n: ROUNDS, ok: ROUNDS };
    await ctx.reward(door, 3);
    return { n: ROUNDS, ok: ROUNDS };
  },
};
