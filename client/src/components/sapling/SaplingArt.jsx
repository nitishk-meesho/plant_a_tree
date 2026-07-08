const PALETTES = {
  healthy: { leaf: '#6fcf6f', leafDark: '#4caf50', trunk: '#8a6a4a', soil: '#7a5c3e', soilDark: '#5f4630', accent: '#9f2089' },
  wilted: { leaf: '#c2a24d', leafDark: '#a5822f', trunk: '#8a6a4a', soil: '#7a5c3e', soilDark: '#5f4630', accent: null },
  dead: { leaf: '#9e9e9e', leafDark: '#7d7d7d', trunk: '#8f8579', soil: '#a89a86', soilDark: '#8c7d68', accent: null },
};

// A single leaf, optionally drooped (wilted/dead droop further downward).
function Leaf({ x, y, rotate, scale = 1, color }) {
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={7 * scale}
      ry={3.6 * scale}
      fill={color}
      transform={`rotate(${rotate} ${x} ${y})`}
    />
  );
}

function Soil({ soil, soilDark }) {
  return (
    <ellipse cx="50" cy="90" rx="32" ry="7" fill={soil} stroke={soilDark} strokeWidth="1.5" />
  );
}

function FallenLeaves({ color }) {
  return (
    <>
      <ellipse cx="28" cy="88" rx="4" ry="2" fill={color} transform="rotate(-20 28 88)" />
      <ellipse cx="70" cy="87" rx="3.5" ry="1.8" fill={color} transform="rotate(15 70 87)" />
    </>
  );
}

export default function SaplingArt({ stage, status = 'healthy', size = 96 }) {
  const p = PALETTES[status] ?? PALETTES.healthy;
  const droop = status === 'dead' ? 34 : status === 'wilted' ? 18 : 0;
  const showGlow = status === 'healthy' && stage === 'full_tree';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${stage.replace('_', ' ')}, ${status}`}
    >
      {showGlow && (
        <circle cx="50" cy="32" r="34" fill={p.accent} opacity="0.18">
          <animate attributeName="opacity" values="0.12;0.26;0.12" dur="2.6s" repeatCount="indefinite" />
        </circle>
      )}

      {stage === 'seed' && (
        <>
          <Soil soil={p.soil} soilDark={p.soilDark} />
          <ellipse cx="50" cy="83" rx="6.5" ry="8.5" fill={p.trunk} />
          {status === 'healthy' && (
            <>
              <path d="M50 76 Q48 68 50 62" stroke={p.leafDark} strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <Leaf x={54} y={63} rotate={-30} scale={0.7} color={p.leaf} />
            </>
          )}
          {status === 'dead' && <path d="M46 80 L54 86 M54 80 L46 86" stroke={p.soilDark} strokeWidth="1.2" />}
        </>
      )}

      {stage === 'sprout' && (
        <>
          <Soil soil={p.soil} soilDark={p.soilDark} />
          <path d={`M50 88 Q${48 + droop * 0.1} 74 50 60`} stroke={p.leafDark} strokeWidth="3" fill="none" strokeLinecap="round" />
          <Leaf x={41} y={62} rotate={-40 + droop} scale={1} color={p.leaf} />
          <Leaf x={59} y={62} rotate={40 - droop} scale={1} color={p.leaf} />
          {status === 'dead' && <FallenLeaves color={p.leaf} />}
        </>
      )}

      {stage === 'sapling' && (
        <>
          <Soil soil={p.soil} soilDark={p.soilDark} />
          <path d={`M50 88 Q${47 + droop * 0.15} 68 49 46`} stroke={p.trunk} strokeWidth="4" fill="none" strokeLinecap="round" />
          <Leaf x={38} y={52} rotate={-50 + droop} scale={1.1} color={p.leaf} />
          <Leaf x={60} y={50} rotate={45 - droop} scale={1.1} color={p.leaf} />
          <Leaf x={44} y={44} rotate={-20 + droop} scale={0.9} color={p.leafDark} />
          <Leaf x={54} y={42} rotate={20 - droop} scale={0.9} color={p.leafDark} />
          {status === 'dead' && <FallenLeaves color={p.leaf} />}
        </>
      )}

      {stage === 'young_tree' && (
        <>
          <Soil soil={p.soil} soilDark={p.soilDark} />
          <path d={`M50 88 Q${46 + droop * 0.2} 65 48 38`} stroke={p.trunk} strokeWidth="6" fill="none" strokeLinecap="round" />
          <g transform={`rotate(${droop * 0.4} 48 30)`}>
            <circle cx="48" cy="30" r="19" fill={p.leaf} />
            <circle cx="36" cy="36" r="13" fill={p.leafDark} />
            <circle cx="60" cy="34" r="13" fill={p.leafDark} />
          </g>
          {status === 'dead' && <FallenLeaves color={p.leaf} />}
        </>
      )}

      {stage === 'full_tree' && (
        <>
          <Soil soil={p.soil} soilDark={p.soilDark} />
          <path d={`M50 88 Q${45 + droop * 0.2} 60 47 30`} stroke={p.trunk} strokeWidth="8" fill="none" strokeLinecap="round" />
          <g transform={`rotate(${droop * 0.35} 48 24)`}>
            <circle cx="48" cy="24" r="23" fill={p.leaf} />
            <circle cx="30" cy="32" r="15" fill={p.leafDark} />
            <circle cx="66" cy="30" r="15" fill={p.leafDark} />
            <circle cx="48" cy="10" r="13" fill={p.leafDark} />
            {status === 'healthy' && (
              <>
                <circle cx="38" cy="20" r="2.4" fill={p.accent} />
                <circle cx="58" cy="16" r="2.4" fill="#ffd76f" />
                <circle cx="50" cy="34" r="2.2" fill={p.accent} />
              </>
            )}
          </g>
          {status === 'dead' && <FallenLeaves color={p.leaf} />}
        </>
      )}
    </svg>
  );
}
