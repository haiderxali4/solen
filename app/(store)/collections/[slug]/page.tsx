import React from 'react'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProductCard } from '@/components/store/product-card'
import { Breadcrumb } from '@/components/store/breadcrumb'
import type { Product, Collection } from '@/types'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']
type ProductWithImages = Product & {
  primary_image: ProductImage | null
  secondary_image: ProductImage | null
}

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ sort?: string }>
}

async function fetchCollection(slug: string): Promise<Collection | null> {
  try {
    const supabase = await createClient()
    const res = await supabase
      .from('collections')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single()

    if (res.error) return null
    return res.data as Collection
  } catch {
    return null
  }
}

async function fetchCollectionProducts(
  collectionId: string,
  sort?: string
): Promise<ProductWithImages[]> {
  try {
    const supabase = await createClient()

    const cpRes = await supabase
      .from('collection_products')
      .select('product_id')
      .eq('collection_id', collectionId)
      .order('sort_order', { ascending: true })

    if (cpRes.error || !cpRes.data || cpRes.data.length === 0) return []

    const productIds = (cpRes.data as Array<{ product_id: string }>).map((r) => r.product_id)

    let pQuery = supabase
      .from('products')
      .select('*')
      .in('id', productIds)
      .eq('is_active', true)

    if (sort === 'price_asc') {
      pQuery = pQuery.order('price', { ascending: true })
    } else if (sort === 'price_desc') {
      pQuery = pQuery.order('price', { ascending: false })
    } else if (sort === 'newest') {
      pQuery = pQuery.order('created_at', { ascending: false })
    }

    const pRes = await pQuery
    const products = (pRes.data ?? []) as Product[]
    if (pRes.error) return []

    const imgRes = await supabase
      .from('product_images')
      .select('*')
      .in('product_id', productIds)
      .order('sort_order', { ascending: true })

    const images = (imgRes.data ?? []) as ProductImage[]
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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const collection = await fetchCollection(slug)

  if (!collection) {
    return { title: 'Collection Not Found — SOLĒN' }
  }

  return {
    title: `${collection.name} — SOLĒN`,
    description: collection.description ?? undefined,
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: {
      title: collection.name,
      description: collection.description ?? undefined,
      images: collection.hero_image_url
        ? [{ url: collection.hero_image_url, alt: collection.name }]
        : [],
    },
  }
}

export default async function CollectionPage({ params, searchParams }: PageProps) {
  const [{ slug }, { sort }] = await Promise.all([params, searchParams])
  const collection = await fetchCollection(slug)

  if (!collection) {
    notFound()
  }

  const products = await fetchCollectionProducts(collection.id, sort)

  const sortOptions = [
    { label: 'Curated', value: '' },
    { label: 'Newest', value: 'newest' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
  ]

  return (
    <div className="bg-solen-off-white">
      {/* Collection Hero */}
      <div className="relative h-[38vh] min-h-[280px] w-full overflow-hidden bg-solen-black">
        {collection.hero_image_url && (
          <Image
            src={collection.hero_image_url}
            alt={collection.name}
            fill
            priority
            className="object-cover opacity-55"
          />
        )}
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <span className="mb-3 font-ui text-[11px] uppercase tracking-[0.24em] text-solen-stone">
            Collection
          </span>
          <h1 className="font-editorial text-4xl font-light text-solen-off-white sm:text-5xl md:text-6xl">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="mt-4 max-w-xl font-ui text-sm leading-relaxed text-solen-off-white/80">
              {collection.description}
            </p>
          )}
        </div>
      </div>

      {/* Products */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="mb-10 flex flex-col gap-4 border-b border-solen-stone/30 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Collections', href: '/collections' },
              { label: collection.name },
            ]}
          />

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-ui text-xs uppercase tracking-[0.16em] text-solen-grey">
              {products.length} {products.length === 1 ? 'Silhouette' : 'Silhouettes'}
            </span>
            <div className="flex items-center gap-3 border-l border-solen-stone/30 pl-4">
              {sortOptions.map((opt) => {
                const active = (sort ?? '') === opt.value
                const href = opt.value
                  ? `/collections/${collection.slug}?sort=${opt.value}`
                  : `/collections/${collection.slug}`
                return (
                  <Link
                    key={opt.value || 'curated'}
                    href={href}
                    className={`font-ui text-xs transition-colors ${
                      active
                        ? 'font-medium text-solen-black underline underline-offset-4'
                        : 'text-solen-grey hover:text-solen-black'
                    }`}
                  >
                    {opt.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="border border-solen-stone/25 bg-solen-white py-16 px-6 text-center">
            <p className="font-editorial text-2xl font-light text-solen-black">
              No products in this collection yet.
            </p>
            <Link
              href="/shop"
              className="mt-4 inline-block font-ui text-xs uppercase tracking-[0.16em] text-solen-black underline underline-offset-4"
            >
              Browse All Footwear
            </Link>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  )
}
