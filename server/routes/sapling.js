import express from 'express';
import db from '../db.js';

const router = express.Router();

const DEFAULT_USER_ID = 1;
const DEFAULT_DECAY_DAYS = 3;
const DEFAULT_GOAL_DAYS = 20;

const STAGES = ['seed', 'sprout', 'sapling', 'young_tree', 'full_tree'];
const MILESTONE_STAGE_INDEX = STAGES.length - 1; // full_tree

function resolveUserId(rawId) {
  const id = parseInt(rawId, 10);
  return Number.isInteger(id) && id > 0 ? id : DEFAULT_USER_ID;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(fromDateStr, toDateStr) {
  const from = new Date(`${fromDateStr}T00:00:00Z`);
  const to = new Date(`${toDateStr}T00:00:00Z`);
  return Math.round((to - from) / 86400000);
}

// Missed 0-1 days: healthy. Missed 2..decayDays: wilted (partial decay).
// Missed more than decayDays: dead. decayDays is personalized per user
// (the sheet's "Decay" column), replacing what used to be a fixed value of 3.
function bucketForGap(daysSinceWater, decayDays) {
  if (daysSinceWater <= 1) return 'healthy';
  if (daysSinceWater <= decayDays) return 'wilted';
  return 'dead';
}

// Splits a user's personal goal into 4 equal-ish growth-stage thresholds
// (seed -> sprout -> sapling -> young_tree -> full_tree). The last threshold
// always equals goal_days exactly, so reaching the goal always means a Full
// Tree. Mirrors what's used in seed.js so live and seeded data stay consistent.
function stageThresholds(goalDays) {
  const segments = STAGES.length - 1;
  const thresholds = [];
  for (let s = 1; s <= segments; s += 1) {
    thresholds.push(s === segments ? goalDays : Math.max(1, Math.round((goalDays * s) / segments)));
  }
  return thresholds;
}

const getState = db.prepare('SELECT * FROM sapling_state WHERE user_id = ?');
const updateState = db.prepare(`
  UPDATE sapling_state
  SET current_streak = @current_streak,
      longest_streak = @longest_streak,
      current_stage = @current_stage,
      plant_status = @plant_status,
      last_watered_date = @last_watered_date,
      total_trees_planted_via_milestones = @total_trees_planted_via_milestones
  WHERE user_id = @user_id
`);

function getUserMeta(userId) {
  const row = db.prepare('SELECT cohort_active_days, goal_days, decay_days FROM users WHERE id = ?').get(userId);
  return {
    cohort_active_days: row?.cohort_active_days ?? null,
    goal_days: row?.goal_days ?? DEFAULT_GOAL_DAYS,
    decay_days: row?.decay_days ?? DEFAULT_DECAY_DAYS,
  };
}

// Applies the one-time decay transition when the real-world gap has moved past
// the state's current bucket. Idempotent: calling repeatedly without watering
// will not keep dropping the stage further.
function applyDecay(state, todayStr, decayDays) {
  if (!state.last_watered_date) return state;

  const gap = daysBetween(state.last_watered_date, todayStr);
  const targetBucket = bucketForGap(gap, decayDays);

  if (state.plant_status === 'dead') return state; // already at rock bottom, waits for a water action to restart
  if (state.plant_status === targetBucket) return state; // no new transition to apply

  if (targetBucket === 'wilted') {
    const idx = Math.max(0, STAGES.indexOf(state.current_stage) - 1);
    state.current_stage = STAGES[idx];
    state.current_streak = 0;
    state.plant_status = 'wilted';
    updateState.run(state);
  } else if (targetBucket === 'dead') {
    state.current_stage = STAGES[0];
    state.current_streak = 0;
    state.plant_status = 'dead';
    updateState.run(state);
  }

  return state;
}

function loadState(userId) {
  const state = getState.get(userId);
  if (!state) return null;
  const meta = getUserMeta(userId);
  return { state: applyDecay(state, today(), meta.decay_days), meta };
}

function recentLog(userId, days = 14) {
  return db
    .prepare('SELECT watered_date FROM watering_log WHERE user_id = ? ORDER BY watered_date DESC LIMIT ?')
    .all(userId, days)
    .map((r) => r.watered_date);
}

function communityTrees() {
  return db.prepare('SELECT trees_planted FROM community_stats WHERE id = 1').get().trees_planted;
}

function serialize(state, meta) {
  const todayStr = today();
  return {
    current_streak: state.current_streak,
    longest_streak: state.longest_streak,
    current_stage: state.current_stage,
    plant_status: state.plant_status,
    last_watered_date: state.last_watered_date,
    total_trees_planted_via_milestones: state.total_trees_planted_via_milestones,
    watered_today: state.last_watered_date === todayStr,
    community_trees_planted: communityTrees(),
    recent_watering_log: recentLog(state.user_id),
    cohort_active_days: meta.cohort_active_days,
    goal_days: meta.goal_days,
    decay_days: meta.decay_days,
  };
}

router.get('/sapling/users', (req, res) => {
  const users = db
    .prepare('SELECT id, name, avatar_emoji, cohort_active_days, goal_days, decay_days FROM users ORDER BY id')
    .all();
  res.json(users);
});

router.get('/sapling', (req, res) => {
  const userId = resolveUserId(req.query.userId);
  const loaded = loadState(userId);
  if (!loaded) return res.status(404).json({ error: 'Unknown user' });
  res.json(serialize(loaded.state, loaded.meta));
});

router.post('/sapling/water', (req, res) => {
  const userId = resolveUserId(req.body?.userId ?? req.query.userId);
  const loaded = loadState(userId);
  if (!loaded) return res.status(404).json({ error: 'Unknown user' });
  const { state, meta } = loaded;
  const todayStr = today();

  if (state.last_watered_date === todayStr) {
    return res.status(409).json({ error: 'Already watered today' });
  }

  const previousStageIndex = STAGES.indexOf(state.current_stage);

  state.current_streak += 1;
  state.longest_streak = Math.max(state.longest_streak, state.current_streak);
  state.plant_status = 'healthy';
  state.last_watered_date = todayStr;

  // Sticky stage: only ever advances (by at most one step per watering) when
  // the new streak reaches the next personalized threshold. Decay handles
  // decreases separately, so this never recomputes stage from scratch.
  const thresholds = stageThresholds(meta.goal_days);
  let stageIndex = previousStageIndex;
  if (stageIndex < STAGES.length - 1 && state.current_streak >= thresholds[stageIndex]) {
    stageIndex += 1;
  }
  state.current_stage = STAGES[stageIndex];

  const milestoneReached = previousStageIndex < MILESTONE_STAGE_INDEX && stageIndex === MILESTONE_STAGE_INDEX;
  if (milestoneReached) {
    state.total_trees_planted_via_milestones += 1;
    db.prepare('UPDATE community_stats SET trees_planted = trees_planted + 1 WHERE id = 1').run();
  }

  updateState.run(state);
  db.prepare('INSERT OR IGNORE INTO watering_log (user_id, watered_date) VALUES (?, ?)').run(userId, todayStr);

  res.json({ ...serialize(state, meta), milestone_reached: milestoneReached });
});

export default router;
