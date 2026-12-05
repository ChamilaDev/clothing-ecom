import { Download } from 'lucide-react'
import { useState } from 'react'
import { downloadLook } from '@/lib/downloadLook'
import { cn } from '@/lib/utils'

type DownloadButtonProps = {
  src?: string
  tint: string
  label: string
  fileName: string
  disabled?: boolean
  className?: string
}

/** Saves the current result as a PNG (made in the browser, see lib/downloadLook). */
export function DownloadButton({
  src,
  tint,
  label,
  fileName,
  disabled,
  className,
}: DownloadButtonProps) {
  const [busy, setBusy] = useState(false)
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={async () => {
        setBusy(true)
        try {
          await downloadLook({ src, tint, label, fileName })
        } finally {
          setBusy(false)
        }
      }}
      className={cn(
        'inline-flex min-h-11 pressable items-center gap-2 rounded-full border border-line bg-surface px-4 text-small font-medium text-ink hover:border-ink',
        'disabled:pointer-events-none disabled:opacity-40',
        className,
      )}
    >
      <Download aria-hidden="true" className="size-4" />
      Download
    </button>
  )
}
