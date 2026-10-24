// Speaking, step 8: a winter village with hidden things – tap one and name it (no model first).
import { h, css, tap, burst, sfx, root, judgeItem, praiser, earButton, dots, waitTap, sleep } from './common.js';
import { WORDS } from '../content.js';
import { shuffle } from '../ui.js';

css('game-village', `
.g-village .houses{position:absolute;left:0;right:0;bottom:16%;height:34%;z-index:2;display:flex;justify-content:space-around;align-items:flex-end;opacity:.95}
.g-village .house{position:relative;width:16%;height:70%}
.g-village .house::before{content:'';position:absolute;left:-8%;right:-8%;top:0;height:42%;clip-path:polygon(50% 0,100% 100%,0 100%);background:#fff}
.g-village .house::after{content:'';position:absolute;left:0;right:0;bottom:0;height:60%;border-radius:0 0 8px 8px;
  background:radial-gradient(circle at 50% 45%,#ffe9a8 0 12%,transparent 13%),linear-gradient(180deg,#c98f6b,#9a6447)}
.g-village .house:nth-child(2n)::after{background:radial-gradient(circle at 50% 45%,#ffe9a8 0 12%,transparent 13%),linear-gradient(180deg,#8fb4d9,#5f86b5)}
.g-village .thing{position:absolute;z-index:5;width:min(17vmin,120px);height:min(17vmin,120px);min-width:90px;min-height:90px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;font-size:min(11vmin,76px);cursor:pointer;background:rgba(255,255,255,.35);
  border:3px solid rgba(255,255,255,.6);transition:transform .2s, box-shadow .2s;transform:translate(-50%,-50%)}
.g-village .thing.pressed{transform:translate(-50%,-50%) scale(.92)}
.g-village .thing.sel{transform:translate(-50%,-50%) scale(1.25);box-shadow:0 0 0 8px #fff6c4,0 0 40px 12px #fff}
.g-village .thing.star::after{content:'⭐';position:absolute;right:-12%;top:-12%;font-size:.5em}
.g-village .thing.dim{opacity:.6}
.g-village .word{position:absolute;left:50%;transform:translateX(-50%);top:44px;z-index:6;font-size:18px;font-weight:700;color:#24305e;
  background:rgba(255,255,255,.85);padding:3px 12px;border-radius:10px}
`);

// spread positions (percent) that avoid the top dots and bottom-corner buttons
const SPOTS = [[18, 30], [42, 24], [66, 30], [86, 22], [12, 58], [36, 54], [60, 60], [84, 56]];

export default {
  id: 'village', kind: 'speak', title: 'Snežná dedinka',
  async play(ctx) {
    const el = root(ctx, 'g-village');
    el.append(h('div', { class: 'houses' }, ...Array.from({ length: 5 }, () => h('div', { class: 'house' }))));
    const words = shuffle(ctx.items?.length ? ctx.items : WORDS[ctx.sound]).slice(0, SPOTS.length);
    const trials = Math.min(ctx.trials || 10, 12);
    const word = h('div', { class: 'word' });
    el.append(word);
    let choice = null, current = null;
    const elOf = new Map();
    const things = words.map((w, i) => {
      const t = h('button', { class: 'thing', style: { left: SPOTS[i][0] + '%', top: SPOTS[i][1] + '%' }, 'aria-label': w.text }, w.emoji);
      tap(t, () => choice?.(w), { sound: false });
      el.append(t);
      elOf.set(w, t);
      return t;
    });
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    earButton(el, () => current && ctx.model(current));

    await ctx.say('Toto je snežná dedinka. Ťukni na obrázok a povedz, čo to je.');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    const stars = new Set();
    let ok = 0, n = 0;
    while (n < trials && stars.size < words.length) {
      const w = await waitTap(ctx, (res) => { choice = res; });
      choice = null;
      if (!w) break;
      current = w;
      things.forEach((t) => t.classList.toggle('dim', t !== elOf.get(w)));
      elOf.get(w).classList.add('sel');
      word.textContent = w.text;
      sfx.pop();
      const res = await judgeItem(ctx, w, {
        onYes: async () => { ok++; stars.add(w); elOf.get(w).classList.add('star'); burst(elOf.get(w), { n: 12, emoji: '⭐' }); await praise(); await ctx.reward(elOf.get(w), 1); },
        replay: () => ctx.model(w),
      });
      elOf.get(w).classList.remove('sel');
      things.forEach((t) => t.classList.remove('dim'));
      word.textContent = '';
      current = null;
      if (res === 'cancel') break;
      n++;
      prog.set(n);
      await sleep(200);
    }
    return { n, ok };
  },
};
