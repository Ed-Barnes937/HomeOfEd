export function ConsoleThumbnail() {
  return (
    <svg viewBox="0 0 120 80" width="100%" height="100%" aria-hidden="true">
      <rect width="120" height="80" fill="var(--bg)" />
      <rect width="120" height="80" fill="var(--accent)" opacity="0.35" />
      <rect x="10" y="14" width="36" height="9" rx="3" fill="var(--fg)" />
      <rect x="10" y="27" width="24" height="3" rx="1.5" fill="var(--fg)" opacity="0.6" />
      <rect x="10" y="35" width="22" height="10" rx="5" fill="var(--card-bg)" />
      <path d="M15 37.5v5l4-2.5z" fill="var(--accent)" />
      <rect x="56" y="8" width="54" height="40" rx="7" fill="var(--card-bg)" />
      <circle cx="74" cy="30" r="6" fill="var(--accent)" opacity="0.7" />
      <circle cx="90" cy="24" r="4" fill="var(--accent)" opacity="0.5" />
      {[10, 54, 78, 102].map((x) => (
        <rect
          key={x}
          x={x}
          y="58"
          width="16"
          height="16"
          rx="4"
          fill="var(--card-bg)"
          opacity="0.75"
        />
      ))}
      <rect
        x="30"
        y="54"
        width="20"
        height="20"
        rx="5"
        fill="var(--card-bg)"
        stroke="var(--fg)"
        strokeWidth="1.5"
      />
    </svg>
  )
}
