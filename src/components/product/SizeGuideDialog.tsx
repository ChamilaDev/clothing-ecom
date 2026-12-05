import { Ruler, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { iconButtonVariants } from '@/components/ui'
import type { SizeTable } from '@/data'

type SizeGuideDialogProps = {
  table: SizeTable
  productName: string
  /** Mention the AI Try-On as a tie-breaker (try-on-ready products only). */
  tryOnHint?: boolean
}

/** "Size guide" link that opens a measurements table: a bottom sheet on phones, a modal above. */
export function SizeGuideDialog({ table, productName, tryOnHint = false }: SizeGuideDialogProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2">
        <Ruler aria-hidden="true" className="size-4" />
        Size guide
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 data-[state=closed]:animate-out data-[state=closed]:duration-fast data-[state=closed]:ease-exit data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:duration-base data-[state=open]:ease-enter data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={[
            'fixed z-50 flex max-h-[85dvh] w-full flex-col bg-canvas shadow-[0_12px_40px_-12px_rgb(20_19_18/0.35)]',
            // Phone: bottom sheet. Tablet up: centred modal.
            'inset-x-0 bottom-0 rounded-t-panel-lg',
            'md:inset-auto md:top-1/2 md:left-1/2 md:max-w-xl md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-panel-lg',
            'data-[state=open]:animate-in data-[state=open]:duration-base data-[state=open]:ease-enter data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-8 md:data-[state=open]:slide-in-from-bottom-0 md:data-[state=open]:zoom-in-95',
            'data-[state=closed]:animate-out data-[state=closed]:duration-fast data-[state=closed]:ease-exit data-[state=closed]:fade-out-0',
            'motion-reduce:data-[state=open]:slide-in-from-bottom-0 motion-reduce:data-[state=open]:zoom-in-100',
          ].join(' ')}
        >
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 md:px-8 md:py-6">
            <div>
              <Dialog.Title className="text-h3">Size guide</Dialog.Title>
              <Dialog.Description className="mt-1 text-small text-subtle">
                {table.title} · {productName}
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close size guide" className={iconButtonVariants()}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="overflow-y-auto px-5 py-6 md:px-8">
            <p className="text-small text-body">{table.intro}</p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-80 border-collapse text-left text-small tabular-nums">
                <caption className="sr-only">{table.title} measurements by size</caption>
                <thead>
                  <tr className="border-b border-ink">
                    {table.columns.map((column) => (
                      <th key={column} scope="col" className="py-3 pr-4 text-label text-subtle">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map(([size, ...cells]) => (
                    <tr key={size} className="border-b border-line">
                      <th scope="row" className="py-3 pr-4 font-medium text-ink">
                        {size}
                      </th>
                      {cells.map((cell, i) => (
                        <td key={i} className="py-3 pr-4 text-body">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {tryOnHint && (
              <p className="mt-6 text-small text-subtle">
                Still unsure? The AI Try-On shows how it sits on your body.
              </p>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
