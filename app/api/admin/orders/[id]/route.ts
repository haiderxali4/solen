import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

type Params = Promise<{ id: string }>

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'processing', 'cancelled'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
}

const patchOrderSchema = z.object({
  order_status: z
    .enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
    .optional(),
  tracking_number: z.string().nullable().optional(),
  internal_notes: z.string().nullable().optional(),
  note: z.string().optional(),
  confirm_manual_cod_payment: z.boolean().optional(),
})

export async function GET(_request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('orders:read')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const adminClient = getAdminClient()
    const [orderRes, historyRes] = await Promise.all([
      adminClient
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('id', id)
        .single(),
      adminClient
        .from('order_status_history')
        .select('*')
        .eq('order_id', id)
        .order('created_at', { ascending: false }),
    ])

    if (orderRes.error || !orderRes.data) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    return NextResponse.json({
      order: orderRes.data,
      history: historyRes.data ?? [],
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load order' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('orders:write')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const body = await request.json()
    const data = patchOrderSchema.parse(body)
    const adminClient = getAdminClient()

    const { data: existing, error: exErr } = await adminClient
      .from('orders')
      .select('*')
      .eq('id', id)
      .single()

    if (exErr || !existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }

    if (data.order_status && data.order_status !== existing.order_status) {
      const allowed = ALLOWED_TRANSITIONS[existing.order_status] ?? []
      if (!allowed.includes(data.order_status) && !auth.session.isSuperAdmin) {
        return NextResponse.json(
          { error: `Invalid status transition from ${existing.order_status} to ${data.order_status}` },
          { status: 400 }
        )
      }
      updates.order_status = data.order_status

      if (data.order_status === 'refunded' && existing.payment_status === 'paid') {
        updates.payment_status = 'refunded'
      }

      // Restore inventory when transitioning into cancelled or refunded (only once)
      if (
        (data.order_status === 'cancelled' || data.order_status === 'refunded') &&
        existing.order_status !== 'cancelled' &&
        existing.order_status !== 'refunded'
      ) {
        await adminClient.rpc('restore_order_stock', {
          p_order_id: id,
          p_actor_id: auth.session.userId,
          p_reason: data.order_status === 'refunded' ? 'order_refunded' : 'order_cancelled',
        })
      }

      await adminClient.from('order_status_history').insert({
        order_id: id,
        previous_status: existing.order_status,
        new_status: data.order_status,
        note: data.note || null,
        actor_id: auth.session.userId,
      })
    }

    // Explicit manual COD payment confirmation only (never arbitrary frontend payment override)
    if (data.confirm_manual_cod_payment === true) {
      if (existing.payment_method !== 'cod') {
        return NextResponse.json(
          { error: 'Manual payment confirmation is only permitted for Cash on Delivery orders.' },
          { status: 400 }
        )
      }
      updates.payment_status = 'paid'
    }

    if (data.tracking_number !== undefined) updates.tracking_number = data.tracking_number
    if (data.internal_notes !== undefined) updates.internal_notes = data.internal_notes

    const { data: updated, error: updErr } = await adminClient
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (updErr) throw updErr

    await logAdminActivity({
      session: auth.session,
      action: 'update_order',
      resourceType: 'order',
      resourceId: id,
      previousValue: {
        order_status: existing.order_status,
        payment_status: existing.payment_status,
        tracking_number: existing.tracking_number,
      },
      newValue: {
        order_status: updated.order_status,
        payment_status: updated.payment_status,
        tracking_number: updated.tracking_number,
      },
    })

    return NextResponse.json({ order: updated })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update order' },
      { status: 500 }
    )
  }
}
