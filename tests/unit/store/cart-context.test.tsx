import { describe, it, expect } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { cartReducer } from '@/lib/store/cart-context'
import type { CartState } from '@/lib/store/cart-context'
import type { CartItem } from '@/types/cart'
import type { Product, ProductVariant } from '@/types/cart'

// ─── Minimal fixture helpers ──────────────────────────────────────────────────

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-1',
    name: 'Test Shirt',
    slug: 'test-shirt',
    description: null,
    short_description: null,
    price: 2500,
    compare_at_price: null,
    cost_price: null,
    sku: null,
    category_id: null,
    is_active: true,
    is_featured: false,
    stock_quantity: 10,
    weight_grams: null,
    material: null,
    care_instructions: null,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

function makeVariant(overrides: Partial<ProductVariant> = {}): ProductVariant {
  return {
    id: 'var-1',
    product_id: 'prod-1',
    size: 'M',
    color: 'Black',
    sku: null,
    price_override: null,
    stock_quantity: 5,
    is_active: true,
    ...overrides,
  }
}

function makeCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: 'item-1',
    product_id: 'prod-1',
    variant_id: 'var-1',
    quantity: 1,
    product: makeProduct(),
    variant: makeVariant(),
    ...overrides,
  }
}

function emptyState(): CartState {
  return { items: [], sessionId: 'test-session' }
}

// ─── cartReducer tests ────────────────────────────────────────────────────────

describe('cartReducer', () => {
  it('ADD_ITEM adds a new item to an empty cart', () => {
    const item = makeCartItem()
    const next = cartReducer(emptyState(), { type: 'ADD_ITEM', payload: item })
    expect(next.items).toHaveLength(1)
    expect(next.items[0].id).toBe('item-1')
  })

  it('ADD_ITEM increments quantity when same product+variant already in cart', () => {
    const item = makeCartItem({ quantity: 1 })
    const stateWithItem: CartState = { ...emptyState(), items: [item] }
    const next = cartReducer(stateWithItem, {
      type: 'ADD_ITEM',
      payload: { ...item, id: 'item-2', quantity: 2 },
    })
    expect(next.items).toHaveLength(1)
    expect(next.items[0].quantity).toBe(3)
  })

  it('ADD_ITEM treats different variants as separate items', () => {
    const item1 = makeCartItem({ id: 'item-1', variant_id: 'var-1', variant: makeVariant({ id: 'var-1' }) })
    const item2 = makeCartItem({ id: 'item-2', variant_id: 'var-2', variant: makeVariant({ id: 'var-2', size: 'L' }) })
    const state: CartState = { ...emptyState(), items: [item1] }
    const next = cartReducer(state, { type: 'ADD_ITEM', payload: item2 })
    expect(next.items).toHaveLength(2)
  })

  it('REMOVE_ITEM removes the item with the matching id', () => {
    const item = makeCartItem()
    const state: CartState = { ...emptyState(), items: [item] }
    const next = cartReducer(state, { type: 'REMOVE_ITEM', payload: { cartItemId: 'item-1' } })
    expect(next.items).toHaveLength(0)
  })

  it('REMOVE_ITEM leaves other items untouched', () => {
    const item1 = makeCartItem({ id: 'item-1' })
    const item2 = makeCartItem({ id: 'item-2', variant_id: 'var-2' })
    const state: CartState = { ...emptyState(), items: [item1, item2] }
    const next = cartReducer(state, { type: 'REMOVE_ITEM', payload: { cartItemId: 'item-1' } })
    expect(next.items).toHaveLength(1)
    expect(next.items[0].id).toBe('item-2')
  })

  it('UPDATE_QUANTITY sets the quantity of a specific item', () => {
    const item = makeCartItem({ quantity: 1 })
    const state: CartState = { ...emptyState(), items: [item] }
    const next = cartReducer(state, {
      type: 'UPDATE_QUANTITY',
      payload: { cartItemId: 'item-1', quantity: 4 },
    })
    expect(next.items[0].quantity).toBe(4)
  })

  it('UPDATE_QUANTITY removes item when quantity is set to 0', () => {
    const item = makeCartItem({ quantity: 2 })
    const state: CartState = { ...emptyState(), items: [item] }
    const next = cartReducer(state, {
      type: 'UPDATE_QUANTITY',
      payload: { cartItemId: 'item-1', quantity: 0 },
    })
    expect(next.items).toHaveLength(0)
  })

  it('CLEAR_CART removes all items', () => {
    const state: CartState = {
      ...emptyState(),
      items: [makeCartItem({ id: 'a' }), makeCartItem({ id: 'b', variant_id: 'v2' })],
    }
    const next = cartReducer(state, { type: 'CLEAR_CART' })
    expect(next.items).toHaveLength(0)
  })

  it('SET_ITEMS replaces all items', () => {
    const original = makeCartItem({ id: 'old' })
    const replacement = makeCartItem({ id: 'new', quantity: 3 })
    const state: CartState = { ...emptyState(), items: [original] }
    const next = cartReducer(state, { type: 'SET_ITEMS', payload: [replacement] })
    expect(next.items).toHaveLength(1)
    expect(next.items[0].id).toBe('new')
    expect(next.items[0].quantity).toBe(3)
  })
})

// ─── useCart hook tests ───────────────────────────────────────────────────────

import { renderHook } from '@testing-library/react'
import { CartProvider, useCart } from '@/lib/store/cart-context'

describe('useCart hook', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <CartProvider>{children}</CartProvider>
  )

  it('starts with empty items', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    expect(result.current.items).toHaveLength(0)
    expect(result.current.itemCount).toBe(0)
    expect(result.current.subtotal).toBe(0)
  })

  it('addItem adds an item and updates itemCount', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    const item = makeCartItem()

    act(() => {
      result.current.addItem(item)
    })

    expect(result.current.items).toHaveLength(1)
    expect(result.current.itemCount).toBe(1)
  })

  it('removeItem removes the item', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    const item = makeCartItem()

    act(() => {
      result.current.addItem(item)
    })
    act(() => {
      result.current.removeItem('item-1')
    })

    expect(result.current.items).toHaveLength(0)
    expect(result.current.itemCount).toBe(0)
  })

  it('clearCart empties all items', () => {
    const { result } = renderHook(() => useCart(), { wrapper })

    act(() => {
      result.current.addItem(makeCartItem({ id: 'a' }))
      result.current.addItem(makeCartItem({ id: 'b', variant_id: 'var-2' }))
    })
    act(() => {
      result.current.clearCart()
    })

    expect(result.current.items).toHaveLength(0)
  })

  it('subtotal reflects price × quantity', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    const item = makeCartItem({ quantity: 3, product: makeProduct({ price: 1000 }) })

    act(() => {
      result.current.addItem(item)
    })

    expect(result.current.subtotal).toBe(3000)
  })
})
