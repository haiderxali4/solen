'use client'

import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/lib/store/cart-context'
import { formatPrice } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'

interface CartDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const { items, itemCount, subtotal, removeItem, updateQuantity } = useCart()

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-solen-black/40 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            'fixed right-0 top-0 z-50 h-full w-full max-w-md bg-solen-off-white shadow-2xl',
            'flex flex-col border-l border-solen-stone/30',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
            'duration-300'
          )}
          aria-describedby={undefined}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-solen-stone/30 px-6 py-5">
            <Dialog.Title className="font-editorial text-2xl font-light text-solen-black">
              Shopping Bag{' '}
              {itemCount > 0 && (
                <span className="font-ui text-xs uppercase tracking-[0.16em] text-solen-grey ml-1">
                  ({itemCount})
                </span>
              )}
            </Dialog.Title>
            <Dialog.Close
              className="rounded p-1.5 text-solen-charcoal hover:text-solen-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black"
              aria-label="Close shopping bag"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </Dialog.Close>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
                <p className="font-editorial text-2xl font-light text-solen-black">
                  Your bag is empty
                </p>
                <p className="font-ui text-sm text-solen-grey">
                  Explore our latest silhouettes to begin.
                </p>
                <Dialog.Close asChild>
                  <Link
                    href="/shop"
                    className="mt-2 font-ui text-xs uppercase tracking-[0.16em] text-solen-black underline underline-offset-4 hover:text-solen-charcoal"
                  >
                    Continue Shopping
                  </Link>
                </Dialog.Close>
              </div>
            ) : (
              <ul className="divide-y divide-solen-stone/25">
                {items.map((item) => {
                  const price = item.variant?.price_override ?? item.product.price
                  const maxStock = item.variant?.stock_quantity ?? item.product.stock_quantity
                  const variantLabel = [item.variant?.size, item.variant?.color]
                    .filter(Boolean)
                    .join(' / ')
                  const imageUrl = (
                    item.product as unknown as { images?: Array<{ url: string }> }
                  ).images?.[0]?.url

                  return (
                    <li key={item.id} className="flex gap-4 py-5 first:pt-0">
                      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden bg-solen-white border border-solen-stone/20">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={item.product.name}
                            fill
                            className="object-contain p-2"
                            sizes="80px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-editorial text-xs text-solen-grey">
                            SOLĒN
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <Dialog.Close asChild>
                            <Link
                              href={`/product/${item.product.slug}`}
                              className="font-editorial text-lg font-normal leading-snug text-solen-black hover:underline underline-offset-2 line-clamp-2"
                            >
                              {item.product.name}
                            </Link>
                          </Dialog.Close>
                          <button
                            type="button"
                            aria-label={`Remove ${item.product.name}`}
                            onClick={() => removeItem(item.id)}
                            className="p-1 text-solen-grey hover:text-solen-black transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                              <path d="M10.5 3.5L3.5 10.5M3.5 3.5l7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>

                        {variantLabel && (
                          <p className="font-ui text-xs text-solen-grey">{variantLabel}</p>
                        )}

                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center border border-solen-stone/50 bg-solen-white">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="flex h-7 w-7 items-center justify-center text-solen-black hover:bg-solen-off-white transition-colors"
                            >
                              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                <path d="M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                              </svg>
                            </button>
                            <span className="font-ui text-xs w-6 text-center tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={maxStock > 0 && item.quantity >= maxStock}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="flex h-7 w-7 items-center justify-center text-solen-black hover:bg-solen-off-white transition-colors disabled:opacity-35"
                            >
                              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                              </svg>
                            </button>
                          </div>

                          <span className="font-ui text-sm font-medium text-solen-black tabular-nums">
                            {formatPrice(price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="border-t border-solen-stone/30 bg-solen-off-white px-6 py-6 space-y-4">
              <div className="flex items-center justify-between font-ui text-sm">
                <span className="uppercase tracking-[0.14em] text-xs text-solen-grey">Subtotal</span>
                <span className="font-medium text-solen-black tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                <Dialog.Close asChild>
                  <Link
                    href="/checkout"
                    className="flex h-11 items-center justify-center rounded-[2px] bg-solen-black font-ui text-xs font-medium uppercase tracking-[0.16em] text-solen-off-white hover:bg-solen-charcoal transition-colors"
                  >
                    Proceed to Checkout
                  </Link>
                </Dialog.Close>
                <Dialog.Close asChild>
                  <Link
                    href="/cart"
                    className="flex h-10 items-center justify-center rounded-[2px] border border-solen-black bg-transparent font-ui text-xs font-medium uppercase tracking-[0.16em] text-solen-black hover:bg-solen-black hover:text-solen-off-white transition-colors"
                  >
                    View Bag
                  </Link>
                </Dialog.Close>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
