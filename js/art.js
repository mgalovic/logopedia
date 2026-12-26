// SVG art generators. Every function returns an SVG string that fills its container
// (width/height 100%). Gradient ids are unique per call so many SVGs can share a page.
// All characters are original designs.
import { state } from './state.js';
import { WARDROBE } from './content.js';

const OL = '#2c3a66'; // soft navy outline
const SKIN = '#ffe2d2';
let N = 0;
const uid = (p) => `${p}${++N}`;
const f = (n) => +Number(n).toFixed(1);

const wrap = (vb, body, attrs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="${vb}" ${attrs}>${body}</svg>`;

function lg(id, stops, x2 = 0, y2 = 1) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`)
    .join('')}</linearGradient>`;
}
function rg(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`)
    .join('')}</radialGradient>`;
}

// mix a hex colour toward white (amt>0) or black (amt<0)
function mix(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt > 0 ? 255 : 0, p = Math.abs(amt);
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// ---------- small shapes ----------
function flake(cx, cy, r, color = '#fff', sw = 2, extra = '') {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    d += `M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)} `;
    const bx = cx + Math.cos(a) * r * 0.58, by = cy + Math.sin(a) * r * 0.58;
    for (const s of [-1, 1]) {
      const b = a + s * 0.75;
      d += `M${f(bx)} ${f(by)} L${f(bx + Math.cos(b) * r * 0.32)} ${f(by + Math.sin(b) * r * 0.32)} `;
    }
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" ${extra}/>`;
}
function sparkle(cx, cy, r, color = '#fff', extra = '') {
  return `<path d="M${f(cx)} ${f(cy - r)} Q${f(cx)} ${f(cy)} ${f(cx + r)} ${f(cy)} Q${f(cx)} ${f(cy)} ${f(cx)} ${f(cy + r)} Q${f(cx)} ${f(cy)} ${f(cx - r)} ${f(cy)} Q${f(cx)} ${f(cy)} ${f(cx)} ${f(cy - r)} Z" fill="${color}" ${extra}/>`;
}
function star5(cx, cy, r, fill = '#f6c94e', stroke = OL, sw = 3) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI / 5) * i;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${f(cx + Math.cos(a) * rr)},${f(cy + Math.sin(a) * rr)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

// Friendly face: eyes with highlights, rosy cheeks, mouth by mood
function face(cx, cy, s = 1, mood = 'happy', o = {}) {
  const g = (o.gap ?? 22) * s;
  const my = cy + (o.mouth ?? 18) * s;
  let out = '';
  for (const d of [-1, 1]) {
    const ex = cx + d * g;
    if (mood === 'sleepy') {
      out += `<path d="M${f(ex - 7 * s)} ${f(cy)} q${f(7 * s)} ${f(6 * s)} ${f(14 * s)} 0" fill="none" stroke="${OL}" stroke-width="${f(3 * s)}" stroke-linecap="round"/>`;
    } else {
      const k = mood === 'wow' ? 1.18 : 1;
      out += `<ellipse cx="${f(ex)}" cy="${f(cy)}" rx="${f(6.5 * s * k)}" ry="${f(8.5 * s * k)}" fill="${OL}"/>`
        + `<circle cx="${f(ex + 2.4 * s)}" cy="${f(cy - 3.4 * s)}" r="${f(2.8 * s)}" fill="#fff"/>`
        + `<circle cx="${f(ex - 2.2 * s)}" cy="${f(cy + 3.2 * s)}" r="${f(1.3 * s)}" fill="#fff"/>`;
    }
    if (o.cheeks !== false) {
      out += `<ellipse cx="${f(ex + d * 9 * s)}" cy="${f(cy + 11 * s)}" rx="${f(7 * s)}" ry="${f(4.3 * s)}" fill="#ff7fa5" opacity=".5"/>`;
    }
  }
  const ms = o.mouthStyle || 'smile';
  if (ms === 'none') return out;
  if (ms === 'coal') {
    if (mood === 'wow') return out + `<circle cx="${f(cx)}" cy="${f(my + 2 * s)}" r="${f(5.5 * s)}" fill="#2d2f45"/>`;
    for (let i = -2; i <= 2; i++) {
      out += `<circle cx="${f(cx + i * 6.5 * s)}" cy="${f(my + (4 - i * i) * 1.3 * s)}" r="${f(2.5 * s)}" fill="#2d2f45"/>`;
    }
    return out;
  }
  if (mood === 'wow') {
    out += `<ellipse cx="${f(cx)}" cy="${f(my + 1 * s)}" rx="${f(5 * s)}" ry="${f(6.5 * s)}" fill="#7a2b45" stroke="${OL}" stroke-width="${f(2.4 * s)}"/>`;
  } else if (mood === 'sleepy') {
    out += `<path d="M${f(cx - 5 * s)} ${f(my)} q${f(5 * s)} ${f(4 * s)} ${f(10 * s)} 0" fill="none" stroke="${OL}" stroke-width="${f(2.6 * s)}" stroke-linecap="round"/>`;
  } else {
    out += `<path d="M${f(cx - 8 * s)} ${f(my - 1.5 * s)} q${f(8 * s)} ${f(10 * s)} ${f(16 * s)} 0 z" fill="#e5627f" stroke="${OL}" stroke-width="${f(2.6 * s)}" stroke-linejoin="round"/>`;
  }
  return out;
}

// Arm as a thick outlined stroke ending in a hand
function arm(points, sleeve) {
  const d = 'M' + points.map((p) => p.join(' ')).join(' L');
  const [hx, hy] = points[points.length - 1];
  return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${sleeve}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle cx="${hx}" cy="${hy}" r="9" fill="${SKIN}" stroke="${OL}" stroke-width="3"/>`;
}
function poseArms(pose, sleeve) {
  if (pose === 'wave') {
    return arm([[78, 152], [66, 196]], sleeve) + arm([[122, 152], [148, 138], [158, 106]], sleeve)
      + sparkle(172, 96, 7, '#fff7c2') + sparkle(150, 86, 4, '#fff');
  }
  if (pose === 'cast') {
    return arm([[78, 152], [58, 172], [44, 166]], sleeve) + arm([[122, 152], [142, 172], [156, 166]], sleeve)
      + flake(30, 148, 11, '#e9f7ff', 3) + flake(170, 148, 11, '#e9f7ff', 3)
      + sparkle(22, 178, 7, '#fff') + sparkle(178, 180, 7, '#fff') + sparkle(44, 134, 5, '#c9f4ff') + sparkle(158, 132, 5, '#c9f4ff')
      + flake(18, 120, 6, '#ffffff', 2) + flake(184, 122, 6, '#ffffff', 2);
  }
  return arm([[78, 152], [66, 196]], sleeve) + arm([[122, 152], [134, 196]], sleeve);
}

// ---------- characters ----------
export function princess({ pose = 'stand' } = {}) {
  const gown = uid('pg'), hair = uid('ph');
  const hemPts = [];
  for (let i = 0; i <= 10; i++) {
    const x = 38 + i * 12.4;
    const t = (x - 100) / 66;
    hemPts.push([x, 279 + 15 * (1 - t * t)]);
  }
  const defs = `<defs>${lg(gown, [[0, '#d6c7fa'], [0.55, '#ab92ec'], [1, '#7f63d1']])}${lg(hair, [[0, '#9c4636'], [1, '#6c2820']])}</defs>`;
  const back = `<ellipse cx="100" cy="90" rx="54" ry="52" fill="url(#${hair})" stroke="${OL}" stroke-width="3.5"/>`
    + `<circle cx="100" cy="34" r="24" fill="url(#${hair})" stroke="${OL}" stroke-width="3.5"/>`
    + `<path d="M88 30 q12 -14 24 0 M90 40 q10 -8 20 0" fill="none" stroke="#b25a44" stroke-width="3" stroke-linecap="round"/>`
    + `<rect x="84" y="52" width="32" height="9" rx="4.5" fill="#b49af0" stroke="${OL}" stroke-width="2.5"/>`;
  const skirt = `<path d="M72 178 L128 178 L166 280 Q100 298 34 280 Z" fill="url(#${gown})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const pattern = [[70, 228], [100, 252], [130, 222], [86, 202], [118, 266], [60, 262], [142, 258], [100, 214]]
    .map(([x, y]) => flake(x, y, 6, '#ffffff', 1.8, 'opacity=".85"')).join('');
  const hem = `<path d="M${hemPts.map((p) => p.map(f).join(' ')).join(' L')}" fill="none" stroke="${OL}" stroke-width="22" stroke-linecap="round"/>`
    + `<path d="M${hemPts.map((p) => p.map(f).join(' ')).join(' L')}" fill="none" stroke="#ffffff" stroke-width="15" stroke-linecap="round"/>`
    + hemPts.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="#e8eefc"/>`).join('');
  const bodice = `<path d="M76 142 Q100 134 124 142 L129 184 L71 184 Z" fill="#9b80e3" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
    + `<rect x="70" y="178" width="60" height="10" rx="5" fill="#f2c14e" stroke="${OL}" stroke-width="2.5"/>`
    + `<ellipse cx="100" cy="142" rx="27" ry="8" fill="#ffffff" stroke="${OL}" stroke-width="3"/>`;
  const head = `<rect x="92" y="126" width="16" height="16" fill="${SKIN}"/>`
    + `<circle cx="100" cy="92" r="46" fill="${SKIN}" stroke="${OL}" stroke-width="3.5"/>`
    + `<path d="M56 82 Q48 118 62 134 Q68 112 64 92 Z M144 82 Q152 118 138 134 Q132 112 136 92 Z" fill="url(#${hair})" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M55 96 C50 50 150 50 145 96 C138 80 124 70 112 76 C104 66 88 64 80 76 C70 72 58 82 55 96 Z" fill="url(#${hair})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
    + `<path d="M72 62 Q86 54 98 58" fill="none" stroke="#b9604a" stroke-width="3" stroke-linecap="round"/>`
    + `<path d="M68 60 Q100 44 132 60" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="M68 60 Q100 44 132 60" fill="none" stroke="#f2c14e" stroke-width="4.5" stroke-linecap="round"/>`
    + flake(100, 44, 13, OL, 6) + flake(100, 44, 13, '#eaf6ff', 3)
    + `<circle cx="100" cy="44" r="4" fill="#9fd8ff" stroke="${OL}" stroke-width="2"/>`
    + face(100, 100, 1, 'happy', { gap: 20, mouth: 20 });
  const shadow = `<ellipse cx="100" cy="292" rx="62" ry="7" fill="${OL}" opacity=".15"/>`;
  return wrap('0 0 200 300', defs + shadow + back + skirt + pattern + hem + bodice + poseArms(pose, '#9b80e3') + head);
}

export function avatar(cfg = state.profile.avatar, { pose = 'stand' } = {}) {
  const c = { ...state.profile.avatar, ...(cfg || {}) };
  const hairC = WARDROBE.hair.find((x) => x.id === c.hair)?.color || '#6b3e26';
  const dressC = WARDROBE.dress.find((x) => x.id === c.dress)?.color || '#f28bb3';
  const capeC = WARDROBE.cape.find((x) => x.id === c.cape)?.color || null;
  const dg = uid('ad'), hg = uid('ah'), cg = uid('ac');
  const defs = `<defs>${lg(dg, [[0, mix(dressC, 0.45)], [1, dressC]])}${lg(hg, [[0, mix(hairC, 0.15)], [1, mix(hairC, -0.15)]])}`
    + (capeC ? lg(cg, [[0, mix(capeC, 0.2)], [1, mix(capeC, -0.15)]]) : '') + '</defs>';
  let s = defs + `<ellipse cx="100" cy="288" rx="52" ry="7" fill="${OL}" opacity=".15"/>`;
  if (c.extra === 'wings') {
    s += [-1, 1].map((d) => `<g transform="translate(100 0) scale(${d} 1)"><path d="M18 160 C40 100 92 92 94 126 C96 150 66 160 40 168 Z" fill="#d9f4ff" fill-opacity=".9" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M20 172 C56 168 86 184 74 208 C62 226 34 204 20 186 Z" fill="#ecdcff" fill-opacity=".9" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/></g>`).join('')
      + sparkle(18, 122, 6, '#fff') + sparkle(182, 122, 6, '#fff');
  }
  if (capeC) {
    s += `<path d="M70 142 Q100 132 130 142 L162 262 Q100 278 38 262 Z" fill="url(#${cg})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`;
  }
  // back hair
  if (c.style === 'long') {
    s += `<path d="M48 96 C44 38 156 38 152 96 L160 202 Q100 216 40 202 Z" fill="url(#${hg})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`;
  } else {
    s += `<ellipse cx="100" cy="94" rx="55" ry="52" fill="url(#${hg})" stroke="${OL}" stroke-width="3.5"/>`;
  }
  if (c.style === 'bun') {
    s += `<circle cx="100" cy="44" r="21" fill="url(#${hg})" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M90 42 q10 -12 20 0" fill="none" stroke="${mix(hairC, 0.3)}" stroke-width="3" stroke-linecap="round"/>`;
  }
  if (c.style === 'pigtails') {
    s += `<ellipse cx="44" cy="122" rx="16" ry="27" transform="rotate(-18 44 122)" fill="url(#${hg})" stroke="${OL}" stroke-width="3.5"/>`
      + `<ellipse cx="156" cy="122" rx="16" ry="27" transform="rotate(18 156 122)" fill="url(#${hg})" stroke="${OL}" stroke-width="3.5"/>`;
  }
  // legs & boots
  s += `<rect x="82" y="236" width="13" height="26" fill="${SKIN}" stroke="${OL}" stroke-width="3"/>`
    + `<rect x="105" y="236" width="13" height="26" fill="${SKIN}" stroke="${OL}" stroke-width="3"/>`
    + `<path d="M76 258 h24 v16 q0 8 -8 8 h-20 q-6 0 -6 -6 q0 -10 10 -10 Z" fill="#5d6fc0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M100 258 h24 v8 q10 0 10 10 q0 6 -6 6 h-20 q-8 0 -8 -8 Z" fill="#5d6fc0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
    + `<rect x="74" y="254" width="28" height="9" rx="4.5" fill="#fff" stroke="${OL}" stroke-width="2.5"/>`
    + `<rect x="98" y="254" width="28" height="9" rx="4.5" fill="#fff" stroke="${OL}" stroke-width="2.5"/>`;
  // dress
  s += `<path d="M75 176 L125 176 L152 250 Q100 266 48 250 Z" fill="url(#${dg})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
    + `<path d="M50 248 Q100 262 150 248" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>`
    + [[80, 214], [118, 206], [100, 236], [130, 236], [70, 238]].map(([x, y]) => sparkle(x, y, 5, '#ffffff', 'opacity=".9"')).join('')
    + `<path d="M78 142 Q100 134 122 142 L126 182 L74 182 Z" fill="${mix(dressC, 0.25)}" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
    + `<rect x="72" y="174" width="56" height="9" rx="4.5" fill="${mix(dressC, -0.25)}" stroke="${OL}" stroke-width="2.5"/>`
    + `<path d="M100 141 q-16 -2 -22 8 q12 8 22 -2 q10 10 22 2 q-6 -10 -22 -8 Z" fill="#fff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (capeC) s += `<circle cx="100" cy="147" r="5" fill="#f2c14e" stroke="${OL}" stroke-width="2"/>`;
  s += poseArms(pose, mix(dressC, 0.1));
  if (c.extra === 'wand') {
    const [x, y] = pose === 'wave' ? [158, 106] : pose === 'cast' ? [156, 166] : [134, 196];
    s += `<path d="M${x} ${y} l16 -34" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><path d="M${x} ${y} l16 -34" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + star5(x + 19, y - 42, 14) + sparkle(x + 32, y - 62, 5, '#fff');
  }
  // head
  s += `<rect x="92" y="130" width="16" height="14" fill="${SKIN}"/>`
    + `<circle cx="100" cy="96" r="50" fill="${SKIN}" stroke="${OL}" stroke-width="3.5"/>`
    + `<path d="M51 104 C46 46 154 46 149 104 C147 90 141 82 135 79 L127 88 L119 76 L110 88 L100 74 L90 88 L81 76 L73 88 L65 79 C59 82 53 92 51 104 Z" fill="url(#${hg})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`;
  if (c.style === 'pigtails') {
    s += `<circle cx="56" cy="102" r="6" fill="${mix(dressC, -0.15)}" stroke="${OL}" stroke-width="2.5"/>`
      + `<circle cx="144" cy="102" r="6" fill="${mix(dressC, -0.15)}" stroke="${OL}" stroke-width="2.5"/>`;
  }
  if (c.style === 'braid') {
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + 0.25 + (i * (Math.PI - 0.5)) / 8;
      const x = 100 + Math.cos(a) * 47, y = 94 + Math.sin(a) * 44;
      const rot = (a * 180) / Math.PI + 90;
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="10" ry="7" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" fill="${mix(hairC, 0.12)}" stroke="${OL}" stroke-width="2.5"/>`;
    }
  }
  // crown
  const cy = c.style === 'braid' ? 46 : 52;
  if (c.crown === 'snowflake') {
    s += `<path d="M76 ${cy + 10} Q100 ${cy - 2} 124 ${cy + 10}" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`
      + `<path d="M76 ${cy + 10} Q100 ${cy - 2} 124 ${cy + 10}" fill="none" stroke="#dfe9f7" stroke-width="4" stroke-linecap="round"/>`
      + flake(100, cy - 2, 11, OL, 5.5) + flake(100, cy - 2, 11, '#f2fbff', 2.6);
  } else if (c.crown === 'star') {
    s += `<path d="M76 ${cy + 10} Q100 ${cy - 2} 124 ${cy + 10}" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`
      + `<path d="M76 ${cy + 10} Q100 ${cy - 2} 124 ${cy + 10}" fill="none" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/>`
      + star5(100, cy - 4, 13);
  } else if (c.crown === 'crystal') {
    s += `<path d="M76 ${cy + 8} L80 ${cy - 8} L90 ${cy + 2} L100 ${cy - 16} L110 ${cy + 2} L120 ${cy - 8} L124 ${cy + 8} Q100 ${cy} 76 ${cy + 8} Z" fill="#aeeaff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<circle cx="100" cy="${cy + 1}" r="3.5" fill="#f28bb3" stroke="${OL}" stroke-width="1.5"/>`
      + sparkle(112, cy - 12, 4, '#fff');
  }
  if (c.crown === 'flowers') {
    s += `<path d="M58 ${cy + 26} Q100 ${cy - 8} 142 ${cy + 26}" fill="none" stroke="#4fae6d" stroke-width="7" stroke-linecap="round"/>`
      + [[62, 20, '#ff8fb1'], [80, 8, '#ffd36b'], [100, 3, '#ffffff'], [120, 8, '#b49af0'], [138, 20, '#ff8fb1']].map(([x, dy, col]) => {
        let p = '';
        for (let i = 0; i < 5; i++) { const a = (Math.PI * 2 * i) / 5; p += `<circle cx="${f(x + Math.cos(a) * 6)}" cy="${f(cy + dy + Math.sin(a) * 6)}" r="5" fill="${col}" stroke="${OL}" stroke-width="1.5"/>`; }
        return p + `<circle cx="${x}" cy="${cy + dy}" r="4" fill="#f2c14e" stroke="${OL}" stroke-width="1.5"/>`;
      }).join('');
  } else if (c.crown === 'bow') {
    s += `<path d="M100 ${cy + 2} L70 ${cy - 16} Q62 ${cy + 4} 72 ${cy + 20} Z M100 ${cy + 2} L130 ${cy - 16} Q138 ${cy + 4} 128 ${cy + 20} Z" fill="#ff6fa3" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="${cy + 2}" r="9" fill="#ff9dc2" stroke="${OL}" stroke-width="3"/>`;
  } else if (c.crown === 'ears') {
    s += [-1, 1].map((d) => `<g transform="rotate(${d * 12} ${100 + d * 22} ${cy + 14})"><ellipse cx="${100 + d * 22}" cy="${cy - 18}" rx="12" ry="33" fill="#fff" stroke="${OL}" stroke-width="3"/><ellipse cx="${100 + d * 22}" cy="${cy - 16}" rx="5.5" ry="22" fill="#ffb3cb"/></g>`).join('');
  }
  s += face(100, 106, 1.05, 'happy', { gap: 21, mouth: 18 });
  if (c.extra === 'glasses') {
    s += star5(79, 107, 21, '#ffe9f3', '#d83a86', 4).replace('fill="#ffe9f3"', 'fill="#ffb3d6" fill-opacity=".45"') + star5(121, 107, 21, '#ffe9f3', '#d83a86', 4).replace('fill="#ffe9f3"', 'fill="#ffb3d6" fill-opacity=".45"')
      + `<path d="M94 103 h12" stroke="#d83a86" stroke-width="4" stroke-linecap="round"/>`;
  }
  if (c.extra === 'scarf') {
    s += `<path d="M64 138 Q100 160 136 138 L138 152 Q100 176 62 152 Z" fill="#f2604f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M116 156 L122 198 L140 194 L132 150 Z" fill="#f2604f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M78 148 l3 12 M98 153 l1 12 M118 149 l-2 12 M120 176 l16 -3" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  }
  return wrap('0 0 200 300', s);
}

// ---------- friends ----------
const FRIENDS = {
  clock(mood) {
    const t = uid('ct'), r = uid('cr');
    let s = `<defs>${lg(t, [[0, '#eef0ff'], [1, '#c3cbf3']])}${lg(r, [[0, '#9db0f5'], [1, '#6c7fd6']])}</defs>`;
    s += `<rect x="50" y="48" width="100" height="148" rx="14" fill="url(#${t})" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M42 54 L100 8 L158 54 Z" fill="url(#${r})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M42 54 Q100 66 158 54 Q150 46 140 50 Q128 44 116 50 Q100 42 84 50 Q72 44 60 50 Q50 46 42 54 Z" fill="#fff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<circle cx="100" cy="9" r="6" fill="#f2c14e" stroke="${OL}" stroke-width="2.5"/>`
      + `<circle cx="100" cy="86" r="29" fill="#fffaf0" stroke="${OL}" stroke-width="3.5"/>`
      + `<circle cx="100" cy="86" r="24" fill="none" stroke="#f2c14e" stroke-width="2.5"/>`;
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI / 6) * i;
      s += `<line x1="${f(100 + Math.cos(a) * 17)}" y1="${f(86 + Math.sin(a) * 17)}" x2="${f(100 + Math.cos(a) * 21)}" y2="${f(86 + Math.sin(a) * 21)}" stroke="${OL}" stroke-width="${i % 3 ? 1.5 : 3}" stroke-linecap="round"/>`;
    }
    s += `<line x1="100" y1="86" x2="100" y2="70" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`
      + `<line x1="100" y1="86" x2="112" y2="92" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
      + `<circle cx="100" cy="86" r="3.5" fill="#f2c14e" stroke="${OL}" stroke-width="1.5"/>`
      + face(100, 130, 0.85, mood, { gap: 22, mouth: 14 })
      + `<path d="M84 196 L84 174 Q100 158 116 174 L116 196 Z" fill="#3b4a8f" stroke="${OL}" stroke-width="3"/>`
      + `<g class="pendulum" style="transform-origin:100px 166px"><line x1="100" y1="166" x2="100" y2="184" stroke="#f2c14e" stroke-width="3"/><circle cx="100" cy="186" r="6" fill="#f2c14e" stroke="${OL}" stroke-width="2"/></g>`;
    return s;
  },
  door(mood) {
    const d = uid('dd'), fr = uid('df');
    let s = `<defs>${lg(d, [[0, '#e6f5ff'], [1, '#97c3ee']])}${lg(fr, [[0, '#cdd7f6'], [1, '#a9b6e6']])}</defs>`;
    s += `<path d="M28 196 L28 92 A72 72 0 0 1 172 92 L172 196 Z" fill="url(#${fr})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M40 70 L58 78 M142 70 L160 78 M30 130 L48 130 M152 130 L170 130 M30 166 L48 166 M152 166 L170 166 M78 30 L84 46 M122 30 L116 46" stroke="#8b9ad6" stroke-width="2.5" stroke-linecap="round"/>`
      + `<path d="M48 196 L48 98 A52 52 0 0 1 152 98 L152 196 Z" fill="url(#${d})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M74 60 L74 196 M126 60 L126 196" stroke="#ffffff" stroke-width="3" opacity=".6"/>`
      + `<path d="M24 92 A76 76 0 0 1 176 92 Q168 82 158 88 Q150 68 134 72 Q118 50 100 56 Q82 50 66 72 Q50 68 42 88 Q32 82 24 92 Z" fill="#fff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + face(100, 104, 0.9, mood, { gap: 20, mouth: 16 })
      + `<circle cx="100" cy="146" r="8" fill="#f2c14e" stroke="${OL}" stroke-width="2.5"/>`
      + `<circle cx="100" cy="162" r="13" fill="none" stroke="${OL}" stroke-width="7"/>`
      + `<circle cx="100" cy="162" r="13" fill="none" stroke="#f2c14e" stroke-width="4"/>`
      + sparkle(64, 120, 5, '#fff') + sparkle(140, 176, 4, '#fff');
    return s;
  },
  icicle(mood) {
    const g = uid('ig');
    let s = `<defs>${lg(g, [[0, '#f6fdff'], [0.6, '#c3e6fb'], [1, '#8ec8f0']], 0.4, 1)}</defs>`;
    s += `<path d="M30 30 L42 58 L50 30 Z M150 30 L158 54 L168 30 Z" fill="#cfeeff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<path d="M46 30 Q100 40 154 30 Q150 72 128 112 Q112 150 100 184 Q88 150 72 112 Q50 72 46 30 Z" fill="url(#${g})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M62 46 Q66 76 80 104" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`
      + `<rect x="24" y="12" width="152" height="24" rx="12" fill="#fff" stroke="${OL}" stroke-width="3"/>`
      + face(100, 66, 0.85, mood, { gap: 19, mouth: 16 })
      + `<path d="M100 188 q-7 8 0 12 q7 -4 0 -12 Z" fill="#bfe6ff" stroke="${OL}" stroke-width="2"/>`
      + sparkle(134, 60, 5, '#fff');
    return s;
  },
  bee(mood) {
    const b = uid('bb'), cp = uid('bc');
    let s = `<defs>${lg(b, [[0, '#ffffff'], [1, '#d4ecff']])}<clipPath id="${cp}"><ellipse cx="100" cy="120" rx="54" ry="50"/></clipPath></defs>`;
    s += `<ellipse cx="58" cy="64" rx="34" ry="22" transform="rotate(-32 58 64)" fill="#e6f8ff" fill-opacity=".6" stroke="#7fb8e6" stroke-width="3"/>`
      + `<ellipse cx="142" cy="64" rx="34" ry="22" transform="rotate(32 142 64)" fill="#e6f8ff" fill-opacity=".6" stroke="#7fb8e6" stroke-width="3"/>`
      + `<path d="M40 72 Q56 62 76 66 M160 72 Q144 62 124 66" stroke="#9fd0f2" stroke-width="2" fill="none"/>`
      + sparkle(46, 52, 5, '#fff') + sparkle(154, 52, 5, '#fff')
      + `<path d="M86 76 Q76 46 68 30 M114 76 Q124 46 132 30" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`
      + flake(66, 26, 8, OL, 4.5) + flake(66, 26, 8, '#bfe9ff', 2) + flake(134, 26, 8, OL, 4.5) + flake(134, 26, 8, '#bfe9ff', 2)
      + `<ellipse cx="100" cy="120" rx="54" ry="50" fill="url(#${b})"/>`
      + `<g clip-path="url(#${cp})"><rect x="40" y="136" width="120" height="13" fill="#6e8ff0"/><rect x="40" y="158" width="120" height="13" fill="#6e8ff0"/></g>`
      + `<ellipse cx="100" cy="120" rx="54" ry="50" fill="none" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M64 98 Q72 80 92 76" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
      + face(100, 106, 0.9, mood, { gap: 21, mouth: 15 });
    return s;
  },
  snowman(mood) {
    const g = uid('sg');
    let s = `<defs>${rg(g, [[0, '#ffffff'], [0.7, '#f1f7ff'], [1, '#cfe0f7']], 0.4, 0.35, 0.7)}</defs>`;
    s += `<circle cx="46" cy="128" r="11" fill="#e2463f" stroke="${OL}" stroke-width="3"/><circle cx="38" cy="120" r="5" fill="#e2463f" stroke="${OL}" stroke-width="2.5"/>`
      + `<circle cx="154" cy="128" r="11" fill="#e2463f" stroke="${OL}" stroke-width="3"/><circle cx="162" cy="120" r="5" fill="#e2463f" stroke="${OL}" stroke-width="2.5"/>`
      + `<circle cx="100" cy="152" r="44" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<circle cx="100" cy="146" r="4.5" fill="#2d2f45"/><circle cx="100" cy="166" r="4.5" fill="#2d2f45"/><circle cx="100" cy="184" r="4" fill="#2d2f45"/>`
      + `<circle cx="100" cy="86" r="36" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M64 112 Q100 128 136 112 L136 122 Q100 140 64 122 Z" fill="#e2463f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M116 124 L122 160 L136 158 L130 120 Z" fill="#e2463f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M122 160 l-2 6 M127 159 l-1 6 M132 158 l0 6" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`
      + `<path d="M76 118 l4 6 M88 122 l3 6 M100 124 l2 6 M112 122 l2 6" stroke="#ff8a7f" stroke-width="2.5" stroke-linecap="round"/>`
      + `<path d="M64 64 Q100 18 136 64 Z" fill="#e2463f" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<rect x="61" y="58" width="78" height="14" rx="7" fill="#f47a6b" stroke="${OL}" stroke-width="3"/>`
      + `<path d="M70 59 v12 M80 59 v12 M90 59 v12 M100 59 v12 M110 59 v12 M120 59 v12 M130 59 v12" stroke="#d63a35" stroke-width="2"/>`
      + `<circle cx="100" cy="28" r="11" fill="#fff" stroke="${OL}" stroke-width="3"/>`
      + face(100, 84, 0.8, mood, { gap: 16, mouth: 22, mouthStyle: 'coal' })
      + `<path d="M100 92 L126 98 L100 102 Z" fill="#ff9a3c" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`;
    return s;
  },
  aurora(mood) {
    const g = uid('ag');
    const body = 'M100 22 C140 22 160 52 152 88 C146 118 128 128 140 154 C150 174 170 176 182 166 C172 192 134 196 114 178 C104 192 82 196 68 186 C86 176 90 160 82 146 C66 158 42 158 28 146 C50 140 58 122 52 100 C44 62 60 22 100 22 Z';
    let s = `<defs>${lg(g, [[0, '#7ef3b8'], [0.5, '#56d6ec'], [1, '#b08cf2']], 1, 1)}</defs>`;
    s += `<path d="${body}" fill="none" stroke="#9ff5e0" stroke-width="16" opacity=".3" stroke-linejoin="round"/>`
      + `<path d="${body}" fill="url(#${g})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M70 120 C90 132 110 132 126 118 M64 148 C84 160 108 162 124 150" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`
      + `<path d="M74 40 Q84 30 98 30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`
      + face(100, 80, 0.9, mood, { gap: 20, mouth: 16 })
      + sparkle(30, 44, 7, '#e9fff7') + sparkle(172, 56, 6, '#f1e9ff') + sparkle(170, 118, 4, '#fff') + sparkle(24, 112, 4, '#fff');
    return s;
  },
  bullfinch(mood) {
    const g = uid('fg');
    let s = `<defs>${lg(g, [[0, '#a3acc9'], [1, '#7d87aa']])}</defs>`;
    s += `<path d="M88 172 l-6 16 M88 172 l2 16 M112 172 l-2 16 M112 172 l6 16" stroke="#f08a3c" stroke-width="4" stroke-linecap="round"/>`
      + `<circle cx="100" cy="112" r="62" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<ellipse cx="100" cy="138" rx="44" ry="34" fill="#f26b4c"/>`
      + `<path d="M58 118 Q100 112 142 118" fill="none" stroke="#f9a07f" stroke-width="3" opacity=".6"/>`
      + `<path d="M40 108 Q28 140 50 166 Q62 138 58 106 Z M160 108 Q172 140 150 166 Q138 138 142 106 Z" fill="#3d4058" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M44 132 Q50 136 56 132 M156 132 Q150 136 144 132" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
      + `<path d="M46 86 Q100 30 154 86 Q128 72 100 76 Q72 72 46 86 Z" fill="#2d2f45" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<circle cx="100" cy="112" r="62" fill="none" stroke="${OL}" stroke-width="3.5"/>`
      + face(100, 98, 0.85, mood, { gap: 25, mouthStyle: 'none' });
    if (mood === 'wow') {
      s += `<path d="M90 106 L110 106 L100 114 Z" fill="#2d2f45" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
        + `<path d="M92 118 L108 118 L100 128 Z" fill="#2d2f45" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
        + `<path d="M93 114 L107 114 L107 118 L93 118 Z" fill="#c2415a"/>`;
    } else {
      s += `<path d="M89 106 L111 106 L100 122 Z" fill="#2d2f45" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`
        + `<path d="M94 109 L100 109" stroke="#7d87aa" stroke-width="2" stroke-linecap="round"/>`;
    }
    return s;
  },
  dragon(mood) {
    const g = uid('dg');
    return `<defs>${lg(g, [[0, '#8fe6c4'], [1, '#3fae8e']])}</defs>`
      + `<path d="M48 96 C18 60 8 78 10 112 C24 104 30 112 36 126 Z M152 96 C182 60 192 78 190 112 C176 104 170 112 164 126 Z" fill="#b9a4f2" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M70 44 L62 16 L88 36 Z M130 44 L138 16 L112 36 Z" fill="#ffe08a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M90 34 L100 14 L110 34 Z" fill="#b9a4f2" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<ellipse cx="100" cy="154" rx="46" ry="40" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<ellipse cx="100" cy="162" rx="28" ry="28" fill="#fff3c9" stroke="${OL}" stroke-width="2.5"/><path d="M76 152 h48 M74 164 h52 M78 176 h44" stroke="#e8cf86" stroke-width="2.5" stroke-linecap="round"/>`
      + `<ellipse cx="100" cy="80" rx="54" ry="48" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<ellipse cx="100" cy="100" rx="38" ry="23" fill="#c6f5e1" stroke="${OL}" stroke-width="2.5"/>`
      + `<ellipse cx="88" cy="90" rx="3.5" ry="2.6" fill="${OL}"/><ellipse cx="112" cy="90" rx="3.5" ry="2.6" fill="${OL}"/>`
      + face(100, 70, 0.95, mood, { gap: 26, mouth: 34 })
      + `<ellipse cx="76" cy="190" rx="16" ry="8" fill="#3fae8e" stroke="${OL}" stroke-width="3"/><ellipse cx="124" cy="190" rx="16" ry="8" fill="#3fae8e" stroke="${OL}" stroke-width="3"/>`
      + sparkle(66, 54, 5, '#fff');
  },
  snake(mood) {
    const g = uid('sn');
    const body = 'M20 172 C40 140 62 196 88 170 C112 146 132 196 156 172 C184 142 150 118 124 128';
    return `<defs>${lg(g, [[0, '#a6e8f7'], [1, '#58a9e8']])}</defs>`
      + `<path d="${body}" fill="none" stroke="${OL}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${body}" fill="none" stroke="#6cb9ee" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${body}" fill="none" stroke="#e6f8ff" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 20"/>`
      + `<ellipse cx="104" cy="82" rx="50" ry="44" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M70 62 Q82 46 100 46" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`
      + face(104, 80, 1, mood, { gap: 23, mouth: 17 })
      + `<path d="M56 116 Q104 138 150 114 L152 126 Q104 150 54 128 Z" fill="#f28bb3" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + flake(104, 40, 8, OL, 4.5) + flake(104, 40, 8, '#fff', 2);
  },
  train(mood) {
    const g = uid('tr');
    const wheel = (x, r) => `<circle cx="${x}" cy="172" r="${r}" fill="#f2c14e" stroke="${OL}" stroke-width="3.5"/><circle cx="${x}" cy="172" r="${r / 3}" fill="#fff" stroke="${OL}" stroke-width="2"/>`;
    return `<defs>${lg(g, [[0, '#8fb2f7'], [1, '#5170cf']])}</defs>`
      + `<circle cx="146" cy="26" r="13" fill="#fff" opacity=".9"/><circle cx="124" cy="16" r="10" fill="#fff" opacity=".8"/><circle cx="104" cy="20" r="7" fill="#fff" opacity=".7"/>`
      + `<path d="M136 74 L132 44 L166 44 L162 74 Z" fill="#e2463f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><rect x="127" y="38" width="44" height="11" rx="5" fill="#fff" stroke="${OL}" stroke-width="3"/>`
      + `<rect x="18" y="50" width="64" height="106" rx="8" fill="#e2463f" stroke="${OL}" stroke-width="3.5"/><rect x="30" y="64" width="40" height="34" rx="6" fill="#ffe7a3" stroke="${OL}" stroke-width="3"/>`
      + `<path d="M10 52 Q50 26 92 52 Z" fill="#fff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<rect x="72" y="72" width="112" height="84" rx="34" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M98 74 Q130 64 164 78" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`
      + face(130, 108, 0.95, mood, { gap: 23, mouth: 16 })
      + `<rect x="14" y="150" width="172" height="13" rx="6" fill="#3b4a8f" stroke="${OL}" stroke-width="3"/>`
      + wheel(48, 19) + wheel(104, 15) + wheel(150, 15);
  },
  bumblebee(mood) {
    const cp = uid('hb');
    let fuzz = '';
    for (let i = 0; i < 26; i++) { const a = (Math.PI * 2 * i) / 26; fuzz += `${i ? 'L' : 'M'}${f(100 + Math.cos(a) * 68)} ${f(116 + Math.sin(a) * 62)} L${f(100 + Math.cos(a + 0.12) * 60)} ${f(116 + Math.sin(a + 0.12) * 54)} `; }
    return `<defs><clipPath id="${cp}"><path d="${fuzz}Z"/></clipPath></defs>`
      + `<ellipse cx="42" cy="66" rx="34" ry="21" transform="rotate(-28 42 66)" fill="#eef9ff" fill-opacity=".75" stroke="#7fb8e6" stroke-width="3"/><ellipse cx="158" cy="66" rx="34" ry="21" transform="rotate(28 158 66)" fill="#eef9ff" fill-opacity=".75" stroke="#7fb8e6" stroke-width="3"/>`
      + `<path d="M84 60 Q78 36 62 30 M116 60 Q122 36 138 30" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><circle cx="61" cy="29" r="6" fill="${OL}"/><circle cx="139" cy="29" r="6" fill="${OL}"/>`
      + `<path d="${fuzz}Z" fill="#ffcf4d"/><g clip-path="url(#${cp})"><rect x="20" y="132" width="160" height="18" fill="#4a3b52"/><rect x="20" y="164" width="160" height="18" fill="#fff"/></g>`
      + `<path d="${fuzz}Z" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + face(100, 98, 1.05, mood, { gap: 25, mouth: 17 });
  },
  woodpecker(mood) {
    return `<path d="M150 6 h34 v190 h-34 Z" fill="#a9744f" stroke="${OL}" stroke-width="3.5"/><path d="M160 30 v30 M172 80 v34 M162 140 v32" stroke="#7d5236" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="M58 160 L40 196 L82 178 Z" fill="#2d2f45" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<ellipse cx="84" cy="130" rx="46" ry="54" fill="#fff" stroke="${OL}" stroke-width="3.5"/><path d="M46 104 Q34 150 60 174 Q74 140 62 102 Z" fill="#2d2f45" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M46 134 h16 M48 150 h16" stroke="#fff" stroke-width="4"/>`
      + `<path d="M54 44 Q60 6 98 14 Q84 24 104 30 Q120 36 118 52 Z" fill="#e2463f" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<circle cx="86" cy="72" r="40" fill="#fff" stroke="${OL}" stroke-width="3.5"/>`
      + face(82, 70, 0.8, mood, { gap: 20, mouthStyle: 'none' })
      + `<path d="M98 78 L150 86 L98 94 Q90 86 98 78 Z" fill="#f2a93c" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M110 160 L150 156 M108 170 L150 170" stroke="#f08a3c" stroke-width="5" stroke-linecap="round"/>`;
  },
  kitten(mood) {
    const g = uid('kt');
    return `<defs>${lg(g, [[0, '#ffe1bd'], [1, '#f7b77c']])}</defs>`
      + `<path d="M150 170 C190 170 186 118 166 122" fill="none" stroke="${OL}" stroke-width="19" stroke-linecap="round"/><path d="M150 170 C190 170 186 118 166 122" fill="none" stroke="#f7b77c" stroke-width="12" stroke-linecap="round"/>`
      + `<ellipse cx="100" cy="158" rx="46" ry="36" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/><ellipse cx="100" cy="166" rx="24" ry="22" fill="#fff"/>`
      + `<path d="M50 66 L48 16 L86 42 Z M150 66 L152 16 L114 42 Z" fill="url(#${g})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M58 50 L57 30 L74 42 Z M142 50 L143 30 L126 42 Z" fill="#ff9db8"/>`
      + `<ellipse cx="100" cy="84" rx="58" ry="50" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/><path d="M100 36 v18 M86 38 v13 M114 38 v13" stroke="#e08f4c" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M20 88 L48 92 M22 106 L48 102 M180 88 L152 92 M178 106 L152 102" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`
      + face(100, 82, 1.05, mood, { gap: 25, mouth: 23 }) + `<path d="M94 93 h12 l-6 7 Z" fill="#ff7fa5" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
      + `<ellipse cx="78" cy="190" rx="14" ry="8" fill="#fff" stroke="${OL}" stroke-width="3"/><ellipse cx="122" cy="190" rx="14" ry="8" fill="#fff" stroke="${OL}" stroke-width="3"/>`;
  },
  icebear(mood) {
    const g = uid('ibr');
    return `<defs>${rg(g, [[0, '#ffffff'], [0.7, '#f1f7ff'], [1, '#c9dcf4']], 0.4, 0.35, 0.75)}</defs>`
      + `<circle cx="52" cy="44" r="18" fill="#f1f7ff" stroke="${OL}" stroke-width="3.5"/><circle cx="148" cy="44" r="18" fill="#f1f7ff" stroke="${OL}" stroke-width="3.5"/><circle cx="52" cy="46" r="8" fill="#f5b8c6"/><circle cx="148" cy="46" r="8" fill="#f5b8c6"/>`
      + `<ellipse cx="100" cy="160" rx="52" ry="36" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<ellipse cx="100" cy="84" rx="60" ry="52" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M50 124 Q100 148 150 124 L152 138 Q100 164 48 138 Z" fill="#58c9a6" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<ellipse cx="100" cy="104" rx="28" ry="20" fill="#fff" stroke="${OL}" stroke-width="2.5"/>`
      + face(100, 78, 1, mood, { gap: 25, mouth: 31 }) + `<ellipse cx="100" cy="95" rx="9" ry="6.5" fill="${OL}"/>`
      + `<ellipse cx="72" cy="192" rx="18" ry="8" fill="#fff" stroke="${OL}" stroke-width="3"/><ellipse cx="128" cy="192" rx="18" ry="8" fill="#fff" stroke="${OL}" stroke-width="3"/>`;
  },
  lantern(mood) {
    const g = uid('ln');
    return `<defs>${rg(g, [[0, '#fff8d6'], [1, '#ffc95c']])}</defs>`
      + `<circle cx="100" cy="112" r="88" fill="#ffe7a3" opacity=".3"/><path d="M72 40 Q100 -4 128 40" fill="none" stroke="${OL}" stroke-width="6"/>`
      + `<path d="M54 62 L72 36 H128 L146 62 Z" fill="#6c7fd6" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<rect x="50" y="62" width="100" height="104" rx="14" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/><rect x="42" y="164" width="116" height="20" rx="8" fill="#6c7fd6" stroke="${OL}" stroke-width="3.5"/>`
      + face(100, 108, 1, mood, { gap: 23, mouth: 18 });
  },
  reindeer(mood) {
    const g = uid('rg');
    const antler = (m) => {
      const d = m > 0
        ? 'M122 52 C132 34 140 22 152 12 M136 32 L156 30 M130 42 C142 42 150 48 156 54'
        : 'M78 52 C68 34 60 22 48 12 M64 32 L44 30 M70 42 C58 42 50 48 44 54';
      return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#eedcb8" stroke-width="6" stroke-linecap="round"/>`;
    };
    let s = `<defs>${lg(g, [[0, '#e6dacb'], [1, '#cbbba5']])}</defs>`;
    s += antler(-1) + antler(1)
      + `<ellipse cx="50" cy="74" rx="18" ry="10" transform="rotate(-28 50 74)" fill="#d8c8b3" stroke="${OL}" stroke-width="3"/>`
      + `<ellipse cx="52" cy="74" rx="9" ry="4.5" transform="rotate(-28 52 74)" fill="#f5b8c6"/>`
      + `<ellipse cx="150" cy="74" rx="18" ry="10" transform="rotate(28 150 74)" fill="#d8c8b3" stroke="${OL}" stroke-width="3"/>`
      + `<ellipse cx="148" cy="74" rx="9" ry="4.5" transform="rotate(28 148 74)" fill="#f5b8c6"/>`
      + `<ellipse cx="100" cy="180" rx="46" ry="30" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<ellipse cx="100" cy="92" rx="50" ry="48" fill="url(#${g})" stroke="${OL}" stroke-width="3.5"/>`
      + `<path d="M88 46 q6 -10 12 0 q6 -10 12 0" fill="#f1e7d9" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<path d="M60 140 Q100 158 140 140 L140 152 Q100 172 60 152 Z" fill="#d94a4a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<circle cx="100" cy="168" r="10" fill="#f2c14e" stroke="${OL}" stroke-width="3"/><path d="M93 170 h14" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/><circle cx="100" cy="174" r="2" fill="${OL}"/>`
      + `<ellipse cx="100" cy="118" rx="30" ry="21" fill="#f5ede2" stroke="${OL}" stroke-width="3"/>`
      + face(100, 82, 0.9, mood, { gap: 23, mouth: 46 })
      + `<ellipse cx="100" cy="108" rx="11" ry="8" fill="#8e4a5c" stroke="${OL}" stroke-width="2.5"/><ellipse cx="96" cy="105" rx="3.5" ry="2.2" fill="#fff" opacity=".7"/>`;
    return s;
  },
  frost(mood) {
    const g = uid('xg');
    const body = 'M62 152 C34 152 28 114 50 104 C42 76 68 54 92 64 C102 40 142 44 148 72 C172 74 180 110 160 122 C172 148 148 168 126 158 C116 172 82 174 72 158 C68 158 64 156 62 152 Z';
    let s = `<defs>${rg(g, [[0, '#ffffff'], [0.6, '#d8efff'], [1, '#9cc7f5']], 0.45, 0.4, 0.7)}</defs>`;
    s += `<path d="M150 66 C166 46 180 50 186 32 M52 150 C38 168 24 166 14 180" fill="none" stroke="#bfe2ff" stroke-width="7" stroke-linecap="round"/>`
      + `<path d="${body}" fill="url(#${g})" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M100 62 C92 46 108 34 118 42 C126 48 118 58 110 54" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`
      + `<path d="M100 62 C92 46 108 34 118 42 C126 48 118 58 110 54" fill="none" stroke="#e6f5ff" stroke-width="1.5" stroke-linecap="round"/>`
      + `<path d="M58 124 C54 96 78 78 102 82" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".85"/>`
      + `<path d="M148 128 C140 146 118 152 100 148" fill="none" stroke="#a9d3fb" stroke-width="3.5" stroke-linecap="round"/>`
      + face(102, 108, 0.95, mood, { gap: 21, mouth: 16 })
      + flake(28, 50, 10, '#eaf6ff', 2.5) + flake(172, 150, 9, '#eaf6ff', 2.5) + sparkle(36, 136, 6, '#fff') + sparkle(176, 96, 6, '#fff') + sparkle(150, 30, 4, '#fff');
    return s;
  },
};

export function friend(id, { mood = 'happy' } = {}) {
  const fn = FRIENDS[id] || FRIENDS.frost;
  return wrap('0 0 200 200', fn(mood));
}

// ---------- palace ----------
export function palace(level = 0) {
  const has = (n) => level >= n;
  const ice = uid('pi'), roof = uid('pr'), snow = uid('ps'), warm = uid('pw'), pond = uid('pp'), aur = uid('pa'), dome = uid('pd');
  let s = `<defs>${lg(ice, [[0, '#f3f9ff'], [1, '#b4d2f2']])}${lg(roof, [[0, '#a3b6f6'], [1, '#6f83d8']])}`
    + `${lg(snow, [[0, '#ffffff'], [1, '#d7e6fb']])}${rg(warm, [[0, '#ffe7a3', 0.9], [1, '#ffd36b', 0]])}`
    + `${lg(pond, [[0, '#d7f3ff'], [1, '#86c0ee']])}${lg(aur, [[0, '#7ef3b8'], [0.5, '#56d6ec'], [1, '#b08cf2']], 1, 0)}`
    + `${lg(dome, [[0, '#f0fbff', 0.75], [1, '#b8e0ff', 0.45]])}</defs>`;

  const glow = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${warm})"/>`;
  const win = (cx, y, w = 18) => glow(cx, y - 6, 20)
    + `<path d="M${cx - w / 2} ${y} v-12 a${w / 2} ${w / 2} 0 0 1 ${w} 0 v12 Z" fill="#ffd36b" stroke="${OL}" stroke-width="2.5"/>`
    + `<path d="M${cx} ${y} v-${w / 2 + 12}" stroke="${OL}" stroke-width="1.5" opacity=".5"/>`;
  const turret = (cx, baseY, w, h, roofH) => {
    const x = cx - w / 2, top = baseY - h;
    return `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="6" fill="url(#${ice})" stroke="${OL}" stroke-width="3"/>`
      + `<path d="M${x + 6} ${top + 18} v${h - 30}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
      + `<path d="M${x - 9} ${top + 4} L${cx} ${top - roofH} L${x + w + 9} ${top + 4} Z" fill="url(#${roof})" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M${x - 9} ${top + 4} Q${cx} ${top + 16} ${x + w + 9} ${top + 4} Q${cx} ${top - 6} ${x - 9} ${top + 4} Z" fill="#fff" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="M${cx - 7} ${top - roofH + 16} L${cx} ${top - roofH} L${cx + 7} ${top - roofH + 16} Q${cx} ${top - roofH + 20} ${cx - 7} ${top - roofH + 16} Z" fill="#fff" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
      + win(cx, top + 52);
  };
  const flag = (x, y, c) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 30}" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
    + `<path d="M${x} ${y - 30} L${x + 24} ${y - 23} L${x} ${y - 16} Z" fill="${c}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const firework = (cx, cy, r, c) => {
    let d = '';
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI / 6) * i;
      d += `M${f(cx + Math.cos(a) * r * 0.35)} ${f(cy + Math.sin(a) * r * 0.35)} L${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)} `;
    }
    return `<path d="${d}" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".9"/>`
      + Array.from({ length: 12 }, (_, i) => {
        const a = (Math.PI / 6) * i + 0.26;
        return `<circle cx="${f(cx + Math.cos(a) * r * 1.15)}" cy="${f(cy + Math.sin(a) * r * 1.15)}" r="3" fill="${c}"/>`;
      }).join('') + sparkle(cx, cy, 7, '#fff');
  };

  if (has(11)) {
    s += `<path d="M0 90 C150 26 300 126 450 66 S700 26 800 76 L800 118 C650 66 520 156 380 106 S120 76 0 128 Z" fill="url(#${aur})" opacity=".45"/>`
      + `<path d="M0 140 C180 80 320 160 480 110 S700 90 800 130" fill="none" stroke="url(#${aur})" stroke-width="10" opacity=".35" stroke-linecap="round"/>`;
  }
  if (has(22)) s += ['#ff8a8a', '#ffc56b', '#fff08a', '#8fe6a8', '#8fc8ff', '#c3a4f5'].map((c, i) => `<path d="M${40 + i * 11} 400 A${360 - i * 11} ${330 - i * 11} 0 0 1 ${760 - i * 11} 400" fill="none" stroke="${c}" stroke-width="11" opacity=".6"/>`).join('');
  if (has(15)) s += turret(215, 392, 44, 220, 56);
  if (has(16)) s += turret(585, 392, 44, 220, 56);
  if (has(14)) s += firework(160, 96, 40, '#ffd36b') + firework(640, 76, 46, '#ff9fd0') + firework(520, 160, 28, '#7ff0d8') + firework(270, 170, 24, '#b8a6ff');
  if (has(6)) {
    s += turret(400, 305, 78, 195, 84) + win(400, 214);
  }
  if (has(12)) s += `<circle cx="400" cy="20" r="34" fill="url(#${warm})"/>` + star5(400, 22, 20, '#ffd84e', OL, 3.5);
  if (has(1)) s += turret(255, 398, 62, 150, 70);
  if (has(2)) s += turret(545, 398, 62, 150, 70);
  if (has(13)) {
    s += `<rect x="40" y="398" width="150" height="12" rx="6" fill="#cfe0f7" stroke="${OL}" stroke-width="2.5"/>`
      + `<path d="M70 398 l8 -26 l8 26 Z M150 398 l10 -34 l10 34 Z" fill="#5fb98a" stroke="${OL}" stroke-width="2"/>`
      + `<circle cx="104" cy="382" r="12" fill="#6cc79a" stroke="${OL}" stroke-width="2"/><circle cx="96" cy="372" r="5" fill="#ff8fb1"/><circle cx="114" cy="378" r="5" fill="#ffd36b"/>`
      + `<path d="M45 398 A70 62 0 0 1 185 398 Z" fill="url(#${dome})" stroke="${OL}" stroke-width="3"/>`
      + `<path d="M115 336 L115 398 M80 346 Q92 370 92 398 M150 346 Q138 370 138 398 M56 372 Q115 360 174 372" fill="none" stroke="#fff" stroke-width="2.5" opacity=".75"/>`
      + `<circle cx="115" cy="334" r="6" fill="#f2c14e" stroke="${OL}" stroke-width="2"/>`;
  }
  if (has(9)) {
    s += `<rect x="646" y="344" width="92" height="58" rx="5" fill="#dcbf95" stroke="${OL}" stroke-width="3"/>`
      + `<path d="M656 344 v58 M676 344 v58 M708 344 v58 M728 344 v58" stroke="#c2a273" stroke-width="2"/>`
      + `<path d="M676 402 v-30 a16 16 0 0 1 32 0 v30 Z" fill="#7a5233" stroke="${OL}" stroke-width="2.5"/>`
      + `<path d="M636 350 L692 308 L748 350 Z" fill="url(#${roof})" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M636 350 Q692 360 748 350 Q692 340 636 350 Z M672 324 Q692 306 712 324 Q692 318 672 324 Z" fill="#fff" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="M684 364 a8 8 0 1 1 16 0" fill="none" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/>`;
  }
  // two snowy pines (always)
  const pine = (x, y, k) => `<path d="M${x} ${y - 80 * k} L${x + 26 * k} ${y - 42 * k} L${x + 14 * k} ${y - 42 * k} L${x + 36 * k} ${y} L${x - 36 * k} ${y} L${x - 14 * k} ${y - 42 * k} L${x - 26 * k} ${y - 42 * k} Z" fill="#3f7a8f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M${x} ${y - 80 * k} L${x + 12 * k} ${y - 62 * k} Q${x} ${y - 56 * k} ${x - 12 * k} ${y - 62 * k} Z M${x - 22 * k} ${y - 42 * k} L${x + 22 * k} ${y - 42 * k} Q${x} ${y - 32 * k} ${x - 22 * k} ${y - 42 * k} Z" fill="#fff"/>`;
  s += pine(172, 404, 1) + pine(626, 404, 0.9);
  // snow mound
  s += `<path d="M0 500 L0 432 C120 384 260 374 400 372 C560 374 690 386 800 432 L800 500 Z" fill="url(#${snow})"/>`
    + `<path d="M40 418 C150 384 280 376 400 376 C540 378 660 388 760 418" fill="none" stroke="#fff" stroke-width="4" opacity=".9"/>`;
  // cottage (level 0)
  s += glow(400, 340, 90)
    + `<rect x="342" y="300" width="116" height="100" rx="8" fill="url(#${ice})" stroke="${OL}" stroke-width="3"/>`
    + `<path d="M350 316 v70" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
    + `<path d="M326 306 L400 228 L474 306 Z" fill="url(#${roof})" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M326 306 Q400 320 474 306 Q400 296 326 306 Z M380 250 Q400 226 420 250 Q400 244 380 250 Z" fill="#fff" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M340 311 l5 12 l5 -11 M455 311 l5 12 l5 -11 M372 313 l4 9 l4 -9 M424 313 l4 9 l4 -9" fill="#d7f1ff" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>`
    + win(366, 352, 20) + win(434, 352, 20)
    + glow(400, 380, 30)
    + `<path d="M382 400 v-30 a18 18 0 0 1 36 0 v30 Z" fill="#ffcf6b" stroke="${OL}" stroke-width="3"/>`
    + `<circle cx="410" cy="386" r="3" fill="${OL}"/>`;
  if (has(3)) {
    s += [[376, 400, 48], [370, 410, 60], [364, 420, 72], [358, 430, 84]]
      .map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="11" rx="4" fill="#dff1ff" stroke="${OL}" stroke-width="2"/>`).join('');
  }
  if (has(4)) {
    s += flag(255, 176, '#ff8fb1') + flag(545, 176, '#ffd36b');
    if (!has(6)) s += flag(400, 230, '#b49af0');
  }
  // front drift
  s += `<path d="M0 500 L0 468 C150 440 300 456 400 450 C520 442 650 454 800 468 L800 500 Z" fill="#fff"/>`;
  if (has(5)) {
    for (const x of [320, 480]) {
      s += glow(x, 404, 30)
        + `<line x1="${x}" y1="452" x2="${x}" y2="412" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`
        + `<rect x="${x - 9}" y="396" width="18" height="20" rx="4" fill="#ffd36b" stroke="${OL}" stroke-width="2.5"/>`
        + `<path d="M${x - 11} 397 L${x} 388 L${x + 11} 397 Z" fill="${OL}"/>`;
    }
  }
  if (has(7)) {
    s += `<ellipse cx="210" cy="472" rx="104" ry="19" fill="url(#${pond})" stroke="${OL}" stroke-width="2.5"/>`
      + `<path d="M140 470 C170 462 200 478 230 468 S270 462 290 470" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/>`
      + `<path d="M160 478 Q190 484 214 478" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  }
  if (has(10)) {
    s += `<path d="M800 444 C760 452 738 472 712 500 L770 500 C780 482 790 470 800 466 Z" fill="#a8d6f5"/>`
      + `<path d="M712 500 C738 472 760 452 800 444" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`
      + `<path d="M706 480 Q748 446 792 474" fill="none" stroke="${OL}" stroke-width="14" stroke-linecap="round"/>`
      + `<path d="M706 480 Q748 446 792 474" fill="none" stroke="#e8f6ff" stroke-width="9" stroke-linecap="round"/>`
      + `<path d="M716 470 v-14 M734 461 v-14 M752 458 v-14 M770 461 v-14 M786 468 v-14" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`
      + `<path d="M714 456 Q750 434 788 454" fill="none" stroke="#cfe9ff" stroke-width="4" stroke-linecap="round"/>`;
  }
  if (has(8)) {
    s += `<circle cx="600" cy="458" r="17" fill="#fff" stroke="${OL}" stroke-width="2.5"/><circle cx="600" cy="432" r="12" fill="#fff" stroke="${OL}" stroke-width="2.5"/>`
      + `<circle cx="596" cy="430" r="1.8" fill="${OL}"/><circle cx="604" cy="430" r="1.8" fill="${OL}"/><path d="M600 434 l9 2 l-9 2 Z" fill="#ff9a3c"/>`
      + `<rect x="644" y="462" width="30" height="10" rx="3" fill="#cfe0f7" stroke="${OL}" stroke-width="2"/>`
      + `<path d="M659 462 C640 446 642 428 652 428 C658 428 659 434 659 438 C659 434 660 428 666 428 C676 428 678 446 659 462 Z" fill="#bfe9ff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`
      + sparkle(668, 434, 4, '#fff');
  }
  // ---- second season (15–28) ----
  const emo = (e, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${e}</text>`;
  if (has(18)) s += pine(300, 442, 0.95) + star5(300, 368, 10, '#ffd84e', OL, 2.5)
    + [[290, 404, '#ff6f91'], [308, 400, '#ffd36b'], [286, 426, '#7ff0d8'], [304, 422, '#b49af0'], [318, 434, '#ff6f91']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`).join('');
  if (has(17)) s += `<path d="M112 176 L122 206 M148 176 L138 206" stroke="${OL}" stroke-width="2"/><rect x="118" y="204" width="24" height="17" rx="4" fill="#c98f6b" stroke="${OL}" stroke-width="2.5"/>`
    + `<path d="M130 100 C88 100 88 150 112 178 H148 C172 150 172 100 130 100 Z" fill="#ff8fb1" stroke="${OL}" stroke-width="3"/><path d="M130 100 C116 112 114 154 122 178 H138 C146 154 144 112 130 100 Z" fill="#fff" stroke="${OL}" stroke-width="2"/>`;
  if (has(19)) s += emo('🎠', 552, 446, 56);
  if (has(20)) s += emo('⛲', 440, 492, 50);
  if (has(21)) s += emo('🦢', 182, 474, 34) + emo('🦢', 238, 472, 28);
  if (has(23)) s += emo('🚂', 380, 494, 38) + emo('🎄', 58, 494, 44);
  if (has(24)) s += emo('🐉', 556, 186, 54);
  if (has(25)) s += emo('🎡', 752, 392, 78);
  if (has(26)) s += `<path d="M478 270 C540 270 500 350 580 400 S640 440 676 440" fill="none" stroke="${OL}" stroke-width="22" stroke-linecap="round"/><path d="M478 270 C540 270 500 350 580 400 S640 440 676 440" fill="none" stroke="#bfe9ff" stroke-width="15" stroke-linecap="round"/><path d="M478 268 C540 268 500 348 580 397" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
  if (has(27)) s += `<rect x="92" y="428" width="52" height="38" rx="4" fill="#b8723f" stroke="${OL}" stroke-width="3"/><path d="M82 432 L118 398 L154 432 Z" fill="#8c4f28" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M82 432 q9 10 18 0 q9 10 18 0 q9 10 18 0 q9 10 18 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M111 466 v-16 a7 7 0 0 1 14 0 v16 Z" fill="#ffd36b" stroke="${OL}" stroke-width="2"/><circle cx="103" cy="444" r="4" fill="#ff6f91"/><circle cx="134" cy="444" r="4" fill="#7ff0d8"/>`;
  if (has(28)) s += [[70, 40], [230, 60], [470, 40], [700, 50]].map(([x, y]) => `<path d="M${x} ${y} l-54 -26" stroke="#fff3b0" stroke-width="6" stroke-linecap="round" opacity=".7"/>` + star5(x, y, 13, '#ffd84e', OL, 2.5)).join('');
  if (has(14)) s += sparkle(90, 300, 7, '#fff') + sparkle(720, 260, 8, '#fff') + sparkle(310, 230, 5, '#fff') + sparkle(500, 250, 6, '#fff');
  return wrap('0 0 800 500', s);
}

// ---------- backdrop ----------
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function backdrop() {
  const sky = uid('bs'), aur = uid('ba'), hill = uid('bh'), mk = uid('bm');
  const R = rng(7);
  let s = `<defs>${lg(sky, [[0, '#141c47'], [0.45, '#2f3884'], [0.75, '#6f63b5'], [1, '#b9a6e3']])}`
    + `${lg(aur, [[0, '#7ef3b8', 0], [0.25, '#7ef3b8'], [0.6, '#56d6ec'], [1, '#b08cf2', 0]], 1, 0)}`
    + `${lg(hill, [[0, '#f4f8ff'], [1, '#d3e2fa']])}`
    + `<mask id="${mk}"><circle cx="1300" cy="150" r="52" fill="#fff"/><circle cx="1324" cy="134" r="46" fill="#000"/></mask></defs>`;
  s += `<rect width="1600" height="1000" fill="url(#${sky})"/>`;
  for (let i = 0; i < 95; i++) {
    const x = f(R() * 1600), y = f(R() * 620), r = f(0.8 + R() * 2.2), o = f(0.5 + R() * 0.5);
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"${i % 3 === 0 ? ' class="twinkle"' : ''}/>`;
  }
  for (let i = 0; i < 8; i++) s += sparkle(f(R() * 1600), f(R() * 480), f(5 + R() * 5), '#fff', 'class="twinkle" opacity=".9"');
  s += `<circle cx="1300" cy="150" r="52" fill="#fff6d8" mask="url(#${mk})"/>`;
  s += `<path d="M0 300 C250 160 450 330 760 230 S1250 140 1600 260 L1600 330 C1250 230 1010 360 760 300 S250 270 0 380 Z" fill="url(#${aur})" opacity=".33"/>`
    + `<path d="M0 220 C300 120 520 260 820 180 S1300 120 1600 200" fill="none" stroke="url(#${aur})" stroke-width="22" opacity=".22" stroke-linecap="round"/>`;
  const range = (pts, fill, capW) => {
    let d = `M0 1000 L${pts.map((p) => p.join(' ')).join(' L')} L1600 1000 Z`;
    let caps = '';
    pts.forEach(([x, y], i) => {
      const prev = pts[i - 1], next = pts[i + 1];
      if (prev && next && y < prev[1] && y < next[1]) {
        const lx = x + (prev[0] - x) * capW, ly = y + (prev[1] - y) * capW;
        const rx = x + (next[0] - x) * capW, ry = y + (next[1] - y) * capW;
        caps += `<path d="M${f(lx)} ${f(ly)} L${x} ${y} L${f(rx)} ${f(ry)} L${f(x + (rx - x) * 0.55)} ${f(ry - 8)} L${f(x + (rx - x) * 0.15)} ${f(ry + 4)} L${f(x - (x - lx) * 0.25)} ${f(ly - 6)} L${f(x - (x - lx) * 0.6)} ${f(ly + 4)} Z" fill="#f4f8ff"/>`;
      }
    });
    return `<path d="${d}" fill="${fill}"/>` + caps;
  };
  s += range([[0, 640], [160, 470], [330, 610], [520, 430], [720, 600], [900, 450], [1080, 610], [1260, 460], [1440, 600], [1600, 500]], '#5b60a8', 0.28);
  s += range([[0, 730], [220, 570], [420, 710], [640, 550], [860, 710], [1100, 570], [1340, 710], [1600, 610]], '#7f89cc', 0.26);
  const pine = (x, y, k) => `<path d="M${x} ${y - 70 * k} L${x + 26 * k} ${y - 30 * k} L${x + 14 * k} ${y - 30 * k} L${x + 34 * k} ${y} L${x - 34 * k} ${y} L${x - 14 * k} ${y - 30 * k} L${x - 26 * k} ${y - 30 * k} Z" fill="#2f5e7a"/>`
    + `<path d="M${x} ${y - 70 * k} L${x + 12 * k} ${y - 52 * k} L${x - 12 * k} ${y - 52 * k} Z M${x - 20 * k} ${y - 32 * k} L${x + 20 * k} ${y - 32 * k} L${x + 10 * k} ${y - 24 * k} L${x - 10 * k} ${y - 24 * k} Z" fill="#eef5ff"/>`
    + `<rect x="${x - 5 * k}" y="${y}" width="${10 * k}" height="${12 * k}" fill="#4a3a5a"/>`;
  s += `<path d="M0 1000 L0 800 C200 740 420 780 640 760 C880 736 1120 790 1340 750 C1460 730 1540 750 1600 760 L1600 1000 Z" fill="#c3d4f3"/>`;
  [[90, 790, 1], [170, 800, 0.8], [1180, 790, 0.9], [1260, 778, 1.1], [1350, 784, 0.8], [1500, 790, 1]].forEach(([x, y, k]) => { s += pine(x, y, k); });
  s += `<path d="M0 1000 L0 870 C260 820 520 860 800 846 C1080 832 1340 870 1600 850 L1600 1000 Z" fill="url(#${hill})"/>`
    + `<path d="M0 872 C260 822 520 862 800 848 C1080 834 1340 872 1600 852" fill="none" stroke="#fff" stroke-width="5"/>`;
  return wrap('0 0 1600 1000', s, 'preserveAspectRatio="xMidYMid slice"');
}

// ---------- crystal ----------
export function crystal(fill = 0) {
  const v = Math.max(0, Math.min(1, fill));
  const cp = uid('kc'), fg = uid('kf'), gl = uid('kg'), halo = uid('kh');
  const pts = '60,6 104,46 104,110 60,154 16,110 16,46';
  const top = f(154 - v * 148);
  let s = `<defs><clipPath id="${cp}"><polygon points="${pts}"/></clipPath>`
    + lg(fg, [[0, '#8ff3ff'], [1, '#b48cff']])
    + lg(gl, [[0, '#ffffff', 0.7], [1, '#b8c8ff', 0.3]], 1, 1)
    + rg(halo, [[0, '#c8f8ff', 0.8], [1, '#c8f8ff', 0]]) + '</defs>';
  if (v >= 1) s += `<circle cx="60" cy="80" r="60" fill="url(#${halo})"/>`;
  s += `<polygon points="${pts}" fill="url(#${gl})"/>`;
  if (v > 0) {
    s += `<g clip-path="url(#${cp})"><rect x="0" y="${top}" width="120" height="160" fill="url(#${fg})"/>`
      + `<path d="M0 ${top} q15 -6 30 0 t30 0 t30 0 t30 0" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/></g>`;
  }
  s += `<path d="M16 46 L60 64 L104 46 M60 64 L60 154 M16 110 L60 64 L104 110 M60 6 L60 64" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>`
    + `<polygon points="${pts}" fill="none" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`
    + `<path d="M28 52 L26 92" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
  if (v > 0) s += sparkle(98, 22, 8, '#fff') + sparkle(22, 134, 5, '#fff');
  return wrap('0 0 120 160', s);
}

// ---------- mouth (tongue cue) ----------
export function mouth({ teeth = 'closed', tongue = 'up', smile = false } = {}) {
  const open = teeth === 'open';
  const ry = open ? 66 : 56, iry = open ? 50 : 40;
  const cp = uid('mc'), tg = uid('mt');
  const upTop = 100 - iry, bite = open ? 92 : 100, lowTop = open ? 108 : 100, lowBot = 100 + iry;
  let s = `<defs><clipPath id="${cp}"><ellipse cx="150" cy="100" rx="98" ry="${iry}"/></clipPath>`
    + lg(tg, [[0, '#ffffff'], [1, '#d3eaff']]) + '</defs>';
  s += `<ellipse cx="150" cy="100" rx="146" ry="96" fill="${SKIN}"/>`
    + `<ellipse cx="150" cy="100" rx="120" ry="${ry}" fill="#ee8aa2" stroke="${OL}" stroke-width="4"/>`
    + `<ellipse cx="150" cy="100" rx="98" ry="${iry}" fill="#5a1f33" stroke="${OL}" stroke-width="3"/>`;
  let inner = '';
  if (tongue === 'up') {
    if (open) inner += `<rect x="116" y="${bite - 24}" width="68" height="${lowTop - bite + 44}" rx="26" fill="#f2738f"/><path d="M150 ${bite + 1} L150 ${lowTop + 6}" stroke="#c9506c" stroke-width="3" stroke-linecap="round"/>`;
  }
  const toothW = 26, x0 = 72;
  for (let i = 0; i < 6; i++) {
    const x = x0 + i * toothW;
    inner += `<rect x="${x + 1}" y="${upTop - 8}" width="${toothW - 2}" height="${bite - upTop + 8}" rx="7" fill="url(#${tg})" stroke="#8fb8e0" stroke-width="2"/>`
      + `<path d="M${x + 7} ${bite - 18} v-10" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
    inner += `<rect x="${x + 1}" y="${lowTop}" width="${toothW - 2}" height="${lowBot - lowTop + 8}" rx="7" fill="url(#${tg})" stroke="#8fb8e0" stroke-width="2"/>`;
  }
  s += `<g clip-path="url(#${cp})">${inner}</g>`;
  s += `<path d="M90 ${100 + ry - 12} Q150 ${100 + ry - 2} 210 ${100 + ry - 12}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>`;
  if (tongue === 'up') {
    // "x-ray" tongue tip behind the upper teeth (the ice wall)
    s += `<g clip-path="url(#${cp})"><path d="M108 ${bite + 2} Q108 ${upTop + 4} 150 ${upTop + 2} Q192 ${upTop + 4} 192 ${bite + 2}" fill="#ff8aa8" fill-opacity=".42" stroke="#e0607f" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/></g>`
      + sparkle(150, upTop + 16, 8, '#fff', 'opacity=".95"');
  }
  if (tongue === 'down') {
    // tongue tip resting behind the lower teeth
    s += `<g clip-path="url(#${cp})"><path d="M108 ${lowTop + 2} Q108 ${lowBot - 4} 150 ${lowBot - 2} Q192 ${lowBot - 4} 192 ${lowTop + 2}" fill="#ff8aa8" fill-opacity=".42" stroke="#e0607f" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/></g>`
      + sparkle(150, lowBot - 16, 8, '#fff', 'opacity=".95"');
  }
  if (smile) {
    // corners of the mouth pulled up and dimples: "big smile"
    s += `<path d="M34 104 Q22 84 12 80 M266 104 Q278 84 288 80" fill="none" stroke="#ee8aa2" stroke-width="13" stroke-linecap="round"/>`
      + `<path d="M8 66 Q0 84 12 100 M292 66 Q300 84 288 100" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (tongue === 'out') {
    s += `<path d="M110 ${bite - 6} Q150 ${bite - 20} 190 ${bite - 6} Q196 ${bite + 46} 150 ${bite + 54} Q104 ${bite + 46} 110 ${bite - 6} Z" fill="#ff8aa8" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M150 ${bite + 4} L150 ${bite + 30}" stroke="#d9587a" stroke-width="3" stroke-linecap="round"/>`
      + `<path d="M124 ${bite + 8} Q130 ${bite + 26} 140 ${bite + 34}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  }
  return wrap('0 0 300 200', s);
}

// ---------- small icons ----------
export function flakeIcon() {
  return wrap('0 0 64 64', flake(32, 32, 26, '#4f7fd6', 8) + flake(32, 32, 26, '#ffffff', 4)
    + `<circle cx="32" cy="32" r="6" fill="#fff" stroke="#4f7fd6" stroke-width="2.5"/>`);
}

export function iceBlock() {
  const g = uid('ib');
  const s = `<defs>${lg(g, [[0, '#e9f7ff', 0.65], [1, '#a8d6f7', 0.4]], 0.6, 1)}</defs>`
    + `<ellipse cx="100" cy="188" rx="76" ry="8" fill="${OL}" opacity=".12"/>`
    + `<path d="M24 52 L50 24 L176 24 L160 52 Z" fill="#f1faff" fill-opacity=".85" stroke="#6fa6dc" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M160 52 L176 24 L176 152 L160 180 Z" fill="#9fcdf0" fill-opacity=".55" stroke="#6fa6dc" stroke-width="3" stroke-linejoin="round"/>`
    + `<rect x="22" y="52" width="140" height="128" rx="14" fill="url(#${g})" stroke="#6fa6dc" stroke-width="3.5"/>`
    + `<path d="M38 72 L38 128 M50 66 L80 66" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`
    + `<path d="M140 150 l-10 -12 l6 -8 l-12 -10 M60 34 l20 -6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7" fill="none"/>`
    + sparkle(146, 70, 6, '#fff');
  return wrap('0 0 200 200', s);
}

export const art = { princess, avatar, friend, palace, backdrop, crystal, mouth, flakeIcon, iceBlock };
export default art;
