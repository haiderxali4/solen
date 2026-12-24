import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const updateSchema = z.object({
  key: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
  publish: z.boolean().default(true),
})

export async function GET() {
  const auth = await requireAdmin('storefront:write')
  if (!auth.ok) return auth.response

  try {
    const adminClient = getAdminClient()
    const { data, error } = await adminClient
      .from('storefront_content')
      .select('*')
      .order('key', { ascending: true })

    if (error) throw error
    return NextResponse.json({ sections: data ?? [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load storefront content' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin('storefront:write')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const { key, data, publish } = updateSchema.parse(body)
    const adminClient = getAdminClient()

    const payload = publish
      ? {
          key,
          data,
          draft_data: data,
          is_published: true,
          updated_by: auth.session.userId,
          updated_at: new Date().toISOString(),
        }
      : {
          key,
          draft_data: data,
          updated_by: auth.session.userId,
          updated_at: new Date().toISOString(),
        }

    const { data: saved, error } = await adminClient
      .from('storefront_content')
      .upsert(payload, { onConflict: 'key' })
      .select()
      .single()

    if (error) throw error

    if (publish) {
      revalidatePath('/')
      revalidatePath('/shop')
      revalidatePath('/collections')
    }

    await logAdminActivity({
      session: auth.session,
      action: publish ? 'publish_storefront_section' : 'save_storefront_draft',
      resourceType: 'storefront_content',
      resourceId: key,
      newValue: data,
    })

    return NextResponse.json({ section: saved })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save storefront content' },
      { status: 500 }
    )
  }
}
