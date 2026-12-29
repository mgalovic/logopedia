// Persistent app state (localStorage, with in-memory fallback). Recordings live in IndexedDB (db.js).
import { SOUNDS, SOUND_ORDER, WARDROBE, DECOR, MAX_STEP, stepAvailable, PET_LEVELS } from './content.js';
import { newGifts, drawTreat } from './rewards.js';

// Never change KEY or `v`: the saved progress on the devices lives under this key, and backups check v === 1.
const KEY = 'ladove-kralovstvo-v1';

// The next sound joins once every sound that is still being learnt has reached this step (words).
export const NEXT_SOUND_AT = 4;
// A mastered sound comes back as the day's sound about once in this many practice days.
export const REVIEW_EVERY = 5;
export const MAX_LENGTH = 7;
const BASE_PALACE = 14; // pieces of the first season
const GIFT_KEYS = 3;    // welcome gift when the treasury opens

function defaults() {
  return {
    v: 1,
    setupDone: false,
    profile: { name: '', avatar: { hair: 'brown', style: 'pigtails', dress: 'rose', cape: 'none', crown: 'none', extra: 'none' }, avatar2: { hair: 'red', style: 'braid', dress: 'mint', cape: 'none', crown: 'none', extra: 'none' } },
    // focusSound: gets about half of every adventure ('' = none); tongueSZ: where the tongue tip rests for s and z
    settings: { activeSounds: ['t', 'r'], focusSound: 'r', tongueSZ: 'up', sessionLength: 5, mode: 'together', mic: true, micSensitivity: 1, voiceURI: '', autoNext: true },
    // per sound: { step, history, mastered?: date the top step was passed }
    progress: Object.fromEntries(Object.keys(SOUNDS).map((k) => [k, { step: 1, history: [] }])),
    attempts: [],
    flakes: 0,
    days: {},
    palace: 0, // parts of the palace (until December 2026 one per finished day)
    palaceBase: BASE_PALACE, // palace days before the second season of pieces started
    keys: GIFT_KEYS, owned: [], // treasury: magic keys, bought items (gid)
    gifts: newGifts(),          // rhythm of the treats (rewards.js)
    pet: '', ride: '', petDays: {},           // companions; petDays: finished days together
    seen: { wardrobe: [], decor: [] },
    album: {},
    courtyard: [],
    balls: [],
    lastFocus: {}, // sound -> date it was last the day's main sound
    flags: {},     // one-time updates already applied to this device's data
  };
}

// 'empty' (first start), 'ok' (saved progress read) or 'failed' (saved progress could not be read)
let loaded = 'empty';

function load() {
  const d = defaults();
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { return d; }
  if (!raw) return d;
  try {
    const merged = withDefaults(JSON.parse(raw));
    loaded = 'ok';
    return merged;
  } catch {
    // Unreadable progress must never be lost: keep the original text under a rescue key before anything saves.
    loaded = 'failed';
    try { localStorage.setItem(`${KEY}-rescue-${Date.now()}`, raw); } catch { /* storage full */ }
    return d;
  }
}

// shallow merge so new fields appear after updates; everything saved wins over the defaults
function withDefaults(s) {
  const d = defaults();
  return {
    ...d, ...s,
    profile: { ...d.profile, ...s.profile, avatar: { ...d.profile.avatar, ...(s.profile?.avatar || {}) }, avatar2: { ...d.profile.avatar2, ...(s.profile?.avatar2 || {}) } },
    settings: { ...d.settings, ...s.settings },
    progress: { ...d.progress, ...s.progress },
    seen: { ...d.seen, ...s.seen },
    lastFocus: { ...(s.lastFocus || {}) },
    // progress from before the calmer rewards: everything already open stays open; the last days brought plenty
    gifts: s.gifts ? { ...d.gifts, ...s.gifts } : newGifts(s.flakes || 0, ['key', 'key', 'building']),
    flags: { ...(s.flags || {}) },
  };
}

export const state = load();
migrate();

// One-time updates of saved progress. They only ever add data, never remove it.
function migrate() {
  if (loaded !== 'ok') return;
  try {
    if (!state.flags.nextSound) {
      // safety copy of the progress exactly as it was before this update
      try {
        const raw = localStorage.getItem(KEY);
        if (raw && !localStorage.getItem(`${KEY}-backup-2026-11`)) localStorage.setItem(`${KEY}-backup-2026-11`, raw);
      } catch { /* storage full: the update below only adds a sound, so it is safe without the copy */ }
      ensureNextSound();
      state.flags.nextSound = 1;
      save();
    }
    if (!state.flags.focusR) {
      backup('2026-12');
      applyFocusR();
      save();
    }
    if (!state.flags.calmRewards) {
      backup('2026-12-29');
      state.flags.calmRewards = 1;
      save();
    }
  } catch (e) {
    console.error('migrate', e);
  }
}

// Safety copy of the progress exactly as it was before an update
function backup(tag) {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw && !localStorage.getItem(`${KEY}-backup-${tag}`)) localStorage.setItem(`${KEY}-backup-${tag}`, raw);
  } catch { /* storage full: updates only add data, so they are safe without the copy */ }
}

// December 2026: r becomes the focus sound, sessions get one station longer, second season of rewards
function applyFocusR() {
  const s = state.settings;
  if (!s.activeSounds.includes('r')) s.activeSounds = [...s.activeSounds, 'r'];
  s.focusSound = 'r';
  s.sessionLength = Math.min(MAX_LENGTH, (s.sessionLength || 4) + 1);
  state.palaceBase = Math.max(BASE_PALACE, state.palace);
  state.flags.focusR = 1;
}

export function save() {
  const raw = JSON.stringify(state);
  try { localStorage.setItem(KEY, raw); } catch {
    // storage full: the live progress matters more than the older safety copies
    for (const tag of ['2026-11', '2026-12']) {
      try { localStorage.removeItem(`${KEY}-backup-${tag}`); localStorage.setItem(KEY, raw); return; } catch { /* try the next one */ }
    }
  }
}

// Restore from a backup file; files made before an update get the same one-time updates
export function replaceState(obj) {
  const fresh = withDefaults(obj);
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, fresh);
  if (state.setupDone && !state.flags.focusR) applyFocusR();
  save();
}

export function resetState() {
  replaceState(defaults());
}

// ---- dates ----
export function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const wk = Math.ceil(((t - y0) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${wk}`;
}
export function today() {
  const k = todayKey();
  state.days[k] ??= { stations: 0, done: false, flakes: 0 };
  return state.days[k];
}
// Days of the current week (Mon..Sun) with done flag
export function weekDays() {
  const now = new Date();
  const dow = (now.getDay() + 6) % 7; // Mon=0
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - dow + i);
    const k = todayKey(d);
    out.push({ key: k, done: !!state.days[k]?.done, isToday: i === dow, future: i > dow });
  }
  return out;
}
export const weekDoneCount = () => weekDays().filter((d) => d.done).length;
// Finished days in a row up to today; a day that is not finished yet does not break the streak
export function streakDays() {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  if (!state.days[todayKey(d)]?.done) d.setDate(d.getDate() - 1);
  let n = 0;
  while (state.days[todayKey(d)]?.done) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---- logging ----
export function logAttempt({ sound, step, item, ok, game }) {
  state.attempts.push({ ts: Date.now(), d: todayKey(), sound, step, item, ok: ok ? 1 : 0, game });
  if (state.attempts.length > 8000) state.attempts.splice(0, state.attempts.length - 8000);
  if (ok && step > 0 && item && item.startsWith('w:')) state.album[item] = (state.album[item] || 0) + 1;
  save();
}

// Snowflakes count the practice; treats are handed out once a day in completeDay()
export function addFlakes(n) {
  state.flakes += n;
  today().flakes += n;
  save();
}

// Next wardrobe item or decoration that has been reached with snowflakes but not handed out yet: { kind, cat?, item } | null
function nextSmall() {
  const all = [
    ...Object.entries(WARDROBE).flatMap(([cat, items]) => items.map((item) => ({ kind: 'wardrobe', cat, item }))),
    ...DECOR.map((item) => ({ kind: 'decor', item })),
  ];
  return all.filter(({ item }) => item.unlockAt > state.gifts.opened && item.unlockAt <= state.flakes)
    .sort((a, b) => a.item.unlockAt - b.item.unlockAt)[0] || null;
}
export const isUnlocked = (item) => (item.key ? state.owned.includes(item.gid) : (item.unlockAt || 0) <= state.gifts.opened);

// Treasury: open an item with magic keys. Returns true if it is now owned.
export function buy(item) {
  if (isUnlocked(item)) return true;
  if (state.keys < item.key) return false;
  state.keys -= item.key;
  state.owned.push(item.gid);
  save();
  return true;
}

// Level of the companion pet: 0..3
export function petLevel(id) {
  const n = state.petDays[id] || 0;
  return PET_LEVELS.reduce((l, [days], i) => (n >= days ? i : l), 0);
}

// Pieces shown in the palace: the second season starts counting from palaceBase
export function palaceLevel(days = state.palace) {
  return days <= BASE_PALACE ? days : BASE_PALACE + Math.max(0, days - state.palaceBase);
}

// Where the tongue tip rests: 'up' behind the upper teeth, 'down' behind the lower teeth
export const tongueOf = (k) => SOUNDS[k]?.tongue || state.settings.tongueSZ || 'up';

// Called after a finished session. The first one of a day brings at most one treat:
// { first, treat: 'key' | 'streak' | 'building' | 'ball' | 'small' | 'none', small, pet, streak }
export function completeDay() {
  const t = today();
  const res = { first: false, treat: 'none', small: null, pet: null, streak: 0 };
  if (!t.done) {
    t.done = true;
    res.first = true;
    res.streak = streakDays();
    if (state.pet) {
      const before = petLevel(state.pet);
      state.petDays[state.pet] = (state.petDays[state.pet] || 0) + 1;
      res.pet = { id: state.pet, grew: petLevel(state.pet) > before };
    }
    // five days in a week earn the ice ball; it waits for a day without a streak key
    const wk = weekKey();
    if (weekDoneCount() >= 5 && !state.balls.includes(wk)) {
      state.balls.push(wk);
      state.gifts.ball = wk;
    }
    const small = nextSmall();
    res.treat = drawTreat(state.gifts, { streak: res.streak, small: !!small });
    if (res.treat === 'key' || res.treat === 'streak') state.keys += 1;
    else if (res.treat === 'building') state.palace += 1;
    else if (res.treat === 'ball') state.gifts.ball = '';
    else if (res.treat === 'small') { state.gifts.opened = small.item.unlockAt; res.small = small; }
  }
  save();
  return res;
}

// Progression: store one station's result; returns { change: 'up' | 'down' | 'mastered' | null, added: sound | null }.
// Aggregated per practice day: up after 2 days with ≥ 6 attempts and ≥ 80 % ✓, down after 2 days below 50 %.
// Passing the top step the same way marks the sound as mastered. A step up can bring in the next sound (ensureNextSound).
export function recordStepResult(sound, step, n, ok) {
  const out = { change: null, added: null };
  if (!n) return out;
  const p = state.progress[sound];
  p.history.push({ d: todayKey(), step, n, ok });
  if (p.history.length > 300) p.history.shift();
  let res = null;
  if (step === p.step) {
    const since = p.history.map((x) => !!x.marker && x.step === step).lastIndexOf(true);
    const byDay = {};
    p.history.slice(since + 1).filter((x) => x.step === step && !x.marker).forEach((x) => {
      byDay[x.d] ??= { n: 0, ok: 0 };
      byDay[x.d].n += x.n;
      byDay[x.d].ok += x.ok;
    });
    const last = Object.values(byDay).slice(-2);
    if (last.length === 2 && last.every((x) => x.n >= 6 && x.ok / x.n >= 0.8)) {
      if (p.step < MAX_STEP) res = setStep(sound, p.step + 1, +1) ? 'up' : null;
      else if (!p.mastered) { p.mastered = todayKey(); res = 'mastered'; }
    } else if (last.length === 2 && last.every((x) => x.ok / x.n < 0.5) && p.step > 1) {
      res = setStep(sound, p.step - 1, -1) ? 'down' : null;
    }
  }
  out.change = res;
  if (res === 'up' || res === 'mastered') out.added = ensureNextSound();
  save();
  return out;
}

// Switch on the next sound in SOUND_ORDER once every active sound that is not mastered has reached NEXT_SOUND_AT.
// Adds at most one sound; returns its id or null. Never removes a sound.
export function ensureNextSound() {
  const s = state.settings;
  if (s.autoNext === false) return null;
  // the focus sound has its own place in every session, so it neither blocks nor triggers the next sound
  const others = s.activeSounds.filter((k) => state.progress[k] && k !== s.focusSound);
  if (!others.length) return null;
  const learning = others.filter((k) => !state.progress[k].mastered);
  if (learning.some((k) => state.progress[k].step < NEXT_SOUND_AT)) return null;
  const next = SOUND_ORDER.find((k) => k !== 'r' && !s.activeSounds.includes(k) && !state.progress[k]?.mastered);
  if (!next) return null;
  s.activeSounds = [...s.activeSounds, next];
  save();
  return next;
}

export function setMastered(sound, on) {
  const p = state.progress[sound];
  if (on) p.mastered = p.mastered || todayKey();
  else delete p.mastered;
  save();
}

// ---- which sound leads today's adventure ----
// Date a sound was last the day's main sound ('' = never). Before lastFocus existed: its last practice day.
function lastFocusOf(k) {
  if (state.lastFocus[k]) return state.lastFocus[k];
  const hist = state.progress[k]?.history || [];
  for (let i = hist.length - 1; i >= 0; i--) if (hist[i].n > 0) return hist[i].d;
  return '';
}
const leastRecent = (arr) => [...arr].sort((a, b) => lastFocusOf(a).localeCompare(lastFocusOf(b))
  || state.progress[a].step - state.progress[b].step || SOUND_ORDER.indexOf(a) - SOUND_ORDER.indexOf(b))[0];

// Sounds still being learnt take turns day by day; mastered sounds come back about once in REVIEW_EVERY practice days.
export function pickFocus(active) {
  const learning = active.filter((k) => !state.progress[k]?.mastered);
  const review = active.filter((k) => state.progress[k]?.mastered);
  if (!review.length) return leastRecent(learning);
  if (!learning.length) return leastRecent(review);
  const lastReview = review.map(lastFocusOf).sort().pop() || '';
  const t = todayKey();
  const since = Object.keys(state.days).filter((d) => d > lastReview && d < t && state.days[d].done).length;
  return since >= REVIEW_EVERY - 1 ? leastRecent(review) : leastRecent(learning);
}

export function markFocus(sound) {
  state.lastFocus[sound] = todayKey();
  save();
}

// Move to step n, skipping steps without content (e.g. no final-position words for z/ž)
export function setStep(sound, n, dir = 1) {
  const p = state.progress[sound];
  let s = Math.max(1, Math.min(MAX_STEP, n));
  while (!stepAvailable(sound, s) && s > 1 && s < MAX_STEP) s += dir || 1;
  if (s === p.step) return false;
  p.step = s;
  if (s < MAX_STEP) delete p.mastered;
  // marker: the next practice days at this step are evaluated fresh
  p.history.push({ d: todayKey(), step: s, n: 0, ok: 0, marker: true });
  save();
  return true;
}

// Accuracy of the most recent real entry at the current step (for "model first" decisions)
export function lastAccuracy(sound) {
  const p = state.progress[sound];
  const x = p.history.filter((e) => e.step === p.step && e.n > 0).slice(-1)[0];
  return x ? x.ok / x.n : 0;
}
