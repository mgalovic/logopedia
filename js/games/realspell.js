// Listening: two snowflake orbs – one plays the real (correct) sound, one the lisped one. Tap the real spell.
import { h, css, tap, sleep, burst, sfx, art, pic, root, earButton, dots, waitTap } from './common.js';
import { soundItem, WORDS } from '../content.js';
import { hasLispModel } from '../audio.js';
import { shuffle } from '../ui.js';

css('game-realspell', `
.g-realspell .orbs{position:relative;z-index:3;display:flex;gap:min(10vmin,90px);align-items:center;justify-content:center;flex-wrap:wrap}
.g-realspell .orb{width:min(36vmin,260px);height:min(36vmin,260px);min-width:110px;min-height:110px;border-radius:50%;border:6px solid #fff;
  display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .2s, box-shadow .2s;padding:9%}
.g-realspell .orb.a{background:radial-gradient(circle at 35% 30%,#fff,#e4d8ff 50%,#a98be8)}
.g-realspell .orb.b{background:radial-gradient(circle at 35% 30%,#fff,#d4f1ff 50%,#73bdf0)}
.g-realspell .orb.playing{transform:scale(1.12);box-shadow:0 0 0 10px rgba(255,255,255,.5),0 0 40px 10px #fff}
.g-realspell .orb.pressed{transform:scale(.94)}
.g-realspell .orb.right{box-shadow:0 0 0 10px #ffe27a,0 0 50px 14px #fff6c4}
.g-realspell .orb.dim{opacity:.55}
.g-realspell .word{position:absolute;top:9%;left:50%;transform:translateX(-50%);z-index:4;font-size:min(14vmin,90px);
  background:rgba(255,255,255,.85);border-radius:24px;padding:6px 18px;box-shadow:0 6px 18px rgba(0,30,80,.3)}
`);

const ROUNDS = 6;

export default {
  id: 'realspell', kind: 'listen', title: 'Ktoré kúzlo je pravé?',
  async play(ctx) {
    const el = root(ctx, 'g-realspell');
    const orbA = h('button', { class: 'orb a', 'aria-label': 'Kúzlo 1' }, pic(() => art.flakeIcon(), '❄️'));
    const orbB = h('button', { class: 'orb b', 'aria-label': 'Kúzlo 2' }, pic(() => art.flakeIcon(), '❄️'));
    const wordBox = h('div', { class: 'word', style: { display: 'none' } });
    el.append(h('div', { class: 'orbs' }, orbA, orbB), wordBox);
    const prog = dots(el, ROUNDS);

    const base = soundItem(ctx.sound);
    if (!hasLispModel(base)) return { n: 0, ok: 0 };
    const recorded = shuffle((WORDS[ctx.sound] || []).filter((w) => hasLispModel(w)));
    let ok = 0, busy = true, choice = null;
    const pickFrom = (orb) => { if (!busy && choice) choice(orb); };
    tap(orbA, () => pickFrom(orbA), { sound: false });
    tap(orbB, () => pickFrom(orbB), { sound: false });

    let current = null;
    const playBoth = async () => {
      busy = true;
      for (const orb of [orbA, orbB]) {
        orb.classList.add('playing');
        await ctx.model(current.item, { variant: orb === current.real ? 'ok' : 'lisp' });
        orb.classList.remove('playing');
        if (ctx.signal.aborted) return;
        await sleep(350);
      }
      busy = false;
    };
    earButton(el, () => { if (!busy && current) playBoth(); });

    await ctx.say('Ktoré kúzlo je pravé? Počúvaj obe snehové vločky.');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    for (let r = 0; r < ROUNDS; r++) {
      // every other round use a recorded word with a lisped version, if mum recorded any
      const item = r % 2 === 1 && recorded.length ? recorded[(r >> 1) % recorded.length] : base;
      current = { item, real: Math.random() < 0.5 ? orbA : orbB };
      [orbA, orbB].forEach((o) => o.classList.remove('right', 'dim'));
      wordBox.style.display = item.type === 'word' ? '' : 'none';
      wordBox.textContent = item.emoji || '';
      sfx.whoosh();
      await sleep(400);
      await playBoth();
      if (ctx.signal.aborted) return { n: r, ok };
      if (r === 0) { await ctx.say('Ťukni na pravé kúzlo!'); if (ctx.signal.aborted) return { n: r, ok }; }

      let first = true, solved = false;
      for (let attempt = 0; attempt < 2 && !solved; attempt++) {
        const picked = await waitTap(ctx, (res) => { choice = res; busy = false; });
        choice = null; busy = true;
        if (!picked) return { n: r, ok };
        const good = picked === current.real;
        if (first) { ctx.listen(item, good); first = false; if (good) ok++; }
        if (good) {
          solved = true;
          picked.classList.add('right');
          sfx.sparkle();
          burst(picked, { n: 14 });
          if (attempt === 0) await ctx.reward(picked, 1);
          else await ctx.say('Áno, toto je pravé kúzlo!');
        } else if (attempt === 0) {
          picked.classList.add('g-wobble');
          setTimeout(() => picked.classList.remove('g-wobble'), 900);
          await ctx.say('Počúvaj ešte raz.');
          if (ctx.signal.aborted) return { n: r + 1, ok };
          await playBoth();
        } else {
          current.real.classList.add('right');
          (current.real === orbA ? orbB : orbA).classList.add('dim');
          await ctx.say('Toto je pravé kúzlo.');
          if (ctx.signal.aborted) return { n: r + 1, ok };
          current.real.classList.add('playing');
          await ctx.model(item, { variant: 'ok' });
          current.real.classList.remove('playing');
        }
        if (ctx.signal.aborted) return { n: r + 1, ok };
      }
      prog.set(r + 1);
      await sleep(500);
    }
    return { n: ROUNDS, ok };
  },
};
