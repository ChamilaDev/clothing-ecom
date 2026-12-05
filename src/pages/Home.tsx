import {
  BrandValues,
  CategoryTiles,
  Essentials,
  HomeHero,
  HowTryOnWorks,
  NewArrivals,
  SeasonEdit,
  StylistTeaser,
} from '@/components/home'
import { FEATURES } from '@/config/features'

/**
 * Home: hero and categories first, then new arrivals, a seasonal edit and the essentials,
 * closing with the brand's promises. The AI sections (how the try-on works, the stylist)
 * appear only when their features are switched on.
 */
export function HomePage() {
  return (
    <>
      <HomeHero />
      <CategoryTiles />
      {FEATURES.aiTryOn && <HowTryOnWorks />}
      <NewArrivals />
      <SeasonEdit />
      <Essentials />
      <BrandValues />
      {FEATURES.stylist && <StylistTeaser />}
    </>
  )
}
