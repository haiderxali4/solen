'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { VariantSelector } from '@/components/store/variant-selector'
import { AddToCartButton } from '@/components/store/add-to-cart-button'
import { formatPrice } from '@/lib/utils/format'
import type { Product, ProductVariant } from '@/types'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']

interface ProductPurchasePanelProps {
  product: Product
  variants: ProductVariant[]
  images: ProductImage[]
  categoryName?: string | null
  collectionName?: string | null
  collectionSlug?: string | null
}

export function ProductPurchasePanel({
  product,
  variants,
  images,
  categoryName,
  collectionName,
  collectionSlug,
}: ProductPurchasePanelProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [validationError, setValidationError] = useState<string>('')

  const activePrice = selectedVariant?.price_override ?? product.price
  const hasDiscount =
    product.compare_at_price !== null && product.compare_at_price > activePrice
  const discountPercent = hasDiscount && product.compare_at_price
    ? Math.round(((product.compare_at_price - activePrice) / product.compare_at_price) * 100)
    : 0

  const totalVariantStock = variants.reduce(
    (sum, v) => (v.is_active ? sum + v.stock_quantity : sum),
    0
  )
  const effectiveStock = selectedVariant
    ? selectedVariant.stock_quantity
    : variants.length > 0
      ? totalVariantStock
      : product.stock_quantity

  const availabilityLabel =
    effectiveStock <= 0
      ? 'Out of Stock'
      : effectiveStock <= 5
        ? `Low Stock — ${effectiveStock} left`
        : 'In Stock'

  // Attach images to product so CartDrawer/CartPage can render thumbnail
  const productWithImages = React.useMemo(
    () => ({ ...product, images }) as Product,
    [product, images]
  )

  return (
    <div className="flex flex-col gap-6 lg:sticky lg:top-24">
      {/* 1. Category / Collection */}
      {(categoryName || collectionName) && (
        <div className="flex flex-wrap items-center gap-2 font-ui text-[11px] uppercase tracking-[0.2em] text-solen-grey">
          {collectionName && collectionSlug ? (
            <Link
              href={`/collections/${collectionSlug}`}
              className="hover:text-solen-black transition-colors"
            >
              {collectionName}
            </Link>
          ) : collectionName ? (
            <span>{collectionName}</span>
          ) : null}
          {collectionName && categoryName && <span aria-hidden="true">/</span>}
          {categoryName && <span>{categoryName}</span>}
        </div>
      )}

      {/* 2. Product Name */}
      <div>
        <h1 className="font-editorial text-4xl font-light leading-[1.1] tracking-tight text-solen-black sm:text-5xl">
          {product.name}
        </h1>

        {/* 3 & 4. Price + Original Price */}
        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <span className="font-ui text-lg font-medium tracking-wide text-solen-black">
            {formatPrice(activePrice)}
          </span>
          {hasDiscount && product.compare_at_price && (
            <>
              <span className="font-ui text-sm text-solen-grey line-through">
                {formatPrice(product.compare_at_price)}
              </span>
              {discountPercent > 0 && (
                <span className="font-ui text-[11px] uppercase tracking-[0.14em] text-solen-charcoal">
                  −{discountPercent}%
                </span>
              )}
            </>
          )}
        </div>

        {/* 5. Availability */}
        <p
          className={`mt-2 font-ui text-xs uppercase tracking-[0.14em] ${
            effectiveStock <= 0
              ? 'text-solen-grey'
              : effectiveStock <= 5
                ? 'text-solen-charcoal'
                : 'text-solen-grey'
          }`}
        >
          {availabilityLabel}
        </p>
      </div>

      {/* 6. Short Description */}
      {product.short_description && (
        <p className="font-ui text-sm leading-relaxed text-solen-charcoal max-w-md">
          {product.short_description}
        </p>
      )}

      {/* 7. Size / Color Selector */}
      {variants.length > 0 && (
        <div className="border-t border-solen-stone/30 pt-6">
          <VariantSelector
            variants={variants}
            onVariantChange={(variant) => {
              setSelectedVariant(variant)
              if (variant) setValidationError('')
            }}
          />
        </div>
      )}

      {/* Validation message */}
      {validationError && (
        <p className="font-ui text-xs text-red-700" role="alert">
          {validationError}
        </p>
      )}

      {/* 8. Add to Bag */}
      <div className="pt-1">
        <AddToCartButton
          product={productWithImages}
          selectedVariant={selectedVariant}
          requiresVariant={variants.length > 0}
          onValidationError={setValidationError}
          className="w-full"
        />
      </div>

      {/* 9. Product Information Accordions */}
      <div className="mt-2 border-t border-solen-stone/30 divide-y divide-solen-stone/30">
        {product.description && (
          <details className="group py-4" open>
            <summary className="flex cursor-pointer list-none items-center justify-between font-ui text-xs font-medium uppercase tracking-[0.18em] text-solen-black">
              <span>Description</span>
              <span className="text-solen-grey transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 font-ui text-sm leading-relaxed text-solen-charcoal">
              {product.description}
            </p>
          </details>
        )}

        {product.material && (
          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between font-ui text-xs font-medium uppercase tracking-[0.18em] text-solen-black">
              <span>Materials</span>
              <span className="text-solen-grey transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 font-ui text-sm leading-relaxed text-solen-charcoal">
              {product.material}
            </p>
          </details>
        )}

        <details className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between font-ui text-xs font-medium uppercase tracking-[0.18em] text-solen-black">
            <span>Fit &amp; Sizing</span>
            <span className="text-solen-grey transition-transform duration-200 group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 font-ui text-sm leading-relaxed text-solen-charcoal">
            Listed in standard sizing as shown above. If you are between sizes, we recommend selecting the nearest size up for comfort.
          </p>
        </details>

        {product.care_instructions && (
          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between font-ui text-xs font-medium uppercase tracking-[0.18em] text-solen-black">
              <span>Care Instructions</span>
              <span className="text-solen-grey transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 font-ui text-sm leading-relaxed text-solen-charcoal">
              {product.care_instructions}
            </p>
          </details>
        )}

        <details className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between font-ui text-xs font-medium uppercase tracking-[0.18em] text-solen-black">
            <span>Shipping &amp; Returns</span>
            <span className="text-solen-grey transition-transform duration-200 group-open:rotate-45">+</span>
          </summary>
          <div className="mt-3 space-y-2 font-ui text-sm leading-relaxed text-solen-charcoal">
            <p>
              Orders are dispatched with tracking. See full details on our{' '}
              <Link href="/shipping" className="underline underline-offset-4 hover:text-solen-black">
                Shipping
              </Link>{' '}
              and{' '}
              <Link href="/returns" className="underline underline-offset-4 hover:text-solen-black">
                Returns
              </Link>{' '}
              pages.
            </p>
          </div>
        </details>
      </div>
    </div>
  )
}
