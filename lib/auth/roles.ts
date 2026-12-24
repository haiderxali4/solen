export const SUPER_ADMIN_EMAIL = 'adil@gmail.com'

export type AdminRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'INVENTORY_MANAGER'
  | 'ORDER_MANAGER'
  | 'CONTENT_MANAGER'

export type AdminPermission =
  | 'products:read'
  | 'products:write'
  | 'products:delete'
  | 'collections:write'
  | 'inventory:write'
  | 'orders:read'
  | 'orders:write'
  | 'customers:read'
  | 'customers:write'
  | 'storefront:write'
  | 'promotions:write'
  | 'analytics:read'
  | 'settings:write'
  | 'staff:manage'
  | 'logs:read'

export const ALL_PERMISSIONS: AdminPermission[] = [
  'products:read',
  'products:write',
  'products:delete',
  'collections:write',
  'inventory:write',
  'orders:read',
  'orders:write',
  'customers:read',
  'customers:write',
  'storefront:write',
  'promotions:write',
  'analytics:read',
  'settings:write',
  'staff:manage',
  'logs:read',
]

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  ADMIN: ALL_PERMISSIONS.filter((p) => p !== 'staff:manage'),
  INVENTORY_MANAGER: ['products:read', 'products:write', 'inventory:write', 'analytics:read'],
  ORDER_MANAGER: ['orders:read', 'orders:write', 'customers:read', 'analytics:read'],
  CONTENT_MANAGER: ['products:read', 'products:write', 'collections:write', 'storefront:write', 'promotions:write'],
}

export const SHOE_SIZES = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'] as const
