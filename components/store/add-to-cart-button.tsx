'use client'

import * as React from 'react'
import { useCart } from '@/lib/store/cart-context'
import { Button } from '@/components/ui/button'
import type { CartItem, Product, ProductVariant } from '@/types/cart'

interface AddToCartButtonProps {
  product: Product
  selectedVariant: ProductVariant | null
  requiresVariant?: boolean
  onValidationError?: (message: string) => void
  className?: string
}

export function AddToCartButton({
  product,
  selectedVariant,
  requiresVariant = false,
  onValidationError,
  className,
}: AddToCartButtonProps) {
  const { items, addItem } = useCart()
  const [loading, setLoading] = React.useState(false)
  const [added, setAdded] = React.useState(false)

  const maxStock = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity
  const existingInCart = items.find(
    (i) => i.product_id === product.id && i.variant_id === (selectedVariant?.id ?? null)
  )
  const existingQty = existingInCart?.quantity ?? 0

  const outOfStock = selectedVariant
    ? selectedVariant.stock_quantity <= 0 || !selectedVariant.is_active
    : !requiresVariant && product.stock_quantity <= 0

  const atMaxStock = !outOfStock && existingQty >= maxStock && (!requiresVariant || Boolean(selectedVariant))

  async function handleAddToCart() {
    if (loading || added) return

    if (requiresVariant && !selectedVariant) {
      onValidationError?.('Please select a size and color before adding to your bag.')
      return
    }

    if (outOfStock) {
      onValidationError?.('This selection is currently out of stock.')
      return
    }

    if (existingQty + 1 > maxStock) {
      onValidationError?.(`Only ${maxStock} available in stock.`)
      return
    }

    onValidationError?.('')
    setLoading(true)

    const cartItem: CartItem = {
      id: crypto.randomUUID(),
      product_id: product.id,
      variant_id: selectedVariant?.id ?? null,
      quantity: 1,
      product,
      variant: selectedVariant,
    }

    await new Promise((r) => setTimeout(r, 200))
    addItem(cartItem)

    setLoading(false)
    setAdded(true)
    window.dispatchEvent(new Event('thriftkicks:open-cart'))
    setTimeout(() => setAdded(false), 1600)
  }

  if (outOfStock) {
    return (
      <Button variant="secondary" size="lg" disabled className={className}>
        Out of Stock
      </Button>
    )
  }

  if (atMaxStock) {
    return (
      <Button variant="secondary" size="lg" disabled className={className}>
        Maximum Stock in Bag
      </Button>
    )
  }

  return (
    <Button
      variant="primary"
      size="lg"
      onClick={handleAddToCart}
      disabled={loading || added}
      className={className}
      aria-label={loading ? 'Adding to bag…' : added ? 'Added to bag' : 'Add to Bag'}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          Adding…
        </span>
      ) : added ? (
        'Added to Bag'
      ) : (
        'Add to Bag'
      )}
    </Button>
  )
}
