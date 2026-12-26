// Courtyard (Nádvorie): drag unlocked decorations into the palace yard
import { h, frag, burst } from '../ui.js';
import * as art from '../art.js';
import { DECOR, BUILDINGS } from '../content.js';
import { state, save, isUnlocked, palaceLevel } from '../state.js';
import { speak, sfx } from '../audio.js';
import { backdrop, snowfall, backButton, artBox } from './common.js';

// ids of buildings are prefixed, because decorations and buildings share the saved list
const ALL = [...BUILDINGS.map((b) => ({ ...b, id: `b-${b.id}` })), ...DECOR];
const MAX_PLACED = 150;

export function render(root, params, go) {
  root.append(backdrop(), snowfall(12));
  const yard = h('div', { class: 'yard' });
  const pal = artBox(() => art.palace(palaceLevel()), '', '🏰');
  Object.assign(pal.style, { position: 'absolute', left: '50%', top: '4%', transform: 'translateX(-50%)', width: 'min(80vw, 90vh)', height: 'min(45vh, 50vw)', opacity: 0.9 });
  yard.append(pal);
  const tray = h('div', { class: 'tray' });
  root.append(yard, tray, backButton(() => go('home')));

  const placeEl = (d, idx) => {
    const def = ALL.find((x) => x.id === d.id);
    if (!def) return;
    const el = h('div', { class: `placed${def.big ? ' big' : ''}`, style: { left: d.x + '%', top: d.y + '%' } }, def.emoji);
    drag(el, def, idx);
    yard.append(el);
  };
  const drawYard = () => {
    yard.querySelectorAll('.placed').forEach((e) => e.remove());
    state.courtyard.forEach(placeEl);
  };

  // pointer drag: from tray (new) or existing (idx)
  function drag(source, def, idx = null) {
    source.addEventListener('pointerdown', (e) => {
      if (!isUnlocked(def)) { sfx.soft(); speak(def.key ? 'Toto otvoríš kľúčom v pokladnici.' : 'Táto ozdoba sa odomkne neskôr.'); return; }
      e.preventDefault();
      const ghost = h('div', { class: 'dragging' }, def.emoji);
      document.body.append(ghost);
      if (idx != null) source.style.opacity = '0.25';
      const move = (ev) => { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; };
      move(e);
      const up = (ev) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        ghost.remove();
        const trayRect = tray.getBoundingClientRect();
        const inTray = ev.clientY > trayRect.top - 10;
        if (idx != null) state.courtyard.splice(idx, 1);
        if (!inTray) {
          const x = (ev.clientX / innerWidth) * 100, y = (ev.clientY / innerHeight) * 100;
          state.courtyard.push({ id: def.id, x: +x.toFixed(1), y: +y.toFixed(1) });
          sfx.pop(); burst({ x: ev.clientX, y: ev.clientY }, { n: 8, emoji: '✨', spread: 70 });
        }
        if (state.courtyard.length > MAX_PLACED) state.courtyard.shift();
        save(); drawYard();
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  }

  // owned things first; locked buildings are shown in the treasury only
  ALL.filter((d) => !d.key || isUnlocked(d)).forEach((d) => {
    const open = isUnlocked(d);
    const it = h('div', { class: 'it' }, h('span', { class: open ? '' : 'locked' }, d.emoji));
    if (!open) it.append(h('span', { class: 'lock-badge' }, `❄️${d.unlockAt}`));
    drag(it, d);
    tray.append(it);
  });
  drawYard();
  speak('Nádvorie. Potiahni ozdobu alebo stavbu tam, kam chceš!');
}
