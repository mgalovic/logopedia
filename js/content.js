// All game content: sounds, therapy steps, words, syllables, sentences, rewards.
// Slovak only for now. Word lists are a starting point to be reviewed with the speech therapist.

// kind: 'sustain' = can be held (s, z, š, ž, r); 'burst' = short release (t, ť, ď, ň, ľ, c, č)
// tongue: where the tip rests ('up' behind the upper teeth, 'down' behind the lower teeth). s/z: see tongueOf() in state.js
// tip: one line for the adult (from the therapist's sheets where available); cue: what the child hears after "Ešte raz"
export const SOUNDS = {
  r: { id: 'r', label: 'R', kind: 'sustain', friend: 'dragon', friendName: 'Dráčik Trinko', spell: 'trrr', tongue: 'up',
       intro: 'Dráčik Trinko fúka stredom: trrr. Usmej sa, prštek pred pery a fúkaj rovno naň.', pair: 'l',
       tip: 'Veľký úsmev, zúbky trochu otvorené, jazýček hore za hornými zúbkami. Prst pred perami musí cítiť vzduch – ide stredom, nie bokom.',
       cue: ['Usmej sa a fúkaj stredom, rovno na prštek!', 'Jazýček hore, zúbky trošku otvor a ešte raz!', 'Dráčik fúka stredom. Skúsime znova!'],
       check: 'Išiel vzduch stredom na prštek?' },
  t: { id: 't', label: 'T', kind: 'burst', friend: 'clock', friendName: 'Hodiny na veži', spell: 'tik-tak', tongue: 'up',
       intro: 'Hodiny na veži robia tik tak. Jazýček skáče hore za zúbky.', pair: 'ť',
       tip: 'Jazýček ťukne hore za horné zúbky, nevykukne medzi ne.' },
  c: { id: 'c', label: 'C', kind: 'burst', friend: 'icicle', friendName: 'Cencúlik', spell: 'c c c', tongue: 'down',
       intro: 'Cencúlik cinká: c, c, c. Usmej sa, jazýček sedí dole za zúbkami.', pair: 'č',
       tip: 'Kútiky do úsmevu, konček jazyka za dolné rezáky, zuby k sebe. Na chrbte ruky cítiť studený vzduch.' },
  s: { id: 's', label: 'S', kind: 'sustain', friend: 'snake', friendName: 'Hadík Sisko', spell: 'sss',
       intro: 'Hadík Sisko syčí: sss. Usmej sa, zúbky sú zatvorené a jazýček je doma.', pair: 'š',
       tip: 'Úsmev, zuby k sebe, jazyk nejde medzi zuby. Na chrbte ruky cítiť studený vzduch.' },
  z: { id: 'z', label: 'Z', kind: 'sustain', friend: 'bee', friendName: 'Ľadová včielka Bzučka', spell: 'bzzz',
       intro: 'Ľadová včielka Bzučka bzučí: bzzz. Usmej sa, jazýček zostáva doma za zúbkami.', pair: 'ž',
       tip: 'Ako S, ale s hlasom – ruka na hrdle cíti bzučanie. Úsmev, zuby k sebe.' },
  š: { id: 'š', label: 'Š', kind: 'sustain', friend: 'train', friendName: 'Snežný vláčik Šuško', spell: 'ššš', tongue: 'up',
       intro: 'Snežný vláčik Šuško ide cez kopce: ššš. Našpúľ pery, jazýček ide hore.', pair: 's',
       tip: 'Pery našpúliť, konček jazyka hore za horné rezáky, zuby k sebe. Na chrbte ruky cítiť teplý vzduch.' },
  ž: { id: 'ž', label: 'Ž', kind: 'sustain', friend: 'bumblebee', friendName: 'Čmeliak Žužo', spell: 'žžž', tongue: 'up',
       intro: 'Huňatý čmeliak Žužo bručí: žžž. Našpúľ pery, jazýček ide hore.', pair: 'z',
       tip: 'Ako Š, ale s hlasom. Pery našpúliť, jazyk hore, zuby k sebe.' },
  č: { id: 'č', label: 'Č', kind: 'burst', friend: 'bullfinch', friendName: 'Hýľ Čvirik', spell: 'čvirik', tongue: 'up',
       intro: 'Hýľ Čvirik spieva: čvirik, čiv, čiv. Našpúľ pery, jazýček ide hore.', pair: 'c',
       tip: 'Pery našpúliť, jazyk hore, zuby k sebe. Krátky teplý výdych.' },
  ť: { id: 'ť', label: 'Ť', kind: 'burst', friend: 'door', friendName: 'Ťuk-ťuk na dvere', spell: 'ťuk ťuk', tongue: 'down',
       intro: 'Zaklop na dvere princeznej: ťuk, ťuk. Konček jazýčka sedí dole za zúbkami.', pair: 't',
       tip: 'Ústa skoro zatvorené, konček jazyka dole za dolnými zubami, stred jazyka hore na podnebí.' },
  ď: { id: 'ď', label: 'Ď', kind: 'burst', friend: 'woodpecker', friendName: 'Ďateľ Ďobko', spell: 'ďob ďob', tongue: 'down',
       intro: 'Ďateľ Ďobko ďobe do stromu: ďob, ďob. Konček jazýčka sedí dole za zúbkami.', pair: 'ň',
       tip: 'Ako Ť, ale s hlasom. Konček jazyka dole, stred jazyka hore, ústa skoro zatvorené.' },
  ň: { id: 'ň', label: 'Ň', kind: 'burst', friend: 'kitten', friendName: 'Mačiatko Ňamko', spell: 'ňam ňam', tongue: 'down',
       intro: 'Mačiatko Ňamko papá: ňam, ňam. Konček jazýčka sedí dole za zúbkami.', pair: 'ď',
       tip: 'Konček jazyka dole za dolnými zubami, stred jazyka hore, vzduch ide nosom.' },
  ľ: { id: 'ľ', label: 'Ľ', kind: 'burst', friend: 'icebear', friendName: 'Medvedík Ľadko', spell: 'ľa ľa ľa', tongue: 'down',
       intro: 'Medvedík Ľadko si spieva: ľa, ľa, ľa. Konček jazýčka sedí dole za zúbkami.', pair: 'l',
       tip: 'Konček jazyka dole, stred jazyka hore na podnebí, ústa skoro zatvorené.' },
  // listening partner only (r × l, ľ × l); never practised, not in SOUND_ORDER
  l: { id: 'l', label: 'L', kind: 'burst', friend: 'lantern', friendName: 'Lampášik', spell: 'la la la', tongue: 'up',
       intro: 'Lampášik si spieva: la, la, la.', pair: 'r', tip: '' },
};

// Order in lists and in which the next sound joins (r is switched on separately as the focus sound)
export const SOUND_ORDER = ['r', 't', 'c', 's', 'z', 'š', 'ž', 'č', 'ť', 'ď', 'ň', 'ľ'];

// Difficulty ladder per sound (concept §5.4)
export const STEPS = [
  { n: 1, id: 'cage',  label: 'Zvuk v zámku',      hint: 'Zúbky zatvorené, jazýček doma za zúbkami (hore alebo dole podľa hlásky).' },
  { n: 2, id: 'alone', label: 'Zvuk sám',          hint: 'Zúbky voľne, jazýček stále doma za zúbkami.' },
  { n: 3, id: 'syll',  label: 'Slabiky',           hint: 'Najprv počúvať vzor, potom zopakovať.' },
  { n: 4, id: 'wi',    label: 'Slová – začiatok',  hint: 'Zvuk na začiatku slova.' },
  { n: 5, id: 'wf',    label: 'Slová – koniec',    hint: 'Zvuk na konci slova.' },
  { n: 6, id: 'wm',    label: 'Slová – stred',     hint: 'Zvuk v strede slova.' },
  { n: 7, id: 'sent',  label: 'Vety',              hint: 'Krátke vety, zvuk viackrát.' },
  { n: 8, id: 'story', label: 'Rozprávanie',       hint: 'Voľné pomenovanie na obrázku.' },
];
export const MAX_STEP = STEPS.length;

// R has its own ladder: air through the middle → trill from t/d → syllables with i → words with "ri" inside →
// other words with r inside → r at the start or end (the hardest) → sentences → free naming.
const R_STEPS = [
  { n: 1, id: 'air',   label: 'Vzduch stredom',        hint: 'Prst pred perami, úsmev, zúbky trochu otvorené. Fúkanie, t-t-t a d-d-d priamo na prst.' },
  { n: 2, id: 'trill', label: 'Drnčanie: drrr, trrr',  hint: 'Z rýchleho t/d vzniká drrr a trrr. Prst stále cíti vzduch v strede.' },
  { n: 3, id: 'syll',  label: 'Slabiky: tri, dri, pri', hint: 'Najprv s „i“ (s úsmevom ide R ľahšie), potom tra, dra, tro…' },
  { n: 4, id: 'wri',   label: 'Slová s „ri“ v strede', hint: 'tri, tričko, trieda, prilba… R po spoluhláske a pred „i“.' },
  { n: 5, id: 'wmid',  label: 'Slová – R v strede',    hint: 'tráva, mrkva, perie, poriadok…' },
  { n: 6, id: 'wedge', label: 'Slová – začiatok a koniec', hint: 'riad, ryba, ruka… a syr, tiger, motor.' },
  { n: 7, id: 'sent',  label: 'Vety',                  hint: 'Krátke vety, R viackrát.' },
  { n: 8, id: 'story', label: 'Rozprávanie',           hint: 'Voľné pomenovanie na obrázku.' },
];
export const stepsFor = (sound) => (sound === 'r' ? R_STEPS : STEPS);

// [word, emoji, position i|m|f]
const W = {
  t: [['tučniak','🐧','i'],['torta','🎂','i'],['tulipán','🌷','i'],['topánka','👟','i'],['traktor','🚜','i'],['telefón','📱','i'],
      ['auto','🚗','m'],['motýľ','🦋','m'],['raketa','🚀','m'],['gitara','🎸','m'],['lopta','⚽','m'],
      ['kvet','🌸','f'],['pirát','🏴‍☠️','f'],['kabát','🧥','f'],
      ['taška','👜','i'],['taxi','🚕','i'],['tenis','🎾','i'],['televízor','📺','i'],['tuleň','🦭','i'],['tiger','🐯','i'],['tanier','🍽️','i'],
      ['ústa','👄','m'],['metla','🧹','m'],['batoh','🎒','m'],['kostol','⛪','m'],['mesto','🏙️','m'],['kaktus','🌵','m'],
      ['robot','🤖','f'],['most','🌉','f'],['list','🍁','f'],['kohút','🐓','f'],['šalát','🥗','f'],['prst','☝️','f']],
  ť: [['ťava','🐫','i'],['teplomer','🌡️','i'],['tekvica','🎃','i'],
      ['kytica','💐','m'],['prstienok','💍','m'],
      ['labuť','🦢','f'],['kosť','🦴','f'],
      ['teta','👩','i'],['ticho','🤫','i'],['teľa','🐮','i'],['tieň','👤','i'],
      ['deti','👫','m'],['štetec','🖌️','m'],['šteniatko','🐶','m'],['svetielko','💡','m'],['postieľka','🛏️','m'],
      ['niť','🧵','f'],['sieť','🥅','f'],['päť','5️⃣','f'],['šesť','6️⃣','f'],['päsť','✊','f'],['spať','😴','f'],['chuť','😋','f']],
  c: [['citrón','🍋','i'],['cukrík','🍬','i'],['cibuľa','🧅','i'],['cirkus','🎪','i'],['ceruzka','✏️','i'],
      ['opica','🐒','m'],['ovca','🐑','m'],['rukavica','🧤','m'],['vajce','🥚','m'],['palacinka','🥞','m'],
      ['palec','👍','f'],['tanec','💃','f'],['chlapec','👦','f'],['zajac','🐰','f'],
      ['cesta','🛣️','i'],['cesnak','🧄','i'],['cisár','🤴','i'],['cent','🪙','i'],['cvičí','🤸','i'],
      ['slnečnica','🌻','m'],['srdce','❤️','m'],['lyžica','🥄','m'],['nožnice','✂️','m'],['kocka','🎲','m'],['macko','🧸','m'],['polícia','🚓','m'],['ulica','🏘️','m'],
      ['mesiac','🌙','f'],['kopec','⛰️','f'],['mravec','🐜','f'],['noc','🌃','f'],['lovec','🏹','f'],['koniec','🔚','f']],
  s: [['sova','🦉','i'],['syr','🧀','i'],['sob','🦌','i'],['sánky','🛷','i'],['soľ','🧂','i'],['slon','🐘','i'],['slnko','☀️','i'],
      ['misa','🥣','m'],['mesiac','🌙','m'],['ruksak','🎒','m'],['husle','🎻','m'],
      ['pes','🐕','f'],['nos','👃','f'],['les','🌲','f'],['autobus','🚌','f'],['ananás','🍍','f'],['kaktus','🌵','f'],['kokos','🥥','f'],
      ['srdce','❤️','i'],['sopka','🌋','i'],['svieca','🕯️','i'],['stan','⛺','i'],['strom','🌳','i'],['sneh','❄️','i'],['semafor','🚦','i'],['sandále','👡','i'],
      ['maslo','🧈','m'],['mäso','🥩','m'],['kostol','⛪','m'],['ostrov','🏝️','m'],['cesta','🛣️','m'],['vesta','🦺','m'],
      ['glóbus','🌐','f'],['tenis','🎾','f'],['cirkus','🎪','f'],['dinosaurus','🦕','f'],['klas','🌾','f'],['hlas','🗣️','f']],
  z: [['zebra','🦓','i'],['zub','🦷','i'],['zajac','🐰','i'],['zámok','🏰','i'],['zemiak','🥔','i'],
      ['koza','🐐','m'],['mozog','🧠','m'],['lízanka','🍭','m'],['bazén','🏊','m'],['váza','🏺','m'],
      ['zvonček','🔔','i'],['zmrzlina','🍦','i'],['zmija','🐍','i'],['zlato','🥇','i'],['zelenina','🥦','i'],['zima','⛄','i'],['zrkadlo','🪞','i'],['zem','🌍','i'],
      ['hviezda','⭐','m'],['hrozno','🍇','m'],['jazyk','👅','m'],['televízor','📺','m'],['vozík','🛒','m'],['jazvec','🦡','m'],['breza','🌳','m'],['múzeum','🏛️','m']],
  š: [['šál','🧣','i'],['šaty','👗','i'],['šašo','🤡','i'],['šach','♟️','i'],['šiltovka','🧢','i'],['šálka','☕','i'],
      ['mašľa','🎀','m'],['uško','👂','m'],['myška','🐭','m'],['pošta','📮','m'],['fľaša','🍾','m'],
      ['myš','🐁','f'],['kôš','🧺','f'],['guláš','🍲','f'],
      ['škola','🏫','i'],['šiška','🍩','i'],['špagety','🍝','i'],['šťava','🧃','i'],['šampón','🧴','i'],['škatuľa','📦','i'],['šípka','🏹','i'],['šteniatko','🐶','i'],
      ['líška','🦊','m'],['hruška','🍐','m'],['taška','👜','m'],['mušľa','🐚','m'],['košeľa','👔','m'],['oriešok','🥜','m'],['višňa','🍒','m'],
      ['Mikuláš','🎅','f'],['vankúš','🛏️','f'],['Tomáš','👦','f']],
  ž: [['žaba','🐸','i'],['žirafa','🦒','i'],['žralok','🦈','i'],['žeriav','🏗️','i'],['žena','👩','i'],
      ['ruža','🌹','m'],['lyže','🎿','m'],['nožnice','✂️','m'],['ježko','🦔','m'],['lyžica','🥄','m'],
      ['žiarovka','💡','i'],['žiak','🧑‍🎓','i'],['žemľa','🥯','i'],['žonglér','🤹','i'],['žriebä','🐴','i'],['žltá','🟡','i'],['žĺtok','🍳','i'],
      ['veža','🗼','m'],['lyžiar','⛷️','m'],['dáždnik','☂️','m'],['baklažán','🍆','m'],['knižnica','📚','m'],['sneženie','🌨️','m'],['oranžová','🟠','m'],['bežec','🏃','m']],
  č: [['čaj','🍵','i'],['čerešne','🍒','i'],['čokoláda','🍫','i'],['čln','🛶','i'],['čarodejnica','🧙‍♀️','i'],
      ['mačka','🐈','m'],['vtáčik','🐦','m'],['kačka','🦆','m'],['hračka','🧸','m'],['tričko','👕','m'],['korčule','⛸️','m'],
      ['kľúč','🔑','f'],['meč','🗡️','f'],['koláč','🥧','f'],['počítač','💻','f'],
      ['čert','😈','i'],['čísla','🔢','i'],['červená','🔴','i'],['čierna','⚫','i'],['čučoriedky','🫐','i'],['číta','📖','i'],
      ['včela','🐝','m'],['jašterička','🦎','m'],['rybička','🐠','m'],['stolička','🪑','m'],['veverička','🐿️','m'],['korytnačka','🐢','m'],['vločka','❄️','m'],['hviezdička','⭐','m'],['papuče','🥿','m'],
      ['hasič','👨‍🚒','f'],['kolotoč','🎠','f'],['hráč','⛹️','f']],
  // r: position + tier. Tier 4–6 = ladder step the word belongs to; c = consonant cluster at the word start
  // (left out of "where is the sound?", because tr- is neither clearly start nor middle for a child)
  r: [['tri','3️⃣','m',4,'c'],['tričko','👕','m',4,'c'],['trieda','🏫','m',4,'c'],['trieli','🏃‍♀️','m',4,'c'],['trieska','🪵','m',4,'c'],
      ['drina','🥵','m',4,'c'],['drieme','😴','m',4,'c'],['prilba','⛑️','m',4,'c'],['princezná','👸','m',4,'c'],['príšera','👹','m',4,'c'],['príliv','🌊','m',4,'c'],
      ['hríb','🍄','m',4,'c'],['kričí','😱','m',4,'c'],['strihá','💇‍♀️','m',4,'c'],['striga','🧙‍♀️','m',4,'c'],['striebro','🥈','m',4,'c'],['žriebä','🐴','m',4,'c'],
      ['štyri','4️⃣','m',4],['kufrík','💼','m',4],['Afrika','🌍','m',4],['paprika','🫑','m',4],
      ['trúba','🎺','m',5,'c'],['trhne','💐','m',5,'c'],['drhne','🧽','m',5,'c'],['tráva','🌱','m',5,'c'],['traktor','🚜','m',5,'c'],['drak','🐉','m',5,'c'],['strom','🌳','m',5,'c'],
      ['brada','🧔','m',5,'c'],['brat','👦','m',5,'c'],['mrkva','🥕','m',5,'c'],['mravec','🐜','m',5,'c'],['mráz','🥶','m',5,'c'],['prst','☝️','m',5,'c'],['sprcha','🚿','m',5,'c'],
      ['vrabec','🐦','m',5,'c'],['vrecko','👝','m',5,'c'],['hruška','🍐','m',5,'c'],['hrozno','🍇','m',5,'c'],['krava','🐄','m',5,'c'],['krokodíl','🐊','m',5,'c'],
      ['perie','🪶','m',5],['oriešok','🥜','m',5],['poriadok','🧹','m',5],['Marienka','👧','m',5],['perina','🛏️','m',5],
      ['zmrzlina','🍦','m',5],['srdce','❤️','m',5],['citrón','🍋','m',5],['ostrov','🏝️','m',5],['obraz','🖼️','m',5],['koruna','👑','m',5],['korytnačka','🐢','m',5],['veverička','🐿️','m',5],
      ['riad','🍽️','i',6],['ryba','🐟','i',6],['rieka','🏞️','i',6],['ryža','🍚','i',6],['ruka','✋','i',6],['ruža','🌹','i',6],['robot','🤖','i',6],['raketa','🚀','i',6],['rak','🦞','i',6],
      ['rukavica','🧤','i',6],['rebrík','🪜','i',6],['raňajky','🍳','i',6],['rúž','💄','i',6],
      ['syr','🧀','f',6],['tiger','🐯','f',6],['motor','🏍️','f',6],['bobor','🦫','f',6],['komár','🦟','f',6],['papier','📄','f',6],['semafor','🚦','f',6],['doktor','👨‍⚕️','f',6]],
  // ď: no final position (it is devoiced to ť at the end of a word, like z and ž)
  ď: [['ďakujem','🙏','i'],['dedko','👴','i'],['dievča','👧','i'],['dieťa','👶','i'],['divadlo','🎭','i'],['diviak','🐗','i'],['dedina','🏘️','i'],['desať','🔟','i'],['deväť','9️⃣','i'],['deti','👫','i'],
      ['hodiny','🕰️','m'],['hodinky','⌚','m'],['budík','⏰','m'],['medvedík','🧸','m'],['lodička','⛵','m'],['ľudia','👨‍👩‍👧','m'],['vidí','👀','m'],['sedí','🧘','m']],
  ň: [['ňam','😋','i'],['ňuchá','👃','i'],['nebo','🌌','i'],['niť','🧵','i'],['nevesta','👰','i'],['nemocnica','🏥','i'],
      ['kniha','📖','m'],['koník','🐴','m'],['snehuliak','⛄','m'],['peniaze','💰','m'],['slniečko','🌞','m'],['hniezdo','🐣','m'],['nožnice','✂️','m'],['raňajky','🍳','m'],['anjel','👼','m'],
      ['kôň','🐎','f'],['oheň','🔥','f'],['tuleň','🦭','f'],['jeseň','🍂','f'],['kameň','🪨','f'],['jeleň','🦌','f'],['dlaň','✋','f'],['deň','🌅','f']],
  ľ: [['ľad','🧊','i'],['ľudia','👨‍👩‍👧','i'],['ľúbi','🥰','i'],['ľadovec','🏔️','i'],['ľahký','🪶','i'],
      ['mašľa','🎀','m'],['fľaša','🍾','m'],['košeľa','👔','m'],['koľaj','🛤️','m'],['guľa','🔮','m'],['mušľa','🐚','m'],['cibuľa','🧅','m'],['veľryba','🐳','m'],['žemľa','🥯','m'],['postieľka','🛏️','m'],
      ['motýľ','🦋','f'],['soľ','🧂','f'],['kráľ','🤴','f'],['cieľ','🏁','f'],['kašeľ','😷','f'],['učiteľ','👨‍🏫','f'],['priateľ','🧑‍🤝‍🧑','f']],
  l: [['lampa','💡','i'],['lopta','⚽','i'],['lietadlo','✈️','i'],['lev','🦁','i'],['lízanka','🍭','i'],['lyže','🎿','i'],['líška','🦊','i'],
      ['slon','🐘','m'],['melón','🍉','m'],['balón','🎈','m'],['jablko','🍎','m'],['mlieko','🥛','m']],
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
  // r: the first R_EASY syllables (with i) come first, then the rest
  r: ['tri','dri','pri','bri','kri','stri','tra','dra','tre','dre','pra','bra','tro','dro','tru','dru','iri','ari'],
  ď: ['ďa','ďo','ďu','di','de','aďa','oďo','uďu'],
  ň: ['ňa','ňo','ňu','ni','ne','aň','oň','uň','aňa','oňo'],
  ľ: ['ľa','ľo','ľu','aľ','oľ','uľ','aľa','oľo'],
  l: ['la','lo','lu'],
};
export const R_EASY = 6;

// Finger drills for r (steps 1–2). synth = built-in model until a recording exists; goal: 'hold' or 'burst'
const DR = [
  ['fuk','fúúú','blow','hold',1,'Prštek pred pery. Usmej sa a fúkni rovno naň.'],
  ['ttt','t – t – t','t','burst',1,'Jazýček ťuká hore: t, t, t. Prštek cíti vzduch.'],
  ['ddd','d – d – d','d','burst',1,'A teraz potichu a rýchlo: d, d, d.'],
  ['tdn','tda – tda – tda','','burst',2,'Povedz so mnou: tda, tda, tda.'],
  ['drrr','d-d-drrr','drill','hold',2,'Rýchle d sa rozdrnčí: drrr.'],
  ['trrr','trrr','trill','hold',2,'Dráčik drnčí: trrr. Úsmev a stredom na prštek!'],
];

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
  r: [['Tri tričká sú v triede.','👕','🏫'],['Princezná má tričko.','👸','👕'],['Striga má kufrík.','🧙‍♀️','💼'],['Hríb rastie v tráve.','🍄','🌱'],['Drak kričí na princeznú.','🐉','👸'],
      ['Krava je pri strome.','🐄','🌳'],['Traktor vezie hrozno.','🚜','🍇'],['Marienka drhne riad.','👧','🍽️'],['Brat trúbi na trúbe.','👦','🎺'],['Mravec nesie mrkvu.','🐜','🥕'],
      ['Tiger má rád syr.','🐯','🧀'],['Robot robí poriadok.','🤖','🧹'],['Ryba pláva v rieke.','🐟','🏞️'],['Princ trieli na žriebäti.','🤴','🐴']],
  ď: [['Dedko má hodinky.','👴','⌚'],['Deti idú do divadla.','👫','🎭'],['Dievča vidí diviaka.','👧','🐗'],['Dieťa má medvedíka.','👶','🧸']],
  ň: [['Kôň a jeleň pijú.','🐎','🦌'],['Snehuliak má knihu.','⛄','📖'],['Tuleň sedí na kameni.','🦭','🪨'],['Koník vidí oheň.','🐴','🔥']],
  ľ: [['Kráľ má mašľu.','🤴','🎀'],['Motýľ sedí na fľaši.','🦋','🍾'],['Veľryba má mušľu.','🐳','🐚'],['Učiteľ má košeľu.','👨‍🏫','👔']],
  l: [],
};
// appended sentences (ids are x:<sound>:<index>, so new ones always go to the end)
const SENT_MORE = {
  s: [['Slon sedí v autobuse.','🐘','🚌'],['Dinosaurus má kaktus.','🦕','🌵'],['Sob spí v stane.','🦌','⛺'],['Sova má husle.','🦉','🎻']],
  z: [['Zebra má zmrzlinu.','🦓','🍦'],['Koza má zvonček.','🐐','🔔'],['Zajac má hrozno.','🐰','🍇'],['Jazvec vozí zemiaky.','🦡','🥔']],
  c: [['Opica má slnečnicu.','🐒','🌻'],['Mravec ide na kopec.','🐜','⛰️'],['Macko má lyžicu.','🧸','🥄'],['Ovca spí celú noc.','🐑','🌃']],
  š: [['Líška má tašku.','🦊','👜'],['Mikuláš má šál.','🎅','🧣'],['Myška je v škatuli.','🐭','📦'],['Šašo má šišku.','🤡','🍩']],
  ž: [['Lyžiar má dáždnik.','⛷️','☂️'],['Žralok má lyže.','🦈','🎿'],['Žaba je na veži.','🐸','🗼'],['Žonglér má ružu.','🤹','🌹']],
  č: [['Veverička má čerešne.','🐿️','🍒'],['Včela vidí vtáčika.','🐝','🐦'],['Hasič pije čaj.','👨‍🚒','🍵'],['Mačka je na kolotoči.','🐈','🎠']],
  t: [['Robot má lopty.','🤖','⚽'],['Kohút je na moste.','🐓','🌉'],['Tiger má batoh.','🐯','🎒'],['Tuleň má tulipán.','🦭','🌷']],
  ť: [['Teta má niť.','👩','🧵'],['Deti idú spať.','👫','😴'],['Šteniatko má kosť.','🐶','🦴'],['Teta má kyticu.','👩','💐']],
};

const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();

// Item ids double as recording keys: "w:s:sova", "y:s:sa", "x:s:0", "snd:s"
export const WORDS = {};
export const SYLLABLES = {};
export const SENTENCES = {};
for (const k of Object.keys(SOUNDS)) {
  WORDS[k] = W[k].map(([w, e, pos, tier, cl]) => ({ id: `w:${k}:${slug(w)}`, type: 'word', sound: k, text: w, emoji: e, pos, tier, cluster: !!cl }));
  SYLLABLES[k] = SYL[k].map((y) => ({ id: `y:${k}:${slug(y)}`, type: 'syll', sound: k, text: y }));
  SENTENCES[k] = [...SENT[k], ...(SENT_MORE[k] || [])].map(([t, e1, e2], i) => ({ id: `x:${k}:${i}`, type: 'sent', sound: k, text: t, emoji: e1 + e2 }));
}
export const DRILLS = { r: DR.map(([id, text, synth, goal, step, say]) => ({ id: `y:r:drill-${id}`, type: 'syll', sound: 'r', text, synth, goal, step, say })) };
export const soundItem = (k) => ({ id: `snd:${k}`, type: 'sound', sound: k, text: SOUNDS[k].spell });

export function wordsFor(sound, pos) {
  return WORDS[sound].filter((w) => !pos || w.pos === pos);
}
export function allItems() {
  return SOUND_ORDER.flatMap((k) => [soundItem(k), ...(DRILLS[k] || []), ...SYLLABLES[k], ...WORDS[k], ...SENTENCES[k]]);
}
export function findItem(id) {
  return allItems().find((i) => i.id === id);
}

// Words of a word step (4–6). r uses its own tiers, the other sounds start / end / middle.
export const STEP_POS = { 4: 'i', 5: 'f', 6: 'm' };
export function wordsForStep(sound, n) {
  if (!STEP_POS[n]) return WORDS[sound];
  return sound === 'r' ? WORDS.r.filter((w) => w.tier === n) : wordsFor(sound, STEP_POS[n]);
}
export function stepAvailable(sound, n) {
  if (STEP_POS[n]) return wordsForStep(sound, n).length > 0;
  return true;
}

// Does a word contain the sound? (Slovak spelling: d/t/n before e, i, í, ie, ia are soft)
const SOFT = { ď: /ď|d[eiíé]/i, ť: /ť|t[eií]/i, ň: /ň|n[eií]/i };
export const hasSound = (text, k) => (SOFT[k] ? SOFT[k].test(text) : text.toLowerCase().includes(k));

// ---- Rewards ----

// Palace grows one piece per completed day (level 0 = small ice cottage)
export const PALACE_PIECES = [
  'Ľadová vežička', 'Druhá vežička', 'Ľadové schody', 'Vlajky', 'Lampáše', 'Veľká veža', 'Klzisko',
  'Snehové sochy', 'Stajňa pre soba', 'Ľadový most', 'Polárna žiara', 'Hviezdna koruna', 'Zimná záhrada', 'Ohňostroj',
  // second season (15+)
  'Ďaleká veža', 'Strážna veža', 'Teplovzdušný balón', 'Vianočný stromček', 'Kolotoč', 'Fontána', 'Labute na jazierku',
  'Dúha', 'Snežný vláčik', 'Dráčik na streche', 'Ruské kolo', 'Ľadová šmykľavka', 'Perníková chalúpka', 'Kráľovské padajúce hviezdy',
];

// Wardrobe: unlockAt = total snowflakes earned
export const WARDROBE = {
  hair: [
    { id: 'brown', color: '#6b3e26', unlockAt: 0 }, { id: 'blond', color: '#e8c068', unlockAt: 0 },
    { id: 'black', color: '#2b2230', unlockAt: 0 }, { id: 'red', color: '#b5482a', unlockAt: 0 },
    { id: 'honey', color: '#c98a3b', unlockAt: 60 }, { id: 'lilac', color: '#b79be8', unlockAt: 140 },
    { id: 'pink', color: '#f58fc0', key: 1, name: 'Ružové vlasy' }, { id: 'ice', color: '#8fd3f5', key: 1, name: 'Ľadovomodré vlasy' },
  ],
  style: [
    { id: 'pigtails', unlockAt: 0 }, { id: 'bun', unlockAt: 0 }, { id: 'long', unlockAt: 30 }, { id: 'braid', unlockAt: 90 },
  ],
  dress: [
    { id: 'rose', color: '#f28bb3', unlockAt: 0 }, { id: 'sky', color: '#7cc4f2', unlockAt: 0 },
    { id: 'mint', color: '#7fdcc0', unlockAt: 20 }, { id: 'lilac', color: '#b49af0', unlockAt: 50 },
    { id: 'gold', color: '#f3c95b', unlockAt: 110 }, { id: 'peach', color: '#ffb38a', unlockAt: 180 },
    { id: 'ruby', color: '#d83a5b', key: 1, name: 'Rubínové šaty' }, { id: 'sea', color: '#2fa9b8', key: 1, name: 'Morské šaty' },
    { id: 'night', color: '#4a55b8', key: 1, name: 'Nočné šaty' }, { id: 'forest', color: '#4fae6d', key: 1, name: 'Lesné šaty' },
  ],
  cape: [
    { id: 'none', color: null, unlockAt: 0 }, { id: 'snow', color: '#ffffff', unlockAt: 40 },
    { id: 'berry', color: '#c2417a', unlockAt: 80 }, { id: 'night', color: '#3b4aa8', unlockAt: 160 },
    { id: 'sun', color: '#f7b733', key: 1, name: 'Slnečný plášť' }, { id: 'mint', color: '#58c9a6', key: 1, name: 'Mätový plášť' },
  ],
  crown: [
    { id: 'none', unlockAt: 0 }, { id: 'snowflake', unlockAt: 10 }, { id: 'star', unlockAt: 70 }, { id: 'crystal', unlockAt: 130 },
    { id: 'flowers', key: 1, name: 'Kvetinový venček' }, { id: 'bow', key: 1, name: 'Veľká mašľa' }, { id: 'ears', key: 1, name: 'Zajačie ušká' },
  ],
  extra: [
    { id: 'none', unlockAt: 0 }, { id: 'scarf', key: 1, name: 'Teplý šál' }, { id: 'glasses', key: 1, name: 'Hviezdne okuliare' },
    { id: 'wand', key: 1, name: 'Čarovný prútik' }, { id: 'wings', key: 2, name: 'Vílie krídla' },
  ],
};

// ---- Treasury: opened with magic keys (state.keys) ----
export const FLAKES_PER_KEY = 20; // plus one key for every finished day
export const PETS = [
  { id: 'puppy', emoji: '🐶', name: 'Šteniatko Bruno', key: 1 }, { id: 'kitten', emoji: '🐱', name: 'Mačiatko Micka', key: 1 },
  { id: 'bunny', emoji: '🐰', name: 'Zajačik Skočko', key: 1 }, { id: 'penguin', emoji: '🐧', name: 'Tučniak Trinko', key: 1 },
  { id: 'fox', emoji: '🦊', name: 'Líška Eliška', key: 1 }, { id: 'hedgehog', emoji: '🦔', name: 'Ježko Pichliačik', key: 1 },
  { id: 'squirrel', emoji: '🐿️', name: 'Veverička Rita', key: 1 }, { id: 'owl', emoji: '🦉', name: 'Sovička Sofinka', key: 1 },
  { id: 'hamster', emoji: '🐹', name: 'Škrečok Gulko', key: 1 }, { id: 'turtle', emoji: '🐢', name: 'Korytnačka Tortilka', key: 1 },
  { id: 'seal', emoji: '🦭', name: 'Tulenček Čľupko', key: 1 }, { id: 'panda', emoji: '🐼', name: 'Panda Bambulka', key: 1 },
  { id: 'polar', emoji: '🐻‍❄️', name: 'Medvedík Vločko', key: 2 }, { id: 'tiger', emoji: '🐯', name: 'Tiger Prúžko', key: 2 },
  { id: 'unicorn', emoji: '🦄', name: 'Jednorožec Hviezdička', key: 3 }, { id: 'dragon', emoji: '🐲', name: 'Dráčik Iskrička', key: 3 },
];
// a pet grows with every finished day it is the companion: [days, scale]
export const PET_LEVELS = [[0, 0.62], [3, 0.8], [7, 1], [14, 1.18]];
export const RIDES = [
  { id: 'sled', emoji: '🛷', name: 'Rýchle sane', key: 1 }, { id: 'scooter', emoji: '🛴', name: 'Kolobežka', key: 1 },
  { id: 'boat', emoji: '⛵', name: 'Plachetnica', key: 1 }, { id: 'bike', emoji: '🚲', name: 'Bicykel', key: 1 },
  { id: 'cloud', emoji: '☁️', name: 'Lietajúci obláčik', key: 1, fly: true }, { id: 'train', emoji: '🚂', name: 'Kráľovský vláčik', key: 1 },
  { id: 'swan', emoji: '🦢', name: 'Veľká labuť', key: 1, fly: true }, { id: 'eagle', emoji: '🦅', name: 'Orol', key: 2, fly: true },
  { id: 'heli', emoji: '🚁', name: 'Vrtuľník', key: 2, fly: true }, { id: 'whale', emoji: '🐳', name: 'Lietajúca veľryba', key: 2, fly: true },
  { id: 'rocket', emoji: '🚀', name: 'Raketa', key: 2, fly: true }, { id: 'dragon', emoji: '🐉', name: 'Veľký drak', key: 3, fly: true },
];
// new buildings, placed in the courtyard like the decorations (big = drawn larger)
export const BUILDINGS = [
  { id: 'house', emoji: '🏠', name: 'Domček', key: 1 }, { id: 'tent', emoji: '⛺', name: 'Stan', key: 1 }, { id: 'fountain', emoji: '⛲', name: 'Fontána', key: 1 },
  { id: 'xmas', emoji: '🎄', name: 'Vianočný stromček', key: 1 }, { id: 'garden', emoji: '🏡', name: 'Dom so záhradkou', key: 1 }, { id: 'school', emoji: '🏫', name: 'Kráľovská škola', key: 1 },
  { id: 'bridge', emoji: '🌉', name: 'Most', key: 1 }, { id: 'candy', emoji: '🍭', name: 'Lízankový strom', key: 1 }, { id: 'tower', emoji: '🗼', name: 'Vysoká veža', key: 1 },
  { id: 'circus', emoji: '🎪', name: 'Cirkus', key: 1 }, { id: 'carousel', emoji: '🎠', name: 'Kolotoč', key: 2 }, { id: 'wheel', emoji: '🎡', name: 'Ruské kolo', key: 2 },
  { id: 'coaster', emoji: '🎢', name: 'Horská dráha', key: 2 }, { id: 'castle', emoji: '🏰', name: 'Druhý zámok', key: 3 },
].map((b) => ({ ...b, big: true }));
// every key item gets a global id used in state.owned
for (const [cat, items] of Object.entries(WARDROBE)) for (const it of items) if (it.key) it.gid = `${cat}:${it.id}`;
PETS.forEach((x) => { x.gid = `pet:${x.id}`; });
RIDES.forEach((x) => { x.gid = `ride:${x.id}`; });
BUILDINGS.forEach((x) => { x.gid = `building:${x.id}`; });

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
export const AGAIN = {
  up: ['Skúsime to ešte raz.', 'Jazýček hore do zámku a ešte raz!', 'Zatvoríme bránu a znova!'],
  down: ['Skúsime to ešte raz.', 'Jazýček dole za zúbky a ešte raz!', 'Zatvoríme bránu a znova!'],
};
