import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { truncate } from '@/lib/utils/format'
import type { Collection } from '@/types'

async function fetchFeaturedCollections(): Promise<Collection[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .limit(3)

    if (error) return []
    return data ?? []
  } catch {
    return []
  }
}

export async function FeaturedCollections() {
  const collections = await fetchFeaturedCollections()

  if (collections.length === 0) {
    return null
  }

  return (
    <section className="bg-solen-off-white py-20 lg:py-24 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex items-baseline justify-between border-b border-solen-stone/30 pb-5">
          <h2 className="font-editorial text-3xl font-light text-solen-black sm:text-4xl">
            Collections
          </h2>
          <Link
            href="/collections"
            className="font-ui text-xs uppercase tracking-[0.16em] text-solen-charcoal hover:text-solen-black underline-offset-4 hover:underline"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {collections.map((collection, idx) => {
            const isLead = idx === 0 && collections.length === 3
            return (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className={`group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black ${
                  isLead ? 'md:col-span-6' : 'md:col-span-3'
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-solen-white border border-solen-stone/20 ${
                    isLead ? 'aspect-[4/3] md:aspect-[4/5]' : 'aspect-[4/5]'
                  }`}
                >
                  {collection.hero_image_url ? (
                    <Image
                      src={collection.hero_image_url}
                      alt={collection.name}
                      fill
                      className="object-cover transition-transform duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      sizes={isLead ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 100vw, 25vw'}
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
                  <h3 className="font-editorial text-2xl font-light text-solen-black group-hover:text-solen-charcoal transition-colors">
                    {collection.name}
                  </h3>
                  {collection.description && (
                    <p className="mt-1.5 font-ui text-sm text-solen-grey leading-relaxed">
                      {truncate(collection.description, 90)}
                    </p>
                  )}
                  <span className="mt-3 inline-block font-ui text-[11px] uppercase tracking-[0.16em] text-solen-charcoal underline-offset-4 group-hover:underline">
                    Explore Collection
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
