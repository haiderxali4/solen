'use client'

import * as React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/lib/store/cart-context'
import { Button } from '@/components/ui/button'

export default function CartPage() {
  const { items: rawItems, subtotal, removeItem, updateQuantity } = useCart()
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const items = mounted ? rawItems : []

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 px-4 py-24 text-center sm:px-6 lg:px-8">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="text-solen-grey">
          <path d="M6 6h8l5.4 28h30l4.6-18H18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26" cy="54" r="4" fill="currentColor" />
          <circle cx="46" cy="54" r="4" fill="currentColor" />
        </svg>
        <h1 className="font-editorial text-3xl text-solen-black">Your cart is empty</h1>
        <p className="font-ui text-solen-grey">Looks like you haven&apos;t added anything yet.</p>
        <Button variant="primary" size="lg" asChild>
          <Link href="/shop">Continue Shopping</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-editorial text-3xl text-solen-black">Shopping Cart</h1>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
        {/* Cart items — takes 2 columns */}
        <div className="lg:col-span-2">
          <table className="w-full">
            <thead>
              <tr className="border-b border-solen-stone/30">
                <th className="pb-3 text-left font-ui text-xs uppercase tracking-wider text-solen-grey">
                  Product
                </th>
                <th className="pb-3 text-center font-ui text-xs uppercase tracking-wider text-solen-grey">
                  Qty
                </th>
                <th className="pb-3 text-right font-ui text-xs uppercase tracking-wider text-solen-grey">
                  Price
                </th>
                <th className="pb-3 text-right font-ui text-xs uppercase tracking-wider text-solen-grey">
                  Total
                </th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-solen-stone/20">
              {items.map((item) => {
                const price = item.variant?.price_override ?? item.product.price
                const variantLabel = [item.variant?.size, item.variant?.color]
                  .filter(Boolean)
                  .join(' / ')

                return (
                  <tr key={item.id} className="py-4">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-4">
                        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden bg-solen-white border border-solen-stone/20">
                          {(item.product as unknown as { images?: Array<{ url: string }> }).images?.[0]?.url ? (
                            <Image
                              src={(item.product as unknown as { images?: Array<{ url: string }> }).images![0].url}
                              alt={item.product.name}
                              fill
                              className="object-contain p-2"
                              sizes="80px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-ui text-[10px] font-semibold tracking-[0.16em] text-solen-grey">
                              THRIFTKICKS
                            </div>
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/product/${item.product.slug}`}
                            className="font-editorial text-lg font-normal text-solen-black hover:underline underline-offset-2"
                          >
                            {item.product.name}
                          </Link>
                          {variantLabel && (
                            <p className="font-ui text-xs text-solen-grey">{variantLabel}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-4 text-center">
                      <div className="inline-flex items-center gap-1 rounded border border-solen-stone/40">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="flex h-8 w-8 items-center justify-center text-solen-black hover:bg-solen-stone/20 transition-colors"
                        >
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                          </svg>
                        </button>
                        <span className="w-6 text-center font-ui text-sm tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="flex h-8 w-8 items-center justify-center text-solen-black hover:bg-solen-stone/20 transition-colors"
                        >
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                          </svg>
                        </button>
                      </div>
                    </td>

                    <td className="py-4 text-right font-ui text-sm text-solen-black tabular-nums">
                      PKR {price.toLocaleString()}
                    </td>

                    <td className="py-4 text-right font-ui text-sm font-medium text-solen-black tabular-nums">
                      PKR {(price * item.quantity).toLocaleString()}
                    </td>

                    <td className="py-4 pl-4 text-right">
                      <button
                        type="button"
                        aria-label={`Remove ${item.product.name}`}
                        onClick={() => removeItem(item.id)}
                        className="text-solen-grey hover:text-red-500 transition-colors"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="mt-6">
            <Link
              href="/shop"
              className="font-ui text-sm text-solen-grey underline underline-offset-4 hover:text-solen-black transition-colors"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order summary */}
        <div>
          <div className="rounded-lg border border-solen-stone/30 bg-white p-6 shadow-sm">
            <h2 className="mb-6 font-editorial text-xl text-solen-black">Order Summary</h2>

            <div className="space-y-3">
              <div className="flex justify-between font-ui text-sm">
                <span className="text-solen-grey">Subtotal</span>
                <span className="text-solen-black tabular-nums">PKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-ui text-sm">
                <span className="text-solen-grey">Estimated Shipping</span>
                <span className="text-solen-black">Free</span>
              </div>
              <div className="border-t border-solen-stone/30 pt-3">
                <div className="flex justify-between font-ui text-base font-medium">
                  <span className="text-solen-black">Total</span>
                  <span className="text-solen-black tabular-nums">PKR {subtotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <Button variant="primary" size="lg" asChild className="mt-6 w-full">
              <Link href="/checkout">Proceed to Checkout</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
