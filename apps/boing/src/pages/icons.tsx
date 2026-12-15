import { type ReactNode, type SVGProps } from 'react'

import { type Speed } from '../runner/onScreen/index.ts'

type IconProps = Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'children'>

function Icon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 5.5v13l10-6.5z" strokeWidth="2.4" />
    </Icon>
  )
}

export function PauseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="6.5" y="5.5" width="3.5" height="13" rx="1" strokeWidth="1.6" />
      <rect x="14" y="5.5" width="3.5" height="13" rx="1" strokeWidth="1.6" />
    </Icon>
  )
}

export function ResetIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M17.6 9.2A6.6 6.6 0 1 0 18.6 13" fill="none" strokeWidth="2.6" />
      <path d="M19.2 4.6v5.6h-5.6z" strokeWidth="1.6" />
    </Icon>
  )
}

const CHEVRON_GAP = 4.5

export function SpeedIcon({ speed, ...props }: IconProps & { speed: Speed }) {
  const left = 12 - ((speed - 1) * CHEVRON_GAP + 4) / 2
  return (
    <Icon {...props} fill="none">
      {Array.from({ length: speed }, (_, chevron) => (
        <path
          key={chevron}
          d={`M${left + chevron * CHEVRON_GAP} 6.5l4 5.5-4 5.5`}
          strokeWidth={speed === 4 ? 2.2 : 2.8}
        />
      ))}
    </Icon>
  )
}

export function CrownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.5 8.5l4.5 4 4-7 4 7 4.5-4-2 10h-13z" strokeWidth="1.6" />
    </Icon>
  )
}

export function PaintbrushIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M19.4 3.4 11.3 11.5l1.6 1.6 8.1-8.1a1.13 1.13 0 0 0-1.6-1.6z" strokeWidth="1.4" />
      <path
        d="M10.1 12.8c-2.2-.3-4 1.2-4.3 3.4-.2 1.5-1 2.4-2.4 2.8 1.6 1.5 4.6 1.8 6.7.4 1.4-.9 2-2.6 1.6-4.2z"
        strokeWidth="1.4"
      />
    </Icon>
  )
}
