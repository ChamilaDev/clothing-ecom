import { contrastRatio } from '@/lib/contrast'
import { cn } from '@/lib/utils'
import { StyleguideSection } from './StyleguideSection'

type Swatch = {
  name: string
  hex: string
  use: string
  /** Text colours show their contrast on canvas and surface. */
  text?: boolean
}

const groups: { title: string; swatches: Swatch[] }[] = [
  {
    title: 'Surfaces',
    swatches: [
      { name: 'canvas', hex: '#F4F2EE', use: 'Page background' },
      { name: 'surface', hex: '#FFFFFF', use: 'Inputs, panels, menus' },
      { name: 'sunken', hex: '#EAE6DF', use: 'Footer, quiet panels' },
      { name: 'placeholder', hex: '#E4E0D8', use: 'Image placeholders' },
      { name: 'line', hex: '#DCD7CE', use: 'Borders and dividers' },
    ],
  },
  {
    title: 'Text',
    swatches: [
      { name: 'ink', hex: '#141312', use: 'Headings, prices, primary buttons', text: true },
      { name: 'ink-soft', hex: '#2B2926', use: 'Hover on ink buttons', text: true },
      { name: 'body', hex: '#4A4641', use: 'Paragraphs', text: true },
      { name: 'subtle', hex: '#5E5A55', use: 'Meta text, captions, hints', text: true },
    ],
  },
  {
    title: 'Accents: each has one job',
    swatches: [
      { name: 'ai', hex: '#2448D8', use: 'AI features only', text: true },
      { name: 'ai-strong', hex: '#1C3AB8', use: 'Hover on AI buttons', text: true },
      { name: 'ai-soft', hex: '#E9EDFC', use: 'AI badges and panels' },
      { name: 'sale', hex: '#B3261E', use: 'Sale and errors only', text: true },
      { name: 'success', hex: '#1E7A46', use: 'Success only', text: true },
    ],
  },
]

function ContrastChip({ fg, bg, bgName }: { fg: string; bg: string; bgName: string }) {
  const ratio = contrastRatio(fg, bg)
  const pass = ratio >= 4.5
  return (
    <span className={cn('tabular-nums', pass ? 'text-subtle' : 'text-sale')}>
      {ratio.toFixed(1)}:1 on {bgName} {pass ? '· AA' : '· fails'}
    </span>
  )
}

export function ColorSwatches() {
  return (
    <StyleguideSection
      id="colour"
      title="Colour"
      description="Ink on warm paper. Blue means AI, red means Sale or an error, green means success. Nothing else is coloured."
    >
      <div className="flex flex-col gap-10">
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="text-label text-subtle">{group.title}</h3>
            <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
              {group.swatches.map((swatch) => (
                <li key={swatch.name} className="flex flex-col gap-3">
                  <div
                    className="aspect-[3/2] rounded-card border border-line"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="flex flex-col gap-0.5 text-small">
                    <span className="font-medium text-ink">{swatch.name}</span>
                    <span className="text-subtle tabular-nums">{swatch.hex}</span>
                    <span className="text-body">{swatch.use}</span>
                    {swatch.text && (
                      <>
                        <ContrastChip fg={swatch.hex} bg="#F4F2EE" bgName="canvas" />
                        <ContrastChip fg={swatch.hex} bg="#FFFFFF" bgName="surface" />
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </StyleguideSection>
  )
}
