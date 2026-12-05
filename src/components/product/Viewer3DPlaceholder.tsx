import { Box } from 'lucide-react'
import type { Product } from '@/data'

/** Stand-in for the 3D viewer (built in the 3D phase, lazy-loaded). Same 4:5 frame as the photos. */
export function Viewer3DPlaceholder({ product }: { product: Product }) {
  return (
    <div className="relative flex aspect-[4/5] flex-col items-center justify-center overflow-hidden rounded-card bg-sunken px-8 text-center">
      {/* Faint floor ellipse to suggest a turntable */}
      <span
        aria-hidden="true"
        className="absolute bottom-[18%] left-1/2 h-10 w-2/3 -translate-x-1/2 rounded-[50%] border border-line"
      />
      <span className="flex size-14 items-center justify-center rounded-full bg-surface text-ink">
        <Box aria-hidden="true" className="size-6" strokeWidth={1.5} />
      </span>
      <h2 className="mt-5 text-h4">3D view coming soon</h2>
      <p className="mt-2 max-w-xs text-small text-body">
        Soon you can turn the {product.name} around and zoom into the fabric. For now, the photos
        show it from four sides.
      </p>
    </div>
  )
}
