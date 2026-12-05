import {
  BadgeShowcase,
  ButtonShowcase,
  ColorSwatches,
  ControlsShowcase,
  ImageShowcase,
  InputShowcase,
  LayoutShowcase,
  TypeScale,
} from '@/components/styleguide'

const sections = [
  { id: 'colour', label: 'Colour' },
  { id: 'type', label: 'Type' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'icon-buttons', label: 'Icon buttons' },
  { id: 'badges', label: 'Badges' },
  { id: 'inputs', label: 'Inputs' },
  { id: 'controls', label: 'Controls' },
  { id: 'placeholders', label: 'Placeholders' },
  { id: 'cards', label: 'Card' },
  { id: 'layout', label: 'Layout' },
]

/** Design review page: the living version of docs/DESIGN.md. Not linked from the nav. */
export function StyleguidePage() {
  return (
    <div className="page-container pt-12 pb-24 md:pt-20">
      <header className="max-w-3xl">
        <p className="text-label text-subtle">Hue &amp; Co · Design system</p>
        <h1 className="mt-4 text-display">Styleguide</h1>
        <p className="mt-6 max-w-prose text-lead">
          Quiet, editorial and ink on warm paper. The clothes do the talking; electric blue is kept
          for the AI features.
        </p>
      </header>

      <nav aria-label="Styleguide sections" className="mt-10 mb-4">
        <ul className="flex flex-wrap gap-2">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-small text-ink hover:border-ink"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <ColorSwatches />
      <TypeScale />
      <ButtonShowcase />
      <BadgeShowcase />
      <InputShowcase />
      <ControlsShowcase />
      <ImageShowcase />
      <LayoutShowcase />
    </div>
  )
}
