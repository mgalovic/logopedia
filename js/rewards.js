// Reward rhythm: every finished day brings at most ONE treat, and some days bring none.
// Pure functions (no app state), so the rhythm can be simulated: node tools/simulate-rewards.mjs

// First a key for 5 days in a row, then one for every further 7 days of the same streak.
export const STREAK_FIRST = 5;
export const STREAK_NEXT = 7;
// Ordinary days draw from a shuffled bag. Streak keys and the weekly ball come on top, on days of their own,
// so a week of daily practice brings 2-3 keys and about one new part of the palace.
const BAG = ['building', 'key', 'key', 'none', 'none'];
const WINDOW = 6; // the last 6 finished days are remembered

export const newGifts = (opened = 0, log = []) => ({
  bag: [],      // treats left in the current bag
  log,          // treats of the last finished days, oldest first
  opened,       // wardrobe items and decorations are open up to this number of snowflakes
  ball: '',     // week whose ice ball is still to come
});

// Progress towards the next streak key: { done, of }
export function streakLeg(streak) {
  if (streak <= STREAK_FIRST) return { done: streak, of: STREAK_FIRST };
  return { done: ((streak - STREAK_FIRST - 1) % STREAK_NEXT) + 1, of: STREAK_NEXT };
}
export const isStreakDay = (streak) => {
  const { done, of } = streakLeg(streak);
  return done === of;
};

// The treat of a day that has just been finished: 'streak' (a key) | 'ball' | 'building' | 'key' | 'small' | 'none'.
// Changes gifts. small: a wardrobe item or decoration is waiting (shown on days without another treat).
export function drawTreat(gifts, { streak, small = false }, rnd = Math.random) {
  let treat;
  if (isStreakDay(streak)) treat = 'streak';
  else if (gifts.ball) treat = 'ball';
  else {
    if (!gifts.bag.length) gifts.bag = [...BAG];
    const keys = gifts.log.filter((x) => x === 'key' || x === 'streak').length;
    // never more than 3 keys in 7 finished days, and no two buildings close together
    const allowed = gifts.bag.filter((x) => (x === 'key' ? keys < 3 : x === 'building' ? !gifts.log.slice(-3).includes('building') : true));
    treat = allowed.length ? allowed[Math.floor(rnd() * allowed.length)] : 'none';
    const i = gifts.bag.indexOf(treat);
    if (i >= 0) gifts.bag.splice(i, 1);
    if (treat === 'none' && small) treat = 'small';
  }
  gifts.log = [...gifts.log, treat].slice(-WINDOW);
  return treat;
}
