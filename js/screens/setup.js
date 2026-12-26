// First-run setup for the adult
import { h, tap } from '../ui.js';
import { SOUNDS, SOUND_ORDER } from '../content.js';
import { state, save } from '../state.js';
import { speak, voices, hasSlovakVoice, refreshVoice } from '../audio.js';
import { backdrop } from './common.js';

export function render(root, params, go) {
  root.append(backdrop());
  const s = state.settings;
  const sheet = h('div', { class: 'sheet' });
  const layer = h('div', { class: 'layer setup' }, sheet);
  root.append(layer);

  const name = h('input', { type: 'text', value: state.profile.name, placeholder: 'napr. Ema', maxlength: 24 });
  const princess = h('input', { type: 'text', value: state.profile.princess || 'Snežienka', maxlength: 24 });

  const chips = h('div', { class: 'chips' });
  const drawChips = () => {
    chips.innerHTML = '';
    SOUND_ORDER.forEach((k) => {
      const c = h('button', { class: `chip${s.activeSounds.includes(k) ? ' on' : ''}` }, SOUNDS[k].label);
      tap(c, () => {
        s.activeSounds = s.activeSounds.includes(k) ? s.activeSounds.filter((x) => x !== k) : [...s.activeSounds, k];
        drawChips();
      }, { sound: false });
      chips.append(c);
    });
  };
  drawChips();

  const lenChips = h('div', { class: 'chips' });
  const drawLen = () => {
    lenChips.innerHTML = '';
    [[4, 'krátko (~8 min)'], [5, 'normálne (~10 min)'], [6, 'dlhšie (~12 min)']].forEach(([n, l]) => {
      const c = h('button', { class: `chip${s.sessionLength === n ? ' on' : ''}` }, l);
      tap(c, () => { s.sessionLength = n; drawLen(); }, { sound: false });
      lenChips.append(c);
    });
  };
  drawLen();

  const voiceNote = h('p', { class: 'small' });
  const checkVoice = () => {
    refreshVoice();
    voiceNote.textContent = hasSlovakVoice()
      ? '✓ Slovenský hlas je k dispozícii.'
      : (voices().length
        ? 'Slovenský hlas sa nenašiel, používa sa český. Na iPade: Nastavenia → Prístupnosť → Hovorený obsah → Hlasy → Slovenčina → stiahnuť „Laura“.'
        : 'Hlas sa ešte načítava alebo chýba. Na iPade: Nastavenia → Prístupnosť → Hovorený obsah → Hlasy → Slovenčina.');
  };
  setTimeout(checkVoice, 600);
  const test = h('button', { class: 'pill small' }, '🔊 Vyskúšať hlas');
  tap(test, () => { checkVoice(); speak(`Ahoj! Ja som princezná ${princess.value || 'Snežienka'}.`); });

  const done = h('button', { class: 'pill primary' }, 'Hotovo – do kráľovstva ✨');
  tap(done, () => {
    state.profile.name = name.value.trim();
    state.profile.princess = princess.value.trim() || 'Snežienka';
    if (!s.activeSounds.length) s.activeSounds = ['t'];
    state.setupDone = true;
    save();
    go('home', { greet: true });
  });

  sheet.append(
    h('h1', {}, 'Vitajte v Ľadovom kráľovstve'),
    h('div', { class: 'box' },
      h('h3', {}, 'Pre dospelých'),
      h('p', {}, 'Krátke denné hry (okolo 10 minút) na precvičovanie hlások. Dieťa hrá spolu s dospelým. ',
        h('b', {}, 'O správnosti rozhoduje vždy dospelý'), ' tlačidlami ✨ „Áno!“ a ↺ „Ešte raz“ vpravo dole.'),
      h('p', {}, 'Áno dávajte len vtedy, keď jazýček zostal doma za zúbkami (pri R: keď vzduch išiel stredom). Keď si nie ste istí, dajte „Ešte raz“ – bez výčitiek, hra to podá hravo.'),
      h('p', { class: 'small' }, 'Všetky údaje a nahrávky zostávajú len v tomto zariadení. Oblasť pre dospelých otvoríte podržaním ⚙️ vpravo hore na 2 sekundy.')),
    h('div', { class: 'box' },
      h('div', { class: 'field' }, h('label', {}, 'Meno dieťaťa'), name),
      h('div', { class: 'field' }, h('label', {}, 'Meno princeznej'), princess),
      h('p', { class: 'small' }, 'Dieťa si môže princeznú pomenovať samo.')),
    h('div', { class: 'box' },
      h('h3', {}, 'Ktoré hlásky precvičujeme?'),
      h('p', { class: 'small' }, 'Odporúčané poradie (overiť s logopédkou): T → C → S → Z, potom Š → Ž → Č, potom Ť → Ď → Ň → Ľ. R má vlastný postup a ako hlavná hláska zaberie asi polovicu hry.'),
      chips),
    h('div', { class: 'box' }, h('h3', {}, 'Dĺžka dennej hry'), lenChips),
    h('div', { class: 'box' }, h('h3', {}, 'Hlas'), test, voiceNote,
      h('p', { class: 'small' }, 'Vzory slov môže nahrať mamka alebo ocko v oblasti pre dospelých (Nahrávky). Nahrávky majú prednosť pred syntetickým hlasom.')),
    h('div', { style: { textAlign: 'center', marginTop: '10px' } }, done),
  );
}
