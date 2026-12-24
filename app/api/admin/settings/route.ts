import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const settingsPayloadSchema = z.record(z.string(), z.string())

export async function GET() {
  const auth = await requireAdmin('settings:write')
  if (!auth.ok) return auth.response

  try {
    const adminClient = getAdminClient()
    const { data, error } = await adminClient.from('settings').select('key, value, updated_at')
    if (error) throw error

    const map: Record<string, string> = {}
    for (const row of data ?? []) {
      map[row.key] = row.value ?? ''
    }
    return NextResponse.json({ settings: map })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load settings' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin('settings:write')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const settings = settingsPayloadSchema.parse(body.settings ?? body)
    const adminClient = getAdminClient()

    const rows = Object.entries(settings).map(([key, value]) => ({
      key,
      value,
      updated_at: new Date().toISOString(),
    }))

    const { error } = await adminClient.from('settings').upsert(rows, { onConflict: 'key' })
    if (error) throw error

    revalidatePath('/')
    revalidatePath('/shipping')
    revalidatePath('/returns')
    revalidatePath('/privacy')
    revalidatePath('/terms')

    await logAdminActivity({
      session: auth.session,
      action: 'update_store_settings',
      resourceType: 'settings',
      newValue: { keys: Object.keys(settings) },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid settings payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update settings' },
      { status: 500 }
    )
  }
}
