import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { demoModels, type Angle, type Colour, type DemoModel, type Product } from '@/data'
import { getDemoModel, getLook, getTryOnProducts } from '@/lib'

export type StudioMode = 'quick' | '360'
export type PhotoSource = 'model' | 'upload'
export type StudioStep = 1 | 2 | 3
/** Local previews (object URLs) of the shopper's own photos, per angle. */
export type Uploads = Partial<Record<Angle, string>>

const garments = getTryOnProducts()

/**
 * All state of the Try-On Studio (demo mode).
 *
 * In the URL (replace, no scroll jump, like the shop): `product`, `colour` and `model`, so a look
 * can be shared and Back leaves the page. `?product=slug` preselects the garment (unknown or
 * not try-on-ready → the first garment); `?mode=demo` (from the home hero) preselects Kai.
 * Everything else is page state: mode, uploads, consent, the scan and the result.
 *
 * A result belongs to the selection it was generated for (model, garment, colour, mode); any
 * change returns the stage to "ready" until Generate is pressed again.
 */
export function useTryOnStudio() {
  const [params, setParams] = useSearchParams()

  const product: Product =
    garments.find((p) => p.slug === params.get('product')) ?? (garments[0] as Product)
  const colour: Colour =
    product.colours.find((c) => c.slug === params.get('colour')) ?? (product.colours[0] as Colour)
  const model: DemoModel | undefined =
    getDemoModel(params.get('model') ?? '') ??
    (params.get('mode') === 'demo' ? demoModels[0] : undefined)

  const [mode, setMode] = useState<StudioMode>('quick')
  const [source, setSource] = useState<PhotoSource>('model')
  const [uploads, setUploads] = useState<Uploads>({})
  const [consent, setConsent] = useState(false)
  /** The selection being scanned; changing the selection mid-scan cancels the scan. */
  const [scanFor, setScanFor] = useState<string | null>(null)
  const [resultFor, setResultFor] = useState<string | null>(null)
  /** Goes up on every finished scan; the stage plays its reveal for each new run. */
  const [run, setRun] = useState(0)
  const [angle, setAngle] = useState<Angle>('front')
  const [step, setStep] = useState<StudioStep>(1)
  /** The shopper has dragged the 360° turntable once: its hint stays hidden from then on. */
  const [spun, setSpun] = useState(false)

  const look = model ? getLook(model.id, product.id) : undefined
  const key = model ? `${model.id}|${product.id}|${colour.slug}|${mode}` : null
  const scanning = source === 'model' && key !== null && scanFor === key
  const hasResult =
    !scanning && source === 'model' && key !== null && resultFor === key && look !== undefined
  const hasPhoto = source === 'model' ? model !== undefined : uploads.front !== undefined
  const canGenerate = source === 'model' && look !== undefined && !scanning

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [name, value] of Object.entries(patch)) {
            if (value === null) next.delete(name)
            else next.set(name, value)
          }
          return next
        },
        { replace: true, preventScrollReset: true },
      )
    },
    [setParams],
  )

  // Revoke the photo previews when the studio closes.
  const urls = useRef<Uploads>({})
  useEffect(
    () => () => {
      Object.values(urls.current).forEach((url) => url && URL.revokeObjectURL(url))
    },
    [],
  )

  const selectModel = (id: string) => {
    update({ model: id, mode: null })
    setSource('model')
  }
  const selectProduct = (slug: string) => update({ product: slug, colour: null })
  const selectColour = (slug: string) =>
    update({ colour: slug === product.colours[0]?.slug ? null : slug })

  const changeMode = (next: StudioMode) => {
    setMode(next)
    setAngle('front')
  }

  const setUpload = (at: Angle, file: File) => {
    const old = urls.current[at]
    if (old) URL.revokeObjectURL(old)
    const url = URL.createObjectURL(file)
    urls.current = { ...urls.current, [at]: url }
    setUploads(urls.current)
    setSource('upload')
  }
  const removeUpload = (at: Angle) => {
    const old = urls.current[at]
    if (old) URL.revokeObjectURL(old)
    const next: Uploads = Object.fromEntries(
      Object.entries(urls.current).filter(([angle]) => angle !== at),
    )
    urls.current = next
    setUploads(next)
    if (!next.front) setSource('model')
  }

  const generate = () => {
    if (!canGenerate) return
    setAngle('front')
    setScanFor(key)
    setStep(3)
  }
  /** Called by the stage when the scan animation ends. */
  const finishScan = () => {
    setResultFor(scanFor)
    setScanFor(null)
    setRun((n) => n + 1)
  }

  return {
    garments,
    product,
    colour,
    model,
    look,
    mode,
    source,
    uploads,
    consent,
    scanning,
    run,
    angle,
    step,
    spun,
    hasResult,
    hasPhoto,
    canGenerate,
    selectModel,
    selectProduct,
    selectColour,
    changeMode,
    setUpload,
    removeUpload,
    setConsent,
    setAngle,
    setStep,
    markSpun: () => setSpun(true),
    generate,
    finishScan,
  }
}

export type TryOnStudio = ReturnType<typeof useTryOnStudio>
