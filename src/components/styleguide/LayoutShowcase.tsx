import { StyleguideSection } from './StyleguideSection'

export function LayoutShowcase() {
  return (
    <StyleguideSection
      id="layout"
      title="Layout and grid"
      description="Content is max 1280px wide. 4 columns on phones, 8 on tablets, 12 on desktop, with 20, 32 and 48px side gutters. Sections are spaced 64, 96 and 128px apart. The promo strip, header and footer on this page are the live shared layout."
    >
      <div
        className="grid grid-cols-4 gap-4 md:grid-cols-8 md:gap-6 xl:grid-cols-12"
        aria-hidden="true"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className={`flex h-24 items-end rounded-input bg-ai-soft/0 p-2 text-[11px] text-subtle tabular-nums outline outline-1 -outline-offset-1 outline-line ${
              i >= 8 ? 'hidden xl:flex' : i >= 4 ? 'hidden md:flex' : 'flex'
            }`}
          >
            {i + 1}
          </div>
        ))}
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-6 text-small md:grid-cols-4">
        {[
          ['375', '4 cols · 2 products'],
          ['768', '8 cols · 3 products'],
          ['1280', '12 cols · 4 products'],
          ['1440', '12 cols · centred'],
        ].map(([width, spec]) => (
          <div key={width}>
            <dt className="text-label text-subtle">{width}px</dt>
            <dd className="mt-1 text-ink">{spec}</dd>
          </div>
        ))}
      </dl>
    </StyleguideSection>
  )
}
