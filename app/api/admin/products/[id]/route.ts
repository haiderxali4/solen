import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { adminProductPayloadSchema } from '../route'
import { z } from 'zod'

type Params = Promise<{ id: string }>

export async function GET(_request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('products:read')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const adminClient = getAdminClient()
    const { data: product, error } = await adminClient
      .from('products')
      .select(
        '*, category:categories(id, name), images:product_images(*), variants:product_variants(*), collection_links:collection_products(collection_id)'
      )
      .eq('id', id)
      .single()

    if (error || !product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ product })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load product' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('products:write')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const body = await request.json()
    const adminClient = getAdminClient()

    const { data: existing } = await adminClient
      .from('products')
      .select('*')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    // Quick status-only patch (e.g. publish / unpublish / archive)
    if (body && typeof body === 'object' && Object.keys(body).length <= 2 && body.status) {
      const status = z.enum(['draft', 'published', 'unpublished', 'archived']).parse(body.status)
      const { data: updated, error } = await adminClient
        .from('products')
        .update({
          status,
          is_active: status === 'published',
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error

      await logAdminActivity({
        session: auth.session,
        action: 'update_product_status',
        resourceType: 'product',
        resourceId: id,
        previousValue: { status: existing.status },
        newValue: { status },
      })

      return NextResponse.json({ product: updated })
    }

    const data = adminProductPayloadSchema.parse(body)
    const activeVariants = (data.variants ?? []).filter((v) => v.is_active)
    const computedStock =
      data.variants && data.variants.length > 0
        ? activeVariants.reduce((sum, v) => sum + (v.stock_quantity || 0), 0)
        : (data.stock_quantity ?? existing.stock_quantity)

    const { data: updated, error: updErr } = await adminClient
      .from('products')
      .update({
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
        is_active: data.is_active ?? data.status === 'published',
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
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (updErr) throw updErr

    // Sync images if provided
    if (data.images) {
      await adminClient.from('product_images').delete().eq('product_id', id)
      if (data.images.length > 0) {
        const hasPrimary = data.images.some((i) => i.is_primary)
        await adminClient.from('product_images').insert(
          data.images.map((img, idx) => ({
            product_id: id,
            url: img.url,
            alt_text: img.alt_text || null,
            sort_order: img.sort_order ?? idx,
            is_primary: hasPrimary ? img.is_primary : idx === 0,
          }))
        )
      }
    }

    // Sync variants (preserve existing IDs where matched by id or size to avoid breaking order_items FKs)
    if (data.variants) {
      const { data: currentVariants } = await adminClient
        .from('product_variants')
        .select('*')
        .eq('product_id', id)

      const bySize = new Map<string, { id: string; stock_quantity: number }>()
      for (const cv of currentVariants ?? []) {
        if (cv.size) bySize.set(cv.size, cv)
      }

      const keptIds = new Set<string>()
      for (const v of data.variants) {
        const match = (v.id ? (currentVariants ?? []).find((c: { id: string }) => c.id === v.id) : null) || bySize.get(v.size)
        if (match) {
          keptIds.add(match.id)
          await adminClient
            .from('product_variants')
            .update({
              size: v.size,
              color: v.color || null,
              sku: v.sku || null,
              price_override: v.price_override ?? null,
              stock_quantity: v.stock_quantity,
              is_active: v.is_active,
            })
            .eq('id', match.id)

          if (match.stock_quantity !== v.stock_quantity) {
            await adminClient.from('inventory_movements').insert({
              product_id: id,
              variant_id: match.id,
              size: v.size,
              previous_quantity: match.stock_quantity,
              new_quantity: v.stock_quantity,
              delta: v.stock_quantity - match.stock_quantity,
              reason: 'product_editor_update',
              actor_id: auth.session.userId,
            })
          }
        } else {
          const { data: inserted } = await adminClient
            .from('product_variants')
            .insert({
              product_id: id,
              size: v.size,
              color: v.color || null,
              sku: v.sku || null,
              price_override: v.price_override ?? null,
              stock_quantity: v.stock_quantity,
              is_active: v.is_active,
            })
            .select()
            .single()
          if (inserted) keptIds.add(inserted.id)
        }
      }

      for (const cv of currentVariants ?? []) {
        if (!keptIds.has(cv.id)) {
          await adminClient.from('product_variants').delete().eq('id', cv.id)
        }
      }
    }

    // Sync collections if provided
    if (data.collection_ids) {
      await adminClient.from('collection_products').delete().eq('product_id', id)
      if (data.collection_ids.length > 0) {
        await adminClient.from('collection_products').insert(
          data.collection_ids.map((cid, idx) => ({
            collection_id: cid,
            product_id: id,
            sort_order: idx,
          }))
        )
      }
    }

    await logAdminActivity({
      session: auth.session,
      action: 'update_product',
      resourceType: 'product',
      resourceId: id,
      previousValue: { name: existing.name, price: existing.price, status: existing.status },
      newValue: { name: updated.name, price: updated.price, status: updated.status },
    })

    return NextResponse.json({ product: updated })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || 'Validation error' }, { status: 400 })
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update product' },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('products:delete')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const adminClient = getAdminClient()
    const { data: existing } = await adminClient
      .from('products')
      .select('id, name, sku')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const { error } = await adminClient.from('products').delete().eq('id', id)
    if (error) throw error

    await logAdminActivity({
      session: auth.session,
      action: 'delete_product',
      resourceType: 'product',
      resourceId: id,
      previousValue: existing,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete product' },
      { status: 500 }
    )
  }
}
