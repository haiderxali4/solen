import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const auth = await requireAdmin('customers:read')
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')?.trim().toLowerCase() || ''

  try {
    const adminClient = getAdminClient()
    let query = adminClient
      .from('profiles')
      .select('id, full_name, email, phone, role, is_suspended, internal_notes, created_at')
      .eq('role', 'customer')
      .order('created_at', { ascending: false })

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
    }

    const { data: profiles, error } = await query
    if (error) throw error

    const { data: orders } = await adminClient
      .from('orders')
      .select('id, user_id, email, total, order_status, created_at')
      .order('created_at', { ascending: false })

    const ordersByUser = new Map<string, Array<{ id: string; total: number; order_status: string; created_at: string }>>()
    for (const o of orders ?? []) {
      const key = o.user_id || o.email?.toLowerCase()
      if (!key) continue
      const list = ordersByUser.get(key) ?? []
      list.push(o)
      ordersByUser.set(key, list)
    }

    const customers = (profiles ?? []).map((p: { id: string; email: string | null }) => {
      const userOrders = ordersByUser.get(p.id) ?? (p.email ? ordersByUser.get(p.email.toLowerCase()) : undefined) ?? []
      const nonCancelled = userOrders.filter((o) => o.order_status !== 'cancelled' && o.order_status !== 'refunded')
      const totalSpend = nonCancelled.reduce((s, o) => s + Number(o.total || 0), 0)
      return {
        ...p,
        order_count: userOrders.length,
        total_spend: totalSpend,
        recent_order_date: userOrders[0]?.created_at ?? null,
      }
    })

    return NextResponse.json({ customers })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load customers' },
      { status: 500 }
    )
  }
}
