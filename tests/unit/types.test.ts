import { describe, it, expect } from 'vitest'
import type {
  Database,
  Product,
  ProductVariant,
  Collection,
  Profile,
  CartItem,
  CartState,
  CartItemInsert,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentIntent,
  SafepayCheckoutSession,
  PaymentResult,
} from '@/types/index'

describe('Type exports from types/index', () => {
  it('Database type has public.Tables', () => {
    // Structural check: a value that satisfies the shape compiles and can be used
    const tableNames: Array<keyof Database['public']['Tables']> = [
      'profiles',
      'products',
      'product_images',
      'product_variants',
      'collections',
      'collection_products',
      'categories',
      'cart_items',
      'orders',
      'order_items',
      'addresses',
      'reviews',
    ]
    expect(tableNames).toHaveLength(12)
  })

  it('CartItem interface matches expected shape', () => {
    const item: CartItem = {
      id: '123',
      product_id: 'prod-1',
      variant_id: null,
      quantity: 2,
      product: {
        id: 'prod-1',
        name: 'Test Shoe',
        slug: 'test-shoe',
        description: null,
        short_description: null,
        price: 10000,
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
      },
      variant: null,
    }
    expect(item.quantity).toBe(2)
    expect(item.product.price).toBe(10000)
  })

  it('CartState has items, subtotal, and itemCount', () => {
    const state: CartState = { items: [], subtotal: 0, itemCount: 0 }
    expect(state.items).toEqual([])
    expect(state.subtotal).toBe(0)
    expect(state.itemCount).toBe(0)
  })

  it('CartItemInsert is compatible with cart_items Insert shape', () => {
    const insert: CartItemInsert = {
      product_id: 'prod-1',
      quantity: 1,
    }
    expect(insert.product_id).toBe('prod-1')
  })

  it('Order interface accepts valid order_status values', () => {
    const statuses: OrderStatus[] = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ]
    expect(statuses).toHaveLength(6)
  })

  it('PaymentMethod accepts cod and safepay', () => {
    const methods: PaymentMethod[] = ['cod', 'safepay']
    expect(methods).toHaveLength(2)
  })

  it('PaymentIntent has required fields', () => {
    const intent: PaymentIntent = {
      id: 'pi_123',
      amount: 25000,
      currency: 'PKR',
      status: 'created',
      metadata: { orderId: 'order-1' },
    }
    expect(intent.currency).toBe('PKR')
  })

  it('SafepayCheckoutSession has required fields', () => {
    const session: SafepayCheckoutSession = {
      token: 'tok_abc',
      redirectUrl: 'https://sandbox.safepay.pk/pay',
      amount: 32500,
      orderId: 'order-99',
    }
    expect(session.token).toBe('tok_abc')
  })

  it('PaymentResult success shape', () => {
    const result: PaymentResult = { success: true, transactionId: 'txn_1' }
    expect(result.success).toBe(true)
  })

  it('PaymentResult failure shape', () => {
    const result: PaymentResult = { success: false, error: 'Card declined' }
    expect(result.success).toBe(false)
    expect(result.error).toBe('Card declined')
  })

  it('Profile convenience alias matches profiles Row', () => {
    const profile: Profile = {
      id: 'user-1',
      full_name: 'Ahmed Khan',
      email: 'ahmed@example.com',
      phone: null,
      role: 'customer',
      avatar_url: null,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }
    expect(profile.role).toBe('customer')
  })

  it('Collection convenience alias matches collections Row', () => {
    const col: Collection = {
      id: 'col-1',
      name: 'Artisan Series',
      slug: 'artisan-series',
      description: null,
      hero_image_url: null,
      is_active: true,
      sort_order: 1,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }
    expect(col.slug).toBe('artisan-series')
  })

  it('Product convenience alias matches products Row', () => {
    const product: Product = {
      id: 'prod-1',
      name: 'Karachi Oxford',
      slug: 'karachi-oxford',
      description: null,
      short_description: null,
      price: 32500,
      compare_at_price: null,
      cost_price: null,
      sku: 'SOL-001',
      category_id: null,
      is_active: true,
      is_featured: true,
      stock_quantity: 10,
      weight_grams: 820,
      material: 'Full-grain calf leather',
      care_instructions: null,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }
    expect(product.price).toBe(32500)
  })

  it('ProductVariant convenience alias matches product_variants Row', () => {
    const variant: ProductVariant = {
      id: 'var-1',
      product_id: 'prod-1',
      size: 'UK 9',
      color: 'Black',
      sku: 'SOL-001-BLK-9',
      price_override: null,
      stock_quantity: 5,
      is_active: true,
    }
    expect(variant.size).toBe('UK 9')
  })
})
