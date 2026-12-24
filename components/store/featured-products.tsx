import React from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ProductCard } from './product-card'
import { getFallbackCatalog } from '@/lib/data/showcase-shoes'
import type { Product } from '@/types'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']
type ProductWithImages = Product & {
  primary_image: ProductImage | null
  secondary_image: ProductImage | null
}

async function fetchFeaturedProducts(): Promise<ProductWithImages[]> {
  try {
    const supabase = await createClient()

    const productsRes = await supabase
      .from('products')
      .select('*')
      .eq('is_featured', true)
      .eq('is_active', true)
      .limit(4)

    const products = productsRes.data as Product[] | null
    if (!products || productsRes.error) return []

    const productIds = products.map((p) => p.id)

    const imagesRes = await supabase
      .from('product_images')
      .select('*')
      .in('product_id', productIds)
      .order('sort_order', { ascending: true })

    const images = (imagesRes.data ?? []) as ProductImage[]

    const imageMap = new Map<string, ProductImage[]>()
    for (const img of images) {
      const list = imageMap.get(img.product_id) ?? []
      list.push(img)
      imageMap.set(img.product_id, list)
    }

    return products.map((p) => {
      const imgs = imageMap.get(p.id) ?? []
      const primary = imgs.find((img) => img.is_primary) ?? imgs[0] ?? null
      const secondary = imgs.find((img) => img.id !== primary?.id) ?? null
      return { ...p, primary_image: primary, secondary_image: secondary }
    })
  } catch {
    return []
  }
}

export async function FeaturedProducts() {
  const dbProducts = await fetchFeaturedProducts()
  const products =
    dbProducts.length > 0
      ? dbProducts
      : getFallbackCatalog()
          .slice(0, 4)
          .map((e) => ({
            ...e.product,
            primary_image: e.images[0] ?? null,
            secondary_image: null,
          }))

  if (products.length === 0) {
    return null
  }

  return (
    <section className="bg-solen-white py-20 lg:py-24 px-4 sm:px-6 lg:px-10 border-t border-solen-stone/25">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex items-baseline justify-between border-b border-solen-stone/30 pb-5">
          <h2 className="font-editorial text-3xl font-light text-solen-black sm:text-4xl">
            Selected Silhouettes
          </h2>
          <Link
            href="/shop"
            className="font-ui text-xs uppercase tracking-[0.16em] text-solen-charcoal hover:text-solen-black underline-offset-4 hover:underline"
          >
            Shop All
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4 lg:gap-8">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              primaryImage={product.primary_image}
              secondaryImage={product.secondary_image}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
