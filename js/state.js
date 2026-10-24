// Persistent app state (localStorage, with in-memory fallback). Recordings live in IndexedDB (db.js).
import { SOUNDS, WARDROBE, DECOR, MAX_STEP, stepAvailable } from './content.js';

const KEY = 'ladove-kralovstvo-v1';

function defaults() {
  return {
    v: 1,
    setupDone: false,
    profile: { name: '', avatar: { hair: 'brown', style: 'pigtails', dress: 'rose', cape: 'none', crown: 'none' } },
    settings: { activeSounds: ['t'], sessionLength: 4, mode: 'together', mic: true, micSensitivity: 1, voiceURI: '' },
    progress: Object.fromEntries(Object.keys(SOUNDS).map((k) => [k, { step: 1, history: [] }])),
    attempts: [],
    flakes: 0,
    days: {},
    palace: 0,
    seen: { wardrobe: [], decor: [] },
    album: {},
    courtyard: [],
    balls: [],
  };
}

function load() {
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return d;
    const s = JSON.parse(raw);
    // shallow merge so new fields appear after updates
    return {
      ...d, ...s,
      profile: { ...d.profile, ...s.profile, avatar: { ...d.profile.avatar, ...(s.profile?.avatar || {}) } },
      settings: { ...d.settings, ...s.settings },
      progress: { ...d.progress, ...s.progress },
      seen: { ...d.seen, ...s.seen },
    };
  } catch {
    return d;
  }
}

export const state = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode etc. */ }
}

export function replaceState(obj) {
  const fresh = defaults();
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, fresh, obj);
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

// ---- logging ----
export function logAttempt({ sound, step, item, ok, game }) {
  state.attempts.push({ ts: Date.now(), d: todayKey(), sound, step, item, ok: ok ? 1 : 0, game });
  if (state.attempts.length > 8000) state.attempts.splice(0, state.attempts.length - 8000);
  if (ok && step > 0 && item && item.startsWith('w:')) state.album[item] = (state.album[item] || 0) + 1;
  save();
}

// Snowflakes; returns newly unlocked rewards [{kind, cat?, item}]
export function addFlakes(n) {
  const before = state.flakes;
  state.flakes += n;
  today().flakes += n;
  save();
  return unlocksBetween(before, state.flakes);
}

function unlocksBetween(a, b) {
  const out = [];
  for (const [cat, items] of Object.entries(WARDROBE)) {
    for (const it of items) if (it.unlockAt > a && it.unlockAt <= b) out.push({ kind: 'wardrobe', cat, item: it });
  }
  for (const it of DECOR) if (it.unlockAt > a && it.unlockAt <= b) out.push({ kind: 'decor', item: it });
  return out;
}
export const isUnlocked = (item) => (item.unlockAt || 0) <= state.flakes;

// Called after a finished session. Returns { newPiece, ball }
export function completeDay() {
  const t = today();
  const res = { newPiece: false, ball: false };
  if (!t.done) {
    t.done = true;
    state.palace += 1;
    res.newPiece = true;
    const wk = weekKey();
    if (weekDoneCount() >= 5 && !state.balls.includes(wk)) {
      state.balls.push(wk);
      res.ball = true;
    }
  }
  save();
  return res;
}

// Progression: store one station's result; returns 'up' | 'down' | null.
// Aggregated per practice day: up after 2 days with ≥ 6 attempts and ≥ 80 % ✓, down after 2 days below 50 %.
export function recordStepResult(sound, step, n, ok) {
  if (!n) return null;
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
    if (last.length === 2 && last.every((x) => x.n >= 6 && x.ok / x.n >= 0.8) && p.step < MAX_STEP) {
      res = setStep(sound, p.step + 1, +1) ? 'up' : null;
    } else if (last.length === 2 && last.every((x) => x.ok / x.n < 0.5) && p.step > 1) {
      res = setStep(sound, p.step - 1, -1) ? 'down' : null;
    }
  }
  save();
  return res;
}

// Move to step n, skipping steps without content (e.g. no final-position words for z/ž)
export function setStep(sound, n, dir = 1) {
  const p = state.progress[sound];
  let s = Math.max(1, Math.min(MAX_STEP, n));
  while (!stepAvailable(sound, s) && s > 1 && s < MAX_STEP) s += dir || 1;
  if (s === p.step) return false;
  p.step = s;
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
