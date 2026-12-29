// Home: the ice palace, friends, week path, play crystal
import { h, frag, tap, hold, burst, sleep } from '../ui.js';
import * as art from '../art.js';
import { SOUNDS, PETS, RIDES, PET_LEVELS } from '../content.js';
import { state, today, weekDays, palaceLevel, petLevel, streakDays } from '../state.js';
import { streakLeg } from '../rewards.js';
import { speak, playSound, sfx, onSpeak } from '../audio.js';
import { backdrop, snowfall, artBox, streakStars, FRIEND_OF } from './common.js';

// friend positions in the sky / on the snow (percent of screen)
const SPOTS = [
  { left: '7%', top: '24%' }, { right: '7%', top: '24%' }, { left: '20%', top: '12%' }, { right: '20%', top: '12%' },
  { left: '4%', top: '46%' }, { right: '4%', top: '46%' }, { left: '33%', top: '6%' }, { right: '33%', top: '6%' },
  { left: '14%', top: '34%' }, { right: '14%', top: '34%' }, { left: '27%', top: '24%' }, { right: '27%', top: '24%' },
];

export function render(root, params, go) {
  const name = state.profile.name || '';
  const t = today();
  const len = state.settings.sessionLength || 4;

  root.append(backdrop(), snowfall());

  // palace
  const palace = artBox(() => art.palace(palaceLevel()), 'palace');
  root.append(palace);

  // princess and avatar
  const princess = artBox(() => art.princess({ pose: 'wave' }), 'char bob', '👸');
  Object.assign(princess.style, { left: '3%', bottom: '9%', width: 'min(20vw, 26vh)', height: 'min(30vw, 39vh)' });
  const avatar = artBox(() => art.avatar(state.profile.avatar), 'char bob', '👧');
  Object.assign(avatar.style, { right: '3%', bottom: '8%', width: 'min(18vw, 23vh)', height: 'min(27vw, 35vh)', animationDelay: '-1.5s' });
  root.append(princess, avatar);
  tap(princess, () => speak(pick(PRINCESS_LINES())));
  tap(avatar, () => go('wardrobe'));

  // second character: the avatar's friend
  const friend2 = artBox(() => art.avatar(state.profile.avatar2, { pose: 'wave' }), 'char c2 bob', '👧');
  root.append(friend2);
  tap(friend2, () => { go('wardrobe', { who: 'avatar2' }); });

  // companion pet and ride
  const pet = PETS.find((p) => p.id === state.pet);
  if (pet) {
    const lvl = petLevel(pet.id);
    const p = h('div', { class: 'char pet bob', style: { '--k': PET_LEVELS[lvl][1] } }, pet.emoji, lvl === PET_LEVELS.length - 1 ? h('span', { class: 'cr' }, '👑') : null);
    tap(p, () => { sfx.pop(); burst(p, { n: 10, emoji: '💖', spread: 110 }); speak(pet.name); }, { sound: false });
    root.append(p);
  }
  const ride = RIDES.find((r) => r.id === state.ride);
  if (ride) {
    const r = h('div', { class: 'char ride' }, ride.emoji);
    let busy = false;
    tap(r, async () => {
      if (busy) return;
      busy = true; sfx.whoosh(); speak(`${ride.name}! Ideme!`);
      const who = artBox(() => art.avatar(state.profile.avatar, { pose: 'wave' }), 'who', '👧');
      const v = h('div', { class: `riding${ride.fly ? ' fly' : ''}` }, who, h('span', { class: 'veh' }, ride.emoji), pet ? h('span', { class: 'pp' }, pet.emoji) : null);
      root.append(v); avatar.style.visibility = r.style.visibility = 'hidden';
      const W = root.clientWidth, y = ride.fly ? root.clientHeight * 0.3 : 0;
      await v.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-W * 0.45}px, ${-y}px)`, offset: 0.45 }, { transform: `translate(${-W - 340}px, ${-y * 0.7}px)` }], { duration: 5200, easing: 'ease-in-out' }).finished.catch(() => {});
      v.remove(); avatar.style.visibility = r.style.visibility = ''; busy = false; sfx.sparkle();
    }, { sound: false });
    root.append(r);
  }

  // friends: active sounds plus every sound already practised
  const shown = Object.keys(SOUNDS).filter((k) => state.settings.activeSounds.includes(k) || state.progress[k].history.length);
  shown.slice(0, SPOTS.length).forEach((k, i) => {
    const f = artBox(() => art.friend(FRIEND_OF[k], { mood: 'happy' }), 'friend float', '❄️');
    Object.assign(f.style, SPOTS[i], { animationDelay: `-${i * 0.7}s` });
    tap(f, async () => {
      f.classList.remove('wiggle'); void f.offsetWidth; f.classList.add('wiggle');
      await speak(SOUNDS[k].friendName);
      playSound(k, 'ok', { dur: 0.9, count: 3 });
    });
    root.append(f);
  });

  // top-left: week path + snowflakes
  const week = h('div', { class: 'week' }, ...weekDays().map((d) => h('div', {
    class: `day${d.done ? ' done' : ''}${d.isToday ? ' today' : ''}${d.future ? ' future' : ''}`,
  }, d.done ? '❄️' : '')));
  const flakes = h('div', { class: 'flakes' }, '❄️', String(state.flakes));
  // stars towards the next streak key; a leg completed on an earlier day starts again empty
  const streak = streakDays();
  let leg = streakLeg(streak);
  if (!t.done && leg.done === leg.of) leg = { ...streakLeg(streak + 1), done: 0 };
  const stars = h('button', { class: 'streak', 'aria-label': `Dni po sebe: ${streak}` }, ...streakStars(leg.done, leg.of));
  tap(stars, () => speak(`Keď čaruješ každý deň, hviezdičky sa naplnia a dostaneš kľúč.`));
  root.append(h('div', { class: 'hud tl' }, h('div', { class: 'paths' }, week, stars), flakes));

  // top-right: grown-up area (press and hold 2 s)
  const gBtn = h('button', { class: 'grownup-btn', 'aria-label': 'Pre dospelých (podržať)' }, '⚙️', h('span', { class: 'ring' }));
  hold(gBtn, {
    ms: 2000,
    onProgress: (p) => gBtn.style.setProperty('--p', p),
    onRelease: () => gBtn.style.setProperty('--p', 0),
    onDone: () => go('grownup'),
  });
  root.append(h('div', { class: 'hud tr' }, gBtn));

  // bottom-left: wardrobe, album, courtyard
  const mk = (emoji, label, screen) => { const b = h('button', { class: 'ice-btn', 'aria-label': label }, emoji); tap(b, () => go(screen)); return b; };
  const treasure = mk('🎁', 'Pokladnica', 'treasury');
  if (state.keys) { treasure.classList.add('has-keys'); treasure.append(h('span', { class: 'badge' }, `🗝️${state.keys}`)); }
  root.append(h('div', { class: 'hud bl' }, mk('👗', 'Šatník', 'wardrobe'), mk('📖', 'Album', 'album'), mk('⛄', 'Nádvorie', 'courtyard'), treasure));

  // play crystal
  const fill = t.done ? 1 : Math.min(1, t.stations / len);
  const play = artBox(() => art.crystal(fill), `play pulse glow${t.done ? ' done' : ''}`, '💎');
  play.setAttribute('role', 'button');
  play.setAttribute('aria-label', 'Hrať');
  tap(play, () => { sfx.magic(); go('session'); });
  root.append(play);

  // greeting
  (async () => {
    if (params.celebrate) { await sleep(300); burst(palace, { n: 30, emoji: '✨', spread: 300 }); sfx.sparkle(); }
    if (params.greet) {
      await sleep(400);
      await speak(`Ahoj${name ? ' ' + name : ''}! Vitaj v ľadovom kráľovstve.`);
      await speak(t.done
        ? 'Dnes si už čarovala. Môžeš ísť do pokladnice alebo ozdobiť nádvorie.'
        : 'Ťukni na čarovný krištáľ a ideme čarovať!');
    }
  })();

  return () => {};
}

const PRINCESS_LINES = () => [
  `Ahoj! Ja som princezná ${state.profile.princess || 'Snežienka'}.`,
  'Jazýček zostáva doma, za zúbkami.',
  'Pri R sa usmej a fúkaj stredom, rovno na prštek!',
  'Každý zvuk je kúzlo. Poďme čarovať!',
  'Pozri, aký krásny je náš zámok!',
];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
