// Warm-up: tongue pushes into the left/right cheek – the snowman hides a snowball there.
import { h, css, sleep, burst, sfx, friendEl, root } from './common.js';

css('game-snowball', `
.g-snowball .man{position:relative;width:min(62vmin,460px);height:min(62vmin,460px);z-index:3}
.g-snowball .ball{position:absolute;top:34%;width:22%;height:22%;border-radius:50%;z-index:6;
  background:radial-gradient(circle at 35% 30%,#fff 0%,#eef7ff 55%,#bcd9f2 100%);box-shadow:0 6px 14px rgba(0,40,90,.3);
  transition:transform .35s ease, opacity .35s}
.g-snowball .ball.left{left:-24%}.g-snowball .ball.right{right:-24%}
.g-snowball .ball.hidden{opacity:0;transform:scale(.2)}
.g-snowball .arrow{position:absolute;top:38%;font-size:min(10vmin,70px);z-index:7;color:#fff;text-shadow:0 2px 8px rgba(0,40,90,.5);
  animation:sb-nudge .7s ease-in-out infinite}
.g-snowball .arrow.left{left:-2%}.g-snowball .arrow.right{right:-2%}
@keyframes sb-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(var(--dx,10px))}}
.g-snowball .bulge{position:absolute;top:39%;width:14%;height:14%;border-radius:50%;z-index:5;opacity:0;
  background:radial-gradient(circle at 40% 35%,#fff,#e3f1ff 70%,transparent 72%)}
.g-snowball .bulge.left{left:29%}.g-snowball .bulge.right{right:29%}
.g-snowball .bulge.on{animation:sb-bulge .9s ease-out}
@keyframes sb-bulge{0%{opacity:0;transform:scale(.4)}40%{opacity:1;transform:scale(1.25)}100%{opacity:0;transform:scale(1)}}
`);

const MOVES = 6;

export default {
  id: 'snowball', kind: 'warmup', title: 'Snehová guľka v líčku',
  async play(ctx) {
    const el = root(ctx, 'g-snowball');
    const man = h('div', { class: 'man' }, friendEl('snowman'));
    const ball = h('div', { class: 'ball left hidden' });
    const arrow = h('div', { class: 'arrow left' }, '➜');
    const bulgeL = h('div', { class: 'bulge left' }), bulgeR = h('div', { class: 'bulge right' });
    man.append(bulgeL, bulgeR, ball, arrow);
    el.append(man);

    await ctx.say('Snehuliak sa chce guľovať! Zatlač jazýčkom guľku do líčka, tam kam ukazuje šípka.');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    let side = Math.random() < 0.5 ? 'left' : 'right';
    for (let i = 0; i < MOVES; i++) {
      // alternate mostly, sometimes repeat a side so it stays a listening/looking task
      if (i > 0) side = Math.random() < 0.75 ? (side === 'left' ? 'right' : 'left') : side;
      ball.className = `ball ${side}`;
      arrow.className = `arrow ${side}`;
      arrow.textContent = side === 'left' ? '⬅' : '➜';
      arrow.style.setProperty('--dx', side === 'left' ? '-12px' : '12px');
      sfx.pop();
      if (i === 1) { await ctx.say('A teraz sem!'); if (ctx.signal.aborted) return { n: i, ok: i }; }

      let r = 'yes';
      if (ctx.mode === 'alone') await sleep(2500);
      else r = await ctx.judge();
      if (ctx.signal.aborted || r === 'cancel') return { n: i, ok: i };
      if (r === 'again') { i--; await sleep(300); continue; }

      const bulge = side === 'left' ? bulgeL : bulgeR;
      bulge.classList.remove('on'); void bulge.offsetWidth; bulge.classList.add('on');
      ball.classList.add('hidden');
      sfx.pop();
      burst(bulge, { n: 8, emoji: '❄️', spread: 80, size: 20 });
      await sleep(700);
    }
    sfx.fanfare();
    await ctx.reward(man, 3);
    return { n: MOVES, ok: MOVES };
  },
};
