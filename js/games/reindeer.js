// Warm-up: tongue clicks ("klop-klop") move the reindeer and sleigh to the palace.
import { h, css, tap, sleep, burst, sfx, art, pic, friendEl, root } from './common.js';
import { state } from '../state.js';

css('game-reindeer', `
.g-reindeer .track{position:absolute;left:4%;right:4%;bottom:20%;height:6px;border-radius:3px;z-index:2;
  background:repeating-linear-gradient(90deg,rgba(150,190,230,.7) 0 18px,transparent 18px 30px)}
.g-reindeer .deer{position:absolute;bottom:19%;width:min(26vmin,190px);height:min(26vmin,190px);z-index:5;
  transition:left .35s cubic-bezier(.3,1.4,.5,1);display:flex;align-items:flex-end}
.g-reindeer .deer .sleigh{position:absolute;right:88%;bottom:2%;font-size:min(13vmin,90px);transform:scaleX(-1)}
.g-reindeer .deer.hop{animation:rd-hop .3s ease-out}
@keyframes rd-hop{0%{transform:translateY(0)}40%{transform:translateY(-14%)}100%{transform:translateY(0)}}
.g-reindeer .palace{position:absolute;right:1%;bottom:17%;width:min(42vmin,330px);height:min(28vmin,220px);z-index:3}
.g-reindeer .print{position:absolute;bottom:17.5%;width:16px;height:10px;border-radius:50%;background:rgba(90,130,180,.45);z-index:2}
.g-reindeer .hoof{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);z-index:20}
.g-reindeer .hoof.pressed{transform:translateX(-50%) scale(.92)}
`);

const STEPS = 12;

export default {
  id: 'reindeer', kind: 'warmup', title: 'Sob Klopko',
  async play(ctx) {
    const el = root(ctx, 'g-reindeer');
    const track = h('div', { class: 'track' });
    const palace = h('div', { class: 'palace' }, pic(() => art.palace(Math.min(state.palace || 0, 14)), '🏰'));
    const deer = h('div', { class: 'deer', style: { left: '12%' } }, h('span', { class: 'sleigh' }, '🛷'), friendEl('reindeer'));
    deer.querySelector('.g-art,.g-emoji').style.position = 'relative';
    const hoof = h('button', { class: 'g-big hoof', 'aria-label': 'Klop' }, '🐾');
    el.append(track, palace, deer, hoof);

    let pos = 0, busy = false, done = false, finish;
    const finished = new Promise((r) => { finish = r; });
    const stepFwd = () => {
      if (done || busy || ctx.signal.aborted) return;
      busy = true;
      sfx.klop();
      const old = parseFloat(deer.style.left);
      el.append(h('div', { class: 'print', style: { left: `calc(${old}% + 6vmin)` } }));
      pos++;
      deer.style.left = (12 + (pos / STEPS) * 50) + '%';
      deer.classList.remove('hop'); void deer.offsetWidth; deer.classList.add('hop');
      setTimeout(() => { busy = false; }, 260);
      if (pos >= STEPS) { done = true; setTimeout(finish, 450); }
    };

    await ctx.say('Sob Klopko ťahá sánky do zámku. Klopkaj jazýčkom, klop, klop!');
    if (ctx.signal.aborted) return { n: 0, ok: 0 };
    // short demo: three klops while the reindeer bobs in place
    for (let i = 0; i < 3; i++) {
      sfx.klop();
      deer.classList.remove('hop'); void deer.offsetWidth; deer.classList.add('hop');
      await sleep(420);
    }
    if (ctx.signal.aborted) return { n: 0, ok: 0 };

    tap(hoof, stepFwd, { sound: false });
    const live = await ctx.mic.start();
    const unsub = live ? ctx.mic.subscribe((ev) => { if (ev.onset) stepFwd(); }) : null;
    const abortPoll = setInterval(() => { if (ctx.signal.aborted) finish(); }, 300);
    try {
      await finished;
    } finally {
      unsub?.();
      clearInterval(abortPoll);
    }
    if (ctx.signal.aborted) return { n: 0, ok: 0 };
    sfx.fanfare();
    burst(palace, { n: 18 });
    await ctx.reward(deer, 3);
    return { n: 1, ok: 1 };
  },
};
