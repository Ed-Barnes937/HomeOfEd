export function CardsThumbnail() {
  return (
    <svg viewBox="0 0 120 80" width="100%" height="100%" aria-hidden="true">
      <rect width="120" height="80" fill="var(--bg)" />
      <rect x="10" y="50" width="48" height="8" rx="2" fill="var(--fg)" />
      <rect x="10" y="62" width="30" height="4" rx="2" fill="var(--muted)" />
      <line x1="70" y1="8" x2="70" y2="72" stroke="var(--divider)" />
      {[10, 28, 46].map((y) => (
        <g key={y}>
          <rect
            x="78"
            y={y}
            width="34"
            height="14"
            rx="3"
            fill="var(--card-bg)"
            stroke="var(--card-border)"
          />
          <rect
            x="81"
            y={y + 3}
            width="12"
            height="8"
            rx="1.5"
            fill="var(--accent)"
            opacity="0.7"
          />
          <rect x="97" y={y + 4} width="12" height="2.5" rx="1" fill="var(--fg)" />
        </g>
      ))}
    </svg>
  )
}
