import { useEffect, useRef, useState } from 'react';
import { getSapling, waterSapling } from '../../api/client';
import { useUser } from '../../context/UserContext';
import SaplingArt from './SaplingArt';
import MilestoneModal from './MilestoneModal';
import ProfileModal from './ProfileModal';
import './sapling.css';

const HOLD_MS = 3000;
const TAP_MS = 350;
const RING_RADIUS = 15;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const MILESTONE_RADIUS = 20;
const MILESTONE_CIRCUMFERENCE = 2 * Math.PI * MILESTONE_RADIUS;

function ariaLabel(data) {
  if (!data) return 'Sapling';
  if (data.watered_today) return 'Sapling watered today. Tap to view streak details.';
  if (data.plant_status === 'dead') return 'Sapling needs you. Press and hold 3 seconds to bring it back, or tap for details.';
  if (data.plant_status === 'wilted') return 'Sapling is wilting. Press and hold 3 seconds to water it, or tap for details.';
  return 'Press and hold 3 seconds to water your sapling, or tap for details.';
}

export default function SaplingWidget() {
  const { userId } = useUser();
  const [data, setData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [watering, setWatering] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [milestone, setMilestone] = useState(null);

  const holdingRef = useRef(false);
  const startRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    setData(null);
    getSapling(userId).then(setData).catch((err) => console.error('Failed to load sapling state', err));
  }, [userId]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function tick() {
    const elapsed = performance.now() - startRef.current;
    const pct = Math.min(elapsed / HOLD_MS, 1);
    setProgress(pct);
    if (pct >= 1) {
      complete();
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  function startPress() {
    if (!data || watering) return;
    holdingRef.current = true;
    startRef.current = performance.now();
    if (!data.watered_today) {
      setHolding(true);
      rafRef.current = requestAnimationFrame(tick);
    }
  }

  function endPress() {
    if (!holdingRef.current) return;
    const elapsed = performance.now() - startRef.current;
    holdingRef.current = false;
    cancelAnimationFrame(rafRef.current);
    setHolding(false);
    setProgress(0);
    if (elapsed < TAP_MS) {
      setShowProfile(true);
    }
  }

  async function complete() {
    holdingRef.current = false;
    cancelAnimationFrame(rafRef.current);
    setHolding(false);
    setWatering(true);
    try {
      const res = await waterSapling(userId);
      setData(res);
      if (res.milestone_reached) {
        setTimeout(() => setMilestone(res), 900);
      }
    } catch (err) {
      console.error('Failed to water sapling', err);
    } finally {
      setTimeout(() => {
        setWatering(false);
        setProgress(0);
      }, 1100);
    }
  }

  if (!data) return null;

  const dashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const needsWater = !data.watered_today;
  const goalDays = data.goal_days;
  const showMilestoneRing = data.current_stage !== 'full_tree';
  const milestoneProgress = Math.min(data.current_streak / goalDays, 1);
  const milestoneDashoffset = MILESTONE_CIRCUMFERENCE * (1 - milestoneProgress);

  return (
    <>
      <button
        type="button"
        className={`sapling-nav-icon status-${data.plant_status}${holding ? ' is-holding' : ''}`}
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerLeave={endPress}
        onPointerCancel={endPress}
        aria-label={ariaLabel(data)}
        title={showMilestoneRing ? `${data.current_streak}/${goalDays} days to your next tree` : undefined}
      >
        <svg className="sapling-nav-ring" viewBox="0 0 44 44" aria-hidden="true">
          {showMilestoneRing && (
            <>
              <circle className="sapling-milestone-ring-track" cx="22" cy="22" r={MILESTONE_RADIUS} />
              <circle
                className="sapling-milestone-ring-fill"
                cx="22"
                cy="22"
                r={MILESTONE_RADIUS}
                strokeDasharray={MILESTONE_CIRCUMFERENCE}
                strokeDashoffset={milestoneDashoffset}
              />
            </>
          )}
          <circle className="sapling-ring-track" cx="22" cy="22" r={RING_RADIUS} />
          <circle
            className="sapling-ring-fill"
            cx="22"
            cy="22"
            r={RING_RADIUS}
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashoffset}
          />
        </svg>
        <div className="sapling-nav-art">
          <SaplingArt stage={data.current_stage} status={data.plant_status} size={26} />
        </div>
        {watering && (
          <div className="sapling-droplets" aria-hidden="true">
            <span className="droplet d1">💧</span>
            <span className="droplet d2">💧</span>
            <span className="sapling-shimmer" />
          </div>
        )}
        {needsWater && !watering && (
          <div className="sapling-idle-sprinkle" aria-hidden="true">
            <span className="idle-drop id1">💧</span>
            <span className="idle-drop id2">💧</span>
          </div>
        )}
        {data.watered_today && (
          <span className="sapling-check-badge" aria-hidden="true">
            ✓
          </span>
        )}
      </button>

      {showProfile && <ProfileModal data={data} onClose={() => setShowProfile(false)} />}
      {milestone && <MilestoneModal data={milestone} onClose={() => setMilestone(null)} />}
    </>
  );
}
