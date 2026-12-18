import type { Database, Json } from './database'

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentMethod = 'cod' | 'safepay'

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  variant_id: string | null
  product_name: string
  product_sku: string
  size: string | null
  quantity: number
  unit_price: number
  total_price: number
}

export interface Order {
  id: string
  order_number: string
  user_id: string | null
  status: OrderStatus
  payment_status: 'unpaid' | 'paid' | 'refunded' | 'failed'
  payment_method: PaymentMethod
  subtotal: number
  shipping_cost: number
  tax: number
  discount: number
  total: number
  currency: string
  shipping_address: Json | Record<string, any>
  notes: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export type OrderRow = Database['public']['Tables']['orders']['Row']
export type OrderItemRow = Database['public']['Tables']['order_items']['Row']
