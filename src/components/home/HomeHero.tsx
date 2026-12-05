import { ArrowRight, RotateCcw, Sparkles, Truck } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { BeforeAfter } from '@/components/tryon'
import { Badge, Button, ImageWithFallback } from '@/components/ui'
import { FEATURES } from '@/config/features'
import { heroEditorial, heroLook } from '@/data/home'
import { gsap, MEDIA, SplitText, useGSAP } from '@/lib/gsap'
import { DURATION } from '@/lib/motion'
import { formatPrice, getCurrentPrice, getDemoModel, getLook, getProductBySlug } from '@/lib'

/**
 * Split hero: message and actions on the left, images on the right: two editorial photos,
 * or (with the AI Try-On switched on) a before/after try-on.
 * Phones stack them, text first, so the headline and both buttons sit above the fold;
 * from tablet up they sit side by side.
 *
 * Motion: the headline reveals word by word on load (SplitText) with the rest of the intro
 * just behind it; the before/after wipes on a loop (BeforeAfter `autoWipe`) and drifts a
 * little slower than the page on scroll. Reduced motion: a plain fade, no loop, no parallax.
 */
export function HomeHero() {
  const model = getDemoModel(heroLook.modelId)
  const product = getProductBySlug(heroLook.productSlug)
  const look = model && product ? getLook(model.id, product.id) : undefined
  const colour = product?.colours[0]
  const scope = useRef<HTMLElement>(null)
  const ai = FEATURES.aiTryOn

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MEDIA.motion, reduce: MEDIA.reduce }, (context) => {
        const { reduce } = context.conditions as { reduce: boolean }
        if (reduce) {
          gsap.from('[data-hero-title], [data-hero-intro]', {
            opacity: 0,
            duration: DURATION.base,
            ease: 'enter',
          })
          return
        }

        // aria: 'auto' keeps the heading read as one sentence, not word by word.
        const split = SplitText.create('[data-hero-title]', { type: 'words', aria: 'auto' })
        // Built paused: the words are hidden now (from-tweens render at once) but only play
        // once the web fonts are in (or after 350ms), on a fresh frame. During the first
        // load the main thread is busy, and GSAP would skip straight to the end.
        const intro = gsap
          .timeline({ paused: true, defaults: { ease: 'enter' } })
          .from(split.words, { opacity: 0, yPercent: 40, duration: 0.6, stagger: 0.06 })
          .from(
            '[data-hero-intro]',
            { opacity: 0, y: 12, duration: DURATION.slow, stagger: 0.06 },
            0.25,
          )
        let frame = 0
        let done = false
        const play = () => {
          if (!frame && !done) frame = requestAnimationFrame(() => intro.play())
        }
        const fallback = window.setTimeout(play, 350)
        void document.fonts.ready.then(play)

        // Gentle parallax: the image drifts 40px slower than the page while the hero scrolls away.
        gsap.to('[data-hero-media]', {
          y: 40,
          ease: 'none',
          scrollTrigger: { trigger: scope.current, start: 0, end: 'bottom top', scrub: true },
        })

        return () => {
          done = true
          window.clearTimeout(fallback)
          cancelAnimationFrame(frame)
          split.revert()
        }
      })
    },
    { scope },
  )

  return (
    <section
      ref={scope}
      aria-labelledby="hero-title"
      className="page-container pt-6 pb-16 md:pt-12 lg:pb-24"
    >
      <div className="grid items-center gap-10 md:grid-cols-12 md:gap-6">
        <div className={ai ? 'md:col-span-7 lg:col-span-6' : 'md:col-span-5'}>
          <div data-hero-intro>
            {ai ? <Badge variant="ai">New · AI Try-On</Badge> : <Badge>New season</Badge>}
          </div>
          <h1 id="hero-title" data-hero-title className="mt-6 text-display">
            {ai ? 'Wear it before you buy it.' : 'Quiet pieces, made to last.'}
          </h1>
          <p data-hero-intro className="mt-5 max-w-md text-lead">
            {ai
              ? 'Considered menswear and everyday essentials, with an AI studio that shows each piece on you, in 360°.'
              : 'Considered menswear and everyday essentials in natural fabrics, cut for an easy fit and fairly priced.'}
          </p>

          <div
            data-hero-intro
            className="mt-8 flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row"
          >
            {ai ? (
              <Button asChild variant="ai" size="lg">
                <Link to="/try-on">
                  <Sparkles aria-hidden="true" />
                  Try it on with AI
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg">
                <Link to="/shop/new">Shop new in</Link>
              </Button>
            )}
            <Button asChild variant="outline" size="lg">
              {ai ? <Link to="/shop/new">Shop new in</Link> : <Link to="/shop/all">Shop all</Link>}
            </Button>
          </div>

          {ai ? (
            <Link
              data-hero-intro
              to="/try-on?mode=demo"
              className="group mt-3 inline-flex min-h-11 items-center gap-1.5 text-small text-ink underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              or try with a demo model
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-fast group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
          ) : (
            <ul
              data-hero-intro
              className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-small text-body"
            >
              <li className="flex items-center gap-2">
                <Truck aria-hidden="true" className="size-4 text-ink" />
                Free shipping over $100
              </li>
              <li className="flex items-center gap-2">
                <RotateCcw aria-hidden="true" className="size-4 text-ink" />
                Free 30-day returns
              </li>
            </ul>
          )}
        </div>

        {!ai && <HeroEditorial />}

        {ai && model && product && (
          <div data-hero-media className="md:col-span-5 lg:col-start-8">
            <BeforeAfter
              priority
              spin
              autoWipe
              before={{
                src: model.photos.front,
                alt: `${model.name}, a demo model, in a plain tee`,
                label: `${model.name} · Before`,
              }}
              after={{
                src: look?.results.front,
                alt: `${model.name} wearing the ${product.name}`,
                tint: colour?.hex,
              }}
              caption={`Before and after: ${model.name}, a demo model, shown in a plain tee and then wearing the ${product.name}${colour ? ` in ${colour.name}` : ''}, generated by AI Try-On.`}
            />
            <p className="mt-4 text-small text-subtle">
              {model.name} wears the{' '}
              <Link
                to={`/product/${product.slug}`}
                className="text-ink underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                {product.name}
              </Link>
              {colour && ` in ${colour.name}`} · {formatPrice(getCurrentPrice(product))}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * The hero images without the AI Try-On: two editorial photos side by side, the tall one on the
 * left and the wide one aligned to its bottom, then a link to the new season.
 */
function HeroEditorial() {
  const [tall, wide] = heroEditorial.images
  return (
    <div data-hero-media className="md:col-span-7">
      <div className="grid grid-cols-12 items-end gap-3 md:gap-4">
        <ImageWithFallback
          src={tall.src}
          alt={tall.alt}
          ratio="4/5"
          loading="eager"
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 24vw, 40vw"
          className="col-span-5 rounded-panel"
        />
        <ImageWithFallback
          src={wide.src}
          alt={wide.alt}
          ratio="3/2"
          loading="eager"
          sizes="(min-width: 1280px) 430px, (min-width: 768px) 34vw, 58vw"
          className="col-span-7 rounded-panel"
        />
      </div>
      <p className="mt-4 flex items-center justify-between gap-4 text-small text-subtle">
        {heroEditorial.caption}
        <Link
          to="/shop/new"
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2"
        >
          Shop the looks
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-fast group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      </p>
    </div>
  )
}
