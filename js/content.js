// All game content: sounds, therapy steps, words, syllables, sentences, rewards.
// Slovak only for now. Word lists are a starting point to be reviewed with the speech therapist.

// kind: 'sustain' = can be held (s, z, š, ž); 'burst' = short release (t, ť, c, č)
export const SOUNDS = {
  t: { id: 't', label: 'T', kind: 'burst', friend: 'clock', friendName: 'Hodiny na veži', spell: 'tik-tak',
       intro: 'Hodiny na veži robia tik tak. Jazýček skáče hore za zúbky.', pair: 'ť' },
  c: { id: 'c', label: 'C', kind: 'burst', friend: 'icicle', friendName: 'Cencúlik', spell: 'c c c',
       intro: 'Cencúlik cinká: c, c, c. Jazýček býva hore v zámku.', pair: 'č' },
  s: { id: 's', label: 'S', kind: 'sustain', friend: 'frost', friendName: 'Mrazivé kúzlo', spell: 'sss',
       intro: 'Mrazivé kúzlo robí sss. Zúbky sú zatvorené a jazýček je hore v zámku.', pair: 'š' },
  z: { id: 'z', label: 'Z', kind: 'sustain', friend: 'bee', friendName: 'Ľadová včielka Bzučka', spell: 'bzzz',
       intro: 'Ľadová včielka Bzučka bzučí: bzzz. Jazýček zostáva v zámku.', pair: 'ž' },
  š: { id: 'š', label: 'Š', kind: 'sustain', friend: 'snowman', friendName: 'Snehuliak Snehuľko', spell: 'ššš',
       intro: 'Snehuliak Snehuľko sa šmýka na sánkach: ššš.', pair: 's' },
  ž: { id: 'ž', label: 'Ž', kind: 'sustain', friend: 'aurora', friendName: 'Žiarka', spell: 'žžž',
       intro: 'Žiarka, polárna žiara, tancuje a spieva: žžž.', pair: 'z' },
  č: { id: 'č', label: 'Č', kind: 'burst', friend: 'bullfinch', friendName: 'Hýľ Čvirik', spell: 'čvirik',
       intro: 'Hýľ Čvirik spieva: čvirik, čiv, čiv.', pair: 'c' },
  ť: { id: 'ť', label: 'Ť', kind: 'burst', friend: 'door', friendName: 'Ťuk-ťuk na dvere', spell: 'ťuk ťuk',
       intro: 'Zaklop na dvere princeznej: ťuk, ťuk.', pair: 't' },
};

// Proposed therapy order (to confirm with the speech therapist)
export const SOUND_ORDER = ['t', 'c', 's', 'z', 'š', 'ž', 'č', 'ť'];

// Difficulty ladder per sound (concept §5.4)
export const STEPS = [
  { n: 1, id: 'cage',  label: 'Zvuk v zámku',      hint: 'Zúbky zatvorené, jazýček hore za hornými zúbkami.' },
  { n: 2, id: 'alone', label: 'Zvuk sám',          hint: 'Zúbky voľne, jazýček stále hore v zámku.' },
  { n: 3, id: 'syll',  label: 'Slabiky',           hint: 'Najprv počúvať vzor, potom zopakovať.' },
  { n: 4, id: 'wi',    label: 'Slová – začiatok',  hint: 'Zvuk na začiatku slova.' },
  { n: 5, id: 'wf',    label: 'Slová – koniec',    hint: 'Zvuk na konci slova.' },
  { n: 6, id: 'wm',    label: 'Slová – stred',     hint: 'Zvuk v strede slova.' },
  { n: 7, id: 'sent',  label: 'Vety',              hint: 'Krátke vety, zvuk viackrát.' },
  { n: 8, id: 'story', label: 'Rozprávanie',       hint: 'Voľné pomenovanie na obrázku.' },
];
export const MAX_STEP = STEPS.length;

// [word, emoji, position i|m|f]
const W = {
  t: [['tučniak','🐧','i'],['torta','🎂','i'],['tulipán','🌷','i'],['topánka','👟','i'],['traktor','🚜','i'],['telefón','📱','i'],
      ['auto','🚗','m'],['motýľ','🦋','m'],['raketa','🚀','m'],['gitara','🎸','m'],['lopta','⚽','m'],
      ['kvet','🌸','f'],['pirát','🏴‍☠️','f'],['kabát','🧥','f']],
  ť: [['ťava','🐫','i'],['teplomer','🌡️','i'],['tekvica','🎃','i'],
      ['kytica','💐','m'],['prstienok','💍','m'],
      ['labuť','🦢','f'],['kosť','🦴','f']],
  c: [['citrón','🍋','i'],['cukrík','🍬','i'],['cibuľa','🧅','i'],['cirkus','🎪','i'],['ceruzka','✏️','i'],
      ['opica','🐒','m'],['ovca','🐑','m'],['rukavica','🧤','m'],['vajce','🥚','m'],['palacinka','🥞','m'],
      ['palec','👍','f'],['tanec','💃','f'],['chlapec','👦','f'],['zajac','🐰','f']],
  s: [['sova','🦉','i'],['syr','🧀','i'],['sob','🦌','i'],['sánky','🛷','i'],['soľ','🧂','i'],['slon','🐘','i'],['slnko','☀️','i'],
      ['misa','🥣','m'],['mesiac','🌙','m'],['ruksak','🎒','m'],['husle','🎻','m'],
      ['pes','🐕','f'],['nos','👃','f'],['les','🌲','f'],['autobus','🚌','f'],['ananás','🍍','f'],['kaktus','🌵','f'],['kokos','🥥','f']],
  z: [['zebra','🦓','i'],['zub','🦷','i'],['zajac','🐰','i'],['zámok','🏰','i'],['zemiak','🥔','i'],
      ['koza','🐐','m'],['mozog','🧠','m'],['lízanka','🍭','m'],['bazén','🏊','m'],['váza','🏺','m']],
  š: [['šál','🧣','i'],['šaty','👗','i'],['šašo','🤡','i'],['šach','♟️','i'],['šiltovka','🧢','i'],['šálka','☕','i'],
      ['mašľa','🎀','m'],['uško','👂','m'],['myška','🐭','m'],['pošta','📮','m'],['fľaša','🍾','m'],
      ['myš','🐁','f'],['kôš','🧺','f'],['guláš','🍲','f']],
  ž: [['žaba','🐸','i'],['žirafa','🦒','i'],['žralok','🦈','i'],['žeriav','🏗️','i'],['žena','👩','i'],
      ['ruža','🌹','m'],['lyže','🎿','m'],['nožnice','✂️','m'],['ježko','🦔','m'],['lyžica','🥄','m']],
  č: [['čaj','🍵','i'],['čerešne','🍒','i'],['čokoláda','🍫','i'],['čln','🛶','i'],['čarodejnica','🧙‍♀️','i'],
      ['mačka','🐈','m'],['vtáčik','🐦','m'],['kačka','🦆','m'],['hračka','🧸','m'],['tričko','👕','m'],['korčule','⛸️','m'],
      ['kľúč','🔑','f'],['meč','🗡️','f'],['koláč','🥧','f'],['počítač','💻','f']],
};

const SYL = {
  t: ['ta','to','tu','ty','at','ot','ut','it','ata','oto','utu'],
  ť: ['ťa','ťo','ťu','ti','te','ať','oť','uť','aťa','oťo'],
  c: ['ca','co','cu','ci','ce','ac','oc','uc','ic','aca','oco','ucu'],
  s: ['sa','so','su','si','se','as','os','us','is','asa','oso','usu'],
  z: ['za','zo','zu','zi','ze','aza','ozo','uzu','izi'],
  š: ['ša','šo','šu','ši','še','aš','oš','uš','iš','aša','ošo'],
  ž: ['ža','žo','žu','ži','že','aža','ožo','užu'],
  č: ['ča','čo','ču','či','če','ač','oč','uč','ača','očo'],
};

// [sentence, emoji, emoji]
const SENT = {
  s: [['Sova sedí na sánkach.','🦉','🛷'],['Pes má syr.','🐕','🧀'],['Sob nesie misu.','🦌','🥣'],['Snehuliak má nos.','⛄','👃'],['Ananás je v lese.','🍍','🌲']],
  z: [['Zajac má zub.','🐰','🦷'],['Zebra je v zámku.','🦓','🏰'],['Koza zje zemiak.','🐐','🥔'],['Zajac pláva v bazéne.','🐰','🏊']],
  c: [['Opica má citrón.','🐒','🍋'],['Ovca je v cirkuse.','🐑','🎪'],['Chlapec má rukavicu.','👦','🧤'],['Zajac má cukrík.','🐰','🍬']],
  š: [['Myška má šál.','🐭','🧣'],['Šašo má šaty.','🤡','👗'],['Mašľa je v koši.','🎀','🧺'],['Myš je na pošte.','🐁','📮']],
  ž: [['Žaba má ružu.','🐸','🌹'],['Žirafa je na lyžiach.','🦒','🎿'],['Ježko má lyžicu.','🦔','🥄'],['Žena má nožnice.','👩','✂️']],
  č: [['Mačka pije čaj.','🐈','🍵'],['Kačka má korčule.','🦆','⛸️'],['Vtáčik má kľúč.','🐦','🔑'],['Čarodejnica má čokoládu.','🧙‍♀️','🍫']],
  t: [['Tučniak má tortu.','🐧','🎂'],['Motýľ je na kvete.','🦋','🌸'],['Pirát má topánku.','🏴‍☠️','👟'],['Auto je pri traktore.','🚗','🚜']],
  ť: [['Ťava má teplomer.','🐫','🌡️'],['Labuť má tekvicu.','🦢','🎃'],['Ťava má kosť.','🐫','🦴']],
};

const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();

// Item ids double as recording keys: "w:s:sova", "y:s:sa", "x:s:0", "snd:s"
export const WORDS = {};
export const SYLLABLES = {};
export const SENTENCES = {};
for (const k of Object.keys(SOUNDS)) {
  WORDS[k] = W[k].map(([w, e, pos]) => ({ id: `w:${k}:${slug(w)}`, type: 'word', sound: k, text: w, emoji: e, pos }));
  SYLLABLES[k] = SYL[k].map((y) => ({ id: `y:${k}:${slug(y)}`, type: 'syll', sound: k, text: y }));
  SENTENCES[k] = SENT[k].map(([t, e1, e2], i) => ({ id: `x:${k}:${i}`, type: 'sent', sound: k, text: t, emoji: e1 + e2 }));
}
export const soundItem = (k) => ({ id: `snd:${k}`, type: 'sound', sound: k, text: SOUNDS[k].spell });

export function wordsFor(sound, pos) {
  return WORDS[sound].filter((w) => !pos || w.pos === pos);
}
export function allItems() {
  return Object.keys(SOUNDS).flatMap((k) => [soundItem(k), ...SYLLABLES[k], ...WORDS[k], ...SENTENCES[k]]);
}
export function findItem(id) {
  return allItems().find((i) => i.id === id);
}

// Step -> word position filter (null = not a word step)
export const STEP_POS = { 4: 'i', 5: 'f', 6: 'm' };
export function stepAvailable(sound, n) {
  if (STEP_POS[n]) return wordsFor(sound, STEP_POS[n]).length > 0;
  return true;
}

// ---- Rewards ----

// Palace grows one piece per completed day (level 0 = small ice cottage)
export const PALACE_PIECES = [
  'Ľadová vežička', 'Druhá vežička', 'Ľadové schody', 'Vlajky', 'Lampáše', 'Veľká veža', 'Klzisko',
  'Snehové sochy', 'Stajňa pre soba', 'Ľadový most', 'Polárna žiara', 'Hviezdna koruna', 'Zimná záhrada', 'Ohňostroj',
];

// Wardrobe: unlockAt = total snowflakes earned
export const WARDROBE = {
  hair: [
    { id: 'brown', color: '#6b3e26', unlockAt: 0 }, { id: 'blond', color: '#e8c068', unlockAt: 0 },
    { id: 'black', color: '#2b2230', unlockAt: 0 }, { id: 'red', color: '#b5482a', unlockAt: 0 },
    { id: 'honey', color: '#c98a3b', unlockAt: 60 }, { id: 'lilac', color: '#b79be8', unlockAt: 140 },
  ],
  style: [
    { id: 'pigtails', unlockAt: 0 }, { id: 'bun', unlockAt: 0 }, { id: 'long', unlockAt: 30 }, { id: 'braid', unlockAt: 90 },
  ],
  dress: [
    { id: 'rose', color: '#f28bb3', unlockAt: 0 }, { id: 'sky', color: '#7cc4f2', unlockAt: 0 },
    { id: 'mint', color: '#7fdcc0', unlockAt: 20 }, { id: 'lilac', color: '#b49af0', unlockAt: 50 },
    { id: 'gold', color: '#f3c95b', unlockAt: 110 }, { id: 'peach', color: '#ffb38a', unlockAt: 180 },
  ],
  cape: [
    { id: 'none', color: null, unlockAt: 0 }, { id: 'snow', color: '#ffffff', unlockAt: 40 },
    { id: 'berry', color: '#c2417a', unlockAt: 80 }, { id: 'night', color: '#3b4aa8', unlockAt: 160 },
  ],
  crown: [
    { id: 'none', unlockAt: 0 }, { id: 'snowflake', unlockAt: 10 }, { id: 'star', unlockAt: 70 }, { id: 'crystal', unlockAt: 130 },
  ],
};

// Courtyard decorations (emoji keeps them light; unlockAt = total snowflakes)
export const DECOR = [
  { id: 'snowman', emoji: '⛄', unlockAt: 0 }, { id: 'tree', emoji: '🌲', unlockAt: 0 },
  { id: 'star', emoji: '⭐', unlockAt: 15 }, { id: 'gift', emoji: '🎁', unlockAt: 25 },
  { id: 'lantern', emoji: '🏮', unlockAt: 35 }, { id: 'sled', emoji: '🛷', unlockAt: 45 },
  { id: 'ice', emoji: '🧊', unlockAt: 55 }, { id: 'heart', emoji: '💙', unlockAt: 65 },
  { id: 'gem', emoji: '💎', unlockAt: 75 }, { id: 'hare', emoji: '🐇', unlockAt: 85 },
  { id: 'owl', emoji: '🦉', unlockAt: 100 }, { id: 'fox', emoji: '🦊', unlockAt: 120 },
  { id: 'deer', emoji: '🦌', unlockAt: 150 }, { id: 'rainbow', emoji: '🌈', unlockAt: 200 },
];

// Real-life missions for the adult (transfer step). {s} = sound label
export const MISSIONS = [
  'Pri večeri si niečo vypýtaj a povedz to so zvukom {s}.',
  'Na prechádzke nájdite tri veci, ktoré majú zvuk {s}.',
  'Zahrajte sa „Vidím, vidím…“ s vecami so zvukom {s}.',
  'Pred spaním povedz trikrát svoju obľúbenú čarovnú vetu.',
  'Povedz mamke alebo ockovi, aké kúzlo si dnes čarovala.',
  'Pri obliekaní pomenuj veci so zvukom {s}.',
];

export const PRAISE = ['Výborne!', 'Krásne kúzlo!', 'Super!', 'To bolo čarovné!', 'Jéj, podarilo sa!', 'Si šikovná!'];
export const AGAIN = ['Skúsime to ešte raz.', 'Jazýček hore do zámku a ešte raz!', 'Zatvoríme bránu a znova!'];
