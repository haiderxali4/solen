import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const imageSchema = z.object({
  url: z.string().min(1),
  alt_text: z.string().nullable().optional(),
  sort_order: z.number().int().min(0).default(0),
  is_primary: z.boolean().default(false),
})

const variantSchema = z.object({
  id: z.string().uuid().optional(),
  size: z.string().min(1),
  color: z.string().nullable().optional(),
  sku: z.string().nullable().optional(),
  price_override: z.number().min(0).nullable().optional(),
  stock_quantity: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
})

export const adminProductPayloadSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable().optional(),
  short_description: z.string().nullable().optional(),
  price: z.number().min(0),
  compare_at_price: z.number().min(0).nullable().optional(),
  sale_price: z.number().min(0).nullable().optional(),
  cost_price: z.number().min(0).nullable().optional(),
  sku: z.string().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  status: z.enum(['draft', 'published', 'unpublished', 'archived']).default('published'),
  is_active: z.boolean().optional(),
  is_featured: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  seo_title: z.string().nullable().optional(),
  seo_description: z.string().nullable().optional(),
  stock_quantity: z.number().int().min(0).optional(),
  weight_grams: z.number().int().min(0).nullable().optional(),
  material: z.string().nullable().optional(),
  care_instructions: z.string().nullable().optional(),
  collection_ids: z.array(z.string().uuid()).optional(),
  images: z.array(imageSchema).optional(),
  variants: z.array(variantSchema).optional(),
})

export async function GET(request: NextRequest) {
  const auth = await requireAdmin('products:read')
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(request.url)
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)))
  const search = searchParams.get('search')?.trim() || ''
  const status = searchParams.get('status')?.trim() || ''

  try {
    const adminClient = getAdminClient()
    let query = adminClient
      .from('products')
      .select(
        '*, category:categories(id, name), images:product_images(*), variants:product_variants(*), collection_links:collection_products(collection_id)',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })

    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%,slug.ilike.%${search}%`)
    }
    if (status) {
      query = query.eq('status', status)
    }

    const from = (page - 1) * limit
    const { data, error, count } = await query.range(from, from + limit - 1)
    if (error) throw error

    return NextResponse.json({
      products: data ?? [],
      pagination: {
        page,
        limit,
        total: count ?? 0,
        pages: Math.ceil((count ?? 0) / limit),
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin('products:write')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()

    // Duplicate action support
    if (body?.duplicateFromId) {
      const adminClient = getAdminClient()
      const { data: src, error: srcErr } = await adminClient
        .from('products')
        .select('*, images:product_images(*), variants:product_variants(*), collection_links:collection_products(collection_id)')
        .eq('id', body.duplicateFromId)
        .single()
      if (srcErr || !src) {
        return NextResponse.json({ error: 'Source product not found' }, { status: 404 })
      }
      const suffix = Math.random().toString(36).slice(2, 6)
      const { data: dup, error: dupErr } = await adminClient
        .from('products')
        .insert({
          name: `${src.name} (Copy)`,
          slug: `${src.slug}-copy-${suffix}`,
          description: src.description,
          short_description: src.short_description,
          price: src.price,
          compare_at_price: src.compare_at_price,
          sale_price: src.sale_price,
          cost_price: src.cost_price,
          sku: src.sku ? `${src.sku}-${suffix.toUpperCase()}` : null,
          category_id: src.category_id,
          status: 'draft',
          is_active: false,
          is_featured: false,
          is_new_arrival: src.is_new_arrival ?? false,
          is_bestseller: src.is_bestseller ?? false,
          tags: src.tags ?? [],
          seo_title: src.seo_title,
          seo_description: src.seo_description,
          stock_quantity: src.stock_quantity,
          weight_grams: src.weight_grams,
          material: src.material,
          care_instructions: src.care_instructions,
        })
        .select()
        .single()
      if (dupErr) throw dupErr

      if (src.images?.length) {
        await adminClient.from('product_images').insert(
          src.images.map((img: { url: string; alt_text: string | null; sort_order: number; is_primary: boolean }) => ({
            product_id: dup.id,
            url: img.url,
            alt_text: img.alt_text,
            sort_order: img.sort_order,
            is_primary: img.is_primary,
          }))
        )
      }
      if (src.variants?.length) {
        await adminClient.from('product_variants').insert(
          src.variants.map((v: { size: string | null; color: string | null; sku: string | null; price_override: number | null; stock_quantity: number; is_active: boolean }) => ({
            product_id: dup.id,
            size: v.size,
            color: v.color,
            sku: v.sku ? `${v.sku}-${suffix.toUpperCase()}` : null,
            price_override: v.price_override,
            stock_quantity: v.stock_quantity,
            is_active: v.is_active,
          }))
        )
      }

      await logAdminActivity({
        session: auth.session,
        action: 'duplicate_product',
        resourceType: 'product',
        resourceId: dup.id,
        newValue: { sourceId: src.id, name: dup.name },
      })

      return NextResponse.json({ product: dup }, { status: 201 })
    }

    const data = adminProductPayloadSchema.parse(body)
    const adminClient = getAdminClient()

    const activeVariants = (data.variants ?? []).filter((v) => v.is_active)
    const computedStock =
      data.variants && data.variants.length > 0
        ? activeVariants.reduce((sum, v) => sum + (v.stock_quantity || 0), 0)
        : (data.stock_quantity ?? 0)

    const isPublished = data.status === 'published'

    const { data: product, error: prodErr } = await adminClient
      .from('products')
      .insert({
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        short_description: data.short_description || null,
        price: data.price,
        compare_at_price: data.compare_at_price ?? null,
        sale_price: data.sale_price ?? null,
        cost_price: data.cost_price ?? null,
        sku: data.sku || null,
        category_id: data.category_id || null,
        status: data.status,
        is_active: data.is_active ?? isPublished,
        is_featured: data.is_featured,
        is_new_arrival: data.is_new_arrival,
        is_bestseller: data.is_bestseller,
        tags: data.tags,
        seo_title: data.seo_title || null,
        seo_description: data.seo_description || null,
        stock_quantity: computedStock,
        weight_grams: data.weight_grams ?? null,
        material: data.material || null,
        care_instructions: data.care_instructions || null,
      })
      .select()
      .single()

    if (prodErr) throw prodErr

    if (data.images && data.images.length > 0) {
      const hasPrimary = data.images.some((i) => i.is_primary)
      await adminClient.from('product_images').insert(
        data.images.map((img, idx) => ({
          product_id: product.id,
          url: img.url,
          alt_text: img.alt_text || null,
          sort_order: img.sort_order ?? idx,
          is_primary: hasPrimary ? img.is_primary : idx === 0,
        }))
      )
    }

    if (data.variants && data.variants.length > 0) {
      await adminClient.from('product_variants').insert(
        data.variants.map((v) => ({
          product_id: product.id,
          size: v.size,
          color: v.color || null,
          sku: v.sku || null,
          price_override: v.price_override ?? null,
          stock_quantity: v.stock_quantity,
          is_active: v.is_active,
        }))
      )
    }

    if (data.collection_ids && data.collection_ids.length > 0) {
      await adminClient.from('collection_products').insert(
        data.collection_ids.map((cid, idx) => ({
          collection_id: cid,
          product_id: product.id,
          sort_order: idx,
        }))
      )
    }

    await logAdminActivity({
      session: auth.session,
      action: 'create_product',
      resourceType: 'product',
      resourceId: product.id,
      newValue: { name: product.name, price: product.price, status: product.status },
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || 'Validation error' }, { status: 400 })
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create product' },
      { status: 500 }
    )
  }
}
