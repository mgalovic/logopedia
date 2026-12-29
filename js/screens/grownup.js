// Grown-up area: overview, settings, recordings, data, help (Slovak, readable UI)
import { h, tap, toast } from '../ui.js';
import { SOUNDS, SOUND_ORDER, STEPS, stepsFor, DRILLS, SYLLABLES, WORDS, SENTENCES, soundItem, MAX_STEP } from '../content.js';
import { state, save, setStep, replaceState, resetState, weekDoneCount, ensureNextSound, setMastered, NEXT_SOUND_AT, REVIEW_EVERY, tongueOf } from '../state.js';
import { speak, voices, refreshVoice, hasSlovakVoice, playModel, startRecorder, playBlob, unlockAudio, hasPublished } from '../audio.js';
import { mic } from '../mic.js';
import { putRec, getRec, delRec, hasRec } from '../db.js';

const TABS = [['overview', 'Prehľad'], ['settings', 'Nastavenia'], ['recordings', 'Nahrávky'], ['data', 'Údaje'], ['help', 'Pomoc']];

export function render(root, params, go) {
  let tab = params.tab || 'overview';
  const main = h('main');
  const nav = h('nav');
  const back = h('button', { class: 'pill small primary' }, '⬅ Späť do kráľovstva');
  tap(back, () => { mic.stop(); go('home'); }, { sound: false });
  root.append(h('header', {}, h('h2', {}, 'Pre dospelých'), nav, back), main);

  const drawNav = () => {
    nav.innerHTML = '';
    TABS.forEach(([id, label]) => {
      const b = h('button', { class: tab === id ? 'on' : '' }, label);
      tap(b, () => { tab = id; draw(); }, { sound: false });
      nav.append(b);
    });
  };
  let cleanupTab = null;
  const draw = () => {
    cleanupTab?.(); cleanupTab = null;
    drawNav(); main.innerHTML = '';
    cleanupTab = ({ overview, settings, recordings, data, help })[tab](main, draw) || null;
  };
  draw();
  return () => { cleanupTab?.(); mic.stop(); };
}

// ---------------------------------------------------------------- overview
function overview(main, redraw) {
  const days = Object.values(state.days).filter((d) => d.done).length;
  main.append(h('div', { class: 'box' },
    h('h3', {}, 'Celkovo'),
    h('p', {}, `Dni s dokončenou hrou: ${days} · tento týždeň: ${weekDoneCount()}/7 · snehové vločky: ${state.flakes} · kľúče: ${state.keys} · časti zámku: ${state.palace}`),
    h('p', { class: 'small' }, 'Postup na ďalší stupeň: 2 dni s aspoň 6 pokusmi a ≥ 80 % „Áno“. Návrat o stupeň: 2 dni pod 50 %. Stupeň môžete kedykoľvek zmeniť ručne.'),
    h('p', { class: 'small' }, `Ďalšia hláska (${SOUND_ORDER.filter((k) => k !== 'r').map((k) => SOUNDS[k].label).join(' → ')}) sa zapne sama, keď všetky práve učené hlásky dosiahnu stupeň ${NEXT_SOUND_AT} (slová). Učené hlásky sa striedajú po dňoch. Hláska, ktorá splní aj posledný stupeň, je zvládnutá a príde na rad už len približne každý ${REVIEW_EVERY}. deň.`)));

  const order = [...state.settings.activeSounds, ...SOUND_ORDER.filter((k) => !state.settings.activeSounds.includes(k) && state.progress[k].history.length)];
  if (!order.length) main.append(h('div', { class: 'box' }, h('p', {}, 'Zatiaľ žiadne údaje.')));
  for (const k of order) {
    const p = state.progress[k];
    const steps = h('div', { class: 'steps' }, ...stepsFor(k).map((s) => h('i', { class: s.n === p.step ? 'on' : s.n < p.step ? 'past' : '' }, `${s.n}. ${s.label}`)));
    const minus = h('button', { class: 'pill small' }, '− stupeň');
    const plus = h('button', { class: 'pill small' }, '+ stupeň');
    tap(minus, () => { setStep(k, p.step - 1, -1); redraw(); }, { sound: false });
    tap(plus, () => {
      if (setStep(k, p.step + 1, +1) && state.settings.activeSounds.includes(k)) {
        const added = ensureNextSound();
        if (added) toast(`Zapnutá ďalšia hláska: ${SOUNDS[added].label}`);
      }
      redraw();
    }, { sound: false });
    let masterBtn = null;
    if (p.step === MAX_STEP) {
      masterBtn = h('button', { class: 'pill small' }, p.mastered ? 'Zrušiť „zvládnutá“' : 'Označiť ako zvládnutú');
      tap(masterBtn, () => {
        setMastered(k, !p.mastered);
        if (p.mastered && state.settings.activeSounds.includes(k)) {
          const added = ensureNextSound();
          if (added) toast(`Zapnutá ďalšia hláska: ${SOUNDS[added].label}`);
        }
        redraw();
      }, { sound: false });
    }
    // last 14 real entries (per station)
    const hist = p.history.filter((x) => !x.marker).slice(-14);
    const bars = h('div', { class: 'bars' }, ...hist.map((x) => {
      const r = x.ok / x.n;
      return h('span', { class: r < 0.5 ? 'low' : '', style: { height: Math.max(6, r * 70) + 'px' }, title: `${x.d} · stupeň ${x.step} · ${x.ok}/${x.n}` });
    }));
    const att = state.attempts.filter((a) => a.sound === k && a.step > 0);
    const okN = att.filter((a) => a.ok).length;
    main.append(h('div', { class: 'box' },
      h('h3', {}, `Hláska ${SOUNDS[k].label} – ${SOUNDS[k].friendName}`,
        p.mastered ? ` · ✓ zvládnutá (${p.mastered})` : '',
        state.settings.activeSounds.includes(k) ? '' : ' · vypnutá'),
      steps,
      h('div', { class: 'field' }, minus, plus, masterBtn, h('span', { class: 'small' }, `Pokusy spolu: ${att.length}, z toho „Áno“: ${okN}${att.length ? ` (${Math.round((okN / att.length) * 100)} %)` : ''}`)),
      hist.length ? h('div', {}, h('div', { class: 'small' }, 'Úspešnosť po hrách (posledných 14):'), bars) : null));
  }

  // listening
  const lis = state.attempts.filter((a) => a.step === 0);
  if (lis.length) {
    const ok = lis.filter((a) => a.ok).length;
    main.append(h('div', { class: 'box' }, h('h3', {}, 'Počúvanie'), h('p', {}, `Odpovede: ${lis.length}, správne: ${ok} (${Math.round((ok / lis.length) * 100)} %)`)));
  }
}

// ---------------------------------------------------------------- settings
function settings(main, redraw) {
  const s = state.settings;
  const name = h('input', { type: 'text', value: state.profile.name, maxlength: 24 });
  const princess = h('input', { type: 'text', value: state.profile.princess || 'Snežienka', maxlength: 24 });
  name.addEventListener('change', () => { state.profile.name = name.value.trim(); save(); });
  princess.addEventListener('change', () => { state.profile.princess = princess.value.trim() || 'Snežienka'; save(); });

  const chipRow = (opts, isOn, onTap) => {
    const row = h('div', { class: 'chips' });
    opts.forEach(([v, l]) => { const c = h('button', { class: `chip${isOn(v) ? ' on' : ''}` }, l); tap(c, () => { onTap(v); save(); redraw(); }, { sound: false }); row.append(c); });
    return row;
  };

  const sounds = chipRow(SOUND_ORDER.map((k) => [k, SOUNDS[k].label]), (k) => s.activeSounds.includes(k),
    (k) => { s.activeSounds = s.activeSounds.includes(k) ? s.activeSounds.filter((x) => x !== k) : [...s.activeSounds, k]; if (!s.activeSounds.length) s.activeSounds = [k]; });
  const len = chipRow([[4, '4 hry'], [5, '5 hier'], [6, '6 hier'], [7, '7 hier']], (v) => s.sessionLength === v, (v) => { s.sessionLength = v; });
  const focus = chipRow([['', 'Žiadna'], ...s.activeSounds.map((k) => [k, SOUNDS[k].label])], (v) => (s.activeSounds.includes(s.focusSound) ? s.focusSound : '') === v, (v) => { s.focusSound = v; });
  const tongue = chipRow([['up', 'hore za hornými zubami'], ['down', 'dole za dolnými zubami']], (v) => (s.tongueSZ || 'up') === v, (v) => { s.tongueSZ = v; });
  const mode = chipRow([['together', 'Spolu s dospelým'], ['alone', 'Sama (len bezpečné hry)']], (v) => s.mode === v, (v) => { s.mode = v; });
  const micOn = chipRow([[true, 'Mikrofón zapnutý'], [false, 'Bez mikrofónu (tlačidlo)']], (v) => s.mic === v, (v) => { s.mic = v; });
  const autoNext = chipRow([[true, 'Ďalšiu hlásku pridať automaticky'], [false, 'Hlásky vyberám ručne']], (v) => (s.autoNext !== false) === v,
    (v) => { s.autoNext = v; if (v) ensureNextSound(); });

  // mic test
  const meter = h('div', { class: 'meter' }, h('b'));
  const state_ = h('span', { class: 'small' }, '');
  const sens = h('input', { type: 'range', min: 0.4, max: 3, step: 0.1, value: s.micSensitivity });
  sens.addEventListener('input', () => { s.micSensitivity = +sens.value; save(); });
  const testBtn = h('button', { class: 'pill small' }, '🎤 Test mikrofónu');
  let unsub = null;
  tap(testBtn, async () => {
    unlockAudio();
    if (!(await mic.start({ force: true }))) { state_.textContent = 'Mikrofón nie je dostupný.'; return; }
    unsub?.();
    unsub = mic.subscribe((e) => { meter.firstChild.style.width = e.level * 100 + '%'; state_.textContent = e.active ? '● zvuk' : ''; });
  }, { sound: false });

  // voices
  const vs = voices();
  const sel = h('select', {}, h('option', { value: '' }, 'automaticky'), ...vs.map((v) => h('option', { value: v.voiceURI, selected: v.voiceURI === s.voiceURI }, `${v.name} (${v.lang})`)));
  sel.addEventListener('change', () => { s.voiceURI = sel.value; save(); refreshVoice(); });
  const vtest = h('button', { class: 'pill small' }, '🔊 Test');
  tap(vtest, () => { unlockAudio(); speak('Hadík Sisko syčí: sss. Tri tričká sú v triede.'); }, { sound: false });

  main.append(
    h('div', { class: 'box' }, h('h3', {}, 'Mená'),
      h('div', { class: 'field' }, h('label', {}, 'Meno dieťaťa'), name),
      h('div', { class: 'field' }, h('label', {}, 'Meno princeznej'), princess)),
    h('div', { class: 'box' }, h('h3', {}, 'Precvičované hlásky'), sounds,
      h('p', { class: 'small' }, 'Zapnuté hlásky sa striedajú po dňoch. Hlavná hláska má v každej hre približne polovicu úloh.'),
      autoNext,
      h('p', { class: 'small' }, `Automaticky: keď všetky práve učené hlásky dosiahnu stupeň ${NEXT_SOUND_AT} (slová), zapne sa ďalšia hláska v poradí ${SOUND_ORDER.filter((k) => k !== 'r').map((k) => SOUNDS[k].label).join(' → ')}. Zvládnuté hlásky (splnený aj stupeň ${MAX_STEP}) prídu na rad približne každý ${REVIEW_EVERY}. deň.`)),
    h('div', { class: 'box' }, h('h3', {}, 'Hlavná hláska (asi polovica každej hry)'), focus,
      h('p', { class: 'small' }, 'Keď je hlavná hláska upevnená, zvoľte „Žiadna“ alebo inú hlásku.')),
    h('div', { class: 'box' }, h('h3', {}, 'Konček jazyka pri S a Z'), tongue,
      h('p', { class: 'small' }, 'Materiály od logopédky majú pri C a DZ konček jazyka dole za dolnými rezákmi. Pri S a Z zostáva doterajšie nastavenie (hore), kým to s logopédkou nepotvrdíte.')),
    h('div', { class: 'box' }, h('h3', {}, 'Dĺžka dennej hry'), len),
    h('div', { class: 'box' }, h('h3', {}, 'Režim'), mode,
      h('p', { class: 'small' }, '„Sama“: iba počúvanie, rozcvička s mikrofónom a bzučanie so zatvorenými zúbkami – hry, pri ktorých sa chyba nedá natrénovať. Pokusy sa vtedy nezapočítavajú do postupu.')),
    h('div', { class: 'box' }, h('h3', {}, 'Mikrofón'), micOn,
      h('div', { class: 'field' }, testBtn, meter, state_),
      h('div', { class: 'field' }, h('label', {}, 'Citlivosť'), h('span', { class: 'small' }, 'menej'), sens, h('span', { class: 'small' }, 'viac')),
      h('p', { class: 'small' }, 'Mikrofón iba rozhýbe hru (koľko dlho/ako často znie zvuk). Nikdy neposudzuje správnosť a nič sa neukladá ani neodosiela.')),
    h('div', { class: 'box' }, h('h3', {}, 'Hlas'), h('div', { class: 'field' }, sel, vtest),
      h('p', { class: 'small' }, hasSlovakVoice() ? '✓ Slovenský hlas je aktívny.' : 'Slovenský hlas sa nenašiel. iPad: Nastavenia → Prístupnosť → Hovorený obsah → Hlasy → Slovenčina.')),
  );
  return () => unsub?.();
}

// ---------------------------------------------------------------- recordings
function recordings(main, redraw) {
  let sound = recordings.sound || state.settings.activeSounds[0] || 't';
  const chips = h('div', { class: 'chips' }, ...SOUND_ORDER.map((k) => {
    const c = h('button', { class: `chip${k === sound ? ' on' : ''}` }, SOUNDS[k].label);
    tap(c, () => { recordings.sound = k; redraw(); }, { sound: false });
    return c;
  }));
  main.append(h('div', { class: 'box' },
    h('h3', {}, 'Nahrávky vzorov'),
    h('p', {}, 'Ťuknite na ● – nahrávanie začne, ďalším ťuknutím skončí. ▶ prehrá, 🗑 zmaže. Nahrávky majú prednosť pred syntetickým hlasom a zostávajú len v tomto zariadení.'),
    h('p', { class: 'small' }, '„Šušlavo“ = zámerne nesprávne (jazýček medzi zúbkami). Používa sa len v počúvacej hre „Ktoré kúzlo je pravé?“.'),
    h('p', { class: 'small' }, 'Modré ● = zverejnená nahrávka zo štúdia (platí pre všetky zariadenia). Zelené ● = nahrávka v tomto zariadení – má prednosť. Najlepšie je nahrávať raz v štúdiu na počítači (pozri Pomoc).'),
    chips));

  let active = null; // { key, rec, btn }
  const stopActive = async () => {
    if (!active) return;
    const { key, rec, btn } = active; active = null;
    const blob = await rec.stop();
    btn.classList.remove('rec');
    if (blob.size > 800) { await putRec(key, blob); toast('Uložené ✓'); } else toast('Nahrávka je prázdna');
    redraw();
  };

  const row = (item, label, emoji, withLisp) => {
    const r = h('div', { class: 'rec-row' }, h('span', { class: 'emo' }, emoji || ''), h('span', { class: 'lbl' }, label));
    const slot = (key, title) => {
      const has = hasRec(key);
      const pub = hasPublished(key);
      const recB = h('button', { class: has ? 'has' : pub ? 'pub' : '', title: `Nahrať ${title}` }, '●');
      const play = h('button', { title: 'Prehrať' }, '▶');
      const del = h('button', { title: 'Zmazať' }, '🗑');
      tap(recB, async () => {
        unlockAudio();
        if (active) { await stopActive(); return; }
        if (!(await mic.start({ force: true }))) { toast('Mikrofón nie je dostupný'); return; }
        active = { key, rec: startRecorder(mic.getStream()), btn: recB };
        recB.classList.add('rec');
        setTimeout(() => { if (active?.key === key) stopActive(); }, 8000);
      }, { sound: false });
      tap(play, async () => {
        unlockAudio();
        playModel(item, { variant: key.endsWith(':lisp') ? 'lisp' : 'ok' });
      }, { sound: false });
      tap(del, async () => { if (hasRec(key)) { await delRec(key); redraw(); } }, { sound: false });
      const box = h('span', { style: { display: 'inline-flex', gap: '6px', alignItems: 'center' } }, h('span', { class: 'sub' }, title), recB, play);
      if (has) box.append(del);
      return box;
    };
    r.append(slot(item.id, 'správne'));
    if (withLisp) r.append(slot(item.id + ':lisp', 'šušlavo'));
    return r;
  };

  const box = (title, rows) => h('div', { class: 'box' }, h('h3', {}, title), ...rows);
  main.append(box('Samotný zvuk', [row(soundItem(sound), `${SOUNDS[sound].label} – „${SOUNDS[sound].spell}“`, '✨', true)]));
  if (DRILLS[sound]) main.append(box('Cvičenia s prstom', DRILLS[sound].map((d) => row(d, d.text, '☝️', false))));
  main.append(box('Slová', WORDS[sound].map((w) => row(w, w.text, w.emoji, true))));
  main.append(box('Slabiky', SYLLABLES[sound].map((y) => row(y, y.text, '', false))));
  main.append(box('Vety', SENTENCES[sound].map((x) => row(x, x.text, x.emoji, false))));
  return () => { if (active) stopActive(); };
}

// ---------------------------------------------------------------- data
function data(main, redraw) {
  const download = (name, text, type) => {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    document.body.append(a); a.click(); a.remove();
  };
  const exp = h('button', { class: 'pill small' }, '⬇ Záloha (JSON)');
  tap(exp, () => download(`kralovstvo-zaloha-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state), 'application/json'), { sound: false });
  const csv = h('button', { class: 'pill small' }, '⬇ Pokusy (CSV) pre logopédku');
  tap(csv, () => {
    const rows = [['datum', 'cas', 'hlaska', 'stupen', 'polozka', 'spravne', 'hra']]
      .concat(state.attempts.map((a) => [a.d, new Date(a.ts).toTimeString().slice(0, 5), a.sound, a.step === 0 ? 'počúvanie' : a.step, a.item || '', a.ok, a.game]));
    download(`kralovstvo-pokusy-${new Date().toISOString().slice(0, 10)}.csv`, '﻿' + rows.map((r) => r.join(';')).join('\n'), 'text/csv');
  }, { sound: false });
  const file = h('input', { type: 'file', accept: 'application/json', style: { display: 'none' } });
  const imp = h('button', { class: 'pill small' }, '⬆ Obnoviť zo zálohy');
  tap(imp, () => file.click(), { sound: false });
  file.addEventListener('change', async () => {
    try {
      const obj = JSON.parse(await file.files[0].text());
      if (!obj || obj.v !== 1) throw new Error('bad');
      replaceState(obj); toast('Obnovené ✓'); redraw();
    } catch { toast('Súbor sa nedá načítať'); }
  });
  let armed = false;
  const reset = h('button', { class: 'pill small danger' }, 'Vymazať všetky údaje');
  tap(reset, () => {
    if (!armed) { armed = true; reset.textContent = 'Naozaj? Ťuknite znova na potvrdenie'; setTimeout(() => { armed = false; reset.textContent = 'Vymazať všetky údaje'; }, 4000); return; }
    resetState(); toast('Vymazané'); location.reload();
  }, { sound: false });

  // recent log
  const last = state.attempts.slice(-30).reverse();
  const table = h('table', { class: 'log' }, h('tr', {}, ...['Dátum', 'Hláska', 'Stupeň', 'Položka', '✓', 'Hra'].map((t) => h('th', {}, t))),
    ...last.map((a) => h('tr', {}, h('td', {}, a.d), h('td', {}, a.sound), h('td', {}, a.step || 'počúv.'), h('td', {}, (a.item || '').split(':').pop()), h('td', {}, a.ok ? '✓' : '↺'), h('td', {}, a.game))));

  main.append(
    h('div', { class: 'box' }, h('h3', {}, 'Záloha a export'),
      h('p', { class: 'small' }, 'Pokrok je uložený len v tomto zariadení. Občas si stiahnite zálohu (nahrávky sa do zálohy neukladajú).'),
      h('div', { class: 'field' }, exp, csv, imp, file)),
    h('div', { class: 'box' }, h('h3', {}, 'Posledné pokusy'), last.length ? table : h('p', {}, 'Zatiaľ nič.')),
    h('div', { class: 'box' }, h('h3', {}, 'Vymazanie'), reset),
  );
}

// ---------------------------------------------------------------- help
function help(main) {
  const p = (t) => h('p', {}, t);
  main.append(
    h('div', { class: 'box' }, h('h3', {}, 'Ako prebieha denná hra'),
      p('1) Rozcvička pre jazýček (cvičenia od logopédky). 2) Počúvanie – dieťa rozlišuje správny a šušlavý zvuk. 3–5) Čarovanie zvukmi: zvuk sám, slabiky, slová, vety – podľa stupňa.'),
      p('Na konci sa naplní čarovný krištáľ, niekedy príde odmena a princezná dá úlohu do bežného dňa. Po 5 dňoch v týždni je ľadový bál.')),
    h('div', { class: 'box' }, h('h3', {}, 'Ako hodnotiť'),
      p('✨ Áno – jazýček zostal doma za zúbkami a zvuk bol čistý. ↺ Ešte raz – jazýček vykukol alebo zvuk bol šušlavý. Pri pochybnostiach radšej „Ešte raz“.'),
      p('Chváľte snahu, nie dokonalosť. Hru kedykoľvek ukončíte podržaním ✕ vľavo hore. Zrkadlo 🪞 ukáže tvár – dieťa vidí, či jazýček zostáva vnútri.')),
    h('div', { class: 'box' }, h('h3', {}, 'Hláska R – ako na to'),
      p('Základ: veľký úsmev, zúbky trochu otvorené, konček jazyka hore za hornými zubami, vzduch ide STREDOM. Dieťa si dá prst tesne pred pery: pri správnom R ho vzduch fúka, pri bočnom nie.'),
      p('Postup: 1) fúkanie, t-t-t a d-d-d na prst → 2) tda-tda, d-d-drrr, trrr → 3) slabiky s „i“ (tri, dri, pri) → 4) slová s „ri“ v strede → 5) ostatné slová s R v strede → 6) R na začiatku a na konci → vety → rozprávanie.'),
      p('Áno dávajte len vtedy, keď vzduch išiel stredom. Keď R uniká bokom alebo sa tvorí v hrdle, nenechajte ho opakovať: vráťte sa k t-t-t / d-d-d, prípadne v Prehľade znížte stupeň.'),
      p('Slovo, ktoré sa opakovane nedarí, radšej vynechajte a skúste iné. Mimo hry R stále neopravujte – prenesie sa postupne. Lepšie je 5–10 minút aj viackrát denne než jedno dlhé cvičenie.'),
      h('p', { class: 'small' }, 'Zdroje: pokyny a slová od logopédky; zssambra.sk a modrykonik.sk (nácvik cez T/D). Nenahrádza pokyny logopédky.')),
    h('div', { class: 'box' }, h('h3', {}, 'Poloha úst pri jednotlivých hláskach'),
      ...SOUND_ORDER.map((k) => h('p', {}, h('b', {}, `${SOUNDS[k].label} (jazyk ${tongueOf(k) === 'up' ? 'hore' : 'dole'}): `), SOUNDS[k].tip))),
    h('div', { class: 'box' }, h('h3', {}, 'Odmeny'),
      p('Za deň príde najviac jedna odmena a niektoré dni sú bez nej. Pri dennom cvičení sú to približne 2 – 3 kľúče a jedna nová časť zámku za týždeň, v náhodnom poradí. Za 5 dní po sebe je kľúč istý, potom za každých ďalších 7 dní bez prestávky. Ukazujú to hviezdičky na úvodnej obrazovke. V pokladnici 🎁 ním dieťa otvorí zvieratko, dopravný prostriedok, stavbu alebo oblečenie. Vybrané zvieratko rastie s každým dokončeným dňom.')),
    h('div', { class: 'box' }, h('h3', {}, 'Stupne (ostatné hlásky)'), ...STEPS.map((s) => h('p', {}, h('b', {}, `${s.n}. ${s.label}: `), s.hint))),
    h('div', { class: 'box' }, h('h3', {}, 'Nahrávacie štúdio (na počítači)'),
      p('Vzory sa najlepšie nahrajú raz na počítači v nahrávacom štúdiu (súbor tools/studio.command v priečinku aplikácie). Po kliknutí na „Zverejniť na web“ ich dostanú všetky zariadenia automaticky.'),
      p('Nahrávky sa pri prehrávaní automaticky orežú (ticho na začiatku a na konci) a zosilnia na rovnakú hlasitosť.')),
    h('div', { class: 'box' }, h('h3', {}, 'Súkromie'),
      p('Žiadne účty, žiadna analytika. Mikrofón a kamera fungujú len počas hry a nič neodosielajú. Pokrok a nahrávky urobené v tomto zariadení zostávajú len v ňom. Vzory nahraté v štúdiu sú po zverejnení súčasťou webu – sú verejne dostupné.')),
    h('div', { class: 'box' }, h('h3', {}, 'Dôležité'),
      p('Aplikácia nenahrádza logopéda. Poradie hlások, polohu jazyka a zoznamy slov konzultujte s vašou logopédkou.')),
  );
}
