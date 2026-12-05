import { Sparkles } from 'lucide-react'
import { SCAN_MESSAGES } from './scanMessages'

type ScanOverlayProps = {
  /** Index into SCAN_MESSAGES. */
  message: number
}

/**
 * Drawn over the photo while the try-on "runs". The stage's GSAP timeline moves it:
 * `[data-scan-line]` sweeps down and back, `[data-scan-tint]` fades in a fine AI-blue grid and
 * `[data-scan-progress]` fills. Screen readers get the messages from the stage's live region.
 */
export function ScanOverlay({ message }: ScanOverlayProps) {
  return (
    <div aria-hidden="true" data-scan className="pointer-events-none absolute inset-0 z-10">
      <div
        data-scan-tint
        className="absolute inset-0 bg-ai/10 bg-[linear-gradient(to_right,rgb(36_72_216/0.16)_1px,transparent_1px),linear-gradient(to_bottom,rgb(36_72_216/0.16)_1px,transparent_1px)] bg-size-[28px_28px] opacity-0"
      />
      <div
        data-scan-line
        className="absolute inset-x-0 -top-px h-0.5 bg-ai shadow-[0_0_24px_6px_rgb(36_72_216/0.45)] motion-reduce:hidden"
      />
      <div className="absolute inset-x-4 bottom-4 overflow-hidden rounded-card bg-surface/95 shadow-[0_8px_24px_-12px_rgb(20_19_18/0.4)]">
        <p className="flex items-center gap-2.5 px-4 py-3 text-small font-medium text-ink">
          <Sparkles className="size-4 text-ai motion-safe:animate-pulse" />
          <span
            data-scan-message
            key={message}
            className="animate-in duration-fast fade-in-0 motion-reduce:animate-none"
          >
            {SCAN_MESSAGES[message]}
          </span>
        </p>
        <div className="h-1 bg-ai-soft">
          <div data-scan-progress className="h-full origin-left scale-x-0 bg-ai" />
        </div>
      </div>
    </div>
  )
}
