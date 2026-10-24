// Speaking, step 3: snowflakes carry syllables; listen, repeat, and catch the flake in the mitten.
import { h, css, sleep, burst, art, pic, root, judgeItem, praiser, earButton, dots, flyEl } from './common.js';
import { SYLLABLES } from '../content.js';

css('game-syllables', `
.g-syllables .flake{position:absolute;left:50%;top:-30%;width:min(34vmin,240px);height:min(34vmin,240px);z-index:5;transform:translateX(-50%);
  display:flex;flex-direction:column;align-items:center;justify-content:center}
.g-syllables .flake .pic{width:100%;height:100%;animation:syl-spin 8s linear infinite;filter:drop-shadow(0 0 16px rgba(255,255,255,.8))}
@keyframes syl-spin{to{transform:rotate(360deg)}}
.g-syllables .flake .txt{position:absolute;bottom:-14%;font-size:18px;font-weight:700;color:#24305e;background:rgba(255,255,255,.8);
  padding:2px 10px;border-radius:10px}
.g-syllables .flake.drift{animation:syl-drift 1.6s ease-out forwards}
@keyframes syl-drift{from{top:-30%}to{top:22%}}
.g-syllables .flake.wobble{animation:syl-wob .5s ease-in-out 2}
@keyframes syl-wob{0%,100%{margin-left:0}25%{margin-left:-14px}75%{margin-left:14px}}
.g-syllables .mitten{position:absolute;right:5%;top:10px;z-index:4;font-size:min(18vmin,120px);display:flex;flex-direction:column;align-items:center}
.g-syllables .mitten b{font-size:min(5vmin,28px);color:#fff;text-shadow:0 2px 4px rgba(0,30,80,.6)}
`);

export default {
  id: 'syllables', kind: 'speak', title: 'Vločkové slabiky',
  async play(ctx) {
    const el = root(ctx, 'g-syllables');
    const items = ctx.items?.length ? ctx.items : SYLLABLES[ctx.sound];
    const trials = ctx.trials || 8;
    const caught = h('b', {}, '0');
    const mitten = h('div', { class: 'mitten' }, '🧤', caught);
    el.append(mitten);
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = items[0];
    earButton(el, () => ctx.model(item));

    let ok = 0, n = 0;
    for (let t = 0; t < trials; t++) {
      item = items[t % items.length];
      const flake = h('div', { class: 'flake' }, h('div', { class: 'pic' }, pic(() => art.flakeIcon(), '❄️')), h('div', { class: 'txt' }, item.text));
      el.append(flake);
      flake.addEventListener('animationend', (e) => { if (e.animationName === 'syl-drift') flake.style.top = '22%'; });
      flake.classList.add('drift');
      if (t === 0) { await ctx.say('Snehové vločky nesú čarovné slabiky. Počúvaj a zopakuj.'); if (ctx.signal.aborted) break; }
      await sleep(t === 0 ? 300 : 1300);
      if (ctx.signal.aborted) break;
      await ctx.model(item);
      if (ctx.signal.aborted) break;
      const res = await judgeItem(ctx, item, {
        onYes: async () => {
          ok++;
          burst(flake, { n: 10 });
          flake.style.visibility = 'hidden';
          await flyEl(flake, mitten, '❄️', { size: 80 });
          caught.textContent = String(ok);
          await praise();
          await ctx.reward(mitten, 1);
        },
        onAgain: async () => { flake.classList.remove('wobble'); void flake.offsetWidth; flake.classList.add('wobble'); },
        replay: () => ctx.model(item),
      });
      flake.remove();
      if (res === 'cancel') break;
      n++;
      prog.set(t + 1);
    }
    return { n, ok };
  },
};
