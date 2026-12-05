import { useEffect, useRef } from 'react'
import { useTryOnStudio, type StudioStep } from '@/hooks/useTryOnStudio'
import { scrollToY } from '@/lib/smoothScroll'
import { cn } from '@/lib/utils'
import { ActionsPanel } from './ActionsPanel'
import { GarmentPanel } from './GarmentPanel'
import { MobileActionBar } from './MobileActionBar'
import { MobileStepper } from './MobileStepper'
import { PhotoPanel } from './PhotoPanel'
import { Stage } from './Stage'
import { StudioBar } from './StudioBar'

/**
 * The Try-On Studio (demo mode).
 *
 * Desktop (≥1024px): one screen-high workspace in three columns: Photo | Stage | Garment over
 * the buy actions. Side panels scroll on their own.
 * Below 1024px: a step flow (Photo → Garment → Result) with a stepper and a fixed action bar;
 * only the current step is shown, and its heading takes focus when the step changes.
 */
export function TryOnStudio() {
  const studio = useTryOnStudio()
  const { step } = studio
  const headings = useRef<Record<StudioStep, HTMLHeadingElement | null>>({
    1: null,
    2: null,
    3: null,
  })
  const moved = useRef(false)

  const reachable = (s: StudioStep) => s === 1 || studio.hasPhoto
  const goTo = (s: StudioStep) => {
    if (!reachable(s)) return
    moved.current = true
    studio.setStep(s)
  }
  const generate = () => {
    moved.current = true
    studio.generate()
  }

  // Phones: a new step starts at the top, with focus on its heading.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    if (window.matchMedia('(min-width: 1024px)').matches) return
    scrollToY(0, { immediate: true })
    headings.current[step]?.focus({ preventScroll: true })
  }, [step])

  const shown = (s: StudioStep) => (s === step ? '' : 'max-lg:hidden')
  const flow = { ...studio, generate }

  return (
    <div className="mx-auto flex w-full max-w-[100rem] flex-col px-4 pb-28 sm:px-6 lg:h-[calc(100dvh-var(--header-h))] lg:min-h-[44rem] lg:px-8 lg:pb-6">
      <StudioBar mode={studio.mode} onModeChange={studio.changeMode} />
      <MobileStepper step={step} reachable={reachable} onStep={goTo} className="mb-4 lg:hidden" />

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[20rem_minmax(0,1fr)_21rem] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-5 xl:grid-cols-[22rem_minmax(0,1fr)_23rem]">
        <PhotoPanel
          studio={flow}
          headingRef={(el) => {
            headings.current[1] = el
          }}
          className={cn('lg:row-span-2', shown(1))}
        />
        <Stage
          studio={flow}
          headingRef={(el) => {
            headings.current[3] = el
          }}
          className={cn('lg:col-start-2 lg:row-span-2 lg:row-start-1', shown(3))}
        />
        <GarmentPanel
          studio={flow}
          headingRef={(el) => {
            headings.current[2] = el
          }}
          className={cn('lg:col-start-3 lg:row-start-1', shown(2))}
        />
        <ActionsPanel
          key={`${studio.product.id}|${studio.source === 'model' ? studio.model?.id : 'upload'}`}
          studio={flow}
          className={cn('lg:col-start-3 lg:row-start-2', shown(3))}
        />
      </div>

      <MobileActionBar studio={flow} onStep={goTo} />
    </div>
  )
}
