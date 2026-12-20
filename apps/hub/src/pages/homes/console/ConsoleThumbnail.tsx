export function ConsoleThumbnail() {
  return (
    <svg viewBox="0 0 120 80" width="100%" height="100%" aria-hidden="true">
      <rect width="120" height="80" fill="var(--bg)" />
      <rect x="10" y="12" width="40" height="10" rx="2" fill="var(--fg)" />
      <rect x="58" y="10" width="52" height="34" rx="6" fill="var(--accent)" opacity="0.7" />
      {[10, 36, 62, 88].map((x) => (
        <rect
          key={x}
          x={x}
          y="54"
          width="22"
          height="18"
          rx="5"
          fill="var(--card-bg)"
          stroke="var(--card-border)"
        />
      ))}
    </svg>
  )
}
