import SaplingArt from './SaplingArt';

const STAGE_LABELS = {
  seed: 'Seed',
  sprout: 'Sprout',
  sapling: 'Sapling',
  young_tree: 'Young Tree',
  full_tree: 'Full Tree',
};

function last14Days() {
  const days = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function ProfileModal({ data, onClose }) {
  const days = last14Days();
  const watered = new Set(data.recent_watering_log);

  return (
    <div className="sapling-modal-overlay" onClick={onClose}>
      <div className="sapling-modal sapling-profile-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sapling-modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className="sapling-profile-header">
          <SaplingArt stage={data.current_stage} status={data.plant_status} size={72} />
          <div>
            <h2>{STAGE_LABELS[data.current_stage]}</h2>
            <p className="sapling-profile-substatus">Status: {data.plant_status}</p>
            {data.cohort_active_days != null && (
              <p className="sapling-profile-substatus">Active {data.cohort_active_days}/30 days recently</p>
            )}
          </div>
        </div>

        <div className="sapling-profile-stats">
          <div className="sapling-stat">
            <div className="sapling-stat-value">{data.current_streak}</div>
            <div className="sapling-stat-label">Current streak</div>
          </div>
          <div className="sapling-stat">
            <div className="sapling-stat-value">{data.longest_streak}</div>
            <div className="sapling-stat-label">Longest streak</div>
          </div>
          <div className="sapling-stat">
            <div className="sapling-stat-value">{data.total_trees_planted_via_milestones}</div>
            <div className="sapling-stat-label">Real trees contributed</div>
          </div>
          {data.goal_days != null && (
            <div className="sapling-stat">
              <div className="sapling-stat-value">
                {data.current_streak}/{data.goal_days}
              </div>
              <div className="sapling-stat-label">Progress to goal</div>
            </div>
          )}
        </div>

        <h3 className="sapling-profile-subheading">Last 14 days</h3>
        <div className="sapling-calendar">
          {days.map((day) => (
            <div key={day} className={`sapling-calendar-cell${watered.has(day) ? ' watered' : ''}`} title={day}>
              {watered.has(day) ? '💧' : ''}
            </div>
          ))}
        </div>

        <div className="sapling-community-line">
          🌍 {data.community_trees_planted.toLocaleString('en-IN')} real trees planted by Meesho users this month
        </div>
      </div>
    </div>
  );
}
