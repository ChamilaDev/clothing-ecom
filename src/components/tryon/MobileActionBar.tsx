import { ArrowLeft, ArrowRight, Shirt, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui'
import type { TryOnStudio } from '@/hooks/useTryOnStudio'

type MobileActionBarProps = {
  studio: TryOnStudio
  onStep: (step: 1 | 2 | 3) => void
}

/** Fixed bar under the mobile flow: Back, and the next thing to do for the current step. */
export function MobileActionBar({ studio, onStep }: MobileActionBarProps) {
  const { step } = studio
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl gap-3">
        {step > 1 && (
          <Button
            variant="outline"
            size="lg"
            aria-label="Back"
            onClick={() => onStep(step === 3 ? 2 : 1)}
            className="w-14 px-0"
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
        )}
        {step === 1 && (
          <Button
            size="lg"
            className="flex-1"
            disabled={!studio.hasPhoto}
            onClick={() => onStep(2)}
          >
            Next: Garment
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
        {(step === 2 || (step === 3 && !studio.hasResult)) && (
          <Button
            variant="ai"
            size="lg"
            className="flex-1"
            disabled={!studio.canGenerate}
            onClick={studio.generate}
          >
            <Sparkles aria-hidden="true" />
            {studio.scanning ? 'Generating…' : 'Generate try-on'}
          </Button>
        )}
        {step === 3 && studio.hasResult && (
          <Button variant="outline" size="lg" className="flex-1" onClick={() => onStep(2)}>
            <Shirt aria-hidden="true" />
            Try another garment
          </Button>
        )}
      </div>
    </div>
  )
}
