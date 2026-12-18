import { TrayTool } from './editor/Tray.tsx'
import { SpeakerIcon } from './icons.tsx'

interface SpeakerButtonProps {
  readonly muted: boolean
  readonly onToggle: () => void
}

export function SpeakerButton({ muted, onToggle }: SpeakerButtonProps) {
  return (
    <TrayTool label="Sound" switchedOn={!muted} disabled={false} onPress={onToggle}>
      <SpeakerIcon muted={muted} />
    </TrayTool>
  )
}
