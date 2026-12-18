import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice, truncate } from '@/lib/utils/format'
import type { Product } from '@/types'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']

interface ProductCardProps {
  product: Product
  primaryImage?: ProductImage | null
  secondaryImage?: ProductImage | null
  categoryName?: string | null
}

export function ProductCard({
  product,
  primaryImage,
  secondaryImage,
  categoryName,
}: ProductCardProps) {
  const imageUrl = primaryImage?.url ?? null
  const imageAlt = primaryImage?.alt_text ?? product.name
  const secondaryUrl = secondaryImage?.url ?? null

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
    >
      {/* Clean editorial image frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-solen-white border border-solen-stone/20">
        {imageUrl ? (
          <>
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              className={`object-contain p-5 transition-[opacity,transform] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                secondaryUrl ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
              }`}
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            />
            {secondaryUrl && (
              <Image
                src={secondaryUrl}
                alt={secondaryImage?.alt_text ?? `${product.name} alternate view`}
                fill
                className="object-contain p-5 opacity-0 transition-opacity duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              />
            )}
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 p-4 text-center text-solen-grey">
            <span className="font-ui text-xs font-semibold uppercase tracking-[0.22em] text-solen-charcoal">
              THRIFTKICKS
            </span>
          </div>
        )}
      </div>

      {/* Product metadata */}
      <div className="pt-4 pb-2">
        {categoryName && (
          <p className="mb-1 font-ui text-[10px] uppercase tracking-[0.18em] text-solen-grey">
            {categoryName}
          </p>
        )}

        <h3 className="font-editorial text-lg font-normal leading-snug text-solen-black group-hover:text-solen-charcoal transition-colors">
          {truncate(product.name, 60)}
        </h3>

        <div className="mt-1.5 flex items-baseline gap-2.5">
          <span className="font-ui text-sm font-medium text-solen-black">
            {formatPrice(product.price)}
          </span>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="font-ui text-xs text-solen-grey line-through">
              {formatPrice(product.compare_at_price)}
            </span>
          )}
        </div>

        <span className="mt-2.5 inline-block font-ui text-[11px] uppercase tracking-[0.16em] text-solen-charcoal underline-offset-4 group-hover:underline">
          View Product
        </span>
      </div>
    </Link>
  )
}
