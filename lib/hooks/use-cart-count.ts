'use client'

import { useCart } from '@/lib/store/cart-context'

export function useCartCount(): number {
  const { itemCount } = useCart()
  return itemCount
}
