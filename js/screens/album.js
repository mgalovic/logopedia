// Album of frozen pictures: every word named correctly becomes a card
import { h, tap, burst } from '../ui.js';
import { SOUNDS, SOUND_ORDER, WORDS } from '../content.js';
import { state } from '../state.js';
import { speak, playModel, sfx } from '../audio.js';
import { backdrop, snowfall, backButton } from './common.js';

export function render(root, params, go) {
  const order = [...state.settings.activeSounds, ...SOUND_ORDER.filter((k) => !state.settings.activeSounds.includes(k))];
  let sound = order[0];
  root.append(backdrop(), snowfall(10), backButton(() => go('home')));
  const tabs = h('div', { class: 'tabs' });
  const grid = h('div', { class: 'grid' });
  root.append(h('div', { class: 'layer album' }, tabs, grid));

  const draw = () => {
    tabs.innerHTML = '';
    order.forEach((k) => {
      const have = WORDS[k].filter((w) => state.album[w.id]).length;
      const b = h('button', { class: `pill${k === sound ? ' on' : ''}` }, `${SOUNDS[k].label} ${have}/${WORDS[k].length}`);
      tap(b, () => { sound = k; draw(); });
      tabs.append(b);
    });
    grid.innerHTML = '';
    WORDS[sound].forEach((w) => {
      const n = state.album[w.id] || 0;
      const card = h('button', { class: `card${n ? '' : ' frost'}` }, h('span', { class: 'emo' }, w.emoji),
        n ? h('span', { class: 'stars' }, '⭐'.repeat(Math.min(5, Math.ceil(n / 2)))) : null);
      tap(card, () => {
        if (!n) { sfx.soft(); speak('Tento obrázok je ešte zamrznutý. Rozmrazíš ho čarovaním!'); return; }
        burst(card, { n: 8, emoji: '❄️', spread: 80 });
        playModel(w);
      }, { sound: false });
      grid.append(card);
    });
  };
  draw();
  speak('Tvoj album zamrznutých obrázkov.');
}
