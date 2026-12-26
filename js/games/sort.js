// Listening: sort words into the house of the right sound (e.g. s vs š). Self-correcting.
import { h, css, tap, sleep, burst, sfx, root, friendEl, friendId, flyEl, waitTap, dots, earButton } from './common.js';
import { SOUNDS, WORDS, soundItem, hasSound } from '../content.js';
import { shuffle } from '../ui.js';

css('game-sort', `
.g-sort .houses{position:absolute;left:0;right:0;bottom:6%;z-index:3;display:flex;justify-content:space-around;align-items:flex-end;padding:0 3%}
.g-sort .house{position:relative;width:min(38vmin,280px);height:min(40vmin,290px);min-width:120px;min-height:130px;cursor:pointer;
  display:flex;flex-direction:column;align-items:center;justify-content:flex-end;transition:transform .2s}
.g-sort .house.pressed{transform:scale(.95)}
.g-sort .house .roof{width:100%;height:32%;clip-path:polygon(50% 0,100% 100%,0 100%);background:linear-gradient(180deg,#ffffff,#d6ecfb)}
.g-sort .house .body{width:84%;height:58%;border-radius:0 0 18px 18px;background:linear-gradient(180deg,#bfe2fa,#8cc3ec);
  display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(0,30,80,.35)}
.g-sort .house.s2 .body{background:linear-gradient(180deg,#dcd0ff,#ab93ec)}
.g-sort .house .who{position:absolute;top:-6%;width:62%;height:62%;z-index:2}
.g-sort .house.glow{filter:drop-shadow(0 0 22px #fff6c4)}
.g-sort .house .count{font-size:min(5vmin,30px);color:#fff;font-weight:700;text-shadow:0 2px 4px rgba(0,30,80,.5)}
.g-sort .wcard{position:absolute;top:12%;left:calc(50% - min(14vmin,95px));z-index:5;width:min(28vmin,190px);height:min(28vmin,190px);
  border-radius:28px;border:5px solid #fff;background:linear-gradient(160deg,#ffffff,#d9f0ff);box-shadow:0 10px 26px rgba(0,30,80,.35);
  display:flex;align-items:center;justify-content:center;font-size:min(17vmin,120px)}
.g-sort .wcard.in{animation:sort-in .45s cubic-bezier(.3,1.5,.5,1)}
@keyframes sort-in{from{transform:scale(.2)}to{transform:scale(1)}}
`);

const ROUNDS = 8;

export default {
  id: 'sort', kind: 'listen', title: 'Kto býva v domčeku?',
  async play(ctx) {
    const a = ctx.sound, b = SOUNDS[a]?.pair || 'š';
    const only = (k, not) => (WORDS[k] || []).filter((w) => !hasSound(w.text, not));
    const pool = shuffle([...only(a, b).map((w) => ({ w, k: a })), ...only(b, a).map((w) => ({ w, k: b }))]);
    if (!pool.length) return { n: 0, ok: 0 };

    const el = root(ctx, 'g-sort');
    const mkHouse = (k, cls) => {
      const count = h('span', { class: 'count' }, '');
      const house = h('button', { class: 'house ' + cls, 'aria-label': SOUNDS[k].friendName },
        h('div', { class: 'who' }, friendEl(friendId(k))), h('div', { class: 'roof' }), h('div', { class: 'body' }, count));
      house.count = count;
      return house;
    };
    // keep a fixed left/right order so the child learns where each sound lives
    const hA = mkHouse(a, 's1'), hB = mkHouse(b, 's2');
    el.append(h('div', { class: 'houses' }, hA, hB));
    const card = h('div', { class: 'wcard', style: { visibility: 'hidden' } });
    el.append(card);
    const prog = dots(el, ROUNDS);
    let choice = null, current = null;
    tap(hA, () => choice?.(a), { sound: false });
    tap(hB, () => choice?.(b), { sound: false });
    earButton(el, () => current && ctx.model(current.w));

    // intro: who lives where
    await ctx.say('Tu býva');
    hA.classList.add('glow'); await ctx.model(soundItem(a)); hA.classList.remove('glow');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };
    await ctx.say('a tu býva');
    hB.classList.add('glow'); await ctx.model(soundItem(b)); hB.classList.remove('glow');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };
    await ctx.say('Počúvaj slovo a ťukni na správny domček.');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    let ok = 0;
    const tally = { [a]: 0, [b]: 0 };
    for (let r = 0; r < ROUNDS; r++) {
      current = pool[r % pool.length];
      card.textContent = current.w.emoji;
      card.style.visibility = 'visible';
      card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
      sfx.pop();
      await ctx.model(current.w);
      if (ctx.signal.aborted) return { n: r, ok };

      for (let attempt = 0; attempt < 2; attempt++) {
        const k = await waitTap(ctx, (res) => { choice = res; });
        choice = null;
        if (!k) return { n: r, ok };
        const good = k === current.k;
        if (attempt === 0) { ctx.listen(current.w, good); if (good) ok++; }
        const target = current.k === a ? hA : hB;
        if (good || attempt === 1) {
          card.style.visibility = 'hidden';
          await flyEl(card, target, current.w.emoji, { size: 90 });
          tally[current.k]++;
          target.count.textContent = '❄'.repeat(Math.min(tally[current.k], 6));
          burst(target, { n: 10, spread: 100 });
          if (good) { sfx.sparkle(); if (attempt === 0) await ctx.reward(target, 1); }
          else { await ctx.say('Toto slovo býva tu.'); }
          break;
        }
        card.classList.add('g-wobble');
        setTimeout(() => card.classList.remove('g-wobble'), 900);
        await ctx.say('Počúvaj ešte raz.');
        if (ctx.signal.aborted) return { n: r, ok };
        await ctx.model(current.w);
        if (ctx.signal.aborted) return { n: r, ok };
      }
      if (ctx.signal.aborted) return { n: r + 1, ok };
      prog.set(r + 1);
      await sleep(300);
    }
    return { n: ROUNDS, ok };
  },
};
