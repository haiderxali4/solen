import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = any

export async function GET(request: NextRequest) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const sessionId = request.headers.get('x-session-id')

  if (!user && !sessionId) {
    return NextResponse.json({ cart: [] })
  }

  let query = supabase.from('cart_items').select(`
    *,
    product:products(*),
    variant:product_variants(*)
  `)

  if (user) {
    query = query.eq('user_id', user.id)
  } else {
    query = query.eq('session_id', sessionId)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ cart: data ?? [] })
}

export async function POST(request: NextRequest) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const body = (await request.json()) as {
    product_id: string
    variant_id?: string | null
    quantity: number
    session_id?: string
  }

  const { product_id, variant_id, quantity, session_id } = body

  if (!product_id) {
    return NextResponse.json({ error: 'product_id is required' }, { status: 400 })
  }

  const record = {
    product_id,
    variant_id: variant_id ?? null,
    quantity,
    user_id: user?.id ?? null,
    session_id: user ? null : (session_id ?? null),
  }

  const onConflict = user
    ? 'user_id,product_id,variant_id'
    : 'session_id,product_id,variant_id'

  const { data, error } = await supabase
    .from('cart_items')
    .upsert(record, { onConflict })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ item: data })
}

export async function DELETE(request: NextRequest) {
  const supabase: AnyClient = await createClient()

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 })
  }

  const { error } = await supabase.from('cart_items').delete().eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
