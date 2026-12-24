import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const collectionSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable().optional(),
  hero_image_url: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  sort_order: z.number().int().nullable().optional(),
  product_ids: z.array(z.string().uuid()).optional(),
})

export async function GET() {
  const auth = await requireAdmin('products:read')
  if (!auth.ok) return auth.response

  try {
    const adminClient = getAdminClient()
    const { data: collections, error } = await adminClient
      .from('collections')
      .select('*, links:collection_products(product_id, sort_order)')
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ collections: collections ?? [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load collections' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin('collections:write')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const data = collectionSchema.parse(body)
    const adminClient = getAdminClient()

    const { data: created, error } = await adminClient
      .from('collections')
      .insert({
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        hero_image_url: data.hero_image_url || null,
        is_active: data.is_active,
        is_featured: data.is_featured,
        sort_order: data.sort_order ?? 0,
      })
      .select()
      .single()

    if (error) throw error

    if (data.product_ids?.length) {
      await adminClient.from('collection_products').insert(
        data.product_ids.map((pid, idx) => ({
          collection_id: created.id,
          product_id: pid,
          sort_order: idx,
        }))
      )
    }

    await logAdminActivity({
      session: auth.session,
      action: 'create_collection',
      resourceType: 'collection',
      resourceId: created.id,
      newValue: { name: created.name, slug: created.slug },
    })

    return NextResponse.json({ collection: created }, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create collection' },
      { status: 500 }
    )
  }
}
