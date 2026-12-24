import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const auth = await requireAdmin('orders:read')
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')?.trim() || ''
  const status = searchParams.get('status')?.trim() || ''
  const paymentMethod = searchParams.get('payment_method')?.trim() || ''
  const dateFilter = searchParams.get('date')?.trim() || ''

  try {
    const adminClient = getAdminClient()
    let query = adminClient
      .from('orders')
      .select('*, items:order_items(*)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(150)

    if (search) {
      query = query.or(`order_number.ilike.%${search}%,email.ilike.%${search}%,tracking_number.ilike.%${search}%`)
    }
    if (status) {
      query = query.eq('order_status', status)
    }
    if (paymentMethod) {
      query = query.eq('payment_method', paymentMethod)
    }
    if (dateFilter === 'today') {
      query = query.gte('created_at', new Date().toISOString().split('T')[0])
    } else if (dateFilter === '7d') {
      query = query.gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString())
    } else if (dateFilter === '30d') {
      query = query.gte('created_at', new Date(Date.now() - 30 * 86400000).toISOString())
    }

    const { data, error, count } = await query
    if (error) throw error

    return NextResponse.json({ orders: data ?? [], total: count ?? 0 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}
