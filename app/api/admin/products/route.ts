import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  short_description: z.string().optional(),
  price: z.number().min(0),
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

export async function GET(request: NextRequest) {
  const { authorized } = await checkAdminAuth()

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '50')
  const search = searchParams.get('search') || ''

  try {
    const adminClient = getAdminClient()

    let query = adminClient
      .from('products')
      .select('*, category:categories(name)', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`)
    }

    const from = (page - 1) * limit
    query = query.range(from, from + limit - 1)

    const { data, error, count } = await query

    if (error) throw error

    return NextResponse.json({
      products: data,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error('GET /api/admin/products error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const { authorized } = await checkAdminAuth()

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validatedData = productSchema.parse(body)

    const adminClient = getAdminClient()

    const { data: product, error } = await adminClient
      .from('products')
      .insert({
        ...validatedData,
        description: validatedData.description || null,
        short_description: validatedData.short_description || null,
        compare_at_price: validatedData.compare_at_price || null,
        cost_price: validatedData.cost_price || null,
        sku: validatedData.sku || null,
        category_id: validatedData.category_id || null,
        is_active: validatedData.is_active ?? true,
        is_featured: validatedData.is_featured ?? false,
        stock_quantity: validatedData.stock_quantity ?? 0,
        weight_grams: validatedData.weight_grams || null,
        material: validatedData.material || null,
        care_instructions: validatedData.care_instructions || null,
      } as any)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ product }, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/products error:', error)

    if (error && typeof error === 'object' && 'issues' in error) {
      return NextResponse.json({ error: (error as any).issues }, { status: 400 })
    }

    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
