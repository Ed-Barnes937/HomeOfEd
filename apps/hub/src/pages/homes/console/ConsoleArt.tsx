export function PlayIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M15 9.5 Q12 8 12 11.5 V36.5 Q12 40 15 38.5 L38 26.3 Q41 24 38 21.7 Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function MoonIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M30 8 A17 17 0 1 0 40 32 A14 14 0 1 1 30 8Z" fill="currentColor" />
    </svg>
  )
}

export function SunIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="9" fill="currentColor" />
      <path
        d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M10.6 37.4l4.2-4.2M33.2 14.8l4.2-4.2"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SleepyFace({ snoring }: { snoring: boolean }) {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true">
      <path
        d="M70 190 C50 130 90 70 160 70 C232 70 272 128 252 190 C240 226 80 226 70 190Z"
        fill="#fffaf0"
        opacity=".92"
      />
      <path
        d="M112 150 Q126 162 140 150"
        stroke="#4b4a5e"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M180 150 Q194 162 208 150"
        stroke="#4b4a5e"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="160" cy="180" r="7" fill="#4b4a5e" opacity=".6" />
      <circle cx="104" cy="172" r="10" fill="#f2a0b4" opacity=".5" />
      <circle cx="216" cy="172" r="10" fill="#f2a0b4" opacity=".5" />
      {snoring && (
        <g fill="#6a6986" fontFamily="Fredoka, sans-serif" fontWeight="700">
          <text x="238" y="86" fontSize="30" opacity=".7">
            z
          </text>
          <text x="256" y="58" fontSize="40" opacity=".85">
            z
          </text>
          <text x="276" y="26" fontSize="50">
            Z
          </text>
        </g>
      )}
    </svg>
  )
}
