'use client'

import React, { createContext, useContext, useReducer, useEffect } from 'react'
import type { CartItem } from '@/types/cart'

// ─── State & Actions ─────────────────────────────────────────────────────────

export interface CartState {
  items: CartItem[]
  sessionId: string
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { cartItemId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { cartItemId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_ITEMS'; payload: CartItem[] }

function getInitialSessionId(): string {
  if (typeof window === 'undefined') return ''
  const existing = localStorage.getItem('solen_session_id')
  if (existing) return existing
  const id = crypto.randomUUID()
  localStorage.setItem('solen_session_id', id)
  return id
}

function getInitialItems(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem('solen_cart')
    if (!raw) return []
    return JSON.parse(raw) as CartItem[]
  } catch {
    return []
  }
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const incoming = action.payload
      const maxStock = incoming.variant?.stock_quantity ?? incoming.product.stock_quantity
      const existing = state.items.findIndex(
        (i) =>
          i.product_id === incoming.product_id &&
          i.variant_id === incoming.variant_id
      )
      if (existing >= 0) {
        const updated = state.items.map((item, idx) => {
          if (idx !== existing) return item
          const nextQty = item.quantity + incoming.quantity
          return {
            ...item,
            quantity: maxStock > 0 ? Math.min(nextQty, maxStock) : nextQty,
          }
        })
        return { ...state, items: updated }
      }
      const clampedQty = maxStock > 0 ? Math.min(incoming.quantity, maxStock) : incoming.quantity
      return { ...state, items: [...state.items, { ...incoming, quantity: clampedQty }] }
    }

    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.payload.cartItemId),
      }
    }

    case 'UPDATE_QUANTITY': {
      const { cartItemId, quantity } = action.payload
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => i.id !== cartItemId),
        }
      }
      return {
        ...state,
        items: state.items.map((i) => {
          if (i.id !== cartItemId) return i
          const maxStock = i.variant?.stock_quantity ?? i.product.stock_quantity
          return {
            ...i,
            quantity: maxStock > 0 ? Math.min(quantity, maxStock) : quantity,
          }
        }),
      }
    }

    case 'CLEAR_CART':
      return { ...state, items: [] }

    case 'SET_ITEMS':
      return { ...state, items: action.payload }

    default:
      return state
  }
}

// ─── Computed helpers ─────────────────────────────────────────────────────────

function computeItemCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0)
}

function computeSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => {
    const price = i.variant?.price_override ?? i.product.price
    return sum + price * i.quantity
  }, 0)
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface CartContextValue {
  items: CartItem[]
  sessionId: string
  itemCount: number
  subtotal: number
  addItem: (item: CartItem) => void
  removeItem: (cartItemId: string) => void
  updateQuantity: (cartItemId: string, quantity: number) => void
  clearCart: () => void
  setItems: (items: CartItem[]) => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, () => ({
    items: getInitialItems(),
    sessionId: getInitialSessionId(),
  }))

  // Persist items to localStorage on every change
  useEffect(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem('solen_cart', JSON.stringify(state.items))
  }, [state.items])

  const value: CartContextValue = {
    items: state.items,
    sessionId: state.sessionId,
    itemCount: computeItemCount(state.items),
    subtotal: computeSubtotal(state.items),
    addItem: (item) => dispatch({ type: 'ADD_ITEM', payload: item }),
    removeItem: (cartItemId) =>
      dispatch({ type: 'REMOVE_ITEM', payload: { cartItemId } }),
    updateQuantity: (cartItemId, quantity) =>
      dispatch({ type: 'UPDATE_QUANTITY', payload: { cartItemId, quantity } }),
    clearCart: () => dispatch({ type: 'CLEAR_CART' }),
    setItems: (items) => dispatch({ type: 'SET_ITEMS', payload: items }),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}
