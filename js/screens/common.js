// Shared bits for screens
import { h, frag, tap } from '../ui.js';
import * as art from '../art.js';
import { SOUNDS } from '../content.js';

export function backdrop() {
  const el = h('div', { class: 'backdrop' });
  try { el.append(frag(art.backdrop())); } catch { el.style.background = 'linear-gradient(#1d2452, #6a5bb5)'; }
  return el;
}

export function snowfall(n = 22) {
  const el = h('div', { class: 'snowfall' });
  for (let i = 0; i < n; i++) {
    el.append(h('i', {
      style: {
        left: Math.random() * 100 + '%',
        fontSize: 8 + Math.random() * 14 + 'px',
        animationDuration: 9 + Math.random() * 12 + 's',
        animationDelay: -Math.random() * 20 + 's',
        opacity: 0.4 + Math.random() * 0.5,
      },
    }, '❄'));
  }
  return el;
}

export function backButton(onBack) {
  const b = h('button', { class: 'ice-btn back-btn', 'aria-label': 'Späť' }, '⬅');
  tap(b, onBack);
  return b;
}

// SVG art into a sized box; falls back to an emoji if art fails
export function artBox(svg, cls = '', fallback = '❄️') {
  const el = h('div', { class: cls });
  try { el.append(frag(svg())); } catch { el.textContent = fallback; el.style.fontSize = '64px'; }
  return el;
}

export const FRIEND_OF = Object.fromEntries(Object.entries(SOUNDS).map(([k, s]) => [k, s.friend]));

// Stars for the days of a streak, ending in the key they earn
export const streakStars = (done, of) => [
  ...Array.from({ length: of }, (_, i) => h('i', { class: i < done ? 'on' : '' }, '★')), h('span', {}, '🗝️')];
