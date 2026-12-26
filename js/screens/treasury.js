// Treasury (Pokladnica): magic keys open pets, rides, buildings and clothes. Nothing is ever lost or taken away.
import { h, tap, burst } from '../ui.js';
import * as art from '../art.js';
import { PETS, RIDES, BUILDINGS, WARDROBE, PET_LEVELS } from '../content.js';
import { state, save, isUnlocked, buy, petLevel } from '../state.js';
import { speak, sfx } from '../audio.js';
import { backdrop, snowfall, backButton, artBox } from './common.js';

const CLOTHES = Object.entries(WARDROBE).flatMap(([cat, items]) => items.filter((x) => x.key).map((x) => ({ ...x, cat })));
const TABS = [['pets', '🐾', PETS, 'Zvieratká'], ['rides', '🛷', RIDES, 'Na čom sa povezieš'], ['buildings', '🏰', BUILDINGS, 'Nové stavby'], ['clothes', '👗', CLOTHES, 'Oblečenie']];

export function render(root, params, go) {
  let tab = params.tab || 'pets';
  let sel = null;
  root.append(backdrop(), snowfall(10), backButton(() => go('home')));
  const keys = h('div', { class: 'keys' });
  const tabs = h('div', { class: 'tabs' });
  const show = h('div', { class: 'show' });
  const grid = h('div', { class: 'grid' });
  root.append(keys, h('div', { class: 'layer treasury' }, tabs, h('div', { class: 'cols' }, show, grid)));

  const picture = (it) => {
    if (it.emoji) return h('span', { class: 'emo' }, it.emoji);
    return artBox(() => art.avatar({ ...state.profile.avatar, [it.cat]: it.id }), 'mini');
  };
  const isActive = (it) => (tab === 'pets' ? state.pet === it.id : tab === 'rides' ? state.ride === it.id : tab === 'clothes' ? state.profile.avatar[it.cat] === it.id : false);

  // what an owned item does when it is chosen
  const use = (it) => {
    if (tab === 'pets') { state.pet = it.id; speak(`${it.name} ide s tebou!`); }
    else if (tab === 'rides') { state.ride = it.id; speak(`${it.name}! Ťukni naň v kráľovstve a povezieš sa.`); }
    else if (tab === 'clothes') { state.profile.avatar[it.cat] = it.id; speak('Máš to oblečené!'); }
    else { save(); go('courtyard', { focus: it.id }); return; }
    save(); draw();
  };

  const drawShow = () => {
    show.innerHTML = '';
    if (!sel) { show.append(h('div', { class: 'big' }, '🗝️')); return; }
    const open = isUnlocked(sel);
    const big = h('div', { class: `big pop-in${open ? '' : ' closed'}` }, picture(sel));
    show.append(big, h('div', { class: 'nm' }, sel.name));
    if (tab === 'pets' && open) {
      const lvl = petLevel(sel.id), next = PET_LEVELS[lvl + 1], days = state.petDays[sel.id] || 0;
      show.append(h('div', { class: 'hearts' }, '💖'.repeat(lvl + 1) + '🤍'.repeat(PET_LEVELS.length - 1 - lvl)),
        h('div', { class: 'small' }, next ? `Vyrastie o ${next[0] - days} dní čarovania` : 'Už je veľký kamarát 👑'));
    }
    const enough = state.keys >= sel.key;
    const b = h('button', { class: `pill primary act${open || enough ? '' : ' off'}`, 'aria-label': open ? 'Vybrať' : 'Otvoriť' },
      open ? (isActive(sel) ? '✓' : tab === 'buildings' ? '⛄ ➜' : '💖') : '🗝️'.repeat(sel.key));
    tap(b, () => {
      if (open) { sfx.sparkle(); burst(big, { n: 12, emoji: '✨', spread: 130 }); use(sel); return; }
      if (!buy(sel)) { sfx.soft(); speak('Na toto ešte potrebuješ viac kľúčov. Získaš ich čarovaním.'); return; }
      sfx.magic(); burst(big, { n: 24, emoji: '✨', spread: 200 });
      if (tab === 'buildings') { speak(`Hurá! ${sel.name}! Teraz to postav na nádvorí.`); draw(); } else use(sel);
    }, { sound: false });
    show.append(b);
  };

  const draw = () => {
    keys.textContent = `🗝️ ${state.keys}`;
    const list = TABS.find((t) => t[0] === tab)[2];
    tabs.innerHTML = '';
    TABS.forEach(([id, emo, items, name]) => {
      const b = h('button', { class: `pill${id === tab ? ' on' : ''}`, 'aria-label': name }, `${emo} ${items.filter(isUnlocked).length}/${items.length}`);
      tap(b, () => { tab = id; sel = null; speak(name); draw(); });
      tabs.append(b);
    });
    grid.innerHTML = '';
    list.forEach((it) => {
      const open = isUnlocked(it);
      const c = h('button', { class: `tr-card${open ? ' open' : ''}${sel?.gid === it.gid ? ' sel' : ''}`, 'aria-label': it.name }, picture(it));
      c.append(h('span', { class: 'lock-badge' }, open ? (isActive(it) ? '💖' : '✓') : '🗝️'.repeat(it.key)));
      tap(c, () => { sel = it; speak(it.name); draw(); });
      grid.append(c);
    });
    drawShow();
  };
  draw();
  speak(state.keys ? 'Pokladnica! Vyber si, čo otvoríš čarovným kľúčom.' : 'Pokladnica. Čarovaním získaš ďalšie kľúče.');
}
