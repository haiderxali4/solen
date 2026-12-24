import { ArcShoeShowcase } from '@/components/store/arc-shoe-showcase'
import { FeaturedProducts } from '@/components/store/featured-products'
import { BrandStory } from '@/components/store/brand-story'

export default function HomePage() {
  return (
    <>
      <ArcShoeShowcase />
      <FeaturedProducts />
      <BrandStory />
    </>
  )
}
