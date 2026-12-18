'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Archive,
  Grid2X2,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { Logo } from '@/components/ui/logo'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Inventory', href: '/admin/inventory', icon: Archive },
  { label: 'Collections', href: '/admin/collections', icon: Grid2X2 },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-30 w-64 flex flex-col bg-solen-off-white border-r border-solen-grey/20">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-solen-grey/20">
        <Logo size="sm" variant="dark" />
        <span className="font-ui text-xs font-semibold uppercase tracking-widest text-solen-grey">
          Admin
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded px-3 py-2.5 font-ui text-sm transition-colors',
                isActive
                  ? 'bg-solen-stone/30 text-solen-black font-medium'
                  : 'text-solen-charcoal hover:bg-solen-off-white hover:text-solen-black'
              )}
            >
              <item.icon size={16} className="shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-6 py-4 border-t border-solen-grey/20">
        <p className="font-ui text-xs text-solen-grey">THRIFTKICKS Admin Portal</p>
      </div>
    </aside>
  )
}
