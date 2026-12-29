// Simulates the reward rhythm (js/rewards.js): node tools/simulate-rewards.mjs
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../js/rewards.js', import.meta.url), 'utf8');
const { newGifts, drawTreat } = await import(`data:text/javascript,${encodeURIComponent(src)}`);

const WEEKS = 20000;
for (const [name, practises] of [
  ['7 days a week', () => true],
  ['6 days a week (random day off)', (d, off) => d !== off],
  ['5 days a week (weekend off)', (d) => d < 5],
  ['3 days a week', (d) => d % 2 === 0 && d < 6],
]) {
  const g = newGifts();
  let streak = 0;
  const keys = {}, sum = { key: 0, building: 0, ball: 0, none: 0 };
  for (let w = 0; w < WEEKS; w++) {
    const off = Math.floor(Math.random() * 7);
    let k = 0, done = 0, ball = false;
    for (let d = 0; d < 7; d++) {
      if (!practises(d, off)) { streak = 0; continue; }
      streak++; done++;
      if (done >= 5 && !ball) { ball = true; g.ball = `w${w}`; }
      const t = drawTreat(g, { streak });
      if (t === 'ball') g.ball = '';
      if (t === 'key' || t === 'streak') { k++; sum.key++; } else sum[t]++;
    }
    keys[k] = (keys[k] || 0) + 1;
  }
  const avg = Object.entries(sum).map(([x, n]) => `${x} ${(n / WEEKS).toFixed(2)}`).join(', ');
  const dist = Object.entries(keys).map(([x, n]) => `${x}: ${Math.round((100 * n) / WEEKS)} %`).join(', ');
  console.log(`${name}\n  per week: ${avg}\n  keys in a week: ${dist}`);
}
