import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

type Params = Promise<{ id: string }>

const patchPromoSchema = z.object({
  is_active: z.boolean().optional(),
  name: z.string().min(1).optional(),
  discount_value: z.number().positive().optional(),
  min_order_amount: z.number().min(0).optional(),
  expires_at: z.string().nullable().optional(),
  usage_limit: z.number().int().positive().nullable().optional(),
})

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('promotions:write')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const body = await request.json()
    const data = patchPromoSchema.parse(body)
    const adminClient = getAdminClient()

    const { data: updated, error } = await adminClient
      .from('promotions')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    await logAdminActivity({
      session: auth.session,
      action: 'update_promotion',
      resourceType: 'promotion',
      resourceId: id,
      newValue: data,
    })

    return NextResponse.json({ promotion: updated })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update promotion' },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('promotions:write')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const adminClient = getAdminClient()
    const { error } = await adminClient.from('promotions').delete().eq('id', id)
    if (error) throw error

    await logAdminActivity({
      session: auth.session,
      action: 'delete_promotion',
      resourceType: 'promotion',
      resourceId: id,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete promotion' },
      { status: 500 }
    )
  }
}
