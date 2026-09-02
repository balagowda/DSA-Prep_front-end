
/** Progress ring drawn with stroke-dasharray, matching the topic pie in the tracker. */
export default function Donut({ ratio = 0, size = 92, thickness = 9, accent = 'var(--green)', children }) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = Math.max(0, Math.min(1, ratio)) * circumference;

  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="var(--line)" strokeWidth={thickness}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={accent} strokeWidth={thickness} strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference - filled}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="donut-arc"
        />
      </svg>
      <div className="donut-center">{children}</div>
    </div>
  );
}
