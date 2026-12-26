// Speaking, steps 1–2 for r: air through the MIDDLE of the mouth, straight at a finger in front of the lips.
// While the child blows / says t-t-t, d-d-d, drrr, a stream runs from the smiling mouth past the finger and melts the ice.
// The microphone only hears that there is sound; whether the air went through the middle is judged by the adult (and the finger).
import { h, css, sleep, burst, sfx, art, pic, root, friendEl, soundInput, judgeItem, praiser, earButton, dots } from './common.js';
import { DRILLS } from '../content.js';

css('game-middle', `
.g-middle .scene{position:relative;z-index:3;width:min(94vw,130vmin,980px);height:min(58vmin,440px);margin-bottom:5%}
.g-middle .mouth{position:absolute;left:0;top:14%;width:40%;height:72%}
.g-middle .finger{position:absolute;left:43%;top:30%;font-size:min(20vmin,150px);line-height:1;transform-origin:50% 100%;z-index:4}
.g-middle .finger.feel{animation:md-feel .18s linear infinite}
@keyframes md-feel{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}
.g-middle .stream{position:absolute;left:24%;top:46%;width:48%;height:9%;border-radius:40px;opacity:0;transition:opacity .15s;z-index:3;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.95) 0 26px,rgba(160,225,255,.75) 26px 52px);background-size:52px 100%;filter:blur(3px)}
.g-middle .stream.on{opacity:.95;animation:md-run .35s linear infinite}
@keyframes md-run{to{background-position:52px 0}}
.g-middle .side{position:absolute;left:19%;width:12%;font-size:min(9vmin,64px);opacity:0;transition:opacity .2s,transform .5s;z-index:4}
.g-middle .side.a{top:0}.g-middle .side.b{bottom:0}
.g-middle .side.on{opacity:.9}.g-middle .side.a.on{transform:translate(-40%,-30%)}.g-middle .side.b.on{transform:translate(-40%,30%)}
.g-middle .ice{position:absolute;right:0;top:12%;width:min(36%,44vmin);aspect-ratio:1}
.g-middle .ice .gem{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:min(20vmin,150px)}
.g-middle .ice .cube{position:absolute;inset:0;transition:opacity .15s}
.g-middle .dragon{position:absolute;left:12%;top:-16%;width:min(20vmin,150px);height:min(20vmin,150px);z-index:2}
.g-middle .txt{position:absolute;left:50%;transform:translateX(-50%);bottom:-12%;z-index:6;font-size:min(6vmin,40px);font-weight:800;color:#24305e;
  background:rgba(255,255,255,.88);padding:2px 20px;border-radius:16px;white-space:nowrap}
.g-middle .txt.hit{animation:bump .2s}
`);

const PRIZES = ['💎', '🦋', '🍭', '🎁', '👑', '⭐', '🧸', '🍓'];
const HOLD_MS = 1200, HITS = 3;

export default {
  id: 'middle', kind: 'speak', title: 'Dráčik fúka stredom',
  async play(ctx) {
    const el = root(ctx, 'g-middle');
    const items = ctx.items?.[0]?.goal ? ctx.items : DRILLS[ctx.sound] || DRILLS.r;
    const trials = ctx.trials || 6;
    const finger = h('div', { class: 'finger' }, '☝️');
    const stream = h('div', { class: 'stream' });
    const sideA = h('div', { class: 'side a' }, '💨'), sideB = h('div', { class: 'side b' }, '💨');
    const gem = h('div', { class: 'gem' });
    const cube = h('div', { class: 'cube' }, pic(() => art.iceBlock(), ''));
    const ice = h('div', { class: 'ice' }, gem, cube);
    const txt = h('div', { class: 'txt' });
    el.append(h('div', { class: 'scene' },
      h('div', { class: 'dragon' }, friendEl('dragon')),
      pic(() => art.mouth({ teeth: 'open', tongue: 'up', smile: true }), '😁', 'mouth'), finger, stream, sideA, sideB, ice, txt));
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = items[0];
    earButton(el, () => ctx.model(item));

    let listening = false, ms = 0, hits = 0, last = performance.now(), reached = false;
    const show = (p) => { cube.style.opacity = String(1 - p * 0.95); };
    const reset = () => { ms = 0; hits = 0; reached = false; show(0); stream.classList.remove('on'); finger.classList.remove('feel'); };
    const input = await soundInput(ctx);
    input.on((ev) => {
      const now = performance.now(), dt = now - last; last = now;
      const on = listening && ev.active;
      stream.classList.toggle('on', on);
      finger.classList.toggle('feel', on);
      if (!listening || reached) return;
      if (ev.active) ms += dt;
      if (ev.onset) { hits++; txt.classList.remove('hit'); void txt.offsetWidth; txt.classList.add('hit'); }
      const p = Math.min(1, item.goal === 'burst' ? Math.max(hits / HITS, ms / (HOLD_MS * 1.5)) : ms / HOLD_MS);
      show(p);
      if (p >= 1) { reached = true; sfx.chime(); burst(ice, { n: 10 }); }
    });
    const present = async () => {
      listening = false; reset();
      await ctx.model(item);
      listening = true; last = performance.now();
    };

    let ok = 0, n = 0, prev = null, firstAgain = true;
    try {
      await ctx.say('Dráčik Trinko fúka stredom. Daj prštek pred pery a široko sa usmej!');
      for (let t = 0; t < trials && !ctx.signal.aborted; t++) {
        item = items[t % items.length];
        gem.textContent = PRIZES[(t + (Math.random() * 3 | 0)) % PRIZES.length];
        txt.textContent = item.text;
        reset();
        if (item !== prev) { prev = item; await ctx.say(item.say); if (ctx.signal.aborted) break; }
        await present();
        if (ctx.signal.aborted) break;
        const res = await judgeItem(ctx, item, {
          onYes: async () => { listening = false; ok++; show(1); burst(ice, { n: 14, emoji: '✨' }); await praise(); await ctx.reward(gem, 1); },
          onAgain: async () => {
            listening = false;
            stream.classList.remove('on');
            sideA.classList.add('on'); sideB.classList.add('on');
            if (firstAgain) { firstAgain = false; await ctx.say('Ups, vzduch ušiel bokom!'); } else await sleep(600);
            sideA.classList.remove('on'); sideB.classList.remove('on');
          },
          replay: present,
        });
        if (res === 'cancel') break;
        n++;
        prog.set(t + 1);
        await sleep(350);
      }
    } finally {
      input.stop();
    }
    return { n, ok };
  },
};
