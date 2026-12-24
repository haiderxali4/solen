import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

type Params = Promise<{ id: string }>

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  hero_image_url: z.string().nullable().optional(),
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  sort_order: z.number().int().nullable().optional(),
  product_ids: z.array(z.string().uuid()).optional(),
})

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('collections:write')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const body = await request.json()
    const data = patchSchema.parse(body)
    const adminClient = getAdminClient()

    const { data: existing } = await adminClient
      .from('collections')
      .select('*')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Collection not found' }, { status: 404 })
    }

    const updateFields: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (data.name !== undefined) updateFields.name = data.name
    if (data.slug !== undefined) updateFields.slug = data.slug
    if (data.description !== undefined) updateFields.description = data.description
    if (data.hero_image_url !== undefined) updateFields.hero_image_url = data.hero_image_url
    if (data.is_active !== undefined) updateFields.is_active = data.is_active
    if (data.is_featured !== undefined) updateFields.is_featured = data.is_featured
    if (data.sort_order !== undefined) updateFields.sort_order = data.sort_order

    const { data: updated, error } = await adminClient
      .from('collections')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    if (data.product_ids !== undefined) {
      await adminClient.from('collection_products').delete().eq('collection_id', id)
      if (data.product_ids.length > 0) {
        await adminClient.from('collection_products').insert(
          data.product_ids.map((pid, idx) => ({
            collection_id: id,
            product_id: pid,
            sort_order: idx,
          }))
        )
      }
    }

    await logAdminActivity({
      session: auth.session,
      action: 'update_collection',
      resourceType: 'collection',
      resourceId: id,
      previousValue: { name: existing.name, is_active: existing.is_active },
      newValue: { name: updated.name, is_active: updated.is_active },
    })

    return NextResponse.json({ collection: updated })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update collection' },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('collections:write')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const adminClient = getAdminClient()
    const { data: existing } = await adminClient
      .from('collections')
      .select('id, name')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Collection not found' }, { status: 404 })
    }

    const { error } = await adminClient.from('collections').delete().eq('id', id)
    if (error) throw error

    await logAdminActivity({
      session: auth.session,
      action: 'delete_collection',
      resourceType: 'collection',
      resourceId: id,
      previousValue: existing,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete collection' },
      { status: 500 }
    )
  }
}
