import { ANGLES, type AngleImages, type ApparelSize, type DemoModel } from './types'

/*
 * Four fictional demo models for the Try-On Studio. Photos are placeholder paths:
 *   /models/<id>/<angle>.webp   (front, left, back, right)
 */

const anglePhotos = (id: string): AngleImages =>
  Object.fromEntries(ANGLES.map((angle) => [angle, `/models/${id}/${angle}.webp`])) as AngleImages

type ModelSeed = { id: string; name: string; height: number; usualSize: ApparelSize }

const seeds: ModelSeed[] = [
  { id: 'kai', name: 'Kai', height: 185, usualSize: 'M' },
  { id: 'noor', name: 'Noor', height: 170, usualSize: 'S' },
  { id: 'theo', name: 'Theo', height: 192, usualSize: 'L' },
  { id: 'ama', name: 'Ama', height: 176, usualSize: 'M' },
]

export const demoModels: DemoModel[] = seeds.map((seed) => ({
  ...seed,
  description: `${seed.height} cm · wears ${seed.usualSize}`,
  photos: anglePhotos(seed.id),
}))
