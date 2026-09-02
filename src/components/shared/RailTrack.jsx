
/**
 * The railway motif, generated for any number of slots instead of the
 * hand-tuned fixed geometry it replaces. Nodes land exactly on the vertical
 * centre of each card slot, so the SVG strip and the card column stay aligned
 * however many cards a section has.
 *
 * The viewBox is 76 wide: rails sit around x=38, and a dashed connector runs
 * from each node out to the right edge where the card begins.
 */

const WIDTH = 76;
const CENTER = 38;
const RAIL_OFFSET = 4;
const WAVE_LEFT = 16;
const WAVE_RIGHT = 60;

/** Smooth cubic path through points, with vertical tangents at each end. */
function smoothPath(points, dx = 0) {
  if (!points.length) return '';
  const [first, ...rest] = points;
  let d = `M ${first.x + dx},${first.y}`;
  let prev = first;
  for (const point of rest) {
    const k = (point.y - prev.y) * 0.45;
    d += ` C ${prev.x + dx},${prev.y + k} ${point.x + dx},${point.y - k} ${point.x + dx},${point.y}`;
    prev = point;
  }
  return d;
}

export default function RailTrack({
  variant = 'straight',
  accent = 'var(--green)',
  count = 3,
  slotHeight = 200,
  labels = null
}) {
  const total = count * slotHeight;
  const nodes = Array.from({ length: count }, (_, i) => ({
    x: variant === 'wavy' ? (i % 2 === 0 ? WAVE_RIGHT : WAVE_LEFT) : CENTER,
    y: i * slotHeight + slotHeight / 2
  }));

  const spine = [{ x: CENTER, y: 0 }, ...nodes, { x: CENTER, y: total }];
  const leftRail = smoothPath(spine, -RAIL_OFFSET);
  const rightRail = smoothPath(spine, RAIL_OFFSET);

  // Sleepers every 30px on the straight variant, skipping the space each node occupies.
  const sleepers = [];
  if (variant === 'straight') {
    for (let y = 20; y < total; y += 30) {
      if (nodes.some((node) => Math.abs(node.y - y) < 22)) continue;
      sleepers.push(y);
    }
  }

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${total}`}
      width={WIDTH}
      height={total}
      fill="none"
      className="track-svg-strip"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      {/* Ambient glow under the rails */}
      <path d={leftRail} stroke={accent} strokeWidth="5" opacity="0.08" />
      <path d={rightRail} stroke={accent} strokeWidth="5" opacity="0.08" />
      {/* The rails themselves */}
      <path d={leftRail} stroke={accent} strokeWidth="1.5" opacity="0.5" />
      <path d={rightRail} stroke={accent} strokeWidth="1.5" opacity="0.5" />

      {sleepers.map((y) => (
        <line
          key={y}
          x1={CENTER - 12} y1={y} x2={CENTER + 12} y2={y}
          stroke={accent} strokeWidth="2" opacity="0.2" strokeLinecap="round"
        />
      ))}

      {nodes.map((node, i) => (
        <g key={i}>
          <line
            x1={node.x} y1={node.y} x2={WIDTH} y2={node.y}
            stroke={accent} strokeWidth="1" strokeDasharray="3 2" opacity="0.38"
          />
          <circle cx={node.x} cy={node.y} r="15" fill={accent} opacity="0.07" />
          <circle cx={node.x} cy={node.y} r="10" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.35" />
          {labels ? (
            <>
              <circle cx={node.x} cy={node.y} r="10" fill="var(--panel)" opacity="0.95" />
              <circle cx={node.x} cy={node.y} r="10" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.85" />
              <text
                x={node.x} y={node.y}
                textAnchor="middle" dominantBaseline="central"
                fill={accent} fontSize="10" fontWeight="700"
              >
                {labels[i]}
              </text>
            </>
          ) : (
            <>
              <circle cx={node.x} cy={node.y} r="5" fill={accent} opacity="0.92" />
              <circle cx={node.x - 1.5} cy={node.y - 1.5} r="1.8" fill="white" opacity="0.7" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
