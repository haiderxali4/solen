import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

type Params = Promise<{ id: string }>

const patchCustomerSchema = z.object({
  is_suspended: z.boolean().optional(),
  internal_notes: z.string().nullable().optional(),
})

export async function GET(_request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('customers:read')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const adminClient = getAdminClient()
    const [profileRes, ordersRes, addressesRes] = await Promise.all([
      adminClient
        .from('profiles')
        .select('id, full_name, email, phone, role, is_suspended, internal_notes, created_at')
        .eq('id', id)
        .single(),
      adminClient
        .from('orders')
        .select('id, order_number, total, order_status, payment_status, created_at')
        .eq('user_id', id)
        .order('created_at', { ascending: false }),
      adminClient
        .from('addresses')
        .select('*')
        .eq('user_id', id),
    ])

    if (profileRes.error || !profileRes.data) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    return NextResponse.json({
      customer: profileRes.data,
      orders: ordersRes.data ?? [],
      addresses: addressesRes.data ?? [],
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load customer' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('customers:write')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const body = await request.json()
    const data = patchCustomerSchema.parse(body)
    const adminClient = getAdminClient()

    const { data: existing } = await adminClient
      .from('profiles')
      .select('id, email, is_suspended, internal_notes')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (data.is_suspended !== undefined) {
      updates.is_suspended = data.is_suspended
      await adminClient.auth.admin.updateUserById(id, {
        ban_duration: data.is_suspended ? '876000h' : 'none',
      })
    }
    if (data.internal_notes !== undefined) {
      updates.internal_notes = data.internal_notes
    }

    const { data: updated, error } = await adminClient
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select('id, full_name, email, phone, role, is_suspended, internal_notes, created_at')
      .single()

    if (error) throw error

    await logAdminActivity({
      session: auth.session,
      action: 'update_customer',
      resourceType: 'customer',
      resourceId: id,
      previousValue: { is_suspended: existing.is_suspended },
      newValue: { is_suspended: updated.is_suspended },
    })

    return NextResponse.json({ customer: updated })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update customer' },
      { status: 500 }
    )
  }
}
