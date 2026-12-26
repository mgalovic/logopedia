// Listening: where is the sound in the word – start, middle or end of the sled track?
import { h, css, tap, sleep, burst, sfx, root, waitTap, dots, earButton, art, pic } from './common.js';
import { WORDS, soundItem } from '../content.js';
import { shuffle } from '../ui.js';
import { state } from '../state.js';

css('game-position', `
.g-position .wcard{position:absolute;top:8%;left:calc(50% - min(13vmin,90px));z-index:5;width:min(26vmin,180px);height:min(26vmin,180px);
  border-radius:26px;border:5px solid #fff;background:linear-gradient(160deg,#fff,#dff2ff);box-shadow:0 10px 26px rgba(0,30,80,.35);
  display:flex;align-items:center;justify-content:center;font-size:min(16vmin,110px)}
.g-position .track{position:absolute;left:3%;right:3%;bottom:calc(14% + 50px);height:30%;z-index:3;display:flex;align-items:flex-end;justify-content:space-between}
.g-position .lane{position:absolute;left:4%;right:4%;bottom:calc(12% + 50px);height:10px;border-radius:5px;z-index:2;
  background:repeating-linear-gradient(90deg,#9cc8ec 0 20px,transparent 20px 34px)}
.g-position .mound{position:relative;width:min(28vmin,200px);height:min(18vmin,130px);min-width:100px;min-height:90px;cursor:pointer;
  border-radius:50% 50% 12px 12px/80% 80% 12px 12px;background:radial-gradient(ellipse at 50% 20%,#fff,#e2f2ff 60%,#b5d8f4);
  box-shadow:0 8px 20px rgba(0,30,80,.3);display:flex;align-items:center;justify-content:center;font-size:min(9vmin,60px);transition:transform .2s}
.g-position .mound.pressed{transform:scale(.94)}
.g-position .mound.right{box-shadow:0 0 0 8px #ffe27a,0 0 40px 10px #fff6c4}
.g-position .sled{position:absolute;bottom:calc(14% + 50px + min(18vmin,130px));z-index:6;font-size:min(12vmin,80px);transition:left .7s cubic-bezier(.3,1.2,.5,1)}
.g-position .castle{position:absolute;right:0;bottom:calc(30% + 50px);width:min(20vmin,140px);height:min(14vmin,100px);z-index:2;opacity:.9}
`);

const ROUNDS = 6;

export default {
  id: 'position', kind: 'listen', title: 'Kde sa skrýva vločka?',
  async play(ctx) {
    const words = (WORDS[ctx.sound] || []).filter((w) => !w.cluster); // tr-, dr-: neither clearly start nor middle
    const avail = new Set(words.map((w) => w.pos));
    let allowed = (ctx.step < 4 ? ['i', 'f'] : ['i', 'm', 'f']).filter((p) => avail.has(p));
    if (allowed.length < 2) allowed = ['i', 'm', 'f'].filter((p) => avail.has(p));
    let pool = shuffle(words.filter((w) => allowed.includes(w.pos)));
    if (!pool.length) return { n: 0, ok: 0 };
    // balance positions: interleave by position
    const byPos = Object.fromEntries(allowed.map((p) => [p, pool.filter((w) => w.pos === p)]));
    const seq = [];
    for (let i = 0; seq.length < ROUNDS && i < 50; i++) {
      const p = allowed[i % allowed.length];
      if (byPos[p].length) seq.push(byPos[p][(i / allowed.length | 0) % byPos[p].length]);
    }
    pool = seq.length ? shuffle(seq) : pool;

    const el = root(ctx, 'g-position');
    el.append(h('div', { class: 'castle' }, pic(() => art.palace(Math.min(state.palace || 0, 14)), '🏰')), h('div', { class: 'lane' }));
    const card = h('div', { class: 'wcard' });
    const POS = ['i', 'm', 'f'];
    const mounds = POS.map((p) => h('button', { class: 'mound', 'aria-label': p, style: { visibility: allowed.includes(p) ? 'visible' : 'hidden' } }, ''));
    const track = h('div', { class: 'track' }, ...mounds);
    const sled = h('div', { class: 'sled', style: { left: '0%' } }, '🛷');
    el.append(card, track, sled);
    const prog = dots(el, ROUNDS);
    let choice = null, current = null;
    mounds.forEach((m, i) => tap(m, () => choice?.(i), { sound: false }));
    earButton(el, () => current && ctx.model(current));

    await ctx.say('Kde sa skrýva tento zvuk?');
    await ctx.model(soundItem(ctx.sound));
    if (ctx.signal.aborted) return { n: 0, ok: 0 };
    await ctx.say(allowed.length === 3 ? 'Na začiatku, v strede, alebo na konci slova?' : allowed.includes('f') ? 'Na začiatku, alebo na konci slova?' : 'Na začiatku, alebo v strede slova?');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    let ok = 0;
    for (let r = 0; r < ROUNDS; r++) {
      current = pool[r % pool.length];
      mounds.forEach((m) => { m.classList.remove('right'); m.textContent = ''; });
      sled.style.left = '0%';
      card.textContent = current.emoji;
      card.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      sfx.pop();
      await ctx.model(current);
      if (ctx.signal.aborted) return { n: r, ok };
      const target = POS.indexOf(current.pos);
      for (let attempt = 0; attempt < 2; attempt++) {
        const i = await waitTap(ctx, (res) => { choice = res; });
        choice = null;
        if (i == null) return { n: r, ok };
        const good = i === target;
        if (attempt === 0) { ctx.listen(current, good); if (good) ok++; }
        if (good || attempt === 1) {
          const m = mounds[target];
          m.classList.add('right');
          m.textContent = '❄️';
          const mr = m.getBoundingClientRect(), er = el.getBoundingClientRect();
          sled.style.left = ((mr.left + mr.width / 2 - er.left) / er.width * 100 - 4) + '%';
          burst(m, { n: 10, spread: 90 });
          if (good) { sfx.sparkle(); if (attempt === 0) await ctx.reward(m, 1); }
          else { await ctx.say('Zvuk sa skrýva tu.'); await ctx.model(current); }
          break;
        }
        mounds[i].classList.add('g-wobble');
        setTimeout(() => mounds[i].classList.remove('g-wobble'), 900);
        await ctx.say('Počúvaj ešte raz.');
        if (ctx.signal.aborted) return { n: r, ok };
        await ctx.model(current);
        if (ctx.signal.aborted) return { n: r, ok };
      }
      if (ctx.signal.aborted) return { n: r + 1, ok };
      prog.set(r + 1);
      await sleep(600);
    }
    return { n: ROUNDS, ok };
  },
};
