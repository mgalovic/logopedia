// Speaking, step 2 for s/z/š/ž: progress grows only while the sound is on (mic or hold pad).
import { h, css, sleep, burst, sfx, root, friendEl, soundInput, judgeItem, praiser, earButton, dots } from './common.js';
import { soundItem } from '../content.js';
import bursts from './bursts.js';

css('game-sustain', `
.g-sustain .scene{position:absolute;inset:0;z-index:2}
.g-sustain .goal{position:absolute;right:4%;bottom:41%;font-size:min(12vmin,80px)}
.g-sustain .flyer{position:absolute;width:min(18vmin,130px);height:min(18vmin,130px);transform:translate(-50%,-50%)}
.g-sustain .flyer.on .g-art,.g-sustain .flyer.on .g-emoji{animation:sus-buzz .25s linear infinite}
@keyframes sus-buzz{0%,100%{transform:translateY(0)}50%{transform:translateY(-6%)}}
.g-sustain .trail{position:absolute;height:6px;border-radius:3px;background:linear-gradient(90deg,transparent,#fff);opacity:.8}
.g-sustain .flyer.big{width:min(28vmin,210px);height:min(28vmin,210px)}
.g-sustain .goal.low{bottom:27%;font-size:min(18vmin,130px)}
.g-sustain .track{position:absolute;left:3%;right:3%;top:calc(58% + min(13vmin,98px));height:12px;border-radius:6px;
  background:repeating-linear-gradient(90deg,#7a5a48 0 14px,transparent 14px 30px),linear-gradient(180deg,#9fb2d6 0 4px,transparent 4px)}
.g-sustain .track.snow{background:rgba(120,170,220,.35)}
.g-sustain .puff{position:absolute;top:38%;font-size:min(10vmin,70px);opacity:0;transition:opacity .2s}.g-sustain .puff.on{opacity:.9}
.g-sustain .bar{position:absolute;left:18%;right:18%;top:44px;height:16px;border-radius:8px;background:rgba(255,255,255,.35);overflow:hidden;z-index:6}
.g-sustain .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#bfe9ff,#fff,#ffe9a8);border-radius:8px}
.g-sustain .done{animation:g-sparkle .8s ease-in-out 3}
`);

const INTRO = {
  s: 'Hadík Sisko sa plazí do zámku. Kým robíš sss, hadík ide.',
  z: 'Ľadová včielka letí cez oblohu. Kým bzučíš zzz, včielka letí.',
  š: 'Snežný vláčik ide do stanice. Kým robíš ššš, vláčik ide.',
  ž: 'Čmeliak Žužo letí ku kvetinke. Kým robíš žžž, čmeliak letí.',
};

function scene(sound) {
  const sc = h('div', { class: 'scene' });
  if (sound === 's') {
    const snake = h('div', { class: 'flyer big' }, friendEl('snake'));
    sc.append(h('div', { class: 'track snow' }), snake, h('div', { class: 'goal low' }, '🏰'));
    return { el: sc, hero: snake, set: (p) => { snake.style.left = 9 + p * 74 + '%'; snake.style.top = 60 + Math.sin(p * Math.PI * 7) * 4 + '%'; }, on() {} };
  }
  if (sound === 'z' || sound === 'ž') {
    const bee = h('div', { class: `flyer${sound === 'ž' ? ' big' : ''}` }, friendEl(sound === 'z' ? 'bee' : 'bumblebee'));
    const trail = h('div', { class: 'trail' });
    sc.append(trail, bee, h('div', { class: 'goal', style: { bottom: '30%' } }, sound === 'z' ? '🌸' : '🌻'));
    return {
      el: sc, hero: bee,
      set: (p) => { const x = 8 + p * 78, y = 45 - Math.sin(p * Math.PI * 3) * 8; bee.style.left = x + '%'; bee.style.top = y + '%'; trail.style.left = '8%'; trail.style.top = '45%'; trail.style.width = p * 78 + '%'; },
      on: (a) => bee.classList.toggle('on', a),
    };
  }
  // š
  const train = h('div', { class: 'flyer big' }, friendEl('train'));
  const puff = h('div', { class: 'puff' }, '💨');
  sc.append(h('div', { class: 'track' }), puff, train, h('div', { class: 'goal low' }, '🏘️'));
  return {
    el: sc, hero: train,
    set: (p) => { train.style.left = 9 + p * 74 + '%'; train.style.top = '58%'; puff.style.left = p * 74 + '%'; },
    on: (a) => { train.classList.toggle('on', a); puff.classList.toggle('on', a); },
  };
}

export default {
  id: 'sustain', kind: 'speak', title: 'Dlhé kúzlo',
  async play(ctx) {
    if (!['s', 'z', 'š', 'ž'].includes(ctx.sound)) return bursts.play(ctx);
    const el = root(ctx, 'g-sustain', { floor: true });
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
