import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = (searchParams.get('q') ?? '').trim()

  if (!q) {
    return NextResponse.json({ results: [] })
  }

  try {
    const supabase = await createClient()
    const escaped = q.replace(/[%_]/g, '')
    const { data, error } = await supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, short_description')
      .eq('is_active', true)
      .or(
        `name.ilike.%${escaped}%,short_description.ilike.%${escaped}%,description.ilike.%${escaped}%,material.ilike.%${escaped}%`
      )
      .limit(12)

    if (error) {
      return NextResponse.json({ results: [], error: error.message }, { status: 500 })
    }

    return NextResponse.json({ results: data ?? [] })
  } catch {
    return NextResponse.json({ results: [] }, { status: 500 })
  }
}
