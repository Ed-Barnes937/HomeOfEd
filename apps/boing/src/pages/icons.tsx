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

export function TurnIcon({ way, ...props }: IconProps & { way: 'left' | 'right' }) {
  return (
    <Icon {...props}>
      <g transform={way === 'left' ? 'matrix(-1 0 0 1 24 0)' : undefined}>
        <path d="M6.4 16.6A6.6 6.6 0 1 1 17.4 15" fill="none" strokeWidth="2.6" />
        <path d="M20.2 12.2l-2.4 6-5-3.8z" strokeWidth="1.4" />
      </g>
    </Icon>
  )
}

export function LongerIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 12h12" fill="none" strokeWidth="2.6" />
      <path d="M2.5 12l5-4v8zM21.5 12l-5-4v8z" strokeWidth="1.4" />
    </Icon>
  )
}

export function ShorterIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 12h5M16.5 12h5" fill="none" strokeWidth="2.6" />
      <path d="M11 12l-5-4v8zM13 12l5-4v8z" strokeWidth="1.4" />
    </Icon>
  )
}

export function ShieldIcon({ on, ...props }: IconProps & { on: boolean }) {
  return (
    <Icon {...props} fill={on ? 'currentColor' : 'none'}>
      <path d="M12 3.2l7 2.6v5.4c0 4.4-3 7.8-7 9.6-4-1.8-7-5.2-7-9.6V5.8z" strokeWidth="2.2" />
      {!on && <path d="M4.5 19.5l15-15" strokeWidth="2.4" />}
    </Icon>
  )
}

export function SpinIcon({ clockwise, ...props }: IconProps & { clockwise: boolean }) {
  return (
    <Icon {...props}>
      <g transform={clockwise ? undefined : 'matrix(-1 0 0 1 24 0)'}>
        <path d="M12 4.6A7.4 7.4 0 1 1 5.2 9.2" fill="none" strokeWidth="2.6" />
        <path d="M12 1.2v7l4.4-3.5z" strokeWidth="1.4" />
      </g>
    </Icon>
  )
}

export function BinIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 6.5h15M9.5 6.5V4h5v2.5" fill="none" strokeWidth="2.2" />
      <path d="M6.5 8.5h11l-1 11.5h-9z" strokeWidth="1.6" />
    </Icon>
  )
}
