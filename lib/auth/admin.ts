import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAdminClient } from '@/lib/supabase/admin'
import {
  SUPER_ADMIN_EMAIL,
  ALL_PERMISSIONS,
  ROLE_PERMISSIONS,
  SHOE_SIZES,
  type AdminRole,
  type AdminPermission,
} from './roles'

export {
  SUPER_ADMIN_EMAIL,
  ALL_PERMISSIONS,
  ROLE_PERMISSIONS,
  SHOE_SIZES,
  type AdminRole,
  type AdminPermission,
}

export interface AdminSession {
  userId: string
  email: string
  fullName: string | null
  role: AdminRole
  permissions: AdminPermission[]
  isSuperAdmin: boolean
}

function normalizeRole(raw?: string | null): AdminRole | null {
  if (!raw) return null
  const upper = raw.toUpperCase()
  if (upper === 'SUPER_ADMIN') return 'SUPER_ADMIN'
  if (upper === 'ADMIN') return 'ADMIN'
  if (upper === 'INVENTORY_MANAGER') return 'INVENTORY_MANAGER'
  if (upper === 'ORDER_MANAGER') return 'ORDER_MANAGER'
  if (upper === 'CONTENT_MANAGER') return 'CONTENT_MANAGER'
  return null
}

/**
 * Server-verified admin session check.
 * Verifies Supabase Auth session first, then checks `admin_users` / `profiles`
 * (with fallback to `app_metadata.role` if DB migrations are pending).
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || !user.email) return null

  const email = user.email.toLowerCase()
  const adminClient = getAdminClient()

  // 1. Check dedicated admin_users table
  const { data: staffRow, error: staffErr } = await adminClient
    .from('admin_users')
    .select('role, permissions, is_active, is_suspended, full_name')
    .eq('email', email)
    .maybeSingle()

  if (!staffErr && staffRow) {
    if (!staffRow.is_active || staffRow.is_suspended) {
      return null
    }
    const role = normalizeRole(staffRow.role) ?? 'ADMIN'
    const customPerms = Array.isArray(staffRow.permissions)
      ? (staffRow.permissions as string[])
      : []
    const permissions =
      role === 'SUPER_ADMIN' || customPerms.includes('*')
        ? ALL_PERMISSIONS
        : customPerms.length > 0
          ? (customPerms as AdminPermission[])
          : ROLE_PERMISSIONS[role]

    return {
      userId: user.id,
      email,
      fullName: staffRow.full_name ?? (user.user_metadata?.full_name as string) ?? null,
      role,
      permissions,
      isSuperAdmin: role === 'SUPER_ADMIN' || email === SUPER_ADMIN_EMAIL,
    }
  }

  // 2. Check profiles table
  const { data: profileRow, error: profErr } = await adminClient
    .from('profiles')
    .select('role, is_suspended, full_name')
    .eq('id', user.id)
    .maybeSingle()

  if (!profErr && profileRow) {
    if (profileRow.is_suspended) return null
    const role = normalizeRole(profileRow.role)
    if (!role) return null
    return {
      userId: user.id,
      email,
      fullName: profileRow.full_name ?? null,
      role,
      permissions: ROLE_PERMISSIONS[role],
      isSuperAdmin: role === 'SUPER_ADMIN' || email === SUPER_ADMIN_EMAIL,
    }
  }

  // 3. Fallback to Supabase Auth server-signed app_metadata (never user-editable)
  const metaRole = normalizeRole(user.app_metadata?.role as string | undefined)
  if (metaRole) {
    return {
      userId: user.id,
      email,
      fullName: (user.user_metadata?.full_name as string) ?? null,
      role: metaRole,
      permissions: ROLE_PERMISSIONS[metaRole],
      isSuperAdmin: metaRole === 'SUPER_ADMIN' || email === SUPER_ADMIN_EMAIL,
    }
  }

  return null
}

export function hasPermission(session: AdminSession, permission: AdminPermission): boolean {
  return session.isSuperAdmin || session.permissions.includes(permission)
}

export async function requireAdmin(
  requiredPermission?: AdminPermission
): Promise<
  | { ok: true; session: AdminSession }
  | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession()
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized: Admin authentication required' }, { status: 401 }),
    }
  }
  if (requiredPermission && !hasPermission(session, requiredPermission)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Forbidden: Missing permission ${requiredPermission}` },
        { status: 403 }
      ),
    }
  }
  return { ok: true, session }
}

export async function logAdminActivity(params: {
  session: AdminSession
  action: string
  resourceType: string
  resourceId?: string | null
  previousValue?: unknown
  newValue?: unknown
}): Promise<void> {
  try {
    const adminClient = getAdminClient()
    await adminClient.from('admin_activity_logs').insert({
      actor_id: params.session.userId,
      actor_email: params.session.email,
      actor_role: params.session.role,
      action: params.action,
      resource_type: params.resourceType,
      resource_id: params.resourceId ?? null,
      previous_value: params.previousValue ?? null,
      new_value: params.newValue ?? null,
    })
  } catch {
    // Never block primary mutation if audit log table is not yet migrated
  }
}
