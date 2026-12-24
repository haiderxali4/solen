import React from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProductImageGallery } from '@/components/store/product-image-gallery'
import { ProductPurchasePanel } from '@/components/store/product-purchase-panel'
import { ProductCard } from '@/components/store/product-card'
import { Breadcrumb } from '@/components/store/breadcrumb'
import { getFallbackCatalog, getFallbackProductBySlug } from '@/lib/data/showcase-shoes'
import type { Product, ProductVariant } from '@/types'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']

interface PageProps {
  params: Promise<{ slug: string }>
}

async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single()

    if (error) return null
    return data
  } catch {
    return null
  }
}

async function fetchProductImages(productId: string): Promise<ProductImage[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('product_images')
      .select('*')
      .eq('product_id', productId)
      .order('sort_order', { ascending: true })
    if (error) return []
    return data ?? []
  } catch {
    return []
  }
}

async function fetchProductVariants(productId: string): Promise<ProductVariant[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', productId)
      .eq('is_active', true)
    if (error) return []
    return data ?? []
  } catch {
    return []
  }
}

async function fetchProductContext(product: Product) {
  try {
    const supabase = await createClient()

    const [catRes, cpRes] = await Promise.all([
      product.category_id
        ? supabase.from('categories').select('name, slug').eq('id', product.category_id).maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from('collection_products')
        .select('collection_id')
        .eq('product_id', product.id)
        .limit(1)
        .maybeSingle(),
    ])

    let collection: { name: string; slug: string } | null = null
    const collectionId = (cpRes.data as { collection_id?: string } | null)?.collection_id
    if (collectionId) {
      const colRes = await supabase
        .from('collections')
        .select('name, slug')
        .eq('id', collectionId)
        .eq('is_active', true)
        .maybeSingle()
      collection = (colRes.data as { name: string; slug: string } | null) ?? null
    }

    return {
      categoryName: (catRes.data as { name?: string } | null)?.name ?? null,
      collectionName: collection?.name ?? null,
      collectionSlug: collection?.slug ?? null,
    }
  } catch {
    return { categoryName: null, collectionName: null, collectionSlug: null }
  }
}

async function fetchRelatedProducts(
  product: Product
): Promise<Array<Product & { primary_image: ProductImage | null; secondary_image: ProductImage | null }>> {
  try {
    const supabase = await createClient()
    let query = supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .neq('id', product.id)

    if (product.category_id) {
      query = query.eq('category_id', product.category_id)
    }

    const { data } = await query.limit(4)
    let related = (data ?? []) as Product[]

    if (related.length === 0 && product.category_id) {
      const fallback = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .neq('id', product.id)
        .limit(4)
      related = (fallback.data ?? []) as Product[]
    }

    if (related.length === 0) return []

    const ids = related.map((p) => p.id)
    const { data: imgsData } = await supabase
      .from('product_images')
      .select('*')
      .in('product_id', ids)
      .order('sort_order', { ascending: true })

    const imgs = (imgsData ?? []) as ProductImage[]
    const imgMap = new Map<string, ProductImage[]>()
    for (const img of imgs) {
      const list = imgMap.get(img.product_id) ?? []
      list.push(img)
      imgMap.set(img.product_id, list)
    }

    return related.map((p) => {
      const pImgs = imgMap.get(p.id) ?? []
      const primary = pImgs.find((i) => i.is_primary) ?? pImgs[0] ?? null
      const secondary = pImgs.find((i) => i.id !== primary?.id) ?? null
      return { ...p, primary_image: primary, secondary_image: secondary }
    })
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const dbProduct = await fetchProduct(slug)
  const fallback = !dbProduct ? getFallbackProductBySlug(slug) : null
  const product = dbProduct ?? fallback?.product ?? null

  if (!product) {
    return { title: 'Product Not Found' }
  }

  const images = dbProduct ? await fetchProductImages(product.id) : (fallback?.images ?? [])
  const primary = images.find((img) => img.is_primary) ?? images[0]

  return {
    title: product.name,
    description: product.short_description ?? product.description ?? undefined,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: product.name,
      description: product.short_description ?? product.description ?? undefined,
      images: primary ? [{ url: primary.url, alt: primary.alt_text ?? product.name }] : [],
    },
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params
  const dbProduct = await fetchProduct(slug)
  const fallback = !dbProduct ? getFallbackProductBySlug(slug) : null
  const product = dbProduct ?? fallback?.product ?? null

  if (!product) {
    notFound()
  }

  const [images, variants, context, relatedProducts] = dbProduct
    ? await Promise.all([
        fetchProductImages(product.id),
        fetchProductVariants(product.id),
        fetchProductContext(product),
        fetchRelatedProducts(product),
      ])
    : [
        fallback!.images,
        fallback!.variants,
        { categoryName: null, collectionName: fallback!.collectionName, collectionSlug: null },
        getFallbackCatalog()
          .filter((e) => e.product.slug !== slug)
          .slice(0, 4)
          .map((e) => ({
            ...e.product,
            primary_image: e.images[0] ?? null,
            secondary_image: null,
          })),
      ]

  const inStock =
    variants.length > 0
      ? variants.some((v) => v.is_active && v.stock_quantity > 0)
      : product.stock_quantity > 0

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.short_description ?? product.description ?? undefined,
    sku: product.sku ?? undefined,
    image: images.map((i) => i.url),
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'PKR',
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  }

  return (
    <div className="bg-solen-off-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-14">
        <Breadcrumb
          className="mb-8 lg:mb-10"
          items={[
            { label: 'Home', href: '/' },
            { label: 'Shop', href: '/shop' },
            { label: product.name },
          ]}
        />

        {/* Editorial Product Composition: ~58% Gallery / ~42% Info Panel */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16 items-start">
          <div className="lg:col-span-7">
            <ProductImageGallery images={images} productName={product.name} />
          </div>

          <div className="lg:col-span-5">
            <ProductPurchasePanel
              product={product}
              variants={variants}
              images={images}
              categoryName={context.categoryName}
              collectionName={context.collectionName}
              collectionSlug={context.collectionSlug}
            />
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section
            className="mt-24 border-t border-solen-stone/30 pt-16"
            aria-labelledby="related-products-heading"
          >
            <div className="mb-10 flex items-baseline justify-between">
              <h2
                id="related-products-heading"
                className="font-editorial text-3xl font-light text-solen-black"
              >
                You May Also Consider
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.id}
                  product={related}
                  primaryImage={related.primary_image}
                  secondaryImage={related.secondary_image}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
