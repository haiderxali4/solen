import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createPaymentSession } from '@/lib/payments'
import { emailService } from '@/lib/email'
import { z } from 'zod'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = any

const orderItemSchema = z.object({
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().nullable(),
  quantity: z.number().int().positive(),
})

const addressSchema = z.object({
  full_name: z.string().min(1),
  phone: z.string().min(1),
  address_line_1: z.string().min(1),
  address_line_2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  postal_code: z.string().min(1),
  country: z.string().min(1),
})

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  shipping_address: addressSchema,
  billing_address: addressSchema.nullable().optional(),
  email: z.string().email(),
  full_name: z.string().min(1),
  phone: z.string().min(1),
  payment_method: z.enum(['cod', 'safepay']),
  session_id: z.string().optional(),
  discount_code: z.string().optional(),
})

export async function GET(request: NextRequest) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Check for guest lookup
  const { searchParams } = new URL(request.url)
  const orderNumber = searchParams.get('order_number')
  const email = searchParams.get('email')

  if (orderNumber && email) {
    // Guest order lookup
    const { data: order, error } = await supabase
      .from('orders')
      .select(
        `
        *,
        order_items (*)
      `
      )
      .eq('order_number', orderNumber)
      .eq('email', email)
      .single()

    if (error) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    return NextResponse.json({ order })
  }

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  // Fetch user orders
  const { data: orders, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (*)
    `
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ orders })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createOrderSchema.parse(body)

    const supabase: AnyClient = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Step 1: Validate stock availability (per-size variant when provided, otherwise product)
    for (const item of validatedData.items) {
      const { data: product, error } = await supabase
        .from('products')
        .select('id, name, price, sale_price, stock_quantity, is_active')
        .eq('id', item.product_id)
        .single()

      if (error || !product || !product.is_active) {
        return NextResponse.json(
          { error: `Product not available: ${item.product_id}` },
          { status: 404 }
        )
      }

      if (item.variant_id) {
        const { data: variant, error: vErr } = await supabase
          .from('product_variants')
          .select('id, size, stock_quantity, is_active')
          .eq('id', item.variant_id)
          .eq('product_id', item.product_id)
          .single()

        if (vErr || !variant || !variant.is_active) {
          return NextResponse.json(
            { error: `Selected size for ${product.name} is no longer available` },
            { status: 400 }
          )
        }
        if (variant.stock_quantity < item.quantity) {
          return NextResponse.json(
            { error: `Insufficient stock for ${product.name} (Size ${variant.size || ''})` },
            { status: 400 }
          )
        }
      } else if (product.stock_quantity < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}` },
          { status: 400 }
        )
      }
    }

    // Step 2: Fetch products with prices (server-side pricing)
    const productsData = await Promise.all(
      validatedData.items.map(async (item) => {
        const { data: product } = await supabase
          .from('products')
          .select('id, name, sku, price, sale_price')
          .eq('id', item.product_id)
          .single()

        let variantInfo = { size: null as string | null, sku: null as string | null }
        let unitPrice = Number(product.sale_price ?? product.price)

        if (item.variant_id) {
          const { data: variant } = await supabase
            .from('product_variants')
            .select('size, sku, price_override')
            .eq('id', item.variant_id)
            .single()
          variantInfo = {
            size: variant?.size || null,
            sku: variant?.sku || null,
          }
          if (variant?.price_override != null) {
            unitPrice = Number(variant.price_override)
          }
        }

        return {
          product_id: item.product_id,
          variant_id: item.variant_id,
          product_name: product.name,
          product_sku: variantInfo.sku || product.sku,
          size: variantInfo.size,
          quantity: item.quantity,
          unit_price: unitPrice,
          total_price: unitPrice * item.quantity,
        }
      })
    )

    const subtotal = productsData.reduce((sum, item) => sum + item.total_price, 0)
    const shipping_cost = 0
    const tax = 0
    let discount = 0
    let appliedPromo: { id: string; code: string; usage_count: number } | null = null

    if (validatedData.discount_code?.trim()) {
      const code = validatedData.discount_code.trim().toUpperCase()
      const { data: promo } = await supabase
        .from('promotions')
        .select('*')
        .eq('code', code)
        .eq('is_active', true)
        .maybeSingle()

      const now = new Date()
      if (
        promo &&
        (!promo.starts_at || new Date(promo.starts_at) <= now) &&
        (!promo.expires_at || new Date(promo.expires_at) >= now) &&
        (!promo.usage_limit || promo.usage_count < promo.usage_limit) &&
        subtotal >= Number(promo.min_order_amount || 0)
      ) {
        discount =
          promo.discount_type === 'percentage'
            ? Math.min(subtotal, Math.round((subtotal * Number(promo.discount_value)) / 100))
            : Math.min(subtotal, Number(promo.discount_value))
        appliedPromo = { id: promo.id, code: promo.code, usage_count: promo.usage_count }
      }
    }

    const total = Math.max(0, subtotal + shipping_cost + tax - discount)
    const currency = 'PKR'

    // Step 3: Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`

    // Step 4: Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user?.id || null,
        status: 'pending',
        payment_status: 'unpaid',
        payment_method: validatedData.payment_method,
        subtotal,
        shipping_cost,
        tax,
        discount,
        total,
        currency,
        shipping_address: validatedData.shipping_address,
      })
      .select()
      .single()

    if (orderError) {
      console.error('Order creation error:', orderError)
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      )
    }

    // Step 5: Insert order items
    const orderItemsToInsert = productsData.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      product_name: item.product_name,
      product_sku: item.product_sku,
      size: item.size,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.total_price,
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsToInsert)

    if (itemsError) {
      console.error('Order items creation error:', itemsError)
      // Rollback order
      await supabase.from('orders').delete().eq('id', order.id)
      return NextResponse.json(
        { error: 'Failed to create order items' },
        { status: 500 }
      )
    }

    // Step 6: Atomic stock decrement + promotion usage tracking
    for (const item of validatedData.items) {
      if (item.variant_id) {
        await supabase.rpc('decrement_variant_stock', {
          p_variant_id: item.variant_id,
          p_qty: item.quantity,
          p_order_id: order.id,
        })
      } else {
        await supabase.rpc('decrement_stock', {
          product_id: item.product_id,
          quantity: item.quantity,
        })
      }
    }

    if (appliedPromo && discount > 0) {
      await supabase
        .from('promotions')
        .update({ usage_count: appliedPromo.usage_count + 1 })
        .eq('id', appliedPromo.id)
      await supabase.from('promotion_usages').insert({
        promotion_id: appliedPromo.id,
        order_id: order.id,
        user_id: user?.id || null,
        customer_email: validatedData.email.toLowerCase(),
        discount_amount: discount,
      })
    }

    // Step 7: Handle payment method
    if (validatedData.payment_method === 'safepay') {
      try {
        const redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL}/orders/${order.id}/confirmation`
        const session = await createPaymentSession(
          'safepay',
          order.id,
          total,
          redirectUrl
        )

        if ('redirectUrl' in session && 'token' in session) {
          // Store token in order
          await supabase
            .from('orders')
            .update({ safepay_token: session.token })
            .eq('id', order.id)

          return NextResponse.json({
            orderId: order.id,
            redirectUrl: session.redirectUrl,
          })
        }
      } catch (error) {
        console.error('Safepay session creation error:', error)
        return NextResponse.json(
          { error: 'Failed to initialize payment' },
          { status: 500 }
        )
      }
    }

    // COD: Mark as confirmed immediately
    await supabase
      .from('orders')
      .update({
        status: 'confirmed',
        payment_status: 'unpaid',
      })
      .eq('id', order.id)

    // Clear cart
    if (user) {
      await supabase.from('cart_items').delete().eq('cart_id', user.id)
    } else if (validatedData.session_id) {
      await supabase
        .from('cart_items')
        .delete()
        .eq('session_id', validatedData.session_id)
    }

    // Send confirmation email
    const orderWithItems = {
      ...order,
      order_items: orderItemsToInsert,
    }
    await emailService.sendOrderConfirmation(
      orderWithItems,
      validatedData.email,
      validatedData.full_name
    )

    return NextResponse.json({ orderId: order.id })
  } catch (error) {
    console.error('Order creation error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid order data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}
