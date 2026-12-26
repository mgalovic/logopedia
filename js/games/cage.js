// Speaking, step 1: the sound with teeth closed. The teeth are the ice wall; the bee flies inside while the sound is on.
import { h, css, sleep, burst, sfx, art, pic, root, friendEl, friendId, soundInput, judgeItem, praiser, earButton, dots } from './common.js';
import { soundItem } from '../content.js';
import { tongueOf } from '../state.js';

css('game-cage', `
.g-cage .mouthbox{position:relative;z-index:3;width:min(86vmin,620px);height:min(57vmin,413px);margin-bottom:4%}
.g-cage .mouth{position:absolute;inset:0;transition:opacity .25s}
.g-cage .bee{position:absolute;left:42%;top:30%;width:min(16vmin,110px);height:min(16vmin,110px);z-index:4;transition:left .3s,top .3s}
.g-cage .bee.fly{animation:cage-fly 1.6s ease-in-out infinite}
@keyframes cage-fly{0%{transform:translate(-60%,10%) rotate(-8deg)}25%{transform:translate(40%,-30%) rotate(6deg)}
  50%{transform:translate(110%,5%) rotate(-4deg)}75%{transform:translate(30%,35%) rotate(8deg)}100%{transform:translate(-60%,10%) rotate(-8deg)}}
.g-cage .bee.hop{animation:cage-hop .35s ease-out}
@keyframes cage-hop{0%{transform:translateY(0)}45%{transform:translateY(-35%) scale(1.1)}100%{transform:translateY(0)}}
.g-cage .cg-meter{position:absolute;left:10%;right:10%;bottom:-7%;height:16px;border-radius:8px;background:rgba(255,255,255,.35);overflow:hidden;z-index:5}
.g-cage .cg-meter i{display:block;height:100%;width:0;border-radius:8px;background:linear-gradient(90deg,#bfe9ff,#fff,#ffe9a8);transition:width .1s}
.g-cage .counts{position:absolute;left:50%;bottom:-11%;transform:translateX(-50%);display:flex;gap:14px;z-index:5;font-size:min(7vmin,44px)}
.g-cage .counts span{opacity:.3;transition:opacity .2s, transform .2s}
.g-cage .counts span.on{opacity:1;transform:scale(1.2)}
`);

const BURST = ['t', 'ť', 'c', 'č'];
const GOAL_MS = 1500, GOAL_ONSETS = 3;

export default {
  id: 'cage', kind: 'speak', title: 'Včielka v ľadovom zámku',
  async play(ctx) {
    const el = root(ctx, 'g-cage');
    const isBurst = BURST.includes(ctx.sound);
    const down = tongueOf(ctx.sound) === 'down';
    const mouthUp = () => pic(() => art.mouth({ teeth: 'closed', tongue: down ? 'down' : 'up', smile: ['s', 'z', 'c'].includes(ctx.sound) }), '😬', 'mouth');
    const mouthOut = () => pic(() => art.mouth({ teeth: 'open', tongue: 'out' }), '😛', 'mouth');
    let mouth = mouthUp(), mouthIsUp = true;
    const setMouth = (up) => { if (up === mouthIsUp) return; const m = up ? mouthUp() : mouthOut(); mouth.replaceWith(m); mouth = m; mouthIsUp = up; };
    const bee = h('div', { class: 'bee' }, friendEl(friendId(ctx.sound)));
    const fill = h('i');
    const meter = h('div', { class: 'cg-meter' }, fill);
    const counts = h('div', { class: 'counts' }, ...Array.from({ length: GOAL_ONSETS }, () => h('span', {}, '❄️')));
    const box = h('div', { class: 'mouthbox' }, mouth, bee, isBurst ? counts : meter);
    el.append(box);

    const items = ctx.items?.length ? ctx.items : [soundItem(ctx.sound)];
    const trials = ctx.trials || 6;
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = items[0];
    earButton(el, () => ctx.model(item));

    // live feedback (never judges): bee flies while the sound is on / hops on bursts
    let listening = false, activeMs = 0, onsets = 0, last = performance.now(), goalHit = null;
    const reset = () => { activeMs = 0; onsets = 0; fill.style.width = '0%'; counts.querySelectorAll('span').forEach((s) => s.classList.remove('on')); };
    const input = await soundInput(ctx);
    input.on((ev) => {
      const now = performance.now(), dt = now - last; last = now;
      if (!listening) { bee.classList.remove('fly'); return; }
      if (isBurst) {
        if (ev.onset && onsets < GOAL_ONSETS) {
          onsets++;
          counts.children[onsets - 1].classList.add('on');
          bee.classList.remove('hop'); void bee.offsetWidth; bee.classList.add('hop');
          if (onsets >= GOAL_ONSETS) goalHit?.();
        }
      } else {
        bee.classList.toggle('fly', ev.active);
        if (ev.active) {
          activeMs += dt;
          fill.style.width = Math.min(100, (activeMs / GOAL_MS) * 100) + '%';
          if (activeMs >= GOAL_MS) goalHit?.();
        }
      }
    });

    const present = async () => {
      listening = false; reset();
      await ctx.model(item);
      listening = true; last = performance.now();
      // alone mode: wait for the sound itself (max 10 s) before the automatic "yes"
      if (ctx.mode === 'alone') await Promise.race([new Promise((r) => { goalHit = r; }), sleep(10000)]);
      goalHit = null;
    };

    let ok = 0, n = 0, firstAgain = true;
    try {
      for (let t = 0; t < trials; t++) {
        item = items[t % items.length];
        setMouth(true);
        if (t === 0) {
          await ctx.say(down ? 'Zúbky sú ľadová stena. Jazýček sedí dole, za dolnými zúbkami.' : 'Zúbky sú ľadová stena. Jazýček je hore v zámku, za hornými zúbkami.');
          if (ctx.signal.aborted) break;
          await ctx.say(isBurst ? 'Zatvor zúbky a čaruj so mnou.' : 'Zatvor zúbky a čaruj so mnou, dlho.');
          if (ctx.signal.aborted) break;
        }
        await present();
        if (ctx.signal.aborted) break;
        const res = await judgeItem(ctx, item, {
          onYes: async () => {
            listening = false; ok++;
            bee.classList.remove('fly');
            burst(bee, { n: 12 });
            await praise();
            await ctx.reward(bee, 1);
          },
          onAgain: async () => {
            listening = false;
            setMouth(false);
            if (firstAgain) { firstAgain = false; await ctx.say('Jazýček ušiel von na mráz!'); }
          },
          replay: async () => {
            setMouth(true);
            await present();
          },
        });
        if (res === 'cancel') break;
        n++;
        prog.set(t + 1);
        await sleep(350);
      }
    } finally {
      input.stop();
    }
    return { n, ok };
  },
};
