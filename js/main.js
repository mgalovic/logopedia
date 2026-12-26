// Boot and screen router
import { h, frag, tap } from './ui.js';
import { state } from './state.js';
import { initDB } from './db.js';
import { unlockAudio, loadPublished, prefetchPublished } from './audio.js';
import * as art from './art.js';
import { backdrop, snowfall } from './screens/common.js';
import * as home from './screens/home.js';
import * as setup from './screens/setup.js';
import * as grownup from './screens/grownup.js';
import * as wardrobe from './screens/wardrobe.js';
import * as album from './screens/album.js';
import * as courtyard from './screens/courtyard.js';
import * as treasury from './screens/treasury.js';
import * as session from './session.js';

const SCREENS = { home, setup, grownup, wardrobe, album, courtyard, treasury, session };
const app = document.getElementById('app');
let cleanup = null;

export function go(name, params = {}) {
  try { cleanup?.(); } catch { /* ignore */ }
  cleanup = null;
  app.innerHTML = '';
  const root = h('div', { class: `screen ${name}` });
  app.append(root);
  cleanup = SCREENS[name].render(root, params, go) || null;
}

function splash() {
  app.innerHTML = '';
  const root = h('div', { class: 'screen splash' });
  const btn = h('button', { class: 'start pulse', 'aria-label': 'Začať' });
  try { btn.append(frag(art.crystal(1))); } catch { btn.textContent = '💎'; btn.style.fontSize = '120px'; }
  root.append(backdrop(), snowfall(), h('div', { class: 'layer splash' }, h('h1', {}, 'Ľadové kráľovstvo'), btn));
  app.append(root);
  tap(btn, () => {
    unlockAudio();
    go(state.setupDone ? 'home' : 'setup', { greet: true });
  });
}

async function boot() {
  if (location.search.includes('dev')) window.__go = go; // test hook
  const pub = loadPublished();
  await Promise.race([Promise.all([initDB(), pub]), new Promise((r) => setTimeout(r, 1500))]); // never block start-up
  pub.then(() => setTimeout(prefetchPublished, 4000));
  splash();
  navigator.storage?.persist?.().catch(() => {}); // ask the browser never to clear the saved progress
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

// Stop iOS pinch / double-tap zoom gestures
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());

boot();
