'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  Grid2X2,
  Archive,
  ShoppingBag,
  Users,
  LayoutTemplate,
  Tag,
  BarChart3,
  ShieldCheck,
  History,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { Logo } from '@/components/ui/logo'
import { createClient } from '@/lib/supabase/client'
import type { AdminPermission, AdminRole } from '@/lib/auth/roles'

interface NavItem {
  label: string
  href: string
  icon: typeof LayoutDashboard
  permission?: AdminPermission
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package, permission: 'products:read' },
  { label: 'Collections', href: '/admin/collections', icon: Grid2X2, permission: 'collections:write' },
  { label: 'Inventory', href: '/admin/inventory', icon: Archive, permission: 'inventory:write' },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag, permission: 'orders:read' },
  { label: 'Customers', href: '/admin/customers', icon: Users, permission: 'customers:read' },
  { label: 'Storefront Editor', href: '/admin/storefront', icon: LayoutTemplate, permission: 'storefront:write' },
  { label: 'Promotions', href: '/admin/promotions', icon: Tag, permission: 'promotions:write' },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3, permission: 'analytics:read' },
  { label: 'Administrators', href: '/admin/staff', icon: ShieldCheck, permission: 'staff:manage' },
  { label: 'Activity Logs', href: '/admin/logs', icon: History, permission: 'logs:read' },
  { label: 'Store Settings', href: '/admin/settings', icon: Settings, permission: 'settings:write' },
]

interface AdminSidebarProps {
  role?: AdminRole
  email?: string
  permissions?: AdminPermission[]
}

export function AdminSidebar({
  role = 'SUPER_ADMIN',
  email = '',
  permissions = [],
}: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (role === 'SUPER_ADMIN') return true
    if (!item.permission) return true
    return permissions.includes(item.permission)
  })

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between px-5 py-4 border-b border-solen-grey/20">
        <div className="flex items-center gap-2">
          <Logo size="sm" variant="dark" />
        </div>
        <span className="rounded bg-solen-black px-2 py-0.5 font-ui text-[9px] font-semibold uppercase tracking-widest text-solen-off-white">
          {role === 'SUPER_ADMIN' ? 'Super' : 'Admin'}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5" aria-label="Admin navigation">
        {visibleItems.map((item) => {
          const isActive =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-[2px] px-3 py-2 font-ui text-xs uppercase tracking-[0.12em] transition-colors',
                isActive
                  ? 'bg-solen-black text-solen-off-white font-medium'
                  : 'text-solen-charcoal hover:bg-solen-stone/25 hover:text-solen-black'
              )}
            >
              <item.icon size={15} className="shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-solen-grey/20 space-y-3">
        <div className="min-w-0">
          <p className="truncate font-ui text-xs font-medium text-solen-black">{email || 'Administrator'}</p>
          <p className="font-ui text-[10px] uppercase tracking-[0.14em] text-solen-grey">{role}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="font-ui text-[11px] uppercase tracking-[0.14em] text-solen-charcoal hover:text-solen-black underline underline-offset-4"
          >
            View Store
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 font-ui text-[11px] uppercase tracking-[0.14em] text-solen-grey hover:text-red-700 transition-colors"
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex h-14 items-center justify-between border-b border-solen-grey/20 bg-solen-off-white px-4">
        <Logo size="sm" variant="dark" />
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          className="p-2 text-solen-black"
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-solen-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex w-64 flex-col bg-solen-off-white border-r border-solen-grey/20">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col bg-solen-off-white border-r border-solen-grey/20">
        {sidebarContent}
      </aside>
    </>
  )
}
