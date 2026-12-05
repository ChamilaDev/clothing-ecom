import { Badge } from '@/components/ui'
import type { StudioMode } from '@/hooks/useTryOnStudio'
import { ModeSwitch } from './ModeSwitch'

type StudioBarProps = {
  mode: StudioMode
  onModeChange: (mode: StudioMode) => void
}

/** Title row of the studio: name, demo badge and the Quick / 360° switch. */
export function StudioBar({ mode, onModeChange }: StudioBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 lg:py-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-h2">Try-On Studio</h1>
        <Badge variant="ai">Demo mode</Badge>
      </div>
      <ModeSwitch value={mode} onChange={onModeChange} />
    </div>
  )
}
