// Speaking, steps 1–2 for t/ť/c/č: each short burst (mic onset or tap pad) moves the scene one step.
import { h, css, sleep, burst, sfx, art, pic, root, friendEl, soundInput, judgeItem, praiser, earButton, dots } from './common.js';
import { SOUNDS, soundItem } from '../content.js';

css('game-bursts', `
.g-bursts .scene{position:relative;z-index:3;width:min(90vmin,640px);height:min(66vmin,470px);margin-bottom:5%}
.g-bursts .clock{position:absolute;left:30%;top:0;width:40%;height:62%}
.g-bursts .pendulum{position:absolute;left:50%;top:56%;width:6px;height:34%;margin-left:-3px;background:#c99a3a;transform-origin:50% 0;
  transition:transform .25s ease-in-out;border-radius:3px}
.g-bursts .pendulum::after{content:'';position:absolute;left:50%;bottom:-18px;width:36px;height:36px;margin-left:-18px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fff3c4,#f3c95b 60%,#b88a2a)}
.g-bursts .doorwrap{position:absolute;left:28%;top:2%;width:44%;height:92%;perspective:900px}
.g-bursts .behind{position:absolute;inset:4% 6% 0 6%;border-radius:40% 40% 0 0/20% 20% 0 0;background:radial-gradient(circle at 50% 55%,#fff6d8,#ffd98a 55%,#d9a24f);overflow:hidden}
.g-bursts .door{position:absolute;inset:0;transform-origin:0 50%;transition:transform .45s cubic-bezier(.3,1.4,.5,1)}
.g-bursts .door.knock{animation:bu-knock .2s ease-in-out}
@keyframes bu-knock{0%,100%{translate:0 0}50%{translate:-2% 0}}
.g-bursts .ledge{position:absolute;left:4%;right:4%;top:8%;height:9%;border-radius:20px;background:linear-gradient(180deg,#fff,#cfe8fb)}
.g-bursts .icicles{position:absolute;left:8%;right:8%;top:16%;height:60%;display:flex;justify-content:space-between;align-items:flex-start}
.g-bursts .icicle{width:12%;clip-path:polygon(0 0,100% 0,55% 100%,45% 100%);background:linear-gradient(180deg,#ffffff,#bfe6ff 50%,#86c6f0);
  transition:filter .2s, transform .2s;transform-origin:50% 0}
.g-bursts .icicle.ring{filter:drop-shadow(0 0 14px #fff) brightness(1.25);transform:rotate(4deg)}
.g-bursts .icefriend{position:absolute;right:0;bottom:0;width:26%;height:38%}
.g-bursts .branch{position:absolute;left:0;right:0;bottom:22%;height:5%;border-radius:10px;background:linear-gradient(180deg,#8a5a3b,#5d3a24)}
.g-bursts .bird{position:absolute;bottom:26%;width:22%;height:32%;transition:left .35s cubic-bezier(.3,1.5,.5,1)}
.g-bursts .bird.hop{animation:bu-hop .35s ease-out}
@keyframes bu-hop{0%{transform:translateY(0)}40%{transform:translateY(-30%)}100%{transform:translateY(0)}}
.g-bursts .feeder{position:absolute;right:2%;bottom:26%;width:22%;height:34%;font-size:min(14vmin,100px);display:flex;align-items:flex-end;justify-content:center}
.g-bursts .counts{position:absolute;left:50%;bottom:-12%;transform:translateX(-50%);display:flex;gap:14px;font-size:min(7vmin,44px)}
.g-bursts .counts span{opacity:.3;transition:opacity .2s,transform .2s}.g-bursts .counts span.on{opacity:1;transform:scale(1.2)}
`);

const INTRO = {
  t: 'Hodiny na veži robia tik tak. Jazýček skáče hore za zúbky: t, t, t.',
  ť: 'Zaklop na dvere princeznej: ť, ť, ť. Pri každom klopnutí sa dvere pootvoria.',
  c: 'Cencúlik hrá na cencúľoch. Každé c zazvoní: c, c, c.',
  č: 'Hýľ Čvirik skáče ku kŕmidlu. Každé č je jeden skok.',
  ď: 'Ďateľ Ďobko skáče za húseničkou. Každé ď je jeden skok: ď, ď, ď.',
  ň: 'Mačiatko Ňamko skáče k mliečku. Každé ň je jeden skok: ň, ň, ň.',
  ľ: 'Medvedík Ľadko skáče k rybke. Každé ľ je jeden skok: ľ, ľ, ľ.',
};
const GOAL = 3;

function scene(sound) {
  const sc = h('div', { class: 'scene' });
  if (sound === 't') {
    const pend = h('div', { class: 'pendulum' });
    sc.append(pend, h('div', { class: 'clock' }, friendEl('clock')));
    let side = 1;
    return { el: sc, hero: sc.querySelector('.clock'), reset() { pend.style.transform = 'rotate(0)'; }, step() { side = -side; pend.style.transform = `rotate(${side * 22}deg)`; sfx.tick(); }, finish() {} };
  }
  if (sound === 'ť') {
    const door = h('div', { class: 'door' }, friendEl('door'));
    sc.append(h('div', { class: 'doorwrap' }, h('div', { class: 'behind' }, pic(() => art.princess({ pose: 'wave' }), '👸')), door));
    let k = 0;
    return {
      el: sc, hero: door,
      reset() { k = 0; door.style.transform = 'rotateY(0deg)'; },
      step() { k++; sfx.knock(); door.classList.remove('knock'); void door.offsetWidth; door.classList.add('knock'); door.style.transform = `rotateY(${-k * 24}deg)`; },
      finish() {},
    };
  }
  if (sound === 'c') {
    const ics = Array.from({ length: 6 }, (_, i) => h('div', { class: 'icicle', style: { height: 55 + ((i * 37) % 45) + '%' } }));
    sc.append(h('div', { class: 'ledge' }), h('div', { class: 'icicles' }, ...ics), h('div', { class: 'icefriend' }, friendEl('icicle')));
    let k = 0;
    return {
      el: sc, hero: sc.querySelector('.icefriend'),
      reset() { k = 0; ics.forEach((i) => i.classList.remove('ring')); },
      step() { const i = ics[k % ics.length]; k++; i.classList.add('ring'); setTimeout(() => i.classList.remove('ring'), 600); },
      // melody after the bursts (not during: the speaker would feed back into the microphone)
      async finish() { for (let i = 0; i < GOAL; i++) { ics[i].classList.add('ring'); sfx.bell(i * 2); await sleep(220); ics[i].classList.remove('ring'); } },
    };
  }
  // č, ď, ň, ľ: the friend hops along a branch to the goal
  const AIM = { č: '🏠', ď: '🐛', ň: '🥛', ľ: '🐟' };
  const bird = h('div', { class: 'bird', style: { left: '2%' } }, friendEl(SOUNDS[sound].friend));
  sc.append(h('div', { class: 'branch' }), bird, h('div', { class: 'feeder' }, AIM[sound]));
  let k = 0;
  return {
    el: sc, hero: bird,
    reset() { k = 0; bird.style.left = '2%'; },
    step() { k++; bird.style.left = 2 + k * 18 + '%'; bird.classList.remove('hop'); void bird.offsetWidth; bird.classList.add('hop'); },
    finish() { sfx.chime(1568); },
  };
}

export default {
  id: 'bursts', kind: 'speak', title: 'Krátke kúzla',
  async play(ctx) {
    const sound = INTRO[ctx.sound] ? ctx.sound : 'c';
    const el = root(ctx, 'g-bursts');
    const sc = scene(sound);
    const counts = h('div', { class: 'counts' }, ...Array.from({ length: GOAL }, () => h('span', {}, '❄️')));
    sc.el.append(counts);
    el.append(sc.el);
    const items = ctx.items?.length ? ctx.items : [soundItem(ctx.sound)];
    const trials = ctx.trials || 6;
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = items[0];
    earButton(el, () => ctx.model(item));

    let listening = false, k = 0, lastOnset = 0, goalHit = null;
    const reset = () => { k = 0; sc.reset(); [...counts.children].forEach((s) => s.classList.remove('on')); };
    const input = await soundInput(ctx);
    input.on((ev) => {
      if (!listening || !ev.onset || k >= GOAL) return;
      const now = performance.now();
      if (now - lastOnset < 300) return;
      lastOnset = now;
      k++;
      counts.children[k - 1].classList.add('on');
      sc.step();
      if (k >= GOAL) { listening = false; setTimeout(async () => { await sc.finish(); burst(sc.hero, { n: 10 }); goalHit?.(); }, 250); }
    });
    const present = async () => {
      listening = false; reset();
      await ctx.model(item);
      await sleep(200);
      listening = true;
      if (ctx.mode === 'alone') await Promise.race([new Promise((r) => { goalHit = r; }), sleep(10000)]);
      goalHit = null;
    };

    let ok = 0, n = 0;
    try {
      for (let t = 0; t < trials; t++) {
        item = items[t % items.length];
        if (t === 0) { await ctx.say(INTRO[sound]); if (ctx.signal.aborted) break; }
        await present();
        if (ctx.signal.aborted) break;
        const res = await judgeItem(ctx, item, {
          onYes: async () => { listening = false; ok++; await praise(); await ctx.reward(sc.hero, 1); },
          onAgain: async () => { listening = false; },
          replay: present,
        });
        if (res === 'cancel') break;
        n++;
        prog.set(t + 1);
        await sleep(400);
      }
    } finally {
      input.stop();
    }
    return { n, ok };
  },
};
