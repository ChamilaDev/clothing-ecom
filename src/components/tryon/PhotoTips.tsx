import { Lightbulb } from 'lucide-react'

const TIPS = [
  'Stand straight, facing the camera, arms slightly away from your body.',
  'Full body or waist up, with good, even light.',
  'A plain background and fitted clothes work best.',
  'Just you in the photo: no hats, bags or other people.',
]

/** Short advice for a good try-on photo. */
export function PhotoTips() {
  return (
    <div className="rounded-card bg-canvas p-4">
      <h3 className="flex items-center gap-2 text-small font-medium text-ink">
        <Lightbulb aria-hidden="true" className="size-4" />
        Photo tips
      </h3>
      <ul className="mt-2 space-y-1.5 text-[13px] leading-5 text-body">
        {TIPS.map((tip) => (
          <li key={tip} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-subtle" />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  )
}
