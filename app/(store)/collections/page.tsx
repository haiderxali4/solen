import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { truncate } from '@/lib/utils/format'
import type { Collection } from '@/types'

export const metadata: Metadata = {
  title: 'Collections',
  description: 'Curated THRIFTKICKS sneaker and streetwear footwear collections.',
  alternates: { canonical: '/collections' },
}

async function fetchCollections(): Promise<Collection[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    if (error) return []
    return data ?? []
  } catch {
    return []
  }
}

export default async function CollectionsPage() {
  const collections = await fetchCollections()

  return (
    <div className="bg-solen-off-white px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 border-b border-solen-stone/30 pb-6">
          <h1 className="font-editorial text-4xl font-light text-solen-black sm:text-5xl">
            Collections
          </h1>
          <p className="mt-3 max-w-xl font-ui text-sm text-solen-charcoal">
            Seasonal edits and permanent silhouettes organized by form and purpose.
          </p>
        </div>

        {collections.length === 0 ? (
          <div className="border border-solen-stone/25 bg-solen-white py-16 px-6 text-center">
            <p className="font-editorial text-2xl font-light text-solen-black">
              No collections available yet.
            </p>
            <Link
              href="/shop"
              className="mt-4 inline-block font-ui text-xs uppercase tracking-[0.16em] text-solen-black underline underline-offset-4"
            >
              Browse Footwear
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-solen-white border border-solen-stone/20">
                  {collection.hero_image_url ? (
                    <Image
                      src={collection.hero_image_url}
                      alt={collection.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-solen-charcoal">
                      <span className="font-editorial text-2xl font-light tracking-widest text-solen-off-white">
                        {collection.name}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  <h2 className="font-editorial text-2xl font-light text-solen-black group-hover:text-solen-charcoal transition-colors">
                    {collection.name}
                  </h2>
                  {collection.description && (
                    <p className="mt-1.5 font-ui text-sm leading-relaxed text-solen-grey">
                      {truncate(collection.description, 100)}
                    </p>
                  )}
                  <span className="mt-3 inline-block font-ui text-[11px] uppercase tracking-[0.16em] text-solen-charcoal underline-offset-4 group-hover:underline">
                    View Collection
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
