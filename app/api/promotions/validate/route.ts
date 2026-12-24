import { NextRequest, NextResponse } from 'next/server'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const validateSchema = z.object({
  code: z.string().min(1),
  subtotal: z.number().min(0),
  email: z.string().email().optional(),
  product_ids: z.array(z.string().uuid()).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, subtotal, email, product_ids } = validateSchema.parse(body)
    const normalizedCode = code.trim().toUpperCase()
    const adminClient = getAdminClient()

    const { data: promo, error } = await adminClient
      .from('promotions')
      .select('*')
      .eq('code', normalizedCode)
      .eq('is_active', true)
      .maybeSingle()

    if (error || !promo) {
      return NextResponse.json({ valid: false, error: 'Invalid or inactive coupon code' }, { status: 404 })
    }

    const now = new Date()
    if (promo.starts_at && new Date(promo.starts_at) > now) {
      return NextResponse.json({ valid: false, error: 'This promotion is not active yet' }, { status: 400 })
    }
    if (promo.expires_at && new Date(promo.expires_at) < now) {
      return NextResponse.json({ valid: false, error: 'This coupon code has expired' }, { status: 400 })
    }
    if (promo.usage_limit && promo.usage_count >= promo.usage_limit) {
      return NextResponse.json({ valid: false, error: 'This coupon has reached its usage limit' }, { status: 400 })
    }
    if (subtotal < Number(promo.min_order_amount || 0)) {
      return NextResponse.json(
        { valid: false, error: `Minimum order of PKR ${Number(promo.min_order_amount).toLocaleString()} required` },
        { status: 400 }
      )
    }

    if (promo.per_customer_limit && email) {
      const { count } = await adminClient
        .from('promotion_usages')
        .select('*', { count: 'exact', head: true })
        .eq('promotion_id', promo.id)
        .eq('customer_email', email.toLowerCase())

      if ((count ?? 0) >= promo.per_customer_limit) {
        return NextResponse.json({ valid: false, error: 'Per-customer usage limit reached' }, { status: 400 })
      }
    }

    if (promo.scope === 'product' && product_ids && promo.target_ids?.length) {
      const hasMatch = product_ids.some((id) => promo.target_ids.includes(id))
      if (!hasMatch) {
        return NextResponse.json({ valid: false, error: 'Coupon does not apply to items in your bag' }, { status: 400 })
      }
    }

    const discountAmount =
      promo.discount_type === 'percentage'
        ? Math.min(subtotal, Math.round((subtotal * Number(promo.discount_value)) / 100))
        : Math.min(subtotal, Number(promo.discount_value))

    return NextResponse.json({
      valid: true,
      promotion_id: promo.id,
      code: promo.code,
      discount_type: promo.discount_type,
      discount_value: Number(promo.discount_value),
      discount_amount: discountAmount,
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ valid: false, error: 'Invalid request' }, { status: 400 })
    }
    return NextResponse.json({ valid: false, error: 'Failed to validate coupon' }, { status: 500 })
  }
}
