// Speaking, steps 4–6: a picture is frozen in an ice block; naming it cracks the ice and the picture goes to the album.
import { h, css, sleep, burst, sfx, art, pic, root, judgeItem, praiser, earButton, dots, flyEl } from './common.js';
import { WORDS } from '../content.js';

css('game-frozen', `
.g-frozen .block{position:relative;z-index:4;width:min(52vmin,380px);height:min(52vmin,380px);margin-bottom:6%}
.g-frozen .block .emo{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:min(28vmin,200px);
  filter:blur(1.5px) saturate(.7);transition:filter .3s, transform .4s cubic-bezier(.3,1.6,.5,1)}
.g-frozen .block .ice{position:absolute;inset:0;transition:opacity .35s, transform .35s}
.g-frozen .block.cracked .ice{opacity:0;transform:scale(1.25)}
.g-frozen .block.cracked .emo{filter:none;transform:scale(1.15)}
.g-frozen .block.in{animation:fz-in .5s cubic-bezier(.3,1.4,.5,1)}
@keyframes fz-in{from{transform:translateX(120%) rotate(12deg)}to{transform:none}}
.g-frozen .block.shiver{animation:fz-shiver .12s linear 4}
@keyframes fz-shiver{0%,100%{transform:translateX(0)}50%{transform:translateX(6px)}}
.g-frozen .fz-album{position:absolute;top:12px;right:14px;z-index:6;font-size:min(13vmin,80px);display:flex;flex-direction:column;align-items:center}
.g-frozen .fz-album b{font-size:min(5vmin,28px);color:#fff;text-shadow:0 2px 4px rgba(0,30,80,.6)}
.g-frozen .word{position:absolute;left:50%;transform:translateX(-50%);top:44px;z-index:6;font-size:18px;font-weight:700;color:#24305e;
  background:rgba(255,255,255,.8);padding:3px 12px;border-radius:10px}
`);

export default {
  id: 'frozen', kind: 'speak', title: 'Zamrznuté obrázky',
  async play(ctx) {
    const el = root(ctx, 'g-frozen');
    const items = ctx.items?.length ? ctx.items : WORDS[ctx.sound];
    const trials = ctx.trials || 8;
    const count = h('b', {}, '0');
    const album = h('div', { class: 'fz-album' }, '📖', count);
    const word = h('div', { class: 'word' });
    el.append(album, word);
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = items[0];
    earButton(el, () => ctx.model(item));

    let ok = 0, n = 0;
    for (let t = 0; t < trials; t++) {
      item = items[t % items.length];
      const emo = h('div', { class: 'emo' }, item.emoji);
      const block = h('div', { class: 'block in' }, emo, h('div', { class: 'ice' }, pic(() => art.iceBlock(), '')));
      el.append(block);
      word.textContent = item.text;
      sfx.whoosh();
      if (t === 0) {
        await ctx.say('Kúzlo zamrazilo obrázky! Povedz, čo je v ľade, a ľad praskne.');
        if (ctx.signal.aborted) break;
      } else await sleep(500);
      if (ctx.modelFirst) { await ctx.model(item); if (ctx.signal.aborted) break; }
      const res = await judgeItem(ctx, item, {
        onYes: async () => {
          ok++;
          sfx.crack();
          block.classList.add('cracked');
          burst(block, { n: 16, emoji: '🧊', size: 28 });
          await sleep(550);
          emo.style.visibility = 'hidden';
          await flyEl(emo, album, item.emoji, { size: 120 });
          count.textContent = String(ok);
          await praise();
          await ctx.reward(album, 1);
        },
        onAgain: async () => { block.classList.remove('in', 'shiver'); void block.offsetWidth; block.classList.add('shiver'); },
        replay: () => ctx.model(item),
      });
      block.remove();
      if (res === 'cancel') break;
      n++;
      prog.set(t + 1);
    }
    return { n, ok };
  },
};
