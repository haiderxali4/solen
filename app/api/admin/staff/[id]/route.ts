import { NextRequest, NextResponse } from 'next/server'
import {
  requireAdmin,
  logAdminActivity,
  ROLE_PERMISSIONS,
  SUPER_ADMIN_EMAIL,
  type AdminRole,
} from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

type Params = Promise<{ id: string }>

const patchStaffSchema = z.object({
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'INVENTORY_MANAGER', 'ORDER_MANAGER', 'CONTENT_MANAGER']).optional(),
  permissions: z.array(z.string()).optional(),
  is_suspended: z.boolean().optional(),
  is_active: z.boolean().optional(),
})

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('staff:manage')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const body = await request.json()
    const data = patchStaffSchema.parse(body)
    const adminClient = getAdminClient()

    const { data: existing } = await adminClient
      .from('admin_users')
      .select('*')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Administrator not found' }, { status: 404 })
    }

    if (existing.email.toLowerCase() === SUPER_ADMIN_EMAIL) {
      if (
        (data.role && data.role !== 'SUPER_ADMIN') ||
        data.is_suspended === true ||
        data.is_active === false
      ) {
        return NextResponse.json(
          { error: 'Cannot downgrade, suspend, or deactivate the designated Super Admin (adil@gmail.com).' },
          { status: 403 }
        )
      }
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (data.role) {
      updates.role = data.role
      if (!data.permissions) {
        updates.permissions = data.role === 'SUPER_ADMIN' ? ['*'] : ROLE_PERMISSIONS[data.role as AdminRole]
      }
    }
    if (data.permissions) updates.permissions = data.permissions
    if (data.is_suspended !== undefined) updates.is_suspended = data.is_suspended
    if (data.is_active !== undefined) updates.is_active = data.is_active

    const { data: updated, error } = await adminClient
      .from('admin_users')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    if (existing.user_id && data.role) {
      await adminClient.auth.admin.updateUserById(existing.user_id, {
        app_metadata: { role: data.role },
      })
      await adminClient
        .from('profiles')
        .update({ role: data.role, is_suspended: updated.is_suspended })
        .eq('id', existing.user_id)
    }

    await logAdminActivity({
      session: auth.session,
      action: 'update_admin_permissions',
      resourceType: 'admin_user',
      resourceId: id,
      previousValue: { role: existing.role, is_suspended: existing.is_suspended },
      newValue: { role: updated.role, is_suspended: updated.is_suspended },
    })

    return NextResponse.json({ staff: updated })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update administrator' },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Params }) {
  const auth = await requireAdmin('staff:manage')
  if (!auth.ok) return auth.response

  const { id } = await params
  try {
    const adminClient = getAdminClient()
    const { data: existing } = await adminClient
      .from('admin_users')
      .select('*')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Administrator not found' }, { status: 404 })
    }
    if (existing.email.toLowerCase() === SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { error: 'Cannot delete the designated Super Admin (adil@gmail.com).' },
        { status: 403 }
      )
    }

    const { error } = await adminClient.from('admin_users').delete().eq('id', id)
    if (error) throw error

    if (existing.user_id) {
      await adminClient.auth.admin.updateUserById(existing.user_id, {
        app_metadata: { role: 'customer' },
      })
      await adminClient.from('profiles').update({ role: 'customer' }).eq('id', existing.user_id)
    }

    await logAdminActivity({
      session: auth.session,
      action: 'remove_admin',
      resourceType: 'admin_user',
      resourceId: id,
      previousValue: { email: existing.email, role: existing.role },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to remove administrator' },
      { status: 500 }
    )
  }
}
