# Developer notes

Plain ES modules, no build step, no dependencies. Serve the folder over HTTP(S) (e.g. `python3 -m http.server`).

## Files

| File | Role |
|---|---|
| `index.html`, `css/app.css` | Shell, theme tokens, shared classes |
| `js/main.js` | Boot, router between screens |
| `js/content.js` | Sounds, steps, words, syllables, sentences, rewards |
| `js/state.js` | Persistent state (localStorage), progression rules |
| `js/db.js` | IndexedDB for voice recordings |
| `js/audio.js` | Web Audio, sfx, synthetic model sounds, TTS (`speak`), `playModel`, recording |
| `js/mic.js` | Microphone as controller (level / active / onset). Never judges correctness |
| `js/ui.js` | `h()`, `frag()`, `tap()`, `hold()`, `burst()`, `flyTo()`, `judgeBar()`, `holdPad()`, `createMirror()`, `css()` |
| `js/art.js` | SVG art generators (characters, palace, scenery) |
| `js/session.js` | Builds and runs the daily adventure, creates the game `ctx` |
| `js/games/*.js` | Mini-games, registered in `js/games/index.js` |
| `js/screens/*.js` | Home, setup, grown-up area, wardrobe, album, courtyard, treasury |

## Art API (`js/art.js`)

Every function returns an **SVG string** with `width="100%" height="100%"` and a `viewBox`, so it fills its container. Gradient/filter ids are unique per call.

```js
princess({ pose: 'stand' | 'wave' | 'cast' })   // viewBox 0 0 200 300
avatar(cfg = state.profile.avatar, { pose })     // viewBox 0 0 200 300; cfg = { hair, style, dress, cape, crown } ids from WARDROBE
friend(id, { mood: 'happy' | 'wow' | 'sleepy' }) // viewBox 0 0 200 200
   // ids: clock, door, icicle, bee, snowman, aurora, bullfinch, reindeer, frost,
   //      dragon, snake, train, bumblebee, woodpecker, kitten, icebear, lantern
palace(level)                                    // viewBox 0 0 800 500, transparent background, pieces 0..28 cumulative (pass palaceLevel(), not state.palace)
backdrop()                                       // viewBox 0 0 1600 1000, preserveAspectRatio="xMidYMid slice"
crystal(fill)                                    // viewBox 0 0 120 160, fill 0..1
mouth({ teeth: 'closed' | 'open', tongue: 'up' | 'down' | 'out', smile }) // viewBox 0 0 300 200 – tongue cue
flakeIcon()                                      // viewBox 0 0 64 64
iceBlock()                                       // viewBox 0 0 200 200, translucent
```

## Game contract (`js/games/<id>.js`)

```js
export default {
  id: 'cage', kind: 'warmup' | 'listen' | 'speak', title: 'Včielka v ľadovom zámku',
  async play(ctx) { /* ... */ return { n, ok }; },
};
```

`ctx` (created by `session.js`):

| Member | Meaning |
|---|---|
| `stage` | Empty element filling the game area (`position:relative; overflow:hidden`). Build everything inside. |
| `sound`, `info` | Active sound id (`'s'`) and `SOUNDS[sound]` |
| `step` | Ladder step 1–8 for this sound |
| `mode` | `'together'` or `'alone'` |
| `trials` | Suggested number of trials |
| `items` | Pre-selected items (sound / syllables / words / sentences) for speak games |
| `modelFirst` | Words: play the model before the child names the picture |
| `say(text)` | Princess speaks (TTS + caption). Promise |
| `model(item, {variant})` | Plays the model: mum's recording > synthetic sound > TTS. `variant:'lisp'` only for sounds or recorded lisp versions |
| `judge()` | Shows the adult bar. Resolves `'yes'`, `'again'` or `'cancel'`. In `alone` mode resolves `'yes'` |
| `attempt(item, ok)` | Logs a speaking attempt (counts for progression) |
| `listen(item, ok)` | Logs a listening answer |
| `reward(fromEl, n)` | Snowflakes fly into the crystal and are added to the score. Promise |
| `praise()`, `again()` | Spoken praise / friendly retry with sound effect |
| `mic` | `start()`, `live`, `subscribe(fn)` → `fn({ level, active, onset, heldMs })` |
| `holdPad(onChange)` | Fallback “hold while you make the sound” pad when the mic is not live |
| `signal.aborted` | True once the adult left the session – stop after the next `await` |

Rules: no reading required for the child (speak everything with `ctx.say`), big touch targets (≥ 90 px), no negative sounds, the adult always decides correctness in speaking games.

## Progression (`js/state.js`)

- **Steps:** up after 2 practice days with ≥ 6 attempts and ≥ 80 % ✓, down after 2 days below 50 %. Passing step 8 the same way marks the sound as mastered (`progress[k].mastered = date`).
- **Next sound:** `ensureNextSound()` switches on the next sound of `SOUND_ORDER` once every active, not-mastered sound has reached `NEXT_SOUND_AT` (step 4). It runs after a step up or mastery, once as a migration on existing devices, and can be turned off in the grown-up settings (`settings.autoNext`). It only ever adds sounds.
- **Day's sound:** `pickFocus()` picks the least recently practised sound still being learnt (`lastFocus`); mastered sounds come back about once in `REVIEW_EVERY` (5) practice days.
- **Focus sound:** `settings.focusSound` (r) gets about half of the stations after the warm-up in every session (`buildSession()`); the other half goes to the day's sound from `pickFocus()`. The focus sound neither blocks nor triggers `ensureNextSound()`.
- **r ladder:** `stepsFor('r')`, `DRILLS.r` (steps 1–2, game `middle`), `R_EASY` syllables, word tiers 4–6 (`wordsForStep`). `cluster` words are left out of the position game.
- **Treasury:** `state.keys` opens items with a `key` price; owned items are listed by `gid` in `state.owned`. The companion pet grows with `state.petDays`.
- **Rewards (`js/rewards.js`):** the first finished session of a day calls `completeDay()`, which hands out at most one treat: a streak key (5 days in a row, then every 7 more), the weekly ice ball, or a draw from a shuffled bag (1 palace part, 2 keys, 2 empty days). `state.gifts` holds the bag and the last 6 treats. Snowflakes only count practice and queue wardrobe items and decorations, which appear one at a time on empty days. Check changes with `node tools/simulate-rewards.mjs`.
- **Content ids are album keys:** never rename or remove words, and append sentences only at the end.
- **Saved data:** `KEY` and `v: 1` never change. New fields are merged in by `load()`. Migrations run once (`state.flags`) and first store a copy of the saved progress under `<KEY>-backup-2026-11` / `-2026-12` / `-2026-12-29`; unreadable data is kept under `<KEY>-rescue-<time>`.

## Recording studio (model voices for all devices)

Double-click `tools/studio.command` (or run `node tools/studio.mjs`). It opens `http://localhost:8777/studio/`, a local page listing every sound, syllable, word and sentence. Space starts and stops a recording. Each take is trimmed, loudness-normalised, converted to AAC with macOS `afconvert`, saved as `audio/rec/<key>.<hash>.m4a` and listed in `audio/manifest.json`. Lossless WAV masters go to `private/recordings-wav/` (git-ignored). **Zverejniť na web** commits only `audio/` and pushes it.

Playback priority in the app: recording made on this device (IndexedDB) > published recording (`audio/`) > synthetic sound / TTS. All recordings are trimmed and normalised at playback (`analyseBuffer` in `js/audio.js`).
