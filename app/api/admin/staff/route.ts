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

const inviteSchema = z.object({
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
  full_name: z.string().min(1).optional(),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'INVENTORY_MANAGER', 'ORDER_MANAGER', 'CONTENT_MANAGER']),
  permissions: z.array(z.string()).optional(),
})

export async function GET() {
  const auth = await requireAdmin('staff:manage')
  if (!auth.ok) return auth.response

  try {
    const adminClient = getAdminClient()
    const { data, error } = await adminClient
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) throw error
    return NextResponse.json({ staff: data ?? [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load administrators' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin('staff:manage')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const data = inviteSchema.parse(body)
    const adminClient = getAdminClient()

    // Check if user already exists in auth.users
    const { data: usersList } = await adminClient.auth.admin.listUsers()
    const existingAuthUser = (usersList?.users ?? []).find(
      (u: { email?: string }) => u.email?.toLowerCase() === data.email
    )

    let userId: string | null = existingAuthUser?.id ?? null

    if (existingAuthUser) {
      await adminClient.auth.admin.updateUserById(existingAuthUser.id, {
        app_metadata: { role: data.role },
      })
    } else {
      const { data: invited, error: invErr } = await adminClient.auth.admin.inviteUserByEmail(
        data.email,
        { data: { full_name: data.full_name || data.email.split('@')[0], role: data.role } }
      )
      if (!invErr && invited?.user) {
        userId = invited.user.id
        await adminClient.auth.admin.updateUserById(invited.user.id, {
          app_metadata: { role: data.role },
        })
      }
    }

    const perms = data.permissions?.length
      ? data.permissions
      : data.role === 'SUPER_ADMIN'
        ? ['*']
        : ROLE_PERMISSIONS[data.role as AdminRole]

    const { data: staff, error } = await adminClient
      .from('admin_users')
      .upsert(
        {
          user_id: userId,
          email: data.email,
          full_name: data.full_name || data.email.split('@')[0],
          role: data.role,
          permissions: perms,
          is_active: true,
          is_suspended: false,
          invited_by: auth.session.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'email' }
      )
      .select()
      .single()

    if (error) throw error

    if (userId) {
      await adminClient.from('profiles').upsert(
        {
          id: userId,
          email: data.email,
          full_name: data.full_name || data.email.split('@')[0],
          role: data.role,
        },
        { onConflict: 'id' }
      )
    }

    await logAdminActivity({
      session: auth.session,
      action: 'invite_or_assign_admin',
      resourceType: 'admin_user',
      resourceId: staff.id,
      newValue: { email: data.email, role: data.role },
    })

    return NextResponse.json({ staff }, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid payload' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : `Failed to invite administrator (reserved: ${SUPER_ADMIN_EMAIL})` },
      { status: 500 }
    )
  }
}
