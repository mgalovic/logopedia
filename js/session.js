// The daily adventure: builds the stations, runs the games, hands out rewards.
import { h, frag, tap, hold, sleep, pick, shuffle, flyTo, burst, judgeBar, holdPad, createMirror, toast } from './ui.js';
import * as art from './art.js';
import { GAMES } from './games/index.js';
import {
  SOUNDS, stepsFor, SYLLABLES, R_EASY, DRILLS, WORDS, SENTENCES, wordsForStep, soundItem, PETS,
  PALACE_PIECES, MISSIONS, PRAISE, AGAIN,
} from './content.js';
import { state, save, today, logAttempt, addFlakes, completeDay, recordStepResult, lastAccuracy, pickFocus, markFocus, palaceLevel, tongueOf } from './state.js';
import { streakLeg } from './rewards.js';
import { speak, stopSpeaking, onSpeak, playModel, sfx, hasLispModel } from './audio.js';
import { mic } from './mic.js';
import { backdrop, snowfall, artBox, streakStars, FRIEND_OF } from './screens/common.js';

const WARMUPS = ['reindeer', 'snowball', 'window', 'bridgehold', 'gate'];
const WARMUP_FRIEND = { reindeer: 'reindeer', snowball: 'snowman', window: 'frost', bridgehold: 'reindeer', gate: 'door' };
const SIBILANT = new Set(['s', 'z', 'c', 'š', 'ž', 'č']);
// clicks and the tongue glued to the palate prepare r best, so they come more often while r is the focus
const WARMUPS_R = ['reindeer', 'gate', 'snowball', 'reindeer', 'gate', 'window', 'bridgehold'];
const TRIALS = { middle: 6, cage: 6, sustain: 6, bursts: 6, syllables: 8, frozen: 8, echo: 5, sentences: 5, village: 10 };

const dayIndex = () => Object.keys(state.days).length;
// s and z: the tongue position is a setting of the grown-up area
const tipFor = (k) => SOUNDS[k].tip + (SOUNDS[k].tongue ? '' : tongueOf(k) === 'down' ? ' Konček jazyka dole za dolnými zubami.' : ' Konček jazyka hore za hornými zubami.');
const isMastered = (k) => !!state.progress[k]?.mastered;

function mainSpeakGame(sound, step) {
  if (sound === 'r' && step <= 2) return 'middle';
  if (step === 1) return SIBILANT.has(sound) ? 'cage' : 'bursts';
  if (step === 2) return SOUNDS[sound].kind === 'sustain' ? 'sustain' : 'bursts';
  if (step === 3) return 'syllables';
  if (step <= 6) return 'frozen';
  if (step === 7) return 'sentences';
  return 'village';
}
// Second speaking station: more practice at the same step or a short review of the step below
function secondSpeak(sound, step) {
  if (step === 1) return { game: mainSpeakGame(sound, 1), step: 1 };
  if (step === 2) return { game: mainSpeakGame(sound, 1), step: 1 };
  if (step === 3) return { game: mainSpeakGame(sound, 2), step: 2 };
  // r in words: every other day back to the finger drill, so the air stays in the middle
  if (sound === 'r' && step <= 6 && dayIndex() % 2) return { game: 'middle', step: 2 };
  if (step <= 6) return { game: 'echo', step };
  if (step === 7) return { game: 'frozen', step: 7 };
  return { game: 'sentences', step: 7 };
}

// Listening games that work for this sound (some need a "wrong" model, which only the hissing sounds and t/ť have built in)
function listenGames(sound, step) {
  const out = [];
  if (hasLispModel(soundItem(sound))) out.push('realspell');
  if (step >= 3 || !out.length) out.push('sort');
  if (step >= 4) out.push('position');
  return out;
}
// Pictures she has not collected yet come first (at most two thirds of a round, the rest is revision)
function newFirst(words, n) {
  const fresh = shuffle(words.filter((w) => !state.album[w.id])).slice(0, Math.ceil(n * 0.67));
  const rest = shuffle(words.filter((w) => !fresh.includes(w)));
  return shuffle([...fresh, ...rest].slice(0, n));
}

function itemsFor(game, sound, step, trials) {
  const fill = (arr) => {
    if (!arr.length) return [];
    let out = [];
    while (out.length < trials) out = out.concat(shuffle(arr));
    return out.slice(0, trials);
  };
  switch (game) {
    case 'cage': case 'sustain': case 'bursts':
      return Array.from({ length: trials }, () => soundItem(sound));
    case 'middle': {
      const d = DRILLS[sound].filter((x) => x.step === Math.min(2, step));
      return Array.from({ length: trials }, (_, i) => d[Math.floor((i * d.length) / trials)]); // blocks: 2 × the same drill, then the next
    }
    case 'syllables': {
      if (sound === 'r') return [...shuffle(SYLLABLES.r.slice(0, R_EASY)), ...shuffle(SYLLABLES.r.slice(R_EASY))].slice(0, trials);
      const cv = SYLLABLES[sound].filter((y) => y.text.length === 2 && !/^[aeiouy]/.test(y.text));
      const rest = SYLLABLES[sound].filter((y) => !cv.includes(y));
      return [...shuffle(cv), ...shuffle(rest)].slice(0, trials);
    }
    case 'frozen': case 'echo': {
      let pool = wordsForStep(sound, step);
      // the echo cave revises all word steps reached so far
      if (game === 'echo') pool = [4, 5, 6].filter((n) => n <= Math.max(4, step)).flatMap((n) => wordsForStep(sound, n));
      if (!pool.length) pool = WORDS[sound];
      return pool.length >= trials ? newFirst(pool, trials) : fill(pool);
    }
    case 'sentences': return fill(SENTENCES[sound]);
    case 'village': return newFirst(WORDS[sound], 8);
    default: return [soundItem(sound)];
  }
}

// Speaking / listening stations for one sound, n of them
function stationsFor(sound, n, { listenFirst }) {
  const step = state.progress[sound].step;
  const listen = () => ({ kind: 'listen', game: pick(listenGames(sound, step)), sound, step });
  const main = { kind: 'speak', game: mainSpeakGame(sound, step), sound, step };
  const second = () => { const x = secondSpeak(sound, step); return { kind: 'speak', game: x.game, sound, step: x.step, trials: 5, review: x.step !== step }; };
  if (n <= 0) return [];
  if (n === 1) return [main];
  if (n === 2) return listenFirst ? [listen(), main] : [main, second()];
  const out = [listen(), main, second()];
  while (out.length < n) out.push(out.length % 2 ? { ...main } : second());
  return out;
}

// Build today's list of stations: a warm-up, then about half for the focus sound and half for the sound of the day
export function buildSession() {
  const s = state.settings;
  const active = s.activeSounds.length ? s.activeSounds : ['t'];
  const di = dayIndex();
  const focus = active.includes(s.focusSound) ? s.focusSound : null;
  const rotating = active.filter((k) => k !== focus);
  const sound = rotating.length ? pickFocus(rotating) : focus;
  const step = state.progress[sound].step;
  const st = [];

  if (s.mode === 'alone') {
    const l = listenGames(sound, step);
    st.push({ kind: 'warmup', game: 'reindeer', sound, step });
    st.push({ kind: 'listen', game: l[0], sound, step });
    st.push({ kind: 'listen', game: l.includes('sort') && l[0] !== 'sort' ? 'sort' : 'position', sound, step });
    if (SIBILANT.has(sound)) st.push({ kind: 'speak', game: 'cage', sound, step: 1, trials: 5 });
    return normalise(st);
  }

  const warm = focus === 'r' ? WARMUPS_R : WARMUPS;
  st.push({ kind: 'warmup', game: warm[di % warm.length], sound, step });
  const n = Math.max(2, (s.sessionLength || 5) - 1);
  if (focus && sound !== focus) {
    // odd number of stations: the extra one alternates day by day, so the focus sound gets half on average
    const nf = n % 2 ? (di % 2 ? Math.ceil(n / 2) : Math.floor(n / 2)) : n / 2;
    const f = stationsFor(focus, nf, { listenFirst: di % 3 === 2 });
    const o = stationsFor(sound, n - nf, { listenFirst: di % 2 === 0 });
    // interleaved; the focus sound goes first while she is fresh
    while (f.length || o.length) { if (f.length) st.push(f.shift()); if (o.length) st.push(o.shift()); }
  } else {
    // one leading sound; with a long session a second sound joins at the end
    const other = rotating.filter((k) => k !== sound).find((k) => !isMastered(k));
    const extra = n >= 4 && other ? 1 : 0;
    st.push(...stationsFor(sound, n - extra, { listenFirst: true }));
    if (extra) st.push(...stationsFor(other, 1, {}));
  }
  return normalise(st);
}

function normalise(st) {
  for (const x of st) {
    x.trials ??= TRIALS[x.game] || 6;
    if (x.kind === 'speak' && !x.items) x.items = itemsFor(x.game, x.sound, x.step, x.trials);
  }
  return st.filter((x) => GAMES[x.game]);
}

// ---------------------------------------------------------------------------

export function render(root, params, go) {
  const mode = state.settings.mode;
  const stations = params.stations ? normalise(params.stations) : buildSession();
  let aborted = false;
  const signal = { aborted: false };
  let abortResolve;
  const abortP = new Promise((r) => { abortResolve = r; });
  const introduced = new Set();

  // ---- layout ----
  const stage = h('div', { class: 'stage' });
  const caption = h('div', { class: 'caption' });
  const dots = h('div', { class: 'stations' }, ...stations.map(() => h('span', {}, '❄️')));
  const crystalEl = h('div', { class: 'crystal-target' });
  const drawCrystal = (f) => { crystalEl.innerHTML = ''; try { crystalEl.append(frag(art.crystal(f))); } catch { crystalEl.textContent = '💎'; } };
  drawCrystal(0);

  const exitBtn = h('button', { class: 'tool', 'aria-label': 'Koniec (podržať)' }, '✕', h('span', { class: 'ring' }));
  const mirrorBtn = h('button', { class: 'tool', 'aria-label': 'Zrkadlo' }, '🪞');
  const topbar = h('div', { class: 'topbar' }, h('div', { class: 'tools' }, exitBtn), dots, h('div', { class: 'tools' }, mirrorBtn, crystalEl));
  root.append(backdrop(), snowfall(14), h('div', { class: 'stage-wrap' }, stage), topbar, caption);
  // picture reminder for r: finger in front of the lips + big smile
  const rBadge = h('div', { class: 'r-badge', style: { display: 'none' }, 'aria-label': 'Prst pred pery a úsmev' }, h('span', {}, '😁'), h('span', {}, '☝️'));
  root.append(rBadge);
  const judge = judgeBar(root);
  if (mode === 'alone') judge.el.style.display = 'none';

  const offSpeak = onSpeak((t) => { caption.textContent = t; });

  // exit: press and hold (so a child does not end the session by accident)
  hold(exitBtn, {
    ms: 1200,
    onProgress: (p) => exitBtn.style.setProperty('--p', p),
    onRelease: () => exitBtn.style.setProperty('--p', 0),
    onDone: () => abort(),
  });
  exitBtn.style.boxShadow = 'inset 0 0 0 3px rgba(255,255,255,.4)';

  // camera mirror
  let mirror = null;
  tap(mirrorBtn, async () => {
    if (mirror) { mirror.stop(); mirror.el.remove(); mirror = null; mirrorBtn.classList.remove('on'); return; }
    mirror = createMirror();
    root.append(mirror.el);
    mirrorBtn.classList.add('on');
    if (!(await mirror.start())) { toast('Kamera nie je dostupná'); mirror.el.remove(); mirror = null; mirrorBtn.classList.remove('on'); }
  });

  function abort() {
    if (aborted) return;
    aborted = true; signal.aborted = true;
    judge.cancel(); stopSpeaking(); abortResolve();
    finish(false);
  }

  let finished = false;
  function finish(completed) {
    if (finished) return;
    finished = true;
    offSpeak(); mic.stop(); mirror?.stop(); stopSpeaking();
    if (!completed) go('home');
  }

  // ---- game context ----
  function makeCtx(st) {
    const stats = { n: 0, ok: 0 };
    const unsubs = [];
    const ctx = {
      stage, sound: st.sound, info: SOUNDS[st.sound], step: st.step, mode, trials: st.trials, items: st.items || [],
      modelFirst: st.step !== state.progress[st.sound].step || lastAccuracy(st.sound) < 0.7,
      say: (t) => (aborted ? Promise.resolve() : speak(t)),
      model: (item, o) => (aborted ? Promise.resolve(false) : playModel(item, o)),
      judge: () => {
        if (aborted) return Promise.resolve('cancel');
        if (mode === 'alone') return sleep(500).then(() => (aborted ? 'cancel' : 'yes'));
        return judge.ask();
      },
      attempt: (item, ok) => {
        if (mode === 'alone' || aborted) return;
        stats.n++; if (ok) stats.ok++;
        logAttempt({ sound: st.sound, step: st.step, item: item?.id, ok, game: st.game });
      },
      listen: (item, ok) => { if (!aborted) logAttempt({ sound: st.sound, step: 0, item: item?.id, ok, game: st.game }); },
      reward: async (fromEl, n = 1) => {
        if (aborted) return;
        addFlakes(n);
        await flyTo(fromEl, crystalEl, { n: Math.min(n, 5) });
      },
      praise: async () => { sfx.sparkle(); if (!aborted) await speak(pick(PRAISE)); },
      again: async () => { sfx.soft(); if (!aborted) await speak(pick(SOUNDS[st.sound].cue || AGAIN[tongueOf(st.sound)])); },
      mic: {
        start: () => mic.start(),
        get live() { return mic.live; },
        subscribe: (fn) => { const u = mic.subscribe(fn); unsubs.push(u); return u; },
        getStream: () => mic.getStream(),
      },
      holdPad: (onChange) => holdPad(stage, onChange),
      signal, sleep, stats,
    };
    ctx._cleanup = () => unsubs.forEach((u) => u());
    return ctx;
  }

  // ---- station intro ----
  async function intro(st, i) {
    stage.innerHTML = '';
    const friendId = st.kind === 'warmup' ? WARMUP_FRIEND[st.game] : FRIEND_OF[st.sound];
    const card = h('div', { class: 'intro-card' });
    card.append(artBox(() => art.friend(friendId, { mood: 'happy' }), 'art pop-in bob'));
    if (st.kind === 'speak') {
      const stones = h('div', { class: 'stones' }, ...stepsFor(st.sound).map((s) => h('i', { class: s.n <= st.step ? 'on' : '' })));
      card.append(stones);
      if (SOUNDS[st.sound].tip && mode === 'together') card.append(h('div', { class: 'tip' }, h('b', {}, `Pre dospelého – ${SOUNDS[st.sound].label}: `), tipFor(st.sound)));
    }
    stage.append(card);
    sfx.whoosh();
    let line;
    if (st.kind === 'warmup') line = i === 0 ? 'Najprv rozcvička pre jazýček!' : 'Rozcvička!';
    else if (st.kind === 'listen') line = 'Teraz dobre počúvaj!';
    else if (!introduced.has(st.sound)) { line = SOUNDS[st.sound].intro; introduced.add(st.sound); }
    else line = st.review ? 'Ešte si zopakujeme staré kúzlo.' : `Čarujeme ďalej s kúzlom ${SOUNDS[st.sound].label}!`;
    await speak(line);
    await sleep(250);
  }

  async function stepUp(sound, mastered = false) {
    const st = state.progress[sound].step;
    const ov = h('div', { class: 'overlay' },
      artBox(() => art.friend(FRIEND_OF[sound], { mood: 'wow' }), 'big-art pop-in'));
    const stones = h('div', { style: { display: 'flex', gap: '10px' } }, ...stepsFor(sound).map((s) => h('i', {
      style: { width: '24px', height: '24px', borderRadius: '50%', background: s.n <= st ? 'var(--gold)' : 'rgba(255,255,255,.25)', boxShadow: s.n === st || mastered ? '0 0 16px var(--gold)' : '' },
    })));
    ov.append(stones);
    root.append(ov);
    sfx.fanfare(); burst(ov, { n: mastered ? 36 : 24, emoji: mastered ? '⭐' : '✨', spread: 260 });
    await speak(mastered
      ? `Hurá! Kúzlo ${SOUNDS[sound].label} už vieš! Občas si ho ešte zopakujeme.`
      : `Wau! Tvoje kúzlo ${SOUNDS[sound].label} je silnejšie. Nový kamienok na cestičke!`);
    await sleep(600);
    ov.remove();
  }

  // a new sound friend joins the kingdom (next sound switched on)
  async function newFriend(sound) {
    const ov = h('div', { class: 'overlay' },
      artBox(() => art.friend(FRIEND_OF[sound], { mood: 'happy' }), 'big-art pop-in bob'));
    root.append(ov);
    sfx.magic(); burst(ov, { n: 24, emoji: '❄️', spread: 260 });
    await speak(`Prišiel nový kamarát: ${SOUNDS[sound].friendName}! Nabudúce sa spolu naučíme kúzlo ${SOUNDS[sound].label}.`);
    await sleep(500);
    ov.remove();
  }

  // ---- run ----
  (async () => {
    // microphone once per session (games fall back to the hold pad if it fails)
    if (stations.some((s) => s.kind !== 'listen')) await Promise.race([mic.start(), sleep(2500)]);
    const len = stations.length;
    for (let i = 0; i < len && !aborted; i++) {
      const st = stations[i];
      [...dots.children].forEach((d, j) => { d.className = j < i ? 'done' : j === i ? 'now' : ''; });
      await intro(st, i);
      if (aborted) return;
      stage.innerHTML = '';
      rBadge.style.display = st.kind === 'speak' && st.sound === 'r' ? '' : 'none';
      const ctx = makeCtx(st);
      try {
        await Promise.race([GAMES[st.game].play(ctx), abortP]);
      } catch (e) {
        console.error(e);
        toast('Ups – ideme ďalej.');
      }
      ctx._cleanup();
      judge.cancel();
      stopSpeaking();
      if (aborted) return;
      if (st.kind === 'speak' && mode === 'together') {
        const r = recordStepResult(st.sound, st.step, ctx.stats.n, ctx.stats.ok);
        if (r.change === 'up' || r.change === 'mastered') await stepUp(st.sound, r.change === 'mastered');
        if (r.added && !aborted) await newFriend(r.added);
      }
      // the day's main sound has been practised: the next adventure starts with another sound
      if (st.kind !== 'warmup' && st.sound === stations[0].sound) markFocus(st.sound);
      const t = today();
      t.stations += 1; save();
      drawCrystal((i + 1) / len);
      crystalEl.classList.remove('bump'); void crystalEl.offsetWidth; crystalEl.classList.add('bump');
    }
    if (!aborted) await celebrate(pick([...new Set(stations.filter((x) => x.kind === 'speak').map((x) => x.sound)), stations[0].sound]));
  })();

  // ---- end of adventure ----
  async function celebrate(sound) {
    mic.stop(); mirror?.stop();
    stage.innerHTML = '';
    // 1) big spell
    const ov = h('div', { class: 'overlay' });
    const big = artBox(() => art.crystal(1), 'big-art pop-in glow');
    ov.append(big); root.append(ov);
    sfx.magic(); burst(big, { n: 28, emoji: '❄️', spread: 300 });
    await speak('Krištáľ je plný! Čarujeme veľké kúzlo!');
    burst(big, { n: 20, emoji: '✨', spread: 320 });
    await sleep(500);

    // 2) a friendly look back at the day
    const res = completeDay();
    const { treat } = res;
    ov.innerHTML = '';
    const pet = res.pet && PETS.find((p) => p.id === res.pet.id);
    if (!res.first) {
      ov.append(artBox(() => art.princess({ pose: 'wave' }), 'big-art pop-in'));
      await speak('Dnes si čarovala ešte raz. Si úžasná!');
    } else if (pet) {
      // companion pet: one more day together (growing is only celebrated on days without a treat)
      const grew = res.pet.grew && treat === 'none';
      ov.append(h('div', { class: 'pet-show pop-in' }, pet.emoji));
      if (grew) { sfx.fanfare(); burst(ov, { n: 24, emoji: '💖', spread: 260 }); } else { sfx.sparkle(); burst(ov, { n: 10, emoji: '💖', spread: 180 }); }
      await speak(grew ? `Pozri, ako rastie! ${pet.name} sa má u teba dobre.` : `${pet.name} sa teší, že si čarovala!`);
      await sleep(400);
    }

    // 3) at most one treat a day (completeDay)
    if (res.first) ov.innerHTML = '';
    if (treat === 'building') {
      const lvl = palaceLevel();
      const pal = artBox(() => art.palace(palaceLevel(state.palace - 1)), 'big-art pop-in');
      ov.append(pal);
      await sleep(900);
      pal.innerHTML = ''; try { pal.append(frag(art.palace(lvl))); } catch { /* ignore */ }
      sfx.fanfare(); burst(pal, { n: 30, emoji: '✨', spread: 340 });
      const piece = PALACE_PIECES[lvl - 1];
      await speak(piece ? `Pozri! V zámku pribudlo: ${piece}!` : 'Zámok žiari ešte krajšie!');
      await sleep(700);
    } else if (treat === 'key' || treat === 'streak') {
      const show = h('div', { class: 'pet-show pop-in' }, '🗝️');
      ov.append(show);
      if (treat === 'streak') { sfx.fanfare(); burst(show, { n: 30, emoji: '⭐', spread: 300 }); } else sfx.magic();
      await speak(treat === 'streak'
        ? `${res.streak} dní po sebe si čarovala! Za to máš čarovný kľúč do pokladnice!`
        : 'Prekvapenie! Našla si čarovný kľúč do pokladnice!');
      await sleep(500);
    } else if (treat === 'ball') {
      const row = h('div', { class: 'row' },
        artBox(() => art.princess({ pose: 'cast' }), 'bob'),
        artBox(() => art.avatar(state.profile.avatar, { pose: 'wave' }), 'bob'));
      ov.append(row);
      sfx.fanfare();
      const fw = setInterval(() => burst({ x: Math.random() * innerWidth, y: Math.random() * innerHeight * 0.5 }, { n: 16, emoji: pick(['✨', '❄️', '💫', '⭐']), spread: 160 }), 500);
      await speak('Čarovala si päť dní v týždni! Ideme na ľadový bál!');
      await sleep(2500);
      clearInterval(fw);
    } else if (treat === 'small') {
      const u = res.small;
      let show;
      if (u.kind === 'decor') show = h('div', { class: 'card pop-in', style: { width: '180px', fontSize: '110px' } }, u.item.emoji);
      else if (u.item.color) show = h('div', { class: 'pop-in', style: { width: '160px', height: '160px', borderRadius: '50%', background: u.item.color, boxShadow: '0 0 0 8px #fff, 0 0 40px #fff' } });
      else show = artBox(() => art.avatar({ ...state.profile.avatar, [u.cat]: u.item.id }), 'big-art pop-in');
      ov.append(show);
      sfx.sparkle();
      await speak(u.kind === 'decor' ? 'Máš novú ozdobu na nádvorie!' : 'Máš nový poklad do šatníka!');
      await sleep(400);
    } else if (res.first) {
      // no treat today: the stars show how close the streak key is
      const { done, of } = streakLeg(res.streak);
      const left = of - done;
      ov.append(h('div', { class: 'streak big pop-in' }, ...streakStars(done, of)));
      sfx.sparkle();
      await speak(`Dnes si krásne čarovala! ${left === 1 ? 'Ešte jeden deň' : left < 5 ? `Ešte ${['', '', 'dva', 'tri', 'štyri'][left]} dni` : `Ešte ${left} dní`} po sebe a máš kľúč!`);
      await sleep(500);
    }

    // 4) real-life mission for the adult
    ov.innerHTML = '';
    if (mode === 'together') {
      const text = pick(MISSIONS).replaceAll('{s}', SOUNDS[sound].label);
      ov.append(artBox(() => art.princess({ pose: 'wave' }), 'pop-in', '👸'));
      ov.lastChild.style.cssText = 'width:min(30vmin,220px);height:min(40vmin,300px)';
      ov.append(h('div', { class: 'mission pop-in' }, h('b', {}, 'Úloha od princeznej'), text));
      speak(`Úloha od princeznej: ${text}`);
    } else {
      ov.append(artBox(() => art.princess({ pose: 'wave' }), 'big-art pop-in'));
      speak('Ďakujem! Uvidíme sa zajtra.');
    }
    const done = h('button', { class: 'big-btn pop-in', 'aria-label': 'Hotovo' }, '✓');
    ov.append(done);
    tap(done, () => { finish(true); go('home', { celebrate: treat === 'building' }); });
  }

  return () => { aborted = true; signal.aborted = true; finish(true); judge.destroy(); };
}
