import { cn } from '@/lib/utils'
import { StyleguideSection } from './StyleguideSection'

const styles = [
  {
    cls: 'text-display-xl',
    spec: 'Inter Tight 600 · 52→104px · −0.04em · 0.92',
    sample: 'Wear it first',
  },
  {
    cls: 'text-display',
    spec: 'Inter Tight 600 · 40→72px · −0.035em · 0.95',
    sample: 'Try before you buy',
  },
  {
    cls: 'text-h1',
    spec: 'Inter Tight 600 · 34→48px · −0.025em · 1.05',
    sample: 'The autumn edit',
  },
  { cls: 'text-h2', spec: 'Inter Tight 600 · 28→36px · −0.02em · 1.1', sample: 'New arrivals' },
  {
    cls: 'text-h3',
    spec: 'Inter Tight 600 · 20→24px · −0.015em · 1.2',
    sample: 'Relaxed wool overshirt',
  },
  { cls: 'text-h4', spec: 'Inter Tight 600 · 18px · −0.01em · 1.3', sample: 'Size and fit' },
  {
    cls: 'text-lead',
    spec: 'Inter 400 · 18px · 1.6',
    sample:
      'Upload a photo, pick a garment and see it on you in seconds, then spin the result in 360°.',
  },
  {
    cls: 'text-copy',
    spec: 'Inter 400 · 16px · 1.6 (default)',
    sample:
      'Cut from a soft brushed wool blend with a boxy, easy fit. Wear it open as a light jacket or buttoned up on its own.',
  },
  {
    cls: 'text-small',
    spec: 'Inter 400 · 14px · 1.45',
    sample: 'Free returns within 30 days. Model is 185 cm and wears size M.',
  },
  {
    cls: 'text-label',
    spec: 'Inter 500 · 12px · +0.12em · uppercase',
    sample: 'Outerwear · New season',
  },
]

export function TypeScale() {
  return (
    <StyleguideSection
      id="type"
      title="Typography"
      description="Inter Tight for display and headings, Inter for reading. Sizes scale fluidly from phone to desktop; resize the window to see it."
    >
      <ul className="flex flex-col">
        {styles.map((style) => (
          <li
            key={style.cls}
            className="grid gap-3 border-b border-line py-6 first:pt-0 md:grid-cols-12 md:gap-6"
          >
            <div className="flex flex-col gap-1 md:col-span-3">
              <code className="text-small font-medium text-ink">{style.cls}</code>
              <span className="text-small text-subtle">{style.spec}</span>
            </div>
            <p
              className={cn(
                style.cls,
                'text-ink md:col-span-9',
                style.cls === 'text-copy' || style.cls === 'text-lead'
                  ? 'max-w-prose text-body'
                  : '',
              )}
            >
              {style.sample}
            </p>
          </li>
        ))}
        <li className="grid gap-3 py-6 md:grid-cols-12 md:gap-6">
          <div className="flex flex-col gap-1 md:col-span-3">
            <code className="text-small font-medium text-ink">Logo</code>
            <span className="text-small text-subtle">Inter Tight 600 · uppercase · +0.24em</span>
          </div>
          <p className="font-heading text-[1.375rem] leading-none font-semibold tracking-logo text-ink md:col-span-9">
            HUE &amp; CO
          </p>
        </li>
      </ul>
    </StyleguideSection>
  )
}
