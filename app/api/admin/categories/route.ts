import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  sort_order: z.number().int().nullable().optional(),
})

export async function GET() {
  const auth = await requireAdmin('products:read')
  if (!auth.ok) return auth.response

  try {
    const adminClient = getAdminClient()
    const { data, error } = await adminClient
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })
    if (error) throw error
    return NextResponse.json({ categories: data ?? [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load categories' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin('collections:write')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const data = categorySchema.parse(body)
    const adminClient = getAdminClient()
    const { data: created, error } = await adminClient
      .from('categories')
      .insert({
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        image_url: data.image_url || null,
        sort_order: data.sort_order ?? 0,
      })
      .select()
      .single()
    if (error) throw error

    await logAdminActivity({
      session: auth.session,
      action: 'create_category',
      resourceType: 'category',
      resourceId: created.id,
      newValue: created,
    })

    return NextResponse.json({ category: created }, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create category' },
      { status: 500 }
    )
  }
}
