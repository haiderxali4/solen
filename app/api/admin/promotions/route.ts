import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const promoSchema = z.object({
  code: z.string().min(2).transform((v) => v.trim().toUpperCase()),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  discount_type: z.enum(['percentage', 'fixed']),
  discount_value: z.number().positive(),
  scope: z.enum(['all', 'product', 'collection']).default('all'),
  target_ids: z.array(z.string().uuid()).default([]),
  min_order_amount: z.number().min(0).default(0),
  starts_at: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
  usage_limit: z.number().int().positive().nullable().optional(),
  per_customer_limit: z.number().int().positive().nullable().optional(),
  is_active: z.boolean().default(true),
})

export async function GET() {
  const auth = await requireAdmin('promotions:write')
  if (!auth.ok) return auth.response

  try {
    const adminClient = getAdminClient()
    const { data, error } = await adminClient
      .from('promotions')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return NextResponse.json({ promotions: data ?? [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load promotions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin('promotions:write')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const data = promoSchema.parse(body)
    if (data.discount_type === 'percentage' && data.discount_value > 100) {
      return NextResponse.json({ error: 'Percentage discount cannot exceed 100%' }, { status: 400 })
    }

    const adminClient = getAdminClient()
    const { data: created, error } = await adminClient
      .from('promotions')
      .insert({
        code: data.code,
        name: data.name,
        description: data.description || null,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        scope: data.scope,
        target_ids: data.target_ids,
        min_order_amount: data.min_order_amount,
        starts_at: data.starts_at || null,
        expires_at: data.expires_at || null,
        usage_limit: data.usage_limit ?? null,
        per_customer_limit: data.per_customer_limit ?? null,
        is_active: data.is_active,
      })
      .select()
      .single()

    if (error) throw error

    await logAdminActivity({
      session: auth.session,
      action: 'create_promotion',
      resourceType: 'promotion',
      resourceId: created.id,
      newValue: { code: created.code, discount_type: created.discount_type, discount_value: created.discount_value },
    })

    return NextResponse.json({ promotion: created }, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid promotion' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create promotion' },
      { status: 500 }
    )
  }
}
