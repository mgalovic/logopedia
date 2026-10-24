// Wardrobe (Šatník): dress up the avatar with unlocked items
import { h, frag, tap, burst } from '../ui.js';
import * as art from '../art.js';
import { WARDROBE } from '../content.js';
import { state, save, isUnlocked } from '../state.js';
import { speak, sfx } from '../audio.js';
import { backdrop, snowfall, backButton, artBox } from './common.js';

const CATS = [['hair', '🎨'], ['style', '💇‍♀️'], ['dress', '👗'], ['cape', '🧥'], ['crown', '👑']];
const SAY = { hair: 'Farba vlasov', style: 'Účes', dress: 'Šaty', cape: 'Plášť', crown: 'Korunka' };

export function render(root, params, go) {
  let cat = 'dress';
  root.append(backdrop(), snowfall(12), backButton(() => go('home')));
  const preview = h('div', { class: 'preview bob' });
  const cats = h('div', { class: 'cats' });
  const opts = h('div', { class: 'opts' });
  root.append(h('div', { class: 'layer wardrobe' }, preview, h('div', { class: 'panel' }, cats, opts)));

  const drawPreview = () => { preview.innerHTML = ''; try { preview.append(frag(art.avatar(state.profile.avatar, { pose: 'wave' }))); } catch { preview.textContent = '👧'; } };
  const drawCats = () => {
    cats.innerHTML = '';
    CATS.forEach(([c, emo]) => {
      const b = h('button', { class: `ice-btn${c === cat ? ' on' : ''}`, 'aria-label': SAY[c] }, emo);
      tap(b, () => { cat = c; speak(SAY[c]); drawCats(); drawOpts(); });
      cats.append(b);
    });
  };
  const drawOpts = () => {
    opts.innerHTML = '';
    WARDROBE[cat].forEach((it) => {
      const open = isUnlocked(it);
      const on = state.profile.avatar[cat] === it.id;
      const b = h('button', { class: `opt${on ? ' on' : ''}` });
      let inner;
      if (it.color) inner = h('div', { class: 'dot', style: { background: it.color } });
      else if (it.id === 'none') inner = h('div', { style: { fontSize: '40px' } }, '🚫');
      else inner = artBox(() => art.avatar({ ...state.profile.avatar, [cat]: it.id }), 'mini');
      if (!open) { inner.classList.add('locked'); b.append(inner, h('span', { class: 'lock-badge' }, `❄️${it.unlockAt}`)); }
      else b.append(inner);
      tap(b, () => {
        if (!open) { sfx.soft(); speak('Toto sa odomkne, keď nazbieraš viac snehových vločiek.'); return; }
        state.profile.avatar[cat] = it.id; save();
        sfx.sparkle(); burst(preview, { n: 12, emoji: '✨', spread: 120 });
        drawPreview(); drawOpts();
      }, { sound: false });
      opts.append(b);
    });
  };
  drawPreview(); drawCats(); drawOpts();
  speak('Šatník. Vyber si, čo si oblečieš!');
}
