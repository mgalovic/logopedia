// Speaking, step 7: the princess reads a picture book; listen to the sentence and repeat it.
import { h, css, sleep, burst, sfx, art, pic, root, judgeItem, praiser, earButton, dots } from './common.js';
import { SENTENCES } from '../content.js';

css('game-sentences', `
.g-sentences .wrap{position:relative;z-index:3;display:flex;align-items:flex-end;justify-content:center;gap:3%;width:96%;height:78%;margin-bottom:4%}
.g-sentences .princess{width:min(34vmin,240px);height:min(52vmin,360px);flex:none}
.g-sentences .book{position:relative;display:flex;width:min(60vmin,440px);height:min(38vmin,280px);flex:none;margin-bottom:6%;
  filter:drop-shadow(0 12px 22px rgba(0,30,80,.4));perspective:1000px}
.g-sentences .page{flex:1;background:linear-gradient(90deg,#fffaf0,#fff);display:flex;align-items:center;justify-content:center;
  font-size:min(16vmin,110px);border:4px solid #e9d6b0}
.g-sentences .page.l{border-radius:18px 4px 4px 18px;border-right-width:2px}
.g-sentences .page.r{border-radius:4px 18px 18px 4px;border-left-width:2px;transform-origin:0 50%}
.g-sentences .page.r.turn{animation:sen-turn .7s ease-in-out}
@keyframes sen-turn{0%{transform:rotateY(0)}50%{transform:rotateY(-90deg)}100%{transform:rotateY(0)}}
.g-sentences .text{position:absolute;left:50%;transform:translateX(-50%);top:44px;z-index:6;font-size:18px;font-weight:700;color:#24305e;
  background:rgba(255,255,255,.85);padding:3px 12px;border-radius:10px;white-space:nowrap}
@media (orientation:portrait){.g-sentences .wrap{flex-direction:column;align-items:center}.g-sentences .princess{height:min(36vmin,260px);width:min(26vmin,180px)}}
`);

function graphemes(str) {
  try { return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(str)].map((x) => x.segment); }
  catch { return Array.from(str); }
}

export default {
  id: 'sentences', kind: 'speak', title: 'Princeznine vety',
  async play(ctx) {
    const el = root(ctx, 'g-sentences');
    const items = ctx.items?.length ? ctx.items : SENTENCES[ctx.sound];
    const trials = Math.min(ctx.trials || 5, 5);
    const left = h('div', { class: 'page l' }), right = h('div', { class: 'page r' });
    const book = h('div', { class: 'book' }, left, right);
    const text = h('div', { class: 'text' });
    el.append(h('div', { class: 'wrap' }, h('div', { class: 'princess' }, pic(() => art.princess({ pose: 'stand' }), '👸')), book), text);
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = items[0];
    earButton(el, () => ctx.model(item));

    let ok = 0, n = 0;
    for (let t = 0; t < trials; t++) {
      item = items[t % items.length];
      const emojis = graphemes(item.emoji);
      left.textContent = emojis[0] || '';
      right.textContent = emojis[1] || '';
      right.classList.remove('turn'); void right.offsetWidth; right.classList.add('turn');
      text.textContent = item.text;
      sfx.whoosh();
      if (t === 0) { await ctx.say('Princezná číta rozprávku. Počúvaj vetu a zopakuj ju.'); if (ctx.signal.aborted) break; }
      else await sleep(500);
      await ctx.model(item);
      if (ctx.signal.aborted) break;
      const res = await judgeItem(ctx, item, {
        onYes: async () => { ok++; burst(book, { n: 16, emoji: '✨' }); await praise(); await ctx.reward(book, 1); },
        replay: () => ctx.model(item),
      });
      if (res === 'cancel') break;
      n++;
      prog.set(t + 1);
      await sleep(300);
    }
    return { n, ok };
  },
};
