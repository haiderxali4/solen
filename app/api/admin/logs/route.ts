import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const auth = await requireAdmin('logs:read')
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(request.url)
  const resourceType = searchParams.get('resource_type')?.trim() || ''
  const limit = Math.min(200, Math.max(1, parseInt(searchParams.get('limit') || '100', 10)))

  try {
    const adminClient = getAdminClient()
    let query = adminClient
      .from('admin_activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (resourceType) {
      query = query.eq('resource_type', resourceType)
    }

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ logs: data ?? [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load activity logs' },
      { status: 500 }
    )
  }
}
