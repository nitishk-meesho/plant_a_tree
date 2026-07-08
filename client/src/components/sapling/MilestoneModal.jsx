import SaplingArt from './SaplingArt';

export default function MilestoneModal({ data, onClose }) {
  const shareText = `My sapling just grew into a Full Tree on Meesho after a ${data.current_streak}-day watering streak 🌳 — and Meesho Foundation is planting a real tree in my name!`;

  function handleShare() {
    if (navigator.share) {
      navigator.share({ text: shareText }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(shareText);
    }
  }

  return (
    <div className="sapling-modal-overlay" onClick={onClose}>
      <div className="sapling-modal sapling-milestone-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sapling-modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className="sapling-milestone-art">
          <SaplingArt stage="full_tree" status="healthy" size={120} />
        </div>
        <h2>Your sapling is a Full Tree! 🌳</h2>
        <p className="sapling-milestone-message">
          Because of your {data.current_streak}-day streak, Meesho Foundation will plant a real tree in your name.
        </p>
        <div className="sapling-milestone-counter">
          🌍 <strong>{data.community_trees_planted.toLocaleString('en-IN')}</strong> real trees planted by Meesho users this month
        </div>
        <p className="sapling-milestone-fineprint">
          This is a symbolic thank-you for your consistency — it reflects Meesho Foundation's ongoing plantation
          drives, not a per-click donation.
        </p>
        <div className="sapling-milestone-actions">
          <button type="button" className="sapling-btn-primary" onClick={handleShare}>
            Share the moment
          </button>
          <button type="button" className="sapling-btn-secondary" onClick={onClose}>
            Keep growing
          </button>
        </div>
      </div>
    </div>
  );
}
