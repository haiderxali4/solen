import type { Database } from './database'

export type Product = Database['public']['Tables']['products']['Row']
export type ProductVariant = Database['public']['Tables']['product_variants']['Row']

export interface CartItem {
  id: string
  product_id: string
  variant_id: string | null
  quantity: number
  product: Product
  variant: ProductVariant | null
}

export interface CartState {
  items: CartItem[]
  subtotal: number
  itemCount: number
}

export type CartItemInsert = Database['public']['Tables']['cart_items']['Insert']
