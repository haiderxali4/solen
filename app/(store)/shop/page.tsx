import React, { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProductCard } from '@/components/store/product-card'
import { ShopFilters } from '@/components/store/shop-filters'
import { getFallbackCatalog } from '@/lib/data/showcase-shoes'
import type { Product, Collection } from '@/types'
import type { Database } from '@/types/database'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Explore the complete THRIFTKICKS sneaker and streetwear footwear catalog.',
  alternates: { canonical: '/shop' },
}

type Category = Database['public']['Tables']['categories']['Row']
type ProductImage = Database['public']['Tables']['product_images']['Row']
type ProductWithImages = Product & {
  primary_image: ProductImage | null
  secondary_image: ProductImage | null
}

interface ShopPageProps {
  searchParams: Promise<{
    category?: string
    collection?: string
    sort?: string
    q?: string
    in_stock?: string
    page?: string
  }>
}

async function fetchCategories(): Promise<Category[]> {
  try {
    const supabase = await createClient()
    const res = await supabase.from('categories').select('*').order('sort_order', { ascending: true })
    if (res.error) return []
    return (res.data ?? []) as Category[]
  } catch {
    return []
  }
}

async function fetchCollections(): Promise<Collection[]> {
  try {
    const supabase = await createClient()
    const res = await supabase
      .from('collections')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    if (res.error) return []
    return (res.data ?? []) as Collection[]
  } catch {
    return []
  }
}

async function fetchProducts(opts: {
  categorySlug?: string
  collectionSlug?: string
  sort?: string
  q?: string
  inStock?: boolean
}): Promise<ProductWithImages[]> {
  try {
    const supabase = await createClient()

    let categoryId: string | undefined
    if (opts.categorySlug) {
      const { data: catData } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', opts.categorySlug)
        .maybeSingle()
      if (catData) {
        categoryId = (catData as { id: string }).id
      }
    }

    let collectionProductIds: string[] | undefined
    if (opts.collectionSlug) {
      const { data: colData } = await supabase
        .from('collections')
        .select('id')
        .eq('slug', opts.collectionSlug)
        .eq('is_active', true)
        .maybeSingle()
      if (colData) {
        const { data: cpData } = await supabase
          .from('collection_products')
          .select('product_id')
          .eq('collection_id', (colData as { id: string }).id)
        collectionProductIds = (cpData ?? []).map((r: { product_id: string }) => r.product_id)
        if (collectionProductIds.length === 0) return []
      } else {
        return []
      }
    }

    let query = supabase.from('products').select('*').eq('is_active', true)

    if (categoryId) query = query.eq('category_id', categoryId)
    if (collectionProductIds) query = query.in('id', collectionProductIds)
    if (opts.inStock) query = query.gt('stock_quantity', 0)

    if (opts.q && opts.q.trim()) {
      const escaped = opts.q.trim().replace(/[%_]/g, '')
      query = query.or(
        `name.ilike.%${escaped}%,short_description.ilike.%${escaped}%,description.ilike.%${escaped}%,material.ilike.%${escaped}%`
      )
    }

    if (opts.sort === 'featured') {
      query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false })
    } else if (opts.sort === 'price_asc') {
      query = query.order('price', { ascending: true })
    } else if (opts.sort === 'price_desc') {
      query = query.order('price', { ascending: false })
    } else if (opts.sort === 'name_asc') {
      query = query.order('name', { ascending: true })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const productsRes = await query.limit(48)
    const products = (productsRes.data ?? []) as Product[]
    if (productsRes.error || products.length === 0) return []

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

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const { category, collection, sort, q, in_stock } = params
  const inStock = in_stock === 'true'

  const [categories, collections, dbProducts] = await Promise.all([
    fetchCategories(),
    fetchCollections(),
    fetchProducts({
      categorySlug: category,
      collectionSlug: collection,
      sort,
      q,
      inStock,
    }),
  ])

  let products = dbProducts
  if (products.length === 0 && !category && !collection) {
    let fallback = getFallbackCatalog().map((e) => ({
      ...e.product,
      primary_image: e.images[0] ?? null,
      secondary_image: null,
    }))
    if (q && q.trim()) {
      const needle = q.trim().toLowerCase()
      fallback = fallback.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          (p.description ?? '').toLowerCase().includes(needle)
      )
    }
    if (inStock) {
      fallback = fallback.filter((p) => p.stock_quantity > 0)
    }
    if (sort === 'price_asc') fallback.sort((a, b) => a.price - b.price)
    else if (sort === 'price_desc') fallback.sort((a, b) => b.price - a.price)
    else if (sort === 'name_asc') fallback.sort((a, b) => a.name.localeCompare(b.name))
    products = fallback
  }

  const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]))

  return (
    <div className="bg-solen-off-white px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-2 border-b border-solen-stone/30 pb-6 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h1 className="font-editorial text-4xl font-light text-solen-black sm:text-5xl">
              {q ? `Search: "${q}"` : 'Footwear'}
            </h1>
          </div>
          <p className="font-ui text-xs uppercase tracking-[0.16em] text-solen-grey">
            {products.length} {products.length === 1 ? 'Silhouette' : 'Silhouettes'}
          </p>
        </div>

        <div className="flex flex-col gap-12 lg:flex-row">
          <Suspense fallback={null}>
            <ShopFilters
              categories={categories}
              collections={collections}
              currentCategory={category}
              currentCollection={collection}
              currentSort={sort}
              currentQuery={q ?? ''}
              currentInStock={inStock}
            />
          </Suspense>

          <div className="flex-1">
            {products.length === 0 ? (
              <div className="py-16 text-center border border-solen-stone/25 bg-solen-white px-6">
                <p className="font-editorial text-2xl font-light text-solen-black">
                  No footwear matches your current selection.
                </p>
                <p className="mt-2 font-ui text-sm text-solen-grey">
                  Try clearing your search or adjusting the active filters.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-block font-ui text-xs uppercase tracking-[0.16em] text-solen-black underline underline-offset-4 hover:text-solen-charcoal"
                >
                  View All Footwear
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-3 lg:gap-8">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    primaryImage={product.primary_image}
                    secondaryImage={product.secondary_image}
                    categoryName={
                      product.category_id ? categoryNameMap.get(product.category_id) ?? null : null
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
