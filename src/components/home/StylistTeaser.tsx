import { ArrowUp, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { Reveal } from '@/components/motion'
import { Button } from '@/components/ui'
import type { Product } from '@/data'
import { stylistTeaser } from '@/data/home'
import { getProductBySlug } from '@/lib'
import { StylistChat } from './StylistChat'

/**
 * Dark full-bleed section with a mock conversation. On ink, AI-blue is only used as a fill
 * (buttons, the stylist bubble), never as text, to keep contrast (docs/DESIGN.md §2).
 * The mock chat plays when it scrolls into view (StylistChat).
 */
export function StylistTeaser() {
  const picks = stylistTeaser.productSlugs
    .map(getProductBySlug)
    .filter((p): p is Product => p !== undefined)

  return (
    <section aria-labelledby="stylist-title" className="bg-ink section-y text-canvas dark-surface">
      <div className="page-container grid items-center gap-12 lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 text-label text-ai-soft">
            <Sparkles aria-hidden="true" className="size-3.5" />
            AI Stylist
          </p>
          <h2 id="stylist-title" className="mt-4 text-h1 text-canvas">
            Not sure what to wear? Just ask.
          </h2>
          <p className="mt-5 max-w-md text-lead text-canvas/75">
            Tell the stylist the occasion, a colour or a piece you love. It replies with outfits
            from the collection.
          </p>
          <div className="mt-8">
            <Button asChild variant="ai" size="lg">
              <Link to="/stylist">
                <Sparkles aria-hidden="true" />
                Chat with the stylist
              </Link>
            </Button>
          </div>
        </Reveal>

        {/* Mock chat */}
        <Reveal
          as="figure"
          delay={0.1}
          aria-label="Example conversation with the AI Stylist"
          className="rounded-panel-lg border border-white/10 bg-white/[0.04] p-4 sm:p-6 lg:col-span-6 lg:col-start-7"
        >
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <span className="flex size-9 items-center justify-center rounded-full bg-ai text-white">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <span className="flex flex-col">
              <span className="text-small font-medium text-canvas">Hue &amp; Co Stylist</span>
              <span className="text-[13px] text-canvas/70">Replies instantly</span>
            </span>
          </div>

          <StylistChat
            question={stylistTeaser.question}
            reply={stylistTeaser.reply}
            picks={picks}
          />

          <Link
            to="/stylist"
            className="mt-6 flex min-h-12 items-center justify-between gap-3 rounded-full border border-white/15 py-1.5 pr-1.5 pl-5 text-small text-canvas/70 hover:border-white/40"
          >
            Ask about an occasion, colour or piece…
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-canvas text-ink">
              <ArrowUp aria-hidden="true" className="size-4" />
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
