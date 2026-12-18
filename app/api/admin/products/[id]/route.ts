import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const productUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  short_description: z.string().optional(),
  price: z.number().min(0).optional(),
  compare_at_price: z.number().optional(),
  cost_price: z.number().optional(),
  sku: z.string().optional(),
  category_id: z.string().optional(),
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  stock_quantity: z.number().min(0).optional(),
  weight_grams: z.number().optional(),
  material: z.string().optional(),
  care_instructions: z.string().optional(),
})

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

type Params = Promise<{ id: string }>

export async function PUT(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { authorized } = await checkAdminAuth()

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const body = await request.json()
    const validatedData = productUpdateSchema.parse(body)

    const adminClient = getAdminClient()

    const { data: product, error } = await adminClient
      .from('products')
      // @ts-ignore
      .update({
        ...validatedData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ product })
  } catch (error) {
    console.error('PUT /api/admin/products/[id] error:', error)

    if (error && typeof error === 'object' && 'issues' in error) {
      return NextResponse.json({ error: (error as any).issues }, { status: 400 })
    }

    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { authorized } = await checkAdminAuth()

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const adminClient = getAdminClient()

    // Soft delete: set is_active to false
    const { error } = await adminClient
      .from('products')
      // @ts-ignore
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/admin/products/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
