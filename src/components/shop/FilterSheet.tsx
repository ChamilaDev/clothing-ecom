import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { Button, iconButtonVariants } from '@/components/ui'
import type { Facets } from '@/lib'
import { countFilters, EMPTY_FILTERS, type FilterValues } from '@/lib/shopParams'
import { cn } from '@/lib/utils'
import { FilterPanel } from './FilterPanel'

type FilterSheetProps = {
  facets: Facets
  values: FilterValues
  /** How many products a draft would show, for the Apply button. */
  countFor: (draft: FilterValues) => number
  onApply: (values: FilterValues) => void
  className?: string
}

/**
 * Mobile/tablet filters: a sheet sliding in from the right. Changes are a draft until Apply;
 * closing without applying throws them away. Radix Dialog handles focus trap, Escape, scroll lock.
 */
export function FilterSheet({ facets, values, countFor, onApply, className }: FilterSheetProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<FilterValues>(values)
  const active = countFilters(values)
  const draftActive = countFilters(draft)
  const results = countFor(draft)

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(values)
        setOpen(next)
      }}
    >
      <Dialog.Trigger asChild>
        <Button variant="outline" size="sm" className={cn('group gap-2', className)}>
          <SlidersHorizontal aria-hidden="true" />
          Filters
          {active > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] leading-none text-canvas tabular-nums group-hover:bg-canvas group-hover:text-ink">
              <span className="sr-only">, </span>
              {active}
              <span className="sr-only"> active</span>
            </span>
          )}
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 data-[state=closed]:animate-out data-[state=closed]:duration-fast data-[state=closed]:ease-exit data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:duration-base data-[state=open]:ease-enter data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-canvas shadow-[-12px_0_40px_-12px_rgb(20_19_18/0.3)] data-[state=closed]:animate-out data-[state=closed]:duration-fast data-[state=closed]:ease-exit data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=open]:duration-slow data-[state=open]:ease-enter data-[state=open]:slide-in-from-right motion-reduce:data-[state=closed]:slide-out-to-right-0 motion-reduce:data-[state=open]:fade-in-0 motion-reduce:data-[state=open]:slide-in-from-right-0"
        >
          <div className="flex h-(--header-h) shrink-0 items-center justify-between border-b border-line px-5">
            <Dialog.Title className="flex items-baseline gap-2 text-h4 font-heading text-ink">
              Filters
              {draftActive > 0 && (
                <span className="font-sans text-small font-normal text-subtle">
                  {draftActive} active
                </span>
              )}
            </Dialog.Title>
            <Dialog.Close aria-label="Close filters" className={iconButtonVariants()}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <FilterPanel
              facets={facets}
              values={draft}
              onChange={(update) => setDraft((d) => ({ ...d, ...update(d) }))}
            />
          </div>

          <div className="flex shrink-0 gap-3 border-t border-line bg-canvas p-4">
            <Button
              variant="ghost"
              disabled={draftActive === 0}
              onClick={() => setDraft(EMPTY_FILTERS)}
            >
              Clear
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                onApply(draft)
                setOpen(false)
              }}
            >
              Apply · {results} {results === 1 ? 'product' : 'products'}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
