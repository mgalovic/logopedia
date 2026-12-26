// Developer harness: run one mini-game with a mock ctx.
// Usage: dev/harness.html?game=cage&sound=s&step=1&mode=together
//   &auto=yes|mix   auto-judge (and a "monkey" that taps the child's buttons) for headless runs
//   &fast           skip TTS (captions only)
//   &nomic          pretend the microphone is unavailable (tests the hold pad)
const q = new URLSearchParams(location.search);
const id = q.get('game') || 'cage';
const sound = q.get('sound') || 's';
const step = +(q.get('step') || 1);
const mode = q.get('mode') || 'together';
const auto = q.get('auto');
const fast = q.has('fast');
const $ = (s) => document.querySelector(s);
const status = (t) => { $('#status').textContent = `${id} ${sound} st${step} ${mode} · ${t}`; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  status('importing');
  const [{ GAMES }, C, A, U, { mic }, DB] = await Promise.all([
    import('../js/games/index.js'), import('../js/content.js'), import('../js/audio.js'),
    import('../js/ui.js'), import('../js/mic.js'), import('../js/db.js'),
  ]);
  status('initDB');
  await Promise.race([DB.initDB(), sleep(1500)]);
  status('setup');
  const game = GAMES[id];
  if (!game) throw new Error('unknown game ' + id + ' – known: ' + Object.keys(GAMES).join(', '));

  // items like session.js would pick them
  let items;
  if (game.kind !== 'speak') items = [];
  else if (id === 'middle') items = C.DRILLS.r.filter((d) => d.step === Math.min(2, step));
  else if (step <= 2) items = [C.soundItem(sound)];
  else if (step === 3) items = U.shuffle(C.SYLLABLES[sound]);
  else if (C.STEP_POS[step]) items = U.shuffle(C.stepAvailable(sound, step) ? C.wordsForStep(sound, step) : C.WORDS[sound]);
  else if (step === 7) items = C.SENTENCES[sound];
  else items = C.WORDS[sound];

  const stage = $('#stage');
  const caption = $('#caption');
  const judge = U.judgeBar(document.body);
  let flakes = 0, nJudge = 0;
  const say = async (text) => {
    console.log('SAY:', text);
    caption.textContent = text; caption.style.display = 'block';
    if (fast) await sleep(120); else await A.speak(text);
    caption.style.display = 'none';
  };
  const ctx = {
    stage, sound, info: C.SOUNDS[sound], step, mode, trials: +(q.get('trials') || 0) || undefined, items,
    modelFirst: q.get('modelFirst') !== '0',
    say,
    model: async (item, opts) => {
      console.log('MODEL:', item.id, opts?.variant || 'ok');
      if (fast && item.type !== 'sound') { caption.textContent = '🔊 ' + item.text; caption.style.display = 'block'; await sleep(150); caption.style.display = 'none'; return true; }
      return A.playModel(item, opts);
    },
    judge: () => {
      if (mode === 'alone') return sleep(200).then(() => 'yes');
      console.log('JUDGE');
      if (auto) { nJudge++; return sleep(250).then(() => (auto === 'mix' && nJudge % 3 === 1 ? 'again' : 'yes')); }
      return judge.ask();
    },
    attempt: (item, ok) => console.log('ATTEMPT', item?.id, ok),
    listen: (item, ok) => console.log('LISTEN', item?.id, ok),
    reward: async (fromEl, n = 1) => { console.log('REWARD', n); flakes += n; await U.flyTo(fromEl, $('#crystal'), { n: Math.min(n, 3) }); $('#flakes').textContent = flakes; },
    praise: async () => { A.sfx.chime(); await say(U.pick(C.PRAISE)); },
    again: async () => { A.sfx.soft(); await say(U.pick(C.SOUNDS[sound].cue || C.AGAIN.up)); },
    mic: { start: () => (q.has('nomic') ? Promise.resolve(false) : mic.start()), get live() { return mic.live; }, subscribe: (fn) => mic.subscribe(fn), getStream: () => mic.getStream() },
    holdPad: (onChange) => U.holdPad(stage, onChange),
    signal: { aborted: false },
    sleep,
  };
  window.__ctx = ctx;

  // monkey: taps the child's buttons / holds hold-buttons, for unattended runs
  if (auto) {
    const fire = (el, type) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true }));
    setInterval(() => {
      const held = stage.querySelector('.holdbtn:not(.pressed)');
      if (held) { fire(held, 'pointerdown'); return; }
      const pad = stage.querySelector('.hold-pad:not(.pressed)');
      if (pad) { fire(pad, 'pointerdown'); setTimeout(() => fire(pad, 'pointerup'), 1700); return; }
      const cands = [...stage.querySelectorAll('.orb,.house,.mound,.thing,.rec,.hoof')].filter((e) => getComputedStyle(e).visibility !== 'hidden');
      if (cands.length) { const c = U.pick(cands); fire(c, 'pointerdown'); fire(c, 'pointerup'); }
    }, 500);
  }

  const run = async () => {
    status('running');
    const res = await game.play(ctx);
    status(`DONE ${JSON.stringify(res)} flakes=${flakes}`);
    console.log('DONE', res);
    mic.stop();
  };
  if (auto || q.has('nostart')) run().catch((e) => showErr('RUN ' + (e.stack || e)));
  else {
    status('tap to start');
    const ov = U.h('div', { id: 'start' }, U.h('button', {}, '▶ Štart'));
    document.body.append(ov);
    ov.addEventListener('click', () => { A.unlockAudio(); ov.remove(); run().catch((e) => showErr('RUN ' + (e.stack || e))); });
  }
} catch (e) {
  showErr('HARNESS ' + (e.stack || e));
  status('error');
}
