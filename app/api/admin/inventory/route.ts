import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAdminClient } from '@/lib/supabase/admin'

async function checkAdminAuth() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { authorized: false, userId: null }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = (profile as any)?.role === 'admin'

  if (!isAdmin) {
    return { authorized: false, userId: user.id }
  }

  return { authorized: true, userId: user.id }
}

export async function GET(request: NextRequest) {
  const { authorized } = await checkAdminAuth()

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const adminClient = getAdminClient()

    const { data: products, error } = await adminClient
      .from('products')
      .select(
        `
        id,
        name,
        sku,
        stock_quantity,
        variants:product_variants(id, size, color, sku, stock_quantity)
      `
      )
      .order('name', { ascending: true })

    if (error) throw error

    return NextResponse.json({ products })
  } catch (error) {
    console.error('GET /api/admin/inventory error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch inventory' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const { authorized } = await checkAdminAuth()

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { product_id, variant_id, new_quantity } = body

    if (!product_id || new_quantity === undefined) {
      return NextResponse.json(
        { error: 'Product ID and new quantity are required' },
        { status: 400 }
      )
    }

    const adminClient = getAdminClient()

    if (variant_id) {
      // Update variant stock
      const { error } = await adminClient
        .from('product_variants')
        // @ts-ignore
        .update({ stock_quantity: new_quantity })
        .eq('id', variant_id)

      if (error) throw error
    } else {
      // Update product stock
      const { error } = await adminClient
        .from('products')
        // @ts-ignore
        .update({
          stock_quantity: new_quantity,
          updated_at: new Date().toISOString(),
        })
        .eq('id', product_id)

      if (error) throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('PATCH /api/admin/inventory error:', error)
    return NextResponse.json(
      { error: 'Failed to update inventory' },
      { status: 500 }
    )
  }
}
