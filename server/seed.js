import db from './db.js';

const products = [
  // Women Wear
  { name: 'Floral Print Anarkali Kurti', category: 'Women Wear', price: 549, description: 'Rayon Anarkali kurti with floral print, perfect for everyday wear.', image_emoji: '👗', requires_prescription: 0 },
  { name: "Women's Straight Fit Jeans", category: 'Women Wear', price: 799, description: 'High-rise stretchable denim jeans with a straight fit.', image_emoji: '👖', requires_prescription: 0 },
  { name: 'Georgette Party Wear Saree', category: 'Women Wear', price: 1299, description: 'Embroidered georgette saree with unstitched blouse piece.', image_emoji: '🥻', requires_prescription: 0 },
  { name: 'Cotton Co-ord Set', category: 'Women Wear', price: 899, description: 'Breathable cotton top and pants co-ord set.', image_emoji: '👚', requires_prescription: 0 },

  // Men Wear
  { name: "Men's Slim Fit Formal Shirt", category: 'Men Wear', price: 649, description: 'Wrinkle-resistant slim fit formal shirt for office wear.', image_emoji: '👔', requires_prescription: 0 },
  { name: "Men's Cotton Track Pants", category: 'Men Wear', price: 449, description: 'Comfortable cotton track pants for casual and gym wear.', image_emoji: '🩳', requires_prescription: 0 },
  { name: "Men's Casual Denim Jacket", category: 'Men Wear', price: 1499, description: 'Classic washed denim jacket with a regular fit.', image_emoji: '🧥', requires_prescription: 0 },
  { name: "Men's Ethnic Kurta Set", category: 'Men Wear', price: 999, description: 'Cotton blend kurta with pyjama, ideal for festive occasions.', image_emoji: '👘', requires_prescription: 0 },

  // Home Decor
  { name: 'Wall Hanging Wooden Clock', category: 'Home Decor', price: 599, description: 'Vintage-style wooden wall clock with silent movement.', image_emoji: '🕰️', requires_prescription: 0 },
  { name: 'Set of 3 Ceramic Flower Vases', category: 'Home Decor', price: 749, description: 'Handcrafted ceramic vases to brighten up any room.', image_emoji: '🏺', requires_prescription: 0 },
  { name: 'Cotton Printed Bedsheet Set', category: 'Home Decor', price: 899, description: 'King-size bedsheet with 2 pillow covers, 144 TC cotton.', image_emoji: '🛏️', requires_prescription: 0 },
  { name: 'LED String Fairy Lights', category: 'Home Decor', price: 299, description: '10m warm-white LED string lights for home decoration.', image_emoji: '💡', requires_prescription: 0 },

  // Beauty
  { name: 'Matte Liquid Lipstick Combo (Set of 3)', category: 'Beauty', price: 399, description: 'Long-lasting, transfer-proof matte liquid lipsticks.', image_emoji: '💄', requires_prescription: 0 },
  { name: 'Herbal Face Wash 100ml', category: 'Beauty', price: 199, description: 'Gentle herbal face wash suitable for all skin types.', image_emoji: '🧴', requires_prescription: 0 },
  { name: 'Hair Growth Serum 50ml', category: 'Beauty', price: 449, description: 'Nourishing serum to reduce hair fall and boost growth.', image_emoji: '💆', requires_prescription: 0 },
  { name: 'Compact Makeup Kit', category: 'Beauty', price: 699, description: 'All-in-one makeup kit with eyeshadow, blush and highlighter.', image_emoji: '💅', requires_prescription: 0 },
];

const insert = db.prepare(`
  INSERT INTO products (name, category, price, description, image_emoji, requires_prescription)
  VALUES (@name, @category, @price, @description, @image_emoji, @requires_prescription)
`);

const desiredCategoryPresent = db.prepare("SELECT COUNT(*) AS count FROM products WHERE category = 'Women Wear'").get();

if (desiredCategoryPresent.count === 0) {
  const reseed = db.transaction((rows) => {
    // Categories are changing — clear old catalog (and the order history tied
    // to it) so /api/categories and the "All" listing only reflect the new set.
    db.prepare('DELETE FROM order_items').run();
    db.prepare('DELETE FROM orders').run();
    db.prepare('DELETE FROM products').run();
    for (const row of rows) insert.run(row);
  });
  reseed(products);
  console.log(`Reseeded ${products.length} products across the new category set.`);
} else {
  console.log('Products already match the new category set — skipping seed.');
}

db.prepare('INSERT OR IGNORE INTO community_stats (id, trees_planted) VALUES (1, 12847)').run();

// ---------- 100-user sample base, cohorted by active days in the last 30 days ----------
// Source: "Active Days Cohort" report (days_active_in_last30days, user_count, share, Goal).
// This is a full reset each run — cohort membership and watering history are
// re-simulated from scratch so the demo data always matches the given shares.

const TOTAL_USERS = 100;

const COHORT_DATA = [
  { days: 1, share: 12.6, goal: 5, decay: 2 },
  { days: 2, share: 10.7, goal: 6, decay: 2 },
  { days: 3, share: 9.1, goal: 7, decay: 2 },
  { days: 4, share: 7.7, goal: 8, decay: 2 },
  { days: 5, share: 6.6, goal: 9, decay: 2 },
  { days: 6, share: 5.8, goal: 10, decay: 2 },
  { days: 7, share: 5.1, goal: 11, decay: 2 },
  { days: 8, share: 4.5, goal: 12, decay: 2 },
  { days: 9, share: 4.0, goal: 13, decay: 2 },
  { days: 10, share: 3.6, goal: 14, decay: 2 },
  { days: 11, share: 3.2, goal: 15, decay: 2 },
  { days: 12, share: 2.9, goal: 17, decay: 2 },
  { days: 13, share: 2.6, goal: 19, decay: 2 },
  { days: 14, share: 2.4, goal: 21, decay: 2 },
  { days: 15, share: 2.2, goal: 23, decay: 2 },
  { days: 16, share: 2.0, goal: 25, decay: 3 },
  { days: 17, share: 1.8, goal: 28, decay: 3 },
  { days: 18, share: 1.7, goal: 31, decay: 3 },
  { days: 19, share: 1.5, goal: 34, decay: 3 },
  { days: 20, share: 1.4, goal: 37, decay: 3 },
  { days: 21, share: 1.3, goal: 41, decay: 3 },
  { days: 22, share: 1.2, goal: 45, decay: 3 },
  { days: 23, share: 1.1, goal: 50, decay: 3 },
  { days: 24, share: 1.0, goal: 55, decay: 3 },
  { days: 25, share: 0.9, goal: 61, decay: 3 },
  { days: 26, share: 0.8, goal: 67, decay: 3 },
  { days: 27, share: 0.7, goal: 74, decay: 3 },
  { days: 28, share: 0.6, goal: 81, decay: 3 },
  { days: 29, share: 0.5, goal: 89, decay: 3 },
  { days: 30, share: 0.5, goal: 98, decay: 3 },
];

// Largest-remainder method: convert percentage shares into exact integer
// headcounts that sum to `total` while staying as close as possible to the
// given shares (plain rounding can over/undershoot the total).
function allocateCounts(cohorts, total) {
  const quotas = cohorts.map((c) => (c.share / 100) * total);
  const floors = quotas.map(Math.floor);
  const remaining = total - floors.reduce((a, b) => a + b, 0);
  const order = quotas
    .map((q, i) => ({ i, rem: q - floors[i] }))
    .sort((a, b) => b.rem - a.rem);
  const counts = [...floors];
  for (let k = 0; k < remaining; k += 1) counts[order[k].i] += 1;
  return counts;
}

const cohortCounts = allocateCounts(COHORT_DATA, TOTAL_USERS);

const STAGES = ['seed', 'sprout', 'sapling', 'young_tree', 'full_tree'];
const MILESTONE_STAGE_INDEX = STAGES.length - 1;

function daysBetween(fromDateStr, toDateStr) {
  const from = new Date(`${fromDateStr}T00:00:00Z`);
  const to = new Date(`${toDateStr}T00:00:00Z`);
  return Math.round((to - from) / 86400000);
}

// Missed 0-1 days: healthy. Missed 2..decayDays: wilted. More than decayDays: dead.
// decayDays is personalized per cohort (the sheet's "Decay" column).
function bucketForGap(daysSinceWater, decayDays) {
  if (daysSinceWater <= 1) return 'healthy';
  if (daysSinceWater <= decayDays) return 'wilted';
  return 'dead';
}

// Splits a user's personal goal into 4 equal-ish growth-stage thresholds —
// identical logic to server/routes/sapling.js — so seeded snapshots match
// what the live route would compute.
function stageThresholds(goalDays) {
  const segments = STAGES.length - 1;
  const thresholds = [];
  for (let s = 1; s <= segments; s += 1) {
    thresholds.push(s === segments ? goalDays : Math.max(1, Math.round((goalDays * s) / segments)));
  }
  return thresholds;
}

function applyDecay(state, dateStr, decayDays) {
  if (!state.last_watered_date || state.plant_status === 'dead') return;
  const gap = daysBetween(state.last_watered_date, dateStr);
  const bucket = bucketForGap(gap, decayDays);
  if (state.plant_status === bucket) return;
  if (bucket === 'wilted') {
    state.current_stage = STAGES[Math.max(0, STAGES.indexOf(state.current_stage) - 1)];
    state.current_streak = 0;
    state.plant_status = 'wilted';
  } else if (bucket === 'dead') {
    state.current_stage = STAGES[0];
    state.current_streak = 0;
    state.plant_status = 'dead';
  }
}

// Marks the most recent `activeDays` calendar days (ending yesterday) as
// watered — one consecutive run rather than scattering `activeDays` randomly
// across the full 30-day window. A random scatter still produces exactly
// `activeDays` active days, but almost always leaves the *most recent* active
// day several days in the past, so by "today" the decay engine has already
// reset everyone back to a dead/seed state regardless of how far they grew
// mid-history. Anchoring the run to "yesterday" guarantees today's snapshot
// always shows real, visible progress toward the user's own goal.
function simulateActiveDaysUser(activeDays, goalDays, decayDays, todayStr) {
  const wateredOffsets = new Set();
  for (let d = 1; d <= activeDays; d += 1) wateredOffsets.add(d);
  const thresholds = stageThresholds(goalDays);

  const state = {
    current_streak: 0,
    longest_streak: 0,
    current_stage: 'seed',
    plant_status: 'healthy',
    last_watered_date: null,
    total_trees_planted_via_milestones: 0,
  };
  const log = [];

  for (let d = 30; d >= 1; d -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - d);
    const dateStr = date.toISOString().slice(0, 10);

    applyDecay(state, dateStr, decayDays);

    if (wateredOffsets.has(d)) {
      const prevIdx = STAGES.indexOf(state.current_stage);
      state.current_streak += 1;
      state.longest_streak = Math.max(state.longest_streak, state.current_streak);
      state.plant_status = 'healthy';
      state.last_watered_date = dateStr;

      let idx = prevIdx;
      if (idx < STAGES.length - 1 && state.current_streak >= thresholds[idx]) idx += 1;
      state.current_stage = STAGES[idx];

      if (prevIdx < MILESTONE_STAGE_INDEX && idx === MILESTONE_STAGE_INDEX) {
        state.total_trees_planted_via_milestones += 1;
      }
      log.push(dateStr);
    }
  }

  applyDecay(state, todayStr, decayDays);
  return { state, log };
}

const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
  'Ananya', 'Diya', 'Aadhya', 'Kiara', 'Myra', 'Sara', 'Riya', 'Aanya', 'Pari', 'Anika',
  'Rohan', 'Kabir', 'Dev', 'Yash', 'Aryan', 'Neha', 'Priya', 'Kavya', 'Meera', 'Isha',
  'Rahul', 'Amit', 'Vikram', 'Karan', 'Nikhil', 'Pooja', 'Sneha', 'Divya', 'Shreya', 'Tanvi',
  'Manish', 'Suresh', 'Ramesh', 'Deepak', 'Anil', 'Sunita', 'Geeta', 'Rekha', 'Lakshmi', 'Kavitha',
];
const LAST_INITIALS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const AVATARS = ['🧑', '👩', '👨', '🧑‍🦱', '👩‍🦱', '🧑‍🦰', '👩‍🦰', '🧑‍🦳', '👨‍🦳'];

// Expand cohort headcounts into one assignment per user, then shuffle so
// cohort membership isn't just grouped by consecutive user id.
const cohortAssignments = [];
COHORT_DATA.forEach((cohort, idx) => {
  for (let n = 0; n < cohortCounts[idx]; n += 1) cohortAssignments.push(cohort);
});
for (let i = cohortAssignments.length - 1; i > 0; i -= 1) {
  const j = Math.floor(Math.random() * (i + 1));
  [cohortAssignments[i], cohortAssignments[j]] = [cohortAssignments[j], cohortAssignments[i]];
}

const insertUser = db.prepare(
  'INSERT INTO users (id, name, avatar_emoji, cohort_active_days, goal_days, decay_days) VALUES (?, ?, ?, ?, ?, ?)'
);
const insertState = db.prepare(`
  INSERT INTO sapling_state (user_id, current_streak, longest_streak, current_stage, plant_status, last_watered_date, total_trees_planted_via_milestones)
  VALUES (@user_id, @current_streak, @longest_streak, @current_stage, @plant_status, @last_watered_date, @total_trees_planted_via_milestones)
`);
const insertLog = db.prepare('INSERT OR IGNORE INTO watering_log (user_id, watered_date) VALUES (?, ?)');

const todayStr = new Date().toISOString().slice(0, 10);
let milestoneTreesTotal = 0;

const resetUsers = db.transaction(() => {
  db.prepare('DELETE FROM watering_log').run();
  db.prepare('DELETE FROM sapling_state').run();
  db.prepare('DELETE FROM users').run();

  for (let i = 1; i <= TOTAL_USERS; i += 1) {
    const cohort = cohortAssignments[i - 1];
    const baseName =
      i === 1
        ? 'You'
        : `${FIRST_NAMES[(i - 2) % FIRST_NAMES.length]} ${LAST_INITIALS[Math.floor((i - 2) / FIRST_NAMES.length) % LAST_INITIALS.length]}.`;
    const goalPct = Math.round((cohort.days / cohort.goal) * 100);
    const name = `${baseName} (${cohort.days}, ${goalPct}%)`;
    const avatar = i === 1 ? '🧑' : AVATARS[i % AVATARS.length];
    insertUser.run(i, name, avatar, cohort.days, cohort.goal, cohort.decay);

    const { state, log } = simulateActiveDaysUser(cohort.days, cohort.goal, cohort.decay, todayStr);
    insertState.run({ user_id: i, ...state });
    for (const dateStr of log) insertLog.run(i, dateStr);
    milestoneTreesTotal += state.total_trees_planted_via_milestones;
  }
});

resetUsers();
db.prepare('UPDATE community_stats SET trees_planted = ? WHERE id = 1').run(12847 + milestoneTreesTotal);

console.log(
  'Cohort distribution (active days × user count):',
  COHORT_DATA.map((c, idx) => `${c.days}×${cohortCounts[idx]}`).join(', ')
);
console.log(`Reset ${TOTAL_USERS} users across 30 active-day cohorts (+${milestoneTreesTotal} trees toward the community counter).`);
