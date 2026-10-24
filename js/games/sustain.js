// Speaking, step 2 for s/z/š/ž: progress grows only while the sound is on (mic or hold pad).
import { h, css, sleep, burst, sfx, root, friendEl, soundInput, judgeItem, praiser, earButton, dots } from './common.js';
import { soundItem } from '../content.js';
import bursts from './bursts.js';

css('game-sustain', `
.g-sustain .scene{position:absolute;inset:0;z-index:2}
.g-sustain .cliff{position:absolute;bottom:0;width:22%;height:42%;background:linear-gradient(180deg,#fff 0 9%,#cfe6fa 9% 13%,#8db7dd 13%,#5f8fc2)}
.g-sustain .cliff.l{left:0;border-radius:0 28px 0 0}.g-sustain .cliff.r{right:0;border-radius:28px 0 0 0}
.g-sustain .water{position:absolute;left:22%;right:22%;bottom:0;height:24%;background:linear-gradient(180deg,#2c5aa0,#173a78)}
.g-sustain .icebridge{position:absolute;left:21%;bottom:38.5%;height:5%;width:0;border-radius:0 12px 12px 0;
  background:linear-gradient(180deg,#ffffff,#bfe6ff 60%,#8ccbf2);box-shadow:0 0 18px #dff4ff}
.g-sustain .caster{position:absolute;left:3%;bottom:41%;width:min(20vmin,150px);height:min(20vmin,150px)}
.g-sustain .goal{position:absolute;right:4%;bottom:41%;font-size:min(12vmin,80px)}
.g-sustain .flyer{position:absolute;width:min(18vmin,130px);height:min(18vmin,130px);transform:translate(-50%,-50%)}
.g-sustain .flyer.on .g-art,.g-sustain .flyer.on .g-emoji{animation:sus-buzz .25s linear infinite}
@keyframes sus-buzz{0%,100%{transform:translateY(0)}50%{transform:translateY(-6%)}}
.g-sustain .trail{position:absolute;height:6px;border-radius:3px;background:linear-gradient(90deg,transparent,#fff);opacity:.8}
.g-sustain svg.hill{position:absolute;inset:0;width:100%;height:100%}
.g-sustain .slider{position:absolute;width:min(20vmin,150px);height:min(20vmin,150px);transform:translate(-50%,-85%)}
.g-sustain .slider .sl{position:absolute;bottom:-4%;left:10%;font-size:min(9vmin,60px)}
.g-sustain .ribbon{position:absolute;left:4%;top:12%;height:30%;width:0;border-radius:40px;filter:blur(2px);opacity:.9;
  background:linear-gradient(90deg,#7fffd4,#7cc4f2,#b49af0,#f28bb3);-webkit-mask:radial-gradient(ellipse at 50% 100%,#000 50%,transparent 72%);
  mask:radial-gradient(ellipse at 50% 100%,#000 50%,transparent 72%);animation:sus-wave 2.4s ease-in-out infinite}
@keyframes sus-wave{0%,100%{transform:skewX(-8deg) translateY(0)}50%{transform:skewX(8deg) translateY(4%)}}
.g-sustain .aurora{position:absolute;left:50%;bottom:24%;width:min(30vmin,220px);height:min(30vmin,220px);transform:translateX(-50%)}
.g-sustain .bar{position:absolute;left:18%;right:18%;top:44px;height:16px;border-radius:8px;background:rgba(255,255,255,.35);overflow:hidden;z-index:6}
.g-sustain .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#bfe9ff,#fff,#ffe9a8);border-radius:8px}
.g-sustain .done{animation:g-sparkle .8s ease-in-out 3}
`);

const INTRO = {
  s: 'Mrazivé kúzlo stavia ľadový most. Kým robíš sss, most rastie.',
  z: 'Ľadová včielka letí cez oblohu. Kým bzučíš zzz, včielka letí.',
  š: 'Snehuliak sa sánkuje dolu kopcom. Kým robíš ššš, sánky idú.',
  ž: 'Polárna žiara sa rozlieva po oblohe. Kým robíš žžž, žiara rastie.',
};

function scene(sound) {
  const sc = h('div', { class: 'scene' });
  if (sound === 's') {
    const bridge = h('div', { class: 'icebridge' });
    sc.append(h('div', { class: 'water' }), h('div', { class: 'cliff l' }), h('div', { class: 'cliff r' }), bridge,
      h('div', { class: 'caster' }, friendEl('frost')), h('div', { class: 'goal' }, '🏰'));
    return { el: sc, set: (p) => { bridge.style.width = `calc(${p * 58}% + 1%)`; }, hero: bridge, on() {} };
  }
  if (sound === 'z') {
    const bee = h('div', { class: 'flyer' }, friendEl('bee'));
    const trail = h('div', { class: 'trail' });
    sc.append(trail, bee, h('div', { class: 'goal', style: { bottom: '30%' } }, '🌸'));
    return {
      el: sc, hero: bee,
      set: (p) => { const x = 8 + p * 78, y = 45 - Math.sin(p * Math.PI * 3) * 8; bee.style.left = x + '%'; bee.style.top = y + '%'; trail.style.left = '8%'; trail.style.top = '45%'; trail.style.width = p * 78 + '%'; },
      on: (a) => bee.classList.toggle('on', a),
    };
  }
  if (sound === 'š') {
    sc.insertAdjacentHTML('beforeend', `<svg class="hill" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d="M0 22 C30 26 60 70 100 84 L100 100 L0 100 Z" fill="#f4fbff"/><path d="M0 22 C30 26 60 70 100 84" fill="none" stroke="#b9dcf5" stroke-width=".8"/></svg>`);
    const man = h('div', { class: 'slider' }, friendEl('snowman'), h('span', { class: 'sl' }, '🛷'));
    sc.append(man);
    // point on the curve (approximate bezier)
    const pt = (t) => {
      const P = [[0, 22], [30, 26], [60, 70], [100, 84]];
      const m = 1 - t;
      return [0, 1].map((k) => m * m * m * P[0][k] + 3 * m * m * t * P[1][k] + 3 * m * t * t * P[2][k] + t * t * t * P[3][k]);
    };
    return { el: sc, hero: man, set: (p) => { const [x, y] = pt(0.05 + p * 0.85); man.style.left = x + '%'; man.style.top = y + '%'; }, on() {} };
  }
  // ž
  const ribbon = h('div', { class: 'ribbon' });
  sc.append(ribbon, h('div', { class: 'aurora' }, friendEl('aurora')));
  return { el: sc, hero: ribbon, set: (p) => { ribbon.style.width = p * 92 + '%'; }, on() {} };
}

export default {
  id: 'sustain', kind: 'speak', title: 'Dlhé kúzlo',
  async play(ctx) {
    if (!['s', 'z', 'š', 'ž'].includes(ctx.sound)) return bursts.play(ctx);
    const el = root(ctx, 'g-sustain', { floor: ctx.sound === 'z' || ctx.sound === 'ž' });
    const sc = scene(ctx.sound);
    const fill = h('i');
    el.append(sc.el, h('div', { class: 'bar' }, fill));
    const items = ctx.items?.length ? ctx.items : [soundItem(ctx.sound)];
    const trials = ctx.trials || 6;
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = items[0];
    earButton(el, () => ctx.model(item));

    let listening = false, ms = 0, target = 1500, last = performance.now(), reached = false, goalHit = null;
    const reset = () => { ms = 0; reached = false; sc.set(0); fill.style.width = '0%'; sc.hero.classList.remove('done'); };
    const input = await soundInput(ctx);
    input.on((ev) => {
      const now = performance.now(), dt = now - last; last = now;
      sc.on(listening && ev.active);
      if (!listening || !ev.active || reached) return;
      ms += dt;
      const p = Math.min(1, ms / target);
      sc.set(p);
      fill.style.width = p * 100 + '%';
      if (p >= 1) { reached = true; sfx.chime(); sc.hero.classList.add('done'); burst(sc.hero, { n: 10 }); goalHit?.(); }
    });
    const present = async () => {
      listening = false; reset();
      await ctx.model(item);
      listening = true; last = performance.now();
      if (ctx.mode === 'alone') await Promise.race([new Promise((r) => { goalHit = r; }), sleep(12000)]);
      goalHit = null;
    };

    let ok = 0, n = 0;
    try {
      for (let t = 0; t < trials; t++) {
        item = items[t % items.length];
        target = 1500 + (trials > 1 ? (1500 * t) / (trials - 1) : 0);
        if (t === 0) { await ctx.say(INTRO[ctx.sound]); if (ctx.signal.aborted) break; }
        await present();
        if (ctx.signal.aborted) break;
        const res = await judgeItem(ctx, item, {
          onYes: async () => { listening = false; ok++; if (!reached) { sc.set(1); burst(sc.hero, { n: 10 }); } await praise(); await ctx.reward(sc.hero, 1); },
          onAgain: async () => { listening = false; },
          replay: present,
        });
        if (res === 'cancel') break;
        n++;
        prog.set(t + 1);
        await sleep(400);
      }
    } finally {
      input.stop();
    }
    return { n, ok };
  },
};
