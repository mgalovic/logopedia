// Speaking + self-monitoring (steps ≥ 4): record a word in the ice cave, hear the echo, then decide together.
import { h, css, tap, sleep, burst, sfx, root, judgeItem, praiser, earButton, dots, waitTap } from './common.js';
import { WORDS } from '../content.js';
import { mic } from '../mic.js';
import { recordClip, playBlob } from '../audio.js';
import frozen from './frozen.js';

css('game-echo', `
.g-echo .cave{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(120vmin,1000px);height:86%;z-index:1;
  border-radius:50% 50% 0 0/60% 60% 0 0;background:radial-gradient(ellipse at 50% 85%,#3b5fa8 0%,#1d3270 55%,#0e1a45 100%);
  box-shadow:inset 0 0 0 18px #cfe9fb,inset 0 0 0 30px #8fc4ea}
.g-echo .wcard{position:absolute;top:16%;left:calc(50% - min(14vmin,95px));z-index:5;width:min(28vmin,190px);height:min(28vmin,190px);
  border-radius:28px;border:5px solid #fff;background:linear-gradient(160deg,#fff,#dff2ff);display:flex;align-items:center;justify-content:center;
  font-size:min(17vmin,120px);box-shadow:0 10px 26px rgba(0,0,0,.35)}
.g-echo .rec{position:absolute;left:50%;bottom:10%;transform:translateX(-50%);z-index:6;width:min(32vmin,150px);height:min(32vmin,150px);min-width:110px;min-height:110px;
  border-radius:50%;border:6px solid #fff;background:radial-gradient(circle at 35% 30%,#fff,#ffd1e2 50%,#f28bb3);font-size:min(14vmin,64px);
  display:flex;align-items:center;justify-content:center;box-shadow:0 10px 26px rgba(0,0,0,.4);cursor:pointer}
.g-echo .rec.pressed{transform:translateX(-50%) scale(.93)}
.g-echo .rec.wait{animation:echo-pulse 1s ease-in-out infinite}
@keyframes echo-pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}50%{box-shadow:0 0 0 22px rgba(255,255,255,0)}}
.g-echo .rec.recording{background:radial-gradient(circle at 35% 30%,#fff,#ff9db8 50%,#e0457a)}
.g-echo .rec .ring{position:absolute;inset:-12px;border-radius:50%;pointer-events:none;
  background:conic-gradient(#fff var(--p,0%),transparent 0);-webkit-mask:radial-gradient(circle,transparent 64%,#000 65%);mask:radial-gradient(circle,transparent 64%,#000 65%)}
.g-echo .waves{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:4;font-size:min(10vmin,60px);opacity:0}
.g-echo .waves.on{animation:echo-waves 1.4s ease-out}
@keyframes echo-waves{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}30%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.8)}}
.g-echo .word{position:absolute;left:50%;transform:translateX(-50%);top:9%;z-index:6;font-size:18px;font-weight:700;color:#24305e;
  background:rgba(255,255,255,.85);padding:3px 12px;border-radius:10px}
`);

const REC_MS = 2500;

export default {
  id: 'echo', kind: 'speak', title: 'Ozvena v ľadovej jaskyni',
  async play(ctx) {
    const live = await ctx.mic.start();
    const stream = live && (ctx.mic.getStream?.() || mic.getStream());
    if (!stream || !window.MediaRecorder) return frozen.play({ ...ctx, trials: Math.min(ctx.trials || 5, 5) });

    const el = root(ctx, 'g-echo', { floor: false });
    el.append(h('div', { class: 'cave' }));
    const words = ctx.items?.length ? ctx.items : WORDS[ctx.sound];
    const trials = Math.min(ctx.trials || 5, 5);
    const card = h('div', { class: 'wcard' });
    const word = h('div', { class: 'word' });
    const ring = h('div', { class: 'ring' });
    const rec = h('button', { class: 'rec', 'aria-label': 'Nahrať' }, '🎙️', ring);
    const waves = h('div', { class: 'waves' }, '〰️');
    el.append(card, word, waves, rec);
    const prog = dots(el, trials);
    const praise = praiser(ctx);
    let item = words[0], press = null;
    tap(rec, () => press?.(true), { sound: false });
    earButton(el, () => ctx.model(item));

    // one record-and-echo round; returns false if aborted
    const recordRound = async () => {
      rec.classList.add('wait');
      const go = await waitTap(ctx, (r) => { press = r; });
      press = null;
      rec.classList.remove('wait');
      if (!go) return false;
      rec.classList.add('recording');
      const t0 = performance.now();
      let raf = 0;
      const tick = () => { ring.style.setProperty('--p', Math.min(100, ((performance.now() - t0) / REC_MS) * 100) + '%'); raf = requestAnimationFrame(tick); };
      tick();
      let blob = null;
      try { blob = await recordClip(stream, REC_MS); } catch { blob = null; }
      cancelAnimationFrame(raf);
      ring.style.setProperty('--p', '0%');
      rec.classList.remove('recording');
      if (ctx.signal.aborted) return false;
      if (blob && blob.size) {
        waves.classList.remove('on'); void waves.offsetWidth; waves.classList.add('on');
        await playBlob(blob, { echo: true });
      }
      if (ctx.signal.aborted) return false;
      await ctx.say(ctx.info?.check || 'Bol jazýček doma, za zúbkami?');
      return !ctx.signal.aborted;
    };

    let ok = 0, n = 0;
    for (let t = 0; t < trials; t++) {
      item = words[t % words.length];
      card.textContent = item.emoji;
      word.textContent = item.text;
      card.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      sfx.pop();
      if (t === 0) { await ctx.say('Toto je ľadová jaskyňa s ozvenou. Počúvaj slovo, ťukni na mikrofón a povedz ho.'); if (ctx.signal.aborted) break; }
      await ctx.model(item);
      if (ctx.signal.aborted) break;
      if (!(await recordRound())) break;
      const res = await judgeItem(ctx, item, {
        onYes: async () => { ok++; burst(card, { n: 14 }); await praise(); await ctx.reward(card, 1); },
        replay: async () => { await ctx.model(item); if (!ctx.signal.aborted) await recordRound(); },
      });
      if (res === 'cancel') break;
      n++;
      prog.set(t + 1);
      await sleep(300);
    }
    return { n, ok };
  },
};
