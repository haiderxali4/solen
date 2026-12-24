import Link from 'next/link'
import { getAdminClient } from '@/lib/supabase/admin'
import { StatCard } from '@/components/admin/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Package,
  ShoppingBag,
  Clock,
  AlertTriangle,
  Plus,
} from 'lucide-react'

export default async function AdminDashboardPage() {
  const adminClient = getAdminClient()

  const [
    totalOrdersRes,
    pendingRes,
    productsRes,
    lowStockProductsRes,
    recentOrdersRes,
  ] = await Promise.all([
    adminClient.from('orders').select('id', { count: 'exact', head: true }),
    adminClient
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('order_status', 'pending'),
    adminClient.from('products').select('id', { count: 'exact', head: true }),
    adminClient
      .from('products')
      .select('id, name, sku, stock_quantity')
      .lt('stock_quantity', 5)
      .order('stock_quantity', { ascending: true })
      .limit(8),
    adminClient
      .from('orders')
      .select('id, order_number, email, total, order_status, created_at')
      .order('created_at', { ascending: false })
      .limit(8),
  ])

  const schemaMissing = Boolean(
    productsRes.error?.message?.includes('schema cache') ||
      productsRes.error?.message?.includes('does not exist')
  )

  const recentOrders = recentOrdersRes.data ?? []
  const lowStockProducts = lowStockProductsRes.data ?? []

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="font-ui text-[10px] uppercase tracking-[0.22em] text-solen-grey">
            THRIFTKICKS Admin
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-light text-solen-black sm:text-4xl">
            Dashboard
          </h1>
        </div>
        <Button variant="primary" size="sm" asChild>
          <Link href="/admin/products/new">
            <Plus size={14} />
            Add Product
          </Link>
        </Button>
      </div>

      {schemaMissing && (
        <div className="rounded-[2px] border border-amber-400 bg-amber-50 p-5 text-amber-950">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 shrink-0 text-amber-700" size={18} />
            <div className="space-y-1">
              <h2 className="font-ui text-sm font-semibold">
                Database Setup Required in Supabase
              </h2>
              <p className="font-ui text-xs leading-relaxed">
                Run <code className="font-mono">supabase/FULL_SETUP_APPLY_IN_SQL_EDITOR.sql</code> in
                your Supabase SQL Editor to create the application tables and storage bucket.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Minimal KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Orders" value={totalOrdersRes.count ?? 0} icon={ShoppingBag} />
        <StatCard title="Pending Orders" value={pendingRes.count ?? 0} icon={Clock} />
        <StatCard title="Total Products" value={productsRes.count ?? 0} icon={Package} />
        <StatCard
          title="Low-Stock Products"
          value={lowStockProducts.length}
          icon={AlertTriangle}
        />
      </div>

      {/* Two-column operational tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-solen-stone/20 pb-3">
            <h2 className="font-editorial text-xl font-normal text-solen-black">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="font-ui text-[11px] uppercase tracking-[0.16em] text-solen-charcoal hover:text-solen-black underline underline-offset-4"
            >
              View All
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center font-ui text-sm text-solen-grey">
              No orders recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-solen-stone/15">
              {recentOrders.map(
                (o: {
                  id: string
                  order_number: string
                  email: string
                  total: number
                  order_status: string
                }) => (
                  <Link
                    key={o.id}
                    href={`/admin/orders/${o.id}`}
                    className="flex items-center justify-between py-3 hover:bg-solen-off-white/60 px-2 -mx-2 rounded transition-colors"
                  >
                    <div>
                      <p className="font-ui text-sm font-medium text-solen-black">
                        {o.order_number}
                      </p>
                      <p className="font-ui text-xs text-solen-grey">{o.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-ui text-sm font-medium text-solen-black">
                        PKR {Number(o.total || 0).toLocaleString()}
                      </p>
                      <Badge
                        variant={
                          o.order_status === 'delivered'
                            ? 'success'
                            : o.order_status === 'cancelled'
                              ? 'destructive'
                              : o.order_status === 'pending'
                                ? 'warning'
                                : 'default'
                        }
                      >
                        {o.order_status}
                      </Badge>
                    </div>
                  </Link>
                )
              )}
            </div>
          )}
        </div>

        {/* Low Stock Products */}
        <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-solen-stone/20 pb-3">
            <h2 className="font-editorial text-xl font-normal text-solen-black">
              Low-Stock Products
            </h2>
            <Link
              href="/admin/inventory"
              className="font-ui text-[11px] uppercase tracking-[0.16em] text-solen-charcoal hover:text-solen-black underline underline-offset-4"
            >
              Inventory
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="py-8 text-center font-ui text-sm text-solen-grey">
              All products are adequately stocked.
            </p>
          ) : (
            <div className="divide-y divide-solen-stone/15">
              {lowStockProducts.map(
                (p: { id: string; name: string; sku: string | null; stock_quantity: number }) => (
                  <Link
                    key={p.id}
                    href={`/admin/products/${p.id}`}
                    className="flex items-center justify-between py-3 hover:bg-solen-off-white/60 px-2 -mx-2 rounded transition-colors"
                  >
                    <div>
                      <p className="font-ui text-sm font-medium text-solen-black">{p.name}</p>
                      <p className="font-ui text-xs text-solen-grey">SKU: {p.sku || '-'}</p>
                    </div>
                    <Badge variant={p.stock_quantity === 0 ? 'destructive' : 'warning'}>
                      {p.stock_quantity === 0 ? 'Out of stock' : `${p.stock_quantity} left`}
                    </Badge>
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
